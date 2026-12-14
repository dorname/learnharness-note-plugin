## ADDED — logos/resources/prd/3-technical-plan/1-architecture/core-04-architecture.md（新文件，整文件）

# Notes 社区插件技术架构设计

> 最后更新：2026-12-14
> 模块：core
> 对应需求文档：core-01-requirements.md
> 对应功能规格：core-02-feature-specs.md

## 一、技术选型

### 1.1 总体方案

采用 **Tauri 2.x** 构建跨平台桌面应用：

- **前端层**：HTML + TypeScript + Tailwind CSS，使用原生 DOM API 保持轻量；
- **宿主层**：Rust（Tauri），负责窗口管理、本地文件系统访问与进程生命周期；
- **持久化**：本地 JSON 文件存储（SQLite 为可选升级），通过 Tauri Command 读写；
- **构建工具**：Vite 或 Rollup 打包前端资源；
- **测试**：Vitest（单元测试）+ Playwright（端到端/场景测试）。

### 1.2 选型理由

| 候选方案 | 优点 | 缺点 | 结论 |
|---------|------|------|------|
| Electron | 生态成熟 | 包体积大、内存占用高 | 不选 |
| Tauri | 包体积小、Rust 后端安全、Web 前端开发体验一致 | Rust 学习曲线 | **选中** |
| Flutter Desktop | 自绘 UI、性能好 | 与 Web/CSS 生态不互通，原型迁移成本高 | 不选 |

### 1.3 设计系统落地

复用 `design-system.json` 令牌：

- 主色 `#0D9488`、强调色 `#F97316`、背景 `#F0FDFA`、文字 `#134E4A`；
- 字体 Inter，字重 300/400/500/600/700；
- 微交互动效 50-150ms，支持 `prefers-reduced-motion`。

## 二、模块划分

```
notes/
├── src/                    # 前端源码
│   ├── components/         # UI 组件
│   │   ├── NoteList.tsx    # 笔记列表
│   │   ├── TagCloud.tsx    # 标签云
│   │   ├── Editor.tsx      # 编辑器
│   │   └── StatusBar.tsx   # 状态栏
│   ├── services/           # 业务服务
│   │   ├── noteService.ts  # 笔记 CRUD 与筛选
│   │   └── tagService.ts   # 标签统计
│   ├── stores/             # 前端状态（轻量 EventEmitter）
│   ├── models/             # 类型定义
│   └── main.ts             # 应用入口
├── src-tauri/              # Tauri Rust 后端
│   ├── src/
│   │   ├── main.rs         # 进程入口
│   │   ├── commands.rs     # Tauri Commands（暴露给前端）
│   │   └── storage.rs      # 本地 JSON 存储读写
│   └── Cargo.toml
├── tests/                  # 测试代码
│   ├── unit/               # Vitest 单元测试
│   └── e2e/                # Playwright 场景测试
└── package.json
```

## 三、数据模型

### 3.1 Note（笔记）

```typescript
interface Note {
  id: string;              // UUID v4
  title: string;           // 1-200 字符
  body: string;            // 纯文本 / Markdown
  tags: string[];          // 每个标签形如 "#工作"
  createdAt: number;       // Unix 毫秒时间戳
  updatedAt: number;       // Unix 毫秒时间戳
}
```

### 3.2 Store（本地数据文件）

```json
{
  "version": 1,
  "notes": [
    { "id": "...", "title": "...", "body": "...", "tags": ["#工作"], "createdAt": 1797000000000, "updatedAt": 1797000000000 }
  ]
}
```

### 3.3 标签索引

运行时内存维护 `Map<tag, count>`，在加载全部笔记时构建，增删改时同步更新。

## 四、接口约定（Tauri Commands）

由于模块 `skip_phases` 包含 `api`，不设计 REST API；以下为前端 ↔ Rust 的 IPC 接口。

| Command | 输入 | 输出 | 对应场景 |
|---------|------|------|---------|
| `create_note(title, body, tags)` | 标题、正文、标签数组 | `Note` | S01 |
| `update_note(id, title, body, tags)` | ID 与更新字段 | `Note` | S02 |
| `delete_note(id)` | 笔记 ID | `boolean` | S04 |
| `list_notes()` | 无 | `Note[]` | S03 |
| `filter_notes_by_tag(tag)` | 标签字符串 | `Note[]` | S03 |
| `get_all_tags()` | 无 | `{tag: string, count: number}[]` | S03 |

## 五、关键流程时序摘要

- S01 创建笔记：前端调用 `create_note` → Rust 校验 → 写入 JSON 文件 → 返回新笔记 → 前端刷新列表与标签云。
- S02 编辑保存：前端防抖输入 → 手动/自动触发 `update_note` → Rust 校验 → 写入文件 → 更新 `updatedAt`。
- S03 标签浏览：前端维护内存标签索引 → 点击标签 → 本地过滤列表 → 渲染。
- S04 删除笔记：前端弹确认 → 调用 `delete_note` → Rust 从文件移除 → 刷新列表。

## 六、非功能设计

### 6.1 持久化策略

- 数据文件位于用户数据目录：`~/.notes/store.json`（或 Tauri 的 `app_data_dir`）；
- 写操作先写临时文件再原子重命名，避免写入中断导致数据损坏；
- 启动时校验 JSON schema 版本，未来升级时支持迁移。

### 6.2 性能约束

- 1000 条笔记冷启动 ≤ 3s；
- 标签筛选 ≤ 1s；
- 保存反馈 ≤ 500ms。

### 6.3 错误处理

- Rust Command 统一返回 `Result<T, String>`，错误信息展示在状态栏；
- 前端对 IPC 调用做 try/catch，保留未保存内容，提供重试按钮。

## 七、安全与边界

- 不引入网络请求，无需处理 XSS/CSRF；
- 文件路径通过 Tauri 托管 API 获取，避免前端直接访问任意路径；
- 输入长度在 Rust 层二次校验，防止前端绕过。

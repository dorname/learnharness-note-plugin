## ADDED — logos/resources/prd/3-technical-plan/3-deployment/core-05-deployment.md（新文件，整文件）

# Notes 社区插件部署方案与 smoke 策略

> 最后更新：2026-12-14
> 模块：core
> 产品类型：desktop

## 一、部署目标

将 Notes 社区插件打包为各平台可安装产物，并发布到 GitHub Releases，供用户下载安装。

| 平台 | 产物格式 | 目标用户 |
|------|---------|---------|
| Windows | `.msi` / `.exe` | 主流桌面用户 |
| macOS | `.dmg` / `.app` | Mac 用户 |
| Linux | `.AppImage` / `.deb` | Linux 桌面用户 |

## 二、部署流程

### 2.1 前置条件

- 代码已通过全部 UT/ST 测试；
- `openlogos verify` 生成验收报告；
- 版本号已按语义化版本规范更新（如 `v0.1.0`）；
- GitHub 仓库已配置 Actions workflow 或本地 CI 脚本。

### 2.2 构建与打包

```bash
# 安装依赖
npm install

# 运行测试
npm test

# 构建前端
npm run build

# 使用 Tauri 打包各平台产物
npm run tauri build
```

### 2.3 发布流程

1. 在 GitHub 创建 Release，标签为版本号（如 `v0.1.0`）；
2. CI 自动上传 `src-tauri/target/release/bundle/` 下的产物到 Release Assets；
3. 在 Release Notes 中说明更新内容、已知问题与安装方式；
4. （可选）将下载链接同步到项目 README 或官网。

## 三、回滚预案

- 发布后发现严重 bug：立即在 GitHub Release 页面将最新 Release 标记为 `pre-release`，并在 README 置顶提示用户下载上一稳定版本；
- 下一修复版本发布前，保留上一个 Release 的 assets 不删除；
- 不强制自动更新，用户手动选择是否升级，降低回滚复杂度。

## 四、Smoke 策略

### 4.1 Smoke 目标

验证打包后的桌面应用可正常安装、启动并完成核心场景主路径。

### 4.2 Smoke 环境

- 至少覆盖 Windows 10/11、macOS 13+、Ubuntu 22.04+ 三个平台；
- 使用 GitHub Actions 矩阵构建，或在本地虚拟机/物理机手动执行。

### 4.3 Smoke 用例

| 编号 | 场景 | 命令/操作 | 通过标准 |
|------|------|----------|---------|
| SMOKE-core-01 | 应用启动 | 双击安装后运行 Notes | 主窗口在 3 秒内加载，无崩溃 |
| SMOKE-core-02 | 创建笔记 | 点击「新建笔记」→ 输入标题与正文 → 保存 | 列表中出现新笔记，状态栏显示已保存 |
| SMOKE-core-03 | 编辑保存 | 选中笔记 → 修改正文 → 保存 | 内容更新，列表更新时间刷新 |
| SMOKE-core-04 | 标签筛选 | 点击侧边栏标签 | 列表仅显示匹配笔记 |
| SMOKE-core-05 | 删除笔记 | 选中笔记 → 删除 → 确认 | 笔记从列表消失 |

### 4.4 Smoke 执行方式

```bash
# 安装产物并启动应用
# 各平台根据产物类型执行安装

# 运行 smoke 检查（若项目提供 smoke runner）
npm run smoke
```

### 4.5 失败处理

- 任一 smoke 用例失败，禁止标记 Release 为 `latest`；
- 失败信息记录到 `logos/resources/verify/smoke-results.jsonl`；
- 修复后重新打包并全量重跑 smoke。

## 五、非部署场景说明

本次变更（`supplement-specs-malp`）仅产出规格文档与协作协议资产，不实际构建与发布桌面应用。本部署方案作为后续代码实现完成后的执行依据。

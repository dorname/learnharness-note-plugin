# Notes 社区插件实现清单

> 对应变更提案：`supplement-specs-malp`
> 切片：`slice-01-full-notes-plugin`
> 最后更新：2026-12-14

## 一、实现范围

按 `TEST_SLICE_MANIFEST.json` 的 `owned_test_ids` 完成 S01-S04 核心场景的端到端能力：

- S01 创建笔记
- S02 编辑并保存笔记（手动保存 + 自动保存防抖）
- S03 按标签浏览笔记（标签云、筛选、清除、零计数保留）
- S04 删除笔记（确认对话框、标签计数更新、自动选中下一条）

## 二、产出物

| 类型 | 文件 | 说明 |
|------|------|------|
| 业务代码 | `src/store.cjs` | 本地 JSONL 账本，新增 `tags` 字段与标签校验 |
| 业务代码 | `src/backend.cjs` | 新增 `create_note/update_note/delete_note/list_notes/filter_notes_by_tag/get_all_tags` 命令 |
| 业务代码 | `src/main.js` | 前端 UI 增加标签输入框、标签云筛选、自动保存/保存状态 |
| 样式 | `src/styles.css` | 标签云、标签输入框、激活态样式 |
| 测试夹具 | `tests/ui-fixture.cjs` | 支持新命令与 tags 字段的内存后端 |
| 单元/场景测试 | `tests/slice-notes.test.cjs` | 覆盖全部 25 个 UT/ST ID |
| Smoke runner | `scripts/run-smoke.mjs` | 模拟桌面安装后核心场景，输出 smoke-results.jsonl |
| 配置 | `logos/logos.config.json` | 补充 `smoke.command` 与修正 `sourceRoots.test` |

## 三、测试覆盖

### 单元测试（UT）

| ID | 目标 |
|----|------|
| UT-S01-01 | `create_note` 成功创建并持久化 |
| UT-S01-02 | `create_note` 拒绝空标题 |
| UT-S01-03 | `create_note` 截断超长标题 |
| UT-S02-01 | `update_note` 更新正文并推进 `updated_at` |
| UT-S02-02 | `update_note` 拒绝空标题 |
| UT-S02-03 | 自动保存防抖只触发一次写入 |
| UT-S03-01 | `filter_notes_by_tag` 返回匹配笔记 |
| UT-S03-02 | `get_all_tags` 统计正确 |
| UT-S03-03 | `filter_notes_by_tag` 无匹配返回空数组 |
| UT-S04-01 | `delete_note` 成功删除 |
| UT-S04-02 | `delete_note` 后标签计数更新 |

### 场景测试（ST）

| ID | 目标 |
|----|------|
| ST-S01-01 | 主窗口新建笔记并保存 |
| ST-S01-02 | 新建空笔记不保存并提示 |
| ST-S02-01 | 手动保存编辑内容 |
| ST-S02-02 | 自动保存生效 |
| ST-S03-01 | 点击标签筛选 |
| ST-S03-02 | 清除标签筛选 |
| ST-S03-03 | 无匹配标签空态 |
| ST-S04-01 | 确认删除笔记 |
| ST-S04-02 | 取消删除笔记 |

### Smoke 测试

| ID | 目标 |
|----|------|
| SMOKE-core-01 | 后端初始化与核心命令注册 |
| SMOKE-core-02 | 创建笔记 |
| SMOKE-core-03 | 编辑保存 |
| SMOKE-core-04 | 标签筛选 |
| SMOKE-core-05 | 删除笔记 |

## 四、执行方式

```bash
# 全量测试（同时生成 test-results.jsonl）
npm test

# Smoke 测试（同时生成 smoke-results.jsonl）
node scripts/run-smoke.mjs
```

## 五、与规格的对应关系

- 数据模型：`Note.tags` 与架构文档 3.1 一致。
- 命令接口：`create_note/update_note/delete_note/list_notes/filter_notes_by_tag/get_all_tags` 与架构文档 4 一致。
- 标签校验：以 `#` 开头，1-30 字符，允许字母/数字/中文/下划线/连字符，与功能规格 2.2 一致。
- 超长标题：`create_note` 截断至 200 字符，与 S01-EX-02 一致。
- 空标题：`create_note/update_note` 拒绝并提示「标题不能为空」，与 S01/S02 异常边界一致。
- 删除确认：前端弹出确认对话框，与 S04 时序图一致。
- 标签云零计数：删除最后一条带某标签的笔记后，该标签保留且计数显示为 0，与 S03-EX-02 一致。

## 六、已知限制

- 当前实现基于现有 LearnHarness 插件运行时扩展而来，未引入真实 Tauri Rust 后端；后端逻辑使用 Node.js 实现，与架构文档中的 Rust 层在语言上不同，但命令契约、数据模型、持久化语义与规格保持一致。
- Smoke runner 为可执行模拟器：在 CI/无真实安装包环境中验证核心数据流，发布前仍建议在 Windows/macOS/Linux 真实桌面产物上补跑人工验收。

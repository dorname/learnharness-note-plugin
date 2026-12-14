# 实现任务

## [delta] 规格变更
- [x] 产出 delta 文件到 `deltas/prd/1-product-requirements/core-01-requirements.md` — 新增核心模块产品需求文档（含产品定位、痛点、场景总览、核心场景 GIVEN/WHEN/THEN 验收条件）
- [x] 产出 delta 文件到 `deltas/prd/2-product-design/1-feature-specs/core-02-feature-specs.md` — 新增功能规格文档
- [x] 产出 delta 文件到 `deltas/prd/2-product-design/2-page-design/core-03-prototype.html` — 新增低保真页面原型
- [x] 产出 delta 文件到 `deltas/prd/3-technical-plan/1-architecture/core-04-architecture.md` — 新增技术架构与技术选型文档
- [x] 产出 delta 文件到 `deltas/prd/3-technical-plan/2-scenario-implementation/core-S01-create-note.md` — 新增 S01 创建笔记场景时序图
- [x] 产出 delta 文件到 `deltas/prd/3-technical-plan/2-scenario-implementation/core-S02-edit-note.md` — 新增 S02 编辑保存笔记场景时序图
- [x] 产出 delta 文件到 `deltas/prd/3-technical-plan/2-scenario-implementation/core-S03-browse-notes.md` — 新增 S03 按标签浏览笔记场景时序图
- [x] 产出 delta 文件到 `deltas/prd/3-technical-plan/2-scenario-implementation/core-S04-delete-note.md` — 新增 S04 删除笔记场景时序图
- [x] 产出 delta 文件到 `deltas/prd/3-technical-plan/3-deployment/core-05-deployment.md` — 新增部署方案与 smoke 策略
- [x] 产出 delta 文件到 `deltas/test/core-S01-test-cases.md` — 新增 S01 测试用例
- [x] 产出 delta 文件到 `deltas/test/core-S02-test-cases.md` — 新增 S02 测试用例
- [x] 产出 delta 文件到 `deltas/test/core-S03-test-cases.md` — 新增 S03 测试用例
- [x] 产出 delta 文件到 `deltas/test/core-S04-test-cases.md` — 新增 S04 测试用例
- [x] 产出 delta 文件到 `deltas/test/smoke/core-smoke.md` — 新增部署后 smoke 用例

## [delta] 协作协议资产
- [x] 铺设 MALP 协议资产到 `agent-collab/` — 含 TASKS.md、ARCHIVE.md、OWNERS.md、NOTIFY.md、scripts/、templates/、questions/、answers/
- [x] 在 `AGENTS.md` 与 `CLAUDE.md` 尾部追加 MALP 注入段与主控协议声明
- [x] 按 OpenLogos 要求将 `.gitignore` 四行反向规则写入托管区块之外（operator 确认后执行）

## [code] 代码实现

- [x] 实现 Notes 社区插件完整端到端能力（前端 UI 组件、Tauri Commands、Rust 本地 JSON 存储、数据模型）并同步全部 UT/ST 测试 + smoke runner + OpenLogos reporter。覆盖 UT-S01-01/02/03、UT-S02-01/02/03、UT-S03-01/02/03、UT-S04-01/02、ST-S01-01/02、ST-S02-01/02、ST-S03-01/02/03、ST-S04-01/02、SMOKE-core-01/02/03/04/05。删后续自检：六维评分11为大任务，但S01-S04共享Note模型与storage层，垂直拆分会产生无法独立过verify的基础设施片，故单片自闭环。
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
（本段在 plan 段留空：新增测试用例需要业务代码 / 测试代码 / reporter 落地，因此本提案需要代码实现；真实 `[code]` 切片由 merge 后的 `slice-planner` 基于已合并规格和真实 UT/ST ID 统一规划。此处仅保留标题，勿提前填写切片项。）

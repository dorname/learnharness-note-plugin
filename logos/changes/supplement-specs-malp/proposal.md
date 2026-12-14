# 变更提案：supplement-specs-malp

> module: core | created: 2026-12-13

## 变更原因

当前 `notes` 项目的 `logos/resources/prd/1-product-requirements/` 为空，OpenLogos 状态处于 Phase 1（Product Requirements）。没有需求文档，后续设计、架构、实现均失去场景锚点。同时，为提升规格文档产出效率与并行度，引入 MALP 多智能体循环协议作为协作基础设施。本提案一次性完成：

1. 铺设 MALP 协议资产（`agent-collab/` 账本、脚本、模板与注入段），建立「架构师-监督-执行」协作通道；
2. 补齐核心模块 `core` 的 OpenLogos 规格链：需求文档 → 功能规格 → 页面原型 → 技术架构 → 场景时序图 → 部署方案 → 测试用例与 smoke 用例；
3. 更新 `logos/logos-project.yaml` 的 `resource_index`，让后续 AI 能索引到新增规格。

本变更仅产出规格文档与协作协议资产，不修改业务源代码、不部署。

## 最小实现论证

> S35/S09：本段**不进 canonical 必填章节**——缺段、未填、占位残留三者均不触发任何检查。
> 它是自律提示，作用在设计发生**之前**；事后的规模信号由 change-lint 的观测 warning 承担。

- 先检索既有机制：
  - 项目已启用 OpenLogos，但 `logos/resources/prd/1-product-requirements/` 只有 `.gitkeep`，没有任何需求文档；
  - 项目根已有 `CLAUDE.md` / `AGENTS.md` 等 AI 指令文件，但未注入 MALP 协作协议段；
  - 没有现成的多 agent 协作账本或派单机制。
- 为什么不能更小：
  - 若不补齐 Phase 1 PRD，后续 Phase 2/3 无法基于场景编号（S01、S02…）展开，会造成规格链断裂；
  - 若不铺设 MALP 资产，无法按用户要求拉起「架构师 + 执行者」团队并行工作，只能单线程逐文档串行，效率不可接受；
  - 仅铺设 MALP 而不写规格，或仅写规格而不铺 MALP，都不能满足本次「用团队补充规格文档」的目标。
- 本提案主动砍掉的：
  - 不进入 Phase 5 代码实现，本次只到规格文档与测试用例；
  - 不做 API YAML 与 DB DDL（模块 `skip_phases` 已声明跳过 `api`、`database`）；
  - 不做 `resources/scenario/` 下的 JSON 编排测试（模块 `skip_phases` 已声明跳过 `scenario`），但保留 `prd/3-technical-plan/2-scenario-implementation/` 下的 Markdown 时序图文档；
  - 不部署、不发布，仅本地规格产出。

## 变更类型
需求级（新增并修改需求文档、功能规格、页面原型、技术架构、场景时序图、部署方案与测试用例，贯穿 OpenLogos Why → What → How 全链路）。

## 变更范围
- 影响的需求文档：`logos/resources/prd/1-product-requirements/core-01-requirements.md`（新增）
- 影响的功能规格：`logos/resources/prd/2-product-design/1-feature-specs/core-02-feature-specs.md`（新增）
- 影响的页面原型：`logos/resources/prd/2-product-design/2-page-design/core-03-prototype.html`（新增）
- 影响的技术架构：`logos/resources/prd/3-technical-plan/1-architecture/core-04-architecture.md`（新增）
- 影响的业务场景：`logos/resources/prd/3-technical-plan/2-scenario-implementation/core-S01-*.md`、`core-S02-*.md`…（新增）
- 影响的部署方案：`logos/resources/prd/3-technical-plan/3-deployment/core-05-deployment.md`（新增）
- 影响的测试用例：`logos/resources/test/core-S01-test-cases.md`、`core-S02-test-cases.md`…（新增）
- 影响的 smoke 用例：`logos/resources/test/smoke/core-smoke.md`（新增）
- 影响的协作协议资产：`agent-collab/` 目录（`TASKS.md`、`ARCHIVE.md`、`OWNERS.md`、`NOTIFY.md`、`scripts/`、`templates/`、`questions/`、`answers/`）
- 影响的 AI 指令文件：`AGENTS.md`、`CLAUDE.md`（尾部追加 MALP 注入段）
- 影响的资源索引：`logos/logos-project.yaml` 的 `resource_index`（追加新规格路径）
- 影响的 API：无（模块 `skip_phases` 包含 `api`）
- 影响的 DB 表：无（模块 `skip_phases` 包含 `database`）
- 影响的编排测试（`resources/scenario/*.json`）：无（模块 `skip_phases` 包含 `scenario`）
- 影响的业务代码：无

## 部署影响
- 是否需要部署：否
- 部署原因：本次仅产出规格文档、测试用例与 MALP 协作协议资产，不修改业务代码，也不发布服务或产物。
- 影响环境：无
- 是否涉及数据迁移：否
- 是否需要回滚预案：否
- 是否需要 smoke：否

## UI/UX 变更声明

```yaml
ui_impact: true             # 本次新增页面原型（.html）作为设计阶段产物，命中 2-page-design/ 页面原型目标
design_system_mode: generated   # core 模块 product_type 已确认为 desktop，走 ui-ux-pro-max 设计系统
design_system_fallback_reason: ""
pages:
  - id: notes-main
    prototype: core-03-prototype.html
    description: 桌面端笔记插件主窗口：笔记列表、编辑器、标签筛选与新建/保存/删除入口
```

## 决策澄清

```yaml
schema: openlogos/clarification@1
mode: adaptive
status: complete
impacts:
  data:
    status: none
    reason: 本次仅新增文档与协作协议资产，不修改业务数据模型，也不涉及数据迁移。
  compatibility:
    status: none
    reason: 不修改公共接口、不升级依赖、不改既有文件格式；新增 MALP 资产与 OpenLogos 默认流程正交。
  security_privacy:
    status: none
    reason: 不引入网络服务、不处理敏感数据；MALP 脚本仅限本地文件与 git 操作，无外部凭证。
  public_release:
    status: none
    reason: 本次不发布版本、不创建 Git tag / Release、不上架或公开部署。
  external_commitment:
    status: none
    reason: 无对外 API 契约、无第三方集成承诺、无客户交付 deadline。
decisions:
  - id: C01
    category: ownership
    question: 由谁负责维护 MALP 协议资产与 OpenLogos 规格文档的一致性？
    answer: AI 团队在 operator 监督下按 MALP 协议条目产出；OpenLogos 规格链由当前变更提案统一收口，最终由 operator 在 merge 时审批。
    source: policy
    reason: OpenLogos 要求每次变更必须落在活跃提案内；MALP 作为实现引擎，其任务条目须引用本提案 slug 作为授权凭证。
  - id: C02
    category: acceptance
    question: 本次规格补充的验收标准是什么？
    answer: 所有新增文档通过 `openlogos change-lint`，`resource_index` 完整覆盖新增规格路径，且 MALP 协议脚本可正常执行 `bash agent-collab/scripts/malp status`。
    source: policy
    reason: 规格变更的机械质量由 change-lint 保证；协作协议资产的功能性由统一入口自检保证。
unresolved: []
defaults: []
```

## 规格闭包

```yaml
baseline_closure:
  policy: on-touch-v1
  schema_version: 1
  unit: canonical-merge-target-path
  delta_cardinality: exactly-one-per-non-skip-target
  effective_view: merged-resources-plus-current-change-deltas
  ambiguity: block-before-existing-plan-exit
  standalone_baseline_required: false
  jit_confirmation: disabled
  touched_scenario_ids: [S01, S02, S03, S04]
  targets:
    - category: requirement
      scenario_ids: [S01, S02, S03, S04]
      mode: CREATE
      delta_path: "deltas/prd/1-product-requirements/core-01-requirements.md"
      reason: "Phase 1 需求文档为空，需一次性建立产品定位、痛点与全部核心场景验收条件。"
      evidence: ["target_missing: logos/resources/prd/1-product-requirements/core-01-requirements.md"]
      missing_evidence: []
    - category: feature_spec
      scenario_ids: [S01, S02, S03, S04]
      mode: CREATE
      delta_path: "deltas/prd/2-product-design/1-feature-specs/core-02-feature-specs.md"
      reason: "需求确定后，需产出功能规格以指导 Phase 3 技术设计。"
      evidence: ["target_missing: logos/resources/prd/2-product-design/1-feature-specs/core-02-feature-specs.md"]
      missing_evidence: []
    - category: page_design
      scenario_ids: [S01, S02, S03, S04]
      mode: CREATE
      delta_path: "deltas/prd/2-product-design/2-page-design/core-03-prototype.html"
      reason: "用户明确要求包含设计原型，用于确认信息架构与主流程。"
      evidence: ["target_missing: logos/resources/prd/2-product-design/2-page-design/core-03-prototype.html"]
      missing_evidence: []
    - category: architecture
      scenario_ids: [S01, S02, S03, S04]
      mode: CREATE
      delta_path: "deltas/prd/3-technical-plan/1-architecture/core-04-architecture.md"
      reason: "需建立技术架构与技术选型，为场景实现提供结构约束。"
      evidence: ["target_missing: logos/resources/prd/3-technical-plan/1-architecture/core-04-architecture.md"]
      missing_evidence: []
    - category: scenario
      scenario_ids: [S01]
      mode: CREATE
      delta_path: "deltas/prd/3-technical-plan/2-scenario-implementation/core-S01-create-note.md"
      reason: "S01 创建笔记场景需时序图文档。"
      evidence: ["target_missing: logos/resources/prd/3-technical-plan/2-scenario-implementation/core-S01-create-note.md"]
      missing_evidence: []
    - category: scenario
      scenario_ids: [S02]
      mode: CREATE
      delta_path: "deltas/prd/3-technical-plan/2-scenario-implementation/core-S02-edit-note.md"
      reason: "S02 编辑保存笔记场景需时序图文档。"
      evidence: ["target_missing: logos/resources/prd/3-technical-plan/2-scenario-implementation/core-S02-edit-note.md"]
      missing_evidence: []
    - category: scenario
      scenario_ids: [S03]
      mode: CREATE
      delta_path: "deltas/prd/3-technical-plan/2-scenario-implementation/core-S03-browse-notes.md"
      reason: "S03 按标签浏览笔记场景需时序图文档。"
      evidence: ["target_missing: logos/resources/prd/3-technical-plan/2-scenario-implementation/core-S03-browse-notes.md"]
      missing_evidence: []
    - category: scenario
      scenario_ids: [S04]
      mode: CREATE
      delta_path: "deltas/prd/3-technical-plan/2-scenario-implementation/core-S04-delete-note.md"
      reason: "S04 删除笔记场景需时序图文档。"
      evidence: ["target_missing: logos/resources/prd/3-technical-plan/2-scenario-implementation/core-S04-delete-note.md"]
      missing_evidence: []
    - category: deployment
      scenario_ids: [S01, S02, S03, S04]
      mode: CREATE
      delta_path: "deltas/prd/3-technical-plan/3-deployment/core-05-deployment.md"
      reason: "模块声明 deployment_required: true，需建立部署方案与 smoke 策略。"
      evidence: ["target_missing: logos/resources/prd/3-technical-plan/3-deployment/core-05-deployment.md"]
      missing_evidence: []
    - category: test
      scenario_ids: [S01]
      mode: CREATE
      delta_path: "deltas/test/core-S01-test-cases.md"
      reason: "S01 需配套 UT/ST 测试用例。"
      evidence: ["target_missing: logos/resources/test/core-S01-test-cases.md"]
      missing_evidence: []
    - category: test
      scenario_ids: [S02]
      mode: CREATE
      delta_path: "deltas/test/core-S02-test-cases.md"
      reason: "S02 需配套 UT/ST 测试用例。"
      evidence: ["target_missing: logos/resources/test/core-S02-test-cases.md"]
      missing_evidence: []
    - category: test
      scenario_ids: [S03]
      mode: CREATE
      delta_path: "deltas/test/core-S03-test-cases.md"
      reason: "S03 需配套 UT/ST 测试用例。"
      evidence: ["target_missing: logos/resources/test/core-S03-test-cases.md"]
      missing_evidence: []
    - category: test
      scenario_ids: [S04]
      mode: CREATE
      delta_path: "deltas/test/core-S04-test-cases.md"
      reason: "S04 需配套 UT/ST 测试用例。"
      evidence: ["target_missing: logos/resources/test/core-S04-test-cases.md"]
      missing_evidence: []
    - category: smoke
      scenario_ids: [S01, S02, S03, S04]
      mode: CREATE
      delta_path: "deltas/test/smoke/core-smoke.md"
      reason: "模块声明 smoke_required: true，需建立部署后 smoke 用例。"
      evidence: ["target_missing: logos/resources/test/smoke/core-smoke.md"]
      missing_evidence: []
```

## 变更概述

本提案为 `notes` 项目补齐从 Phase 1 到 Phase 3 Step 3 的完整规格链，并引入 MALP 多智能体循环协议作为协作实现引擎。规格侧将覆盖产品定位、目标用户、痛点（P01/P02…）、核心场景（S01/S02…）及其 GIVEN/WHEN/THEN 验收条件，并向下游产出功能规格、低保真页面原型、技术架构、关键场景 Mermaid 时序图、部署方案与 smoke 策略。测试侧将配套产出单元/场景测试用例，但不做 API YAML、DB DDL 与 JSON 编排测试（模块 `skip_phases` 已明确跳过）。

协作协议侧将铺设 `agent-collab/` 账本与脚本，并在 `AGENTS.md` / `CLAUDE.md` 追加 MALP 注入段，使后续可由 operator 通过 `agent-collab/scripts/team.sh start` 拉起「架构师 + 执行者」团队，按 MALP 协议派单、认领、ACK、复验与归档。所有新增规格路径将同步写入 `logos/logos-project.yaml` 的 `resource_index`，确保后续 AI 能索引到完整上下文。本提案不部署、不修改业务源代码。

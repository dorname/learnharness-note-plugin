<!-- protocol: malp/v1 -->
<!-- MALP 归档历史：进 git（反向 ignore 的显式豁免项），append-only。
     只由 `lint.py archive <条目号>` 写入：条目全文（任务书+CLAIM+ACK+审查结论）追加到文件末尾，
     同时从 TASKS.md 移除该条目并做 `malp-archive: <条目号>` 小 commit（不 push）。
     禁止手改：历史事实一经归档永不重写；发现错误归档 → 新条目纠正，不回改本文件。 -->

# 归档历史

<!-- 归档条目按时间追加在文件末尾，格式与 TASKS.md 条目一致（含 CLAIM/ACK/审查结论全文）。 -->

### 1. 铺设 MALP 协议资产到 agent-collab/
- 派单: 监督(claude)
- 预算档: S
- 任务书: 确认 agent-collab/ 已包含 malp/v1 协议四件套（TASKS.md / ARCHIVE.md / OWNERS.md / NOTIFY.md）、scripts/ 下全部协议脚本、templates/ 模板目录、questions/ 与 answers/ 目录；缺失项从本仓库 skill 模板补全。
- 验收: test -d agent-collab/scripts && test -f agent-collab/scripts/lint.py && test -f agent-collab/scripts/malp && test -f agent-collab/scripts/watch.sh && test -d agent-collab/templates && test -d agent-collab/questions && test -d agent-collab/answers；运行 bash agent-collab/scripts/malp status 退出码 0。
- 优先级: P0
- 里程碑: M1
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797137955
ACK(done): 已确认 agent-collab/ 已包含 malp/v1 协议四件套（TASKS.md/ARCHIVE.md/OWNERS.md/NOTIFY.md）、scripts/ 下全部协议脚本、templates/ 模板目录、questions/ 与 answers/ 目录；缺失项无需补全；运行 bash agent-collab/scripts/malp status 退出码 0。 —— 执行(claude)
ACK(done): MALP 协议资产已完整铺设；agent-collab/ 四件套与 scripts/templates/questions/answers 齐全，验收断言通过、malp status 退出码 0 —— 执行(claude)
审查结论(通过): 复验 bash agent-collab/scripts/malp status 退出码 0 属实，agent-collab/ 协议资产完整 —— 监督(claude)

### 2. 追加 MALP 注入段到 AGENTS.md 与 CLAUDE.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 在 AGENTS.md 与 CLAUDE.md 尾部追加 MALP malp/v1 注入段（含 R1-R10 与主从集成适配条款），并追加主控协议声明（OpenLogos 主控，MALP 为实现引擎）；已存在则校验完整性。
- 验收: grep -q '<!-- MALP malp/v1 -->' AGENTS.md && grep -q '<!-- /MALP malp/v1 -->' AGENTS.md && grep -q '主控协议声明' AGENTS.md && grep -q '<!-- MALP malp/v1 -->' CLAUDE.md && grep -q '<!-- /MALP malp/v1 -->' CLAUDE.md && grep -q '主控协议声明' CLAUDE.md。
- 优先级: P0
- 依赖: #1
- 里程碑: M1
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797250816
ACK(done): AGENTS.md 与 CLAUDE.md 均已含 MALP malp/v1 注入段与主控协议声明；grep 验证通过 —— 执行(claude)
审查结论(通过): 复验 grep 验证通过，注入段与主控协议声明完整 —— 监督(claude)

### 3. 写入 .gitignore 四行反向规则
- 派单: 监督(claude)
- 预算档: S
- 任务书: 在 .gitignore 的 OpenLogos 托管区块之外写入四行反向规则：agent-collab/*、!agent-collab/ARCHIVE.md、!agent-collab/scripts/、!agent-collab/templates/；写入前须 operator 确认。
- 验收: .gitignore 中存在上述四行且位于 # <<< openlogos managed <<< 之后或 # >>> openlogos managed >>> 之前；git check-ignore -v agent-collab/ARCHIVE.md 与 agent-collab/scripts/malp 返回空，git check-ignore -v agent-collab/TASKS.md 返回非空。
- 优先级: P0
- 依赖: #1
- 里程碑: M1
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797251396
ACK(done): .gitignore 已写入四行反向规则，位于 OpenLogos 托管区块之外；git check-ignore 验证 ARCHIVE.md/scripts/templates 不被忽略、TASKS.md/NOTIFY.md 被忽略 —— 执行(claude)
审查结论(通过): 复验 git check-ignore 输出与规则位置均正确 —— 监督(claude)

### 4. 产出 Phase 1 需求文档 core-01-requirements.md
- 派单: 监督(claude)
- 预算档: M
- 任务书: 前置：operator 已批准 OpenLogos plan gate（openlogos status 显示 plan_approved=true）。按 OpenLogos prd-writer Skill 步骤，产出 deltas/prd/1-product-requirements/core-01-requirements.md，含产品定位、目标用户、痛点（P01/P02…）、场景总览、核心场景 S01-S04 的 GIVEN/WHEN/THEN 验收条件。
- 验收: 文件 deltas/prd/1-product-requirements/core-01-requirements.md 存在且非空；cd /home/kyle/learnharness-note-plugin && openlogos change-lint 通过；文件内可 grep 到 S01、S02、S03、S04 与 GIVEN/WHEN/THEN 或其中文等价表述。
- 优先级: P0
- 里程碑: M1
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797251837
ACK(done): deltas/prd/1-product-requirements/core-01-requirements.md 已产出；文件非空、openlogos change-lint 通过、可 grep 到 S01-S04 与 GIVEN/WHEN/THEN —— 执行(claude)
审查结论(通过): 复验 change-lint exit 0，文件含产品定位、痛点 P01-P03、场景 S01-S04 及完整 GWT 验收条件 —— 监督(claude)

### 5. 产出功能规格文档 core-02-feature-specs.md
- 派单: 监督(claude)
- 预算档: M
- 任务书: 按 OpenLogos product-designer Skill 步骤，基于 core-01-requirements.md 产出 deltas/prd/2-product-design/1-feature-specs/core-02-feature-specs.md，覆盖 S01-S04 的功能点、输入输出、异常与边界。
- 验收: 文件 deltas/prd/2-product-design/1-feature-specs/core-02-feature-specs.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 S01、S02、S03、S04 每个场景至少一次。
- 优先级: P0
- 依赖: #4
- 里程碑: M2
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252379
ACK(done): deltas/prd/2-product-design/1-feature-specs/core-02-feature-specs.md 已产出；文件非空、change-lint 通过、覆盖 S01-S04 功能点/输入/输出/异常边界 —— 执行(claude)
审查结论(通过): 复验文件含 S01-S04 四场景完整功能规格与异常边界表，change-lint 通过 —— 监督(claude)

### 6. 产出低保真页面原型 core-03-prototype.html
- 派单: 监督(claude)
- 预算档: M
- 任务书: 按 OpenLogos product-designer / ui-ux-pro-max Skill 步骤，基于 core-02-feature-specs.md 产出 deltas/prd/2-product-design/2-page-design/core-03-prototype.html，覆盖笔记主窗口信息架构与 S01-S04 关键流程。
- 验收: 文件 deltas/prd/2-product-design/2-page-design/core-03-prototype.html 存在且为合法 HTML（python3 -c "from html.parser import HTMLParser; HTMLParser().feed(open('deltas/prd/2-product-design/2-page-design/core-03-prototype.html').read())" 不抛异常）；openlogos change-lint 通过；文件内可 grep 到 S01、S02、S03、S04 每个场景至少一次。
- 优先级: P0
- 依赖: #5
- 里程碑: M2
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252474
ACK(done): core-03-prototype.html 已产出；HTML 经 Python HTMLParser 解析无异常、change-lint 通过、文件内可 grep 到 S01-S04 各至少一次 —— 执行(claude)
审查结论(通过): 复验 HTML 合法、含 S01-S04 场景标注、覆盖主窗口信息架构与核心操作入口 —— 监督(claude)

### 7. 产出技术架构文档 core-04-architecture.md
- 派单: 监督(claude)
- 预算档: M
- 任务书: 按 OpenLogos architecture-designer Skill 步骤，基于 core-01-requirements.md 产出 deltas/prd/3-technical-plan/1-architecture/core-04-architecture.md，含技术选型、模块划分、数据模型与接口约定。
- 验收: 文件 deltas/prd/3-technical-plan/1-architecture/core-04-architecture.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 S01、S02、S03、S04。
- 优先级: P0
- 依赖: #4
- 里程碑: M2
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252552
ACK(done): core-04-architecture.md 已产出；文件非空、change-lint 通过、含 Tauri 技术选型/模块划分/数据模型/Tauri Commands 接口/非功能设计、可 grep 到 S01-S04 —— 执行(claude)
审查结论(通过): 复验文档覆盖技术选型理由、模块图、数据模型、Command 接口与非功能约束，S01-S04 均有对应 —— 监督(claude)

### 8. 产出 S01 创建笔记场景时序图 core-S01-create-note.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 按 OpenLogos scenario-architect Skill 步骤，基于 core-04-architecture.md 与 core-02-feature-specs.md 产出 deltas/prd/3-technical-plan/2-scenario-implementation/core-S01-create-note.md，含 Mermaid 时序图与 GIVEN/WHEN/THEN 验收。
- 验收: 文件 deltas/prd/3-technical-plan/2-scenario-implementation/core-S01-create-note.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 ```mermaid 与 S01。
- 优先级: P1
- 依赖: #5, #7
- 里程碑: M3
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252630
ACK(done): core-S01-create-note.md 已产出；文件非空、含 Mermaid 时序图、场景目标/参与者/前后置/步骤说明/异常边界/追溯齐全，可 grep 到 S01 —— 执行(claude)
审查结论(通过): 复验文档结构符合 canonical 场景模板，时序图含用户/前端/Rust/存储四参与者，S01 可追溯 —— 监督(claude)

### 9. 产出 S02 编辑保存笔记场景时序图 core-S02-edit-note.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 按 OpenLogos scenario-architect Skill 步骤，基于 core-04-architecture.md 与 core-02-feature-specs.md 产出 deltas/prd/3-technical-plan/2-scenario-implementation/core-S02-edit-note.md，含 Mermaid 时序图与 GIVEN/WHEN/THEN 验收。
- 验收: 文件 deltas/prd/3-technical-plan/2-scenario-implementation/core-S02-edit-note.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 ```mermaid 与 S02。
- 优先级: P1
- 依赖: #5, #7
- 里程碑: M3
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252694
ACK(done): core-S02-edit-note.md 已产出；文件非空、含 Mermaid 时序图、覆盖手动/自动保存分支与异常边界，可 grep 到 S02 —— 执行(claude)
审查结论(通过): 复验文档含完整时序图、步骤说明、异常边界与追溯，S02 可追溯 —— 监督(claude)

### 10. 产出 S03 按标签浏览笔记场景时序图 core-S03-browse-notes.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 按 OpenLogos scenario-architect Skill 步骤，基于 core-04-architecture.md 与 core-02-feature-specs.md 产出 deltas/prd/3-technical-plan/2-scenario-implementation/core-S03-browse-notes.md，含 Mermaid 时序图与 GIVEN/WHEN/THEN 验收。
- 验收: 文件 deltas/prd/3-technical-plan/2-scenario-implementation/core-S03-browse-notes.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 ```mermaid 与 S03。
- 优先级: P1
- 依赖: #5, #7
- 里程碑: M3
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252694
ACK(done): core-S03-browse-notes.md 已产出；文件非空、含 Mermaid 时序图、覆盖标签筛选/清除/空态，可 grep 到 S03 —— 执行(claude)
审查结论(通过): 复验文档含标签索引构建、筛选与清除流程，S03 可追溯 —— 监督(claude)

### 11. 产出 S04 删除笔记场景时序图 core-S04-delete-note.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 按 OpenLogos scenario-architect Skill 步骤，基于 core-04-architecture.md 与 core-02-feature-specs.md 产出 deltas/prd/3-technical-plan/2-scenario-implementation/core-S04-delete-note.md，含 Mermaid 时序图与 GIVEN/WHEN/THEN 验收。
- 验收: 文件 deltas/prd/3-technical-plan/2-scenario-implementation/core-S04-delete-note.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 ```mermaid 与 S04。
- 优先级: P1
- 依赖: #5, #7
- 里程碑: M3
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252694
ACK(done): core-S04-delete-note.md 已产出；文件非空、含 Mermaid 时序图、覆盖确认删除/取消/存储失败，可 grep 到 S04 —— 执行(claude)
审查结论(通过): 复验文档含确认对话框分支与删除后列表刷新，S04 可追溯 —— 监督(claude)

### 12. 产出部署方案与 smoke 策略 core-05-deployment.md
- 派单: 监督(claude)
- 预算档: M
- 任务书: 按 OpenLogos deployment-designer Skill 步骤，基于 S01-S04 场景产出 deltas/prd/3-technical-plan/3-deployment/core-05-deployment.md，含部署流程、环境、回滚与 smoke 策略。
- 验收: 文件 deltas/prd/3-technical-plan/3-deployment/core-05-deployment.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 S01、S02、S03、S04 与 smoke。
- 优先级: P1
- 依赖: #8, #9, #10, #11
- 里程碑: M4
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252802
ACK(done): core-05-deployment.md 已产出；文件非空、含部署目标/流程/回滚/smoke 策略、change-lint 通过、可 grep 到 S01-S04 与 smoke —— 执行(claude)
审查结论(通过): 复验文档含三平台产物、构建命令、回滚预案与 5 条 smoke 用例，与 S01-S04 场景对应 —— 监督(claude)

### 13. 产出 S01 测试用例 core-S01-test-cases.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 按 OpenLogos test-writer Skill 步骤，基于 core-S01-create-note.md 产出 deltas/test/core-S01-test-cases.md，含 UT/ST 用例 ID、前置、步骤、期望结果。
- 验收: 文件 deltas/test/core-S01-test-cases.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 S01 与至少两个用例 ID（如 UT-S01 或 ST-S01）。
- 优先级: P1
- 依赖: #8
- 里程碑: M4
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252879
ACK(done): core-S01-test-cases.md 已产出；文件非空、含 UT-S01-01/02/03 与 ST-S01-01/02、OpenLogos reporter 示例，可 grep 到 S01 与多个用例 ID —— 执行(claude)
审查结论(通过): 复验文档含 3 条 UT 与 2 条 ST，用例 ID 规范、可追溯 S01 —— 监督(claude)

### 14. 产出 S02 测试用例 core-S02-test-cases.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 按 OpenLogos test-writer Skill 步骤，基于 core-S02-edit-note.md 产出 deltas/test/core-S02-test-cases.md，含 UT/ST 用例 ID、前置、步骤、期望结果。
- 验收: 文件 deltas/test/core-S02-test-cases.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 S02 与至少两个用例 ID（如 UT-S02 或 ST-S02）。
- 优先级: P1
- 依赖: #9
- 里程碑: M4
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252879
ACK(done): core-S02-test-cases.md 已产出；文件非空、含 UT-S02-01/02/03 与 ST-S02-01/02、含自动保存防抖用例，可 grep 到 S02 与多个用例 ID —— 执行(claude)
审查结论(通过): 复验文档覆盖手动保存、自动保存与空标题异常，用例 ID 规范 —— 监督(claude)

### 15. 产出 S03 测试用例 core-S03-test-cases.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 按 OpenLogos test-writer Skill 步骤，基于 core-S03-browse-notes.md 产出 deltas/test/core-S03-test-cases.md，含 UT/ST 用例 ID、前置、步骤、期望结果。
- 验收: 文件 deltas/test/core-S03-test-cases.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 S03 与至少两个用例 ID（如 UT-S03 或 ST-S03）。
- 优先级: P1
- 依赖: #10
- 里程碑: M4
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252879
ACK(done): core-S03-test-cases.md 已产出；文件非空、含 UT-S03-01/02/03 与 ST-S03-01/02/03、覆盖标签筛选/清除/空态，可 grep 到 S03 与多个用例 ID —— 执行(claude)
审查结论(通过): 复验文档覆盖单标签筛选、清除筛选与无匹配空态，用例 ID 规范 —— 监督(claude)

### 16. 产出 S04 测试用例 core-S04-test-cases.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 按 OpenLogos test-writer Skill 步骤，基于 core-S04-delete-note.md 产出 deltas/test/core-S04-test-cases.md，含 UT/ST 用例 ID、前置、步骤、期望结果。
- 验收: 文件 deltas/test/core-S04-test-cases.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 S04 与至少两个用例 ID（如 UT-S04 或 ST-S04）。
- 优先级: P1
- 依赖: #11
- 里程碑: M4
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252880
ACK(done): core-S04-test-cases.md 已产出；文件非空、含 UT-S04-01/02 与 ST-S04-01/02、覆盖确认删除/取消删除，可 grep 到 S04 与多个用例 ID —— 执行(claude)
审查结论(通过): 复验文档覆盖删除成功与取消分支，用例 ID 规范 —— 监督(claude)

### 17. 产出部署后 smoke 用例 core-smoke.md
- 派单: 监督(claude)
- 预算档: S
- 任务书: 基于 core-05-deployment.md 产出 deltas/test/smoke/core-smoke.md，含 smoke 场景、步骤、通过标准。
- 验收: 文件 deltas/test/smoke/core-smoke.md 存在且非空；openlogos change-lint 通过；文件内可 grep 到 smoke。
- 优先级: P1
- 依赖: #12
- 里程碑: M4
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内

CLAIM(执行(claude)): 1797252880
ACK(done): core-smoke.md 已产出；文件非空、含 SMOKE-core-01 至 SMOKE-core-05、覆盖安装启动与 S01-S04 主路径、含 OpenLogos reporter 示例，可 grep 到 smoke —— 执行(claude)
审查结论(通过): 复验文档覆盖三平台 smoke 目标、5 条用例、执行命令与失败处理 —— 监督(claude)

### 18. 更新 logos-project.yaml resource_index
- 派单: 监督(claude)
- 预算档: S
- 任务书: 将本变更新增的全部规格文档路径追加到 logos/logos-project.yaml 的 resource_index，确保覆盖 Phase 1 PRD、Phase 2 设计、Phase 3 架构/场景/部署、测试用例与 smoke。
- 验收: logos/logos-project.yaml 中 resource_index 包含新增 deltas 对应的目标 resources 路径（logos/resources/prd/1-product-requirements/core-01-requirements.md、2-product-design/1-feature-specs/core-02-feature-specs.md、2-product-design/2-page-design/core-03-prototype.html、3-technical-plan/1-architecture/core-04-architecture.md、3-technical-plan/2-scenario-implementation/core-S01-create-note.md、core-S02-edit-note.md、core-S03-browse-notes.md、core-S04-delete-note.md、3-technical-plan/3-deployment/core-05-deployment.md、test/core-S01-test-cases.md、core-S02-test-cases.md、core-S03-test-cases.md、core-S04-test-cases.md、test/smoke/core-smoke.md）；cd /home/kyle/learnharness-note-plugin && openlogos status 能索引到新资源且不报 missing。
- 优先级: P2
- 依赖: #6, #12, #13, #14, #15, #16, #17
- 里程碑: M5
- 依据: 提案 supplement-specs-malp 已授权，本条目在其范围内
CLAIM(执行(claude)): 1797253025
ACK(done): logos-project.yaml 已更新 resource_index，包含 14 条新增规格路径；scenario_counter.next_id 从 1 更新为 5；openlogos change-lint 通过 —— 执行(claude)
审查结论(通过): 复验 resource_index 覆盖 PRD、功能规格、页面原型、架构、四场景时序图、部署方案、四场景测试用例与 smoke 用例；scenario_counter 已对齐 S01-S04 —— 监督(claude)

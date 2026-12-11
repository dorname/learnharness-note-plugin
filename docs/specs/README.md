# 规格副本（迁移时快照）

本目录是 Notes 插件迁出 LearnHarness 主仓库时（2026-12-11，主仓库变更 `extract-notes-plugin`）带过来的设计规格，取自主仓库合并该变更之前的版本。此后插件在本仓库演进，这些文档不再自动跟随主仓库；改动插件时请同步更新这里，拿不准的地方以本仓库的实现与测试为准。

| 文件 | 内容 |
| --- | --- |
| `requirements.md` | 需求文档：产品背景、痛点 P01/P02、场景 S01/S02 与验收条件 S01-AC-01 ~ S01-AC-07、S02-AC-01 ~ S02-AC-08、约束与「不做」清单 |
| `feature-notes.md` | S01 功能规格：笔记库视图、多入口捕获、agent 代记、单次 AI 整理、数据模型与持久化、禁用语义 |
| `feature-community-release.md` | S02 功能规格：目录结构与一键命令、发布配置、打包器、合规自检、并存语义、发布材料、测试链路、测试策略 |
| `test-cases-notes.md` | S01 测试用例（UT-S01-01 ~ UT-S01-13、ST-S01-01 ~ ST-S01-09） |
| `test-cases-community-release.md` | S02 测试用例（UT-S02-01 ~ UT-S02-12、ST-S02-01 ~ ST-S02-05） |

## 与本仓库现状的已知差异

这些文档写于插件还在主仓库的 `plugins/notes/` 里的时候，下列内容已经不适用：

- **路径**：文中的 `plugins/notes/…` 对应本仓库的根目录。`logos/resources/…`、`tests/notes-*.test.*`、`tests/notes-build.ts` 与 `scripts/check-community-plugin.ts` 属于 LearnHarness 主仓库，联调回归仍在那里维护。
- **命令**：一键发布命令 `npm run plugins:release-community` 已由本仓库的 `npm run release`（构建 + 打包）取代，合规自检在主仓库执行。发布流程以本仓库根目录的 `RELEASE.md` 为准。
- **发布材料**：`community-README.md` 已成为本仓库的根 `README.md`；`RELEASE.md` 已按独立仓库的流程重写；`LICENSE` 是本仓库根目录的 AGPL-3.0-only 全文。
- **核心登记**：主仓库不再内置核心版 `notes`，`notes` 也不再是保留的核心插件 ID，「核心版与社区版二选一」不再是产品约定。安装用的插件 ID 仍是 `notes-community`，与源 manifest 的 `notes` 只差打包时改写的 `id`。
- **测试上报**：本仓库不是 OpenLogos 项目，`tests/reporter.cjs` 在这里运行时不落盘；被主仓库的联调测试运行时，它经 `OPENLOGOS_PROJECT_ROOT` 把结果写进主仓库的结果文件。
- **测试依赖**：界面测试用的 `linkedom` 在本仓库登记为开发依赖。

## 用例 ID

用例 ID（`UT-S01-xx`、`ST-S01-xx`、`UT-S02-xx`、`ST-S02-xx`）是测试代码与结果上报使用的编号。其中 UT-S01-01 ~ UT-S01-13 与 ST-S01-01 ~ ST-S01-05 由本仓库的 `tests/` 执行；其余（ST-S01-06 ~ ST-S01-09 与全部 S02 用例）需要真实的 LearnHarness 宿主，由主仓库的联调回归执行。

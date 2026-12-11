# Notes 发布清单

本文是 `notes-community`（LearnHarness 社区插件 Notes）的发布 runbook，供 operator 逐步照做。
本仓库既是插件源码，也是发布包对应源码的公开位置。GitHub Release 与上游目录的收录申请
需要 operator 用自己的账号执行。

- 插件 ID：`notes-community`（打包时由打包器把包内 manifest 的 `id` 从源 manifest 的
  `notes` 改写而来）
- 发布配置：`community-release.json`
- 根 `README.md`：应用内 Browse 详情页展示的那一份（英文、零图片）
- 源码仓库：[dorname/learnharness-note-plugin](https://github.com/dorname/learnharness-note-plugin)

本仓库只负责测试、构建与打包。合规自检用的是 LearnHarness 宿主的真实解析器，要在宿主
仓库里跑（见「合规自检」）；插件源码不在宿主仓库里维护，宿主仓库只做这一步联调。

## 发布前检查

1. **版本号三处一致**：`manifest.json`、`package.json`、`package-lock.json` 的
   `version` 必须是同一个值。三处任一不同，包内 manifest 与 listing 的版本就会对不上。
2. **宿主基线一致**：`manifest.json` 的 `minAppVersion`（当前 `0.8.0`）是本发布面向的
   最低 LearnHarness 版本。合规自检缺省拿宿主仓库根 `package.json` 的 `version` 当作
   运行它的应用版本，`minAppVersion` 比它高会被「包内 manifest」一项拦下；要按别的版本
   自检，给自检命令加 `--app-version <版本>`。
3. **发布配置正确**：`community-release.json` 的 `id` 为 `notes-community`、
   `repository` 为 `dorname/learnharness-note-plugin`、`author` 填发布者、`tagPrefix`
   只允许空串或 `v`。`id` 不得与应用的核心插件 ID（`flashcards`、`coding-questions`、
   `drawing-pad`、`rich-code-blocks`）重名：宿主解析目录时遇到核心 ID 会整份拒绝。
4. **工作区干净**：先提交全部改动，再执行发布命令；工作区残留的未提交改动会让
   打包产物与仓库内容对不上。
5. **发布材料就位**：`README.md` 与 `RELEASE.md` 均存在且非空；README 为英文、零图片，
   仓库地址与发布配置一致。

## 跑测试

```sh
npm install
taskset -c 0-15 nice -n 19 npm test
```

`npm install` 只装一个开发依赖 `linkedom`（界面测试用的 DOM 实现）；插件本身、构建与
打包都不需要 `node_modules`。测试必须全部通过再继续。本仓库不是 OpenLogos 项目，测试
结果不会落盘到 `logos/`，只看 node:test 的输出。

## 生成发布材料

```sh
npm run release
```

它以 `&&` 串联两段，任一段非零退出即整体失败：

1. `node scripts/build.mjs` —— 构建插件产物到 `dist/`；
2. `node scripts/package-community.mjs` —— 打包并写出发布清单。

产物落在 `build/community/`（生成物，不入库）：

- `notes-community-<version>.zip` —— 发布归档；
- `release-manifest.json` —— 发布清单，含 `listing` 对象、`sha256`、`bytes` 与
  `files` 明细。

打包器写出的归档逐字节确定：同样的源码永远得到同样的字节与同样的 `sha256`。
`v0.1.0` 的归档是 98144 字节、`sha256` 为
`29cd4ced6fc3fdf0322f68935e16275681875be05a947ce02e59aa61f72bc7ab`；源码没改时重新
打包得到的就是这同一个包，可以此核对。

## 合规自检

自检脚本在宿主仓库里（`scripts/check-community-plugin.ts`），判据直接调用宿主的
`readCommunityPluginZip` / `parsePluginManifest` / `parseCommunityFeed`，保留的核心
ID 取宿主的 `core-plugins.json`。清单路径可以指向任何位置：

```sh
cd <LearnHarness 宿主仓库>
npx tsx scripts/check-community-plugin.ts <本仓库路径>/build/community/release-manifest.json
```

**必须 10 项全部 PASS、退出码为 0**，才可继续下一步；有任何一项 FAIL 就按文末的
「自检失败对照」排查，不要带着失败项发布。

## 提交并推送

1. 提交全部改动并推送到 `main`。
2. 记下 `main` 的 40 位小写十六进制提交 sha：Release 的 tag 指向它，
   `releases[].readme.commit` 也填它。

## 上传 Release

在公开仓库创建 Release：

- **tag**：取 `release-manifest.json` 里 `listing.releases[0].tag` 的值（即
  `tagPrefix` + 版本号），不要另起一个名字。
- **只上传一个资产**：只上传清单 `zip` 字段指明的那个文件
  （`notes-community-<version>.zip`）。打包器不会清理输出目录里的旧文件，若目录里
  还留着旧版本的 `notes-community-<旧版本>.zip`，**不要**一并上传。
- **不要使用自动生成的源码归档**作为 Release 资产：宿主按 `asset` 字段精确下载，
  源码归档不参与安装。
- **复核校验和**：上传后用 `sha256sum build/community/notes-community-<version>.zip`
  计算资产摘要，与清单里的 `sha256` 逐字比对，必须一致；GitHub 在 Release 页面
  报告的资产摘要 `sha256:…` 也应是同一个值。

命令行做法：

```sh
gh release create v<版本> build/community/notes-community-<版本>.zip \
  --target <提交 sha> --title "Notes v<版本>" --notes-file <发布说明文件>
```

## 提交 listing

收录由官网维护者完成，方式是在上游仓库开一个议题申请：

- 仓库：[amosblomqvist/learnharness](https://github.com/amosblomqvist/learnharness/issues)
- 标题：`Catalog listing: add Notes v<版本>`

议题正文要写全：插件 ID、源码仓库、一句话介绍与最低宿主版本、Release 链接，以及完整的
listing JSON。维护者验证发布包后把 listing 写进官网目录
`community-plugins.json`；在那之前，应用内 Browse 看不到本插件。可以直接套用下面的
正文，把尖括号占位和 listing JSON 换成实际内容：

```markdown
Plugin ID: notes-community
Source: https://github.com/dorname/learnharness-note-plugin
Please add Notes to the community catalog. It captures a note from a session, organizes notes in folders, and refines one note with the user's configured model. It requires LearnHarness 0.8.0 or newer. Notes stay on the user's machine; the optional **Refine with AI** action sends the text of that one note to the model provider configured in LearnHarness.
Release: https://github.com/dorname/learnharness-note-plugin/releases/tag/v<版本>

Listing entry for `community-plugins.json`:

（粘贴带 `readme` 的 listing JSON）

The README commit is the commit targeted by the `v<版本>` release tag. GitHub reports the attached asset digest as `sha256:<资产摘要>`.
```

### listing JSON 怎么取

从 `release-manifest.json` 里取 `listing` 对象。各字段的含义：

| 字段 | 含义 |
| --- | --- |
| `id` | 插件 ID，`notes-community`；不得与应用的核心插件 ID 重名 |
| `name` | 展示名，取自包内 manifest |
| `author` | 发布者，取自发布配置的 `author` |
| `description` | 插件简介，取自包内 manifest |
| `repository` | 源码仓库，`owner/repo` 形态 |
| `releases[].version` | 版本号，取自包内 manifest |
| `releases[].apiVersion` | 插件 API 版本，取自包内 manifest |
| `releases[].minAppVersion` | 最低宿主版本，取自包内 manifest |
| `releases[].publishedAt` | 发布时间，秒级 UTC（形如 `2026-01-31T09:00:00Z`） |
| `releases[].tag` | Release tag，等于版本号或 `v` + 版本号 |
| `releases[].asset` | Release 资产文件名，须与实际上传的文件名一致 |
| `releases[].sha256` | 资产摘要，64 位十六进制小写 |
| `releases[].readme` | 可选：应用内 Browse 展示的 README 来源（提交 sha 与路径） |

`readme` 决定应用内 Browse 的详情页展示哪一份 README。

它挂在 `releases` 数组里对应版本的那一项上（`releases[].readme`，与 `version`、
`sha256` 同级），**不是 `listing` 顶层的字段**——写错位置放在顶层，宿主会静默忽略、
不给任何提示，看起来「提交成功」但应用内拿不到 README。打包器生成的 `listing` 不含
这个字段，提交前要自己把它加到 `listing.releases[0]` 里。

- **填了 `releases[].readme`**：宿主按其中的提交 sha 与路径，从公开仓库拉取该提交
  下的文件，在 Browse 详情页下方原样展示；
- **不填**：宿主走过渡期的官网快照，本仓库的 README 不会原样出现在应用内。

因此建议填写，格式如下——注意 `readme` 写在 `releases` 数组的元素里：

```json
{
  "releases": [
    {
      "version": "<版本号>",
      "sha256": "<64 位小写十六进制摘要>",
      "readme": { "commit": "<40 位小写十六进制提交 sha>", "path": "README.md" }
    }
  ]
}
```

`commit` 必须是 40 位小写十六进制提交 sha；`path` 是公开仓库内的相对路径，根 README
即 `README.md`。

手工加入 `readme` 之后有三件事要注意：

1. **加在哪里**：编辑 `build/community/release-manifest.json`，把 `readme`
   加到 `listing.releases[0]` 里（与 `version`、`sha256` 同级）；如果是从清单里复制出
   `listing` JSON 去提交，就在同一位置加。
2. **怎么核对**：在宿主仓库重跑「合规自检」那条命令，应为 10 项 PASS。`commit` 不是
   40 位小写十六进制、或 `path` 不是仓库内的相对路径时，「listing 合法性」一项会 FAIL
   （Invalid README source）。但 `readme` 写在 `listing` 顶层时，自检同样 10 项 PASS、
   发现不了——写没写对层级要自己确认。
3. **何时会丢**：`release-manifest.json` 是打包器的生成物，重新运行 `npm run release`
   或单独重跑打包器都会把它整个重新生成，手工加的 `releases[].readme` 会静默丢失、
   没有任何提示。重新打包后要重新加一次。

## 发布后验证

收录生效后，在应用内走一遍完整流程：

1. **Browse**：按 **Settings → Community plugins → Community catalog → Browse**
   的路径打开目录，确认列表里出现该插件、详情页的安装动作是 `Install`。应用
   界面不展示校验和——宿主在安装时逐字比对下载到的归档与 listing 里的 `sha256`，
   不一致即拒绝安装，因此安装成功即说明校验和一致。详情页下方展示的 README 就是
   公开仓库的根 README（填了 `readme` 字段时）。
2. **安装并启用**：安装后启用插件，确认详情页显示 **Enabled**、没有报错。
3. **创建笔记**：在会话里捕获一条笔记，或在笔记库里新建一条，确认笔记出现在
   笔记库中。
4. **AI 整理**：对一条笔记执行一次 AI 整理，确认整理结果先在对照框里出现、确认后
   才写入正文。这一步需要事先在 LearnHarness 里配置好模型；没有配置模型时该动作
   只会提示不可用，不发请求也不改动笔记。

## 回滚

- 在公开仓库下架或删除该版本的 Release；
- 请官网维护者把 listing 回退到上一版本（或整条下架）；
- 已安装用户的本地数据不受影响：停用与卸载只移除插件的构建产物，用户自己的笔记与
  文件夹仍留在插件数据目录里，重新安装后原样可用。

## 自检失败对照

| 失败检查项 | 常见原因 | 处置 |
| --- | --- | --- |
| 清单结构 | 清单不是合法 JSON、`schemaVersion` 不是 1，或字段缺失/类型不对 | 删掉手改的清单，重新用 `npm run release` 生成 |
| ZIP 文件 | 归档缺失、字节数与清单 `bytes` 不符，或超过归档体积上限 | 重新打包；确认输出目录里的 ZIP 就是清单所指的那个 |
| 校验和 | 归档被改动过，或清单里的 `sha256` 与实际文件不符 | 以实际文件为准重新生成清单，不要手改摘要 |
| listing 合法性 | tag 与版本号不匹配、`publishedAt` 不是秒级 UTC、资产名不合法，或 ID 与核心插件 ID 重名 | 修正发布配置与版本号后重新打包；ID 重名只能换一个未被占用的 ID |
| ZIP 结构 | 包内成员与清单 `files` 明细不一致，或成员内容被改动 | 重新打包；不要手工往包里塞文件 |
| 包内 manifest | 包内 manifest 缺失、超过 32 KiB，或不满足宿主的解析规则 | 修正源 `manifest.json` 后重新构建打包 |
| manifest 与 release 一致 | 包内 manifest 的版本/API 版本/最低宿主版本与 listing 不一致 | 确认三处版本号一致后重新打包 |
| 入口文件 | manifest 声明的 `main` / `backend` / `styles` 在包内缺失或为空 | 检查构建产物是否完整，重新构建后再打包 |
| 仅 id 被改写 | 包内 manifest 除了 ID 之外还有字段与源 manifest 不同 | 打包器只改写 ID，出现该问题说明发布包被手工改动过，或源 manifest 在打包之后又被改动过；重新打包 |
| 尺寸上限 | 单个文件超过 16 MiB、累计超过 48 MiB，或包内成员过多 | 精简构建产物后重新打包 |

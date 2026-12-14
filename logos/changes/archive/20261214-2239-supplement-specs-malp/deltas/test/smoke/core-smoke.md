## ADDED — logos/resources/test/smoke/core-smoke.md（新文件，整文件）

# Notes 社区插件 — Smoke 测试用例

> 对应部署方案：core-05-deployment.md
> 执行时机：打包后的桌面应用发布前

## 一、Smoke 目标

验证 Notes 社区插件在各目标平台安装、启动后，核心场景主路径可正常运行。

## 二、测试环境

- Windows 11
- macOS 14
- Ubuntu 22.04

## 三、Smoke 用例

| ID | 名称 | 前置条件 | 操作步骤 | 通过标准 |
|----|------|---------|---------|---------|
| SMOKE-core-01 | 应用安装并启动 | 已下载对应平台产物 | 1) 安装应用<br>2) 启动应用 | 主窗口在 3 秒内加载，无崩溃 |
| SMOKE-core-02 | 创建笔记 | 应用已启动 | 1) 点击「新建笔记」<br>2) 输入标题与正文<br>3) 保存 | 列表中出现新笔记，状态栏显示已保存 |
| SMOKE-core-03 | 编辑保存 | 已存在一条笔记 | 1) 选中笔记<br>2) 修改正文<br>3) 保存 | 内容更新，列表时间刷新 |
| SMOKE-core-04 | 标签筛选 | 已存在多条带标签笔记 | 1) 点击标签 #工作 | 列表仅显示匹配笔记 |
| SMOKE-core-05 | 删除笔记 | 已存在一条笔记 | 1) 选中笔记<br>2) 点击删除并确认 | 笔记从列表消失 |

## 四、执行命令

```bash
# 各平台安装后，通过项目 smoke runner 执行
npm run smoke
```

## 五、失败处理

- 任一用例失败，禁止将当前 Release 标记为 `latest`；
- 记录失败日志到 `logos/resources/verify/smoke-results.jsonl`；
- 修复后重新打包并全量重跑 smoke。

## 六、OpenLogos Reporter

每条 smoke 用例执行后，向 `logos/resources/verify/smoke-results.jsonl` 写入一行：

```jsonl
{"test_id":"SMOKE-core-01","scenario_id":"S01","type":"smoke","status":"passed","timestamp":"2026-12-14T12:00:00Z","environment":"windows-11","evidence":"主窗口3秒内加载完成"}
```

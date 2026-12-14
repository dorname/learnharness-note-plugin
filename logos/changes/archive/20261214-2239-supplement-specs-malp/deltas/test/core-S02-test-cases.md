## ADDED — logos/resources/test/core-S02-test-cases.md（新文件，整文件）

# S02 编辑并保存笔记 — 测试用例

> 对应场景：core-S02-edit-note.md
> 对应需求：S02-AC-01、S02-AC-02、S02-EX-01

## 一、单元测试用例

| ID | 名称 | 前置条件 | 输入 | 期望结果 | 优先级 |
|----|------|---------|------|---------|--------|
| UT-S02-01 | update_note 更新成功 | 存储中已存在笔记 A | id=A.id, body="新增行动计划" | 返回更新后的 Note，updatedAt > 原 updatedAt，存储内容更新 | P0 |
| UT-S02-02 | update_note 拒绝空标题 | 同 UT-S02-01 | id=A.id, title="" | 返回错误「标题不能为空」，存储不变 | P0 |
| UT-S02-03 | auto_save 防抖触发 | 应用已加载笔记 A | 30 秒内连续输入 3 次 | 只触发 1 次写入，updatedAt 更新一次 | P1 |

## 二、场景测试用例

| ID | 名称 | 前置条件 | 操作步骤 | 期望结果 | 优先级 |
|----|------|---------|---------|---------|--------|
| ST-S02-01 | 手动保存编辑内容 | 已选中笔记 A | 1) 在正文追加「新增行动计划」<br>2) 按 Ctrl+S | 状态栏显示「已保存」；列表中笔记 A 更新时间刷新 | P0 |
| ST-S02-02 | 自动保存生效 | 已选中笔记 A | 1) 修改正文<br>2) 等待 30 秒 | 状态栏显示自动保存时间；存储内容已更新 | P1 |

## 三、OpenLogos Reporter

每条 ST 用例执行后，向 `logos/resources/verify/test-results.jsonl` 写入一行：

```jsonl
{"test_id":"ST-S02-01","scenario_id":"S02","type":"scenario","status":"passed","timestamp":"2026-12-14T12:00:00Z","evidence":"状态栏显示已保存且列表更新时间刷新"}
```

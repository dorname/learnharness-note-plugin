## ADDED — logos/resources/test/core-S04-test-cases.md（新文件，整文件）

# S04 删除笔记 — 测试用例

> 对应场景：core-S04-delete-note.md
> 对应需求：S04-AC-01、S04-EX-01

## 一、单元测试用例

| ID | 名称 | 前置条件 | 输入 | 期望结果 | 优先级 |
|----|------|---------|------|---------|--------|
| UT-S04-01 | delete_note 成功删除 | 存储中存在笔记 A | id=A.id | 返回 true，存储中无笔记 A | P0 |
| UT-S04-02 | delete_note 后标签计数更新 | 笔记 A 含 #工作 标签，另有 2 条 #工作 笔记 | id=A.id | #工作 标签计数从 3 变为 2 | P1 |

## 二、场景测试用例

| ID | 名称 | 前置条件 | 操作步骤 | 期望结果 | 优先级 |
|----|------|---------|---------|---------|--------|
| ST-S04-01 | 确认删除笔记 | 已选中笔记 A | 1) 点击删除<br>2) 确认删除 | 笔记 A 从列表消失；#工作 计数 -1；编辑器加载下一条笔记 | P0 |
| ST-S04-02 | 取消删除 | 已选中笔记 A | 1) 点击删除<br>2) 取消 | 笔记 A 保留；列表无变化 | P0 |

## 三、OpenLogos Reporter

每条 ST 用例执行后，向 `logos/resources/verify/test-results.jsonl` 写入一行：

```jsonl
{"test_id":"ST-S04-01","scenario_id":"S04","type":"scenario","status":"passed","timestamp":"2026-12-14T12:00:00Z","evidence":"笔记A从列表消失且标签计数减少"}
```

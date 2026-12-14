## ADDED — logos/resources/test/core-S01-test-cases.md（新文件，整文件）

# S01 创建笔记 — 测试用例

> 对应场景：core-S01-create-note.md
> 对应需求：S01-AC-01、S01-EX-01、S01-EX-02

## 一、单元测试用例

| ID | 名称 | 前置条件 | 输入 | 期望结果 | 优先级 |
|----|------|---------|------|---------|--------|
| UT-S01-01 | create_note 成功创建 | Rust 后端已初始化，存储可写 | title="会议纪要", body="讨论 Q1 roadmap", tags=["#工作"] | 返回 Note 对象，id/createdAt/updatedAt 非空，存储文件新增一条记录 | P0 |
| UT-S01-02 | create_note 拒绝空标题 | 同 UT-S01-01 | title="", body="内容", tags=[] | 返回错误「标题不能为空」，存储无新增 | P0 |
| UT-S01-03 | create_note 截断超长标题 | 同 UT-S01-01 | title=201 个字符 | 标题截断为 200 字符后落库 | P1 |

## 二、场景测试用例

| ID | 名称 | 前置条件 | 操作步骤 | 期望结果 | 优先级 |
|----|------|---------|---------|---------|--------|
| ST-S01-01 | 主窗口新建笔记并保存 | 应用已启动，位于主窗口 | 1) 点击「新建笔记」<br>2) 输入标题「会议纪要」、正文、标签 #工作<br>3) 点击保存 | 列表首位出现「会议纪要」；状态栏显示「已保存」；#工作 标签计数 +1 | P0 |
| ST-S01-02 | 新建空笔记不保存 | 应用已启动 | 1) 点击「新建笔记」<br>2) 不输入内容直接保存 | 提示「标题不能为空」；列表数量不变 | P0 |

## 三、OpenLogos Reporter

每条 ST 用例执行后，向 `logos/resources/verify/test-results.jsonl` 写入一行：

```jsonl
{"test_id":"ST-S01-01","scenario_id":"S01","type":"scenario","status":"passed","timestamp":"2026-12-14T12:00:00Z","evidence":"列表首位出现会议纪要且状态栏已保存"}
```

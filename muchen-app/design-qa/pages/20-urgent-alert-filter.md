# 20 数据预警-紧急筛选

## 验证状态

- fresh visual：`853 × 1845`，差异率 `0.024050934530447297`，通过严格 `< 0.03` 门禁。
- console/pageerror：`0`。
- `/app-api`：意外请求 `0`；精确路径审计覆盖 root、相似前缀、子路径与 query 伪装。
- 键盘：筛选、详情和返回均通过 `Enter` 与 `Space`，并通过 same-origin 断言。
- 回归：第 19 页 Vitest `9/9`，Playwright `5/5`。

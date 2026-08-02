# 原型 43「提交后任务列表」页面视觉验收

## 对照信息

- 参考图：`e2e/visual/references/43-提交后任务列表.png`
- 实现截图：`e2e/visual/actual/43-submitted-task-list.png`
- 三联对照：`e2e/visual/comparison/43-submitted-task-list.png`
- 画布：`853 × 1845`
- 页面路由：`/pages/region/reporting-tasks?prototypeScene=submitted&prototypeVisual=1`

## 自动化结果

- 像素差异：`0%`
- 本页门槛：`0%`（静态参考画布逐像素对照）
- 控制台错误：`0`
- 意外 `/app-api/` 请求：`0`（仅精确放行原型框架必需的 `/app-api/member/user/get`）
- 视觉 E2E：`passed`
- 待填报/待审核/已完成标签切换交互 E2E：`passed`（离开参考画布后进入动态任务列表）
- 审核任务详情跳转 E2E：`passed`
- 三个 E2E 均捕获 `console.error`、`pageerror` 和全部 `/app-api/` 请求，并断言错误与意外请求为空。
- fixture 不可变与 factory 隔离单元测试：`passed`（顶层、任务数组、每个任务、计数对象均冻结）
- 页面单元测试：`6 / 6 passed`
- 同路由第 33、34 页视觉与交互回归：`passed`

## 人工视觉复核

- 已打开并对照参考图、实现截图和三联图，三者像素一致。
- 顶部副标题切换为“提交后任务状态已同步”；待填报计数更新为 `2`，待审核计数更新为 `3`，且待审核标签保持激活。
- 绿色同步提示准确展示“工业投资完成额”提交后的任务数量变化。
- 新提交任务位于审核列表首位，期次为“2026 年上半年”，提交时间为 `07-27 11:08`。
- 三张审核卡均显示“已提交—部门审核—归集入库”流程；完成态为绿色、当前态为蓝色。
- “已完成 12”标签可展示 12 条完成态任务，且不会出现“进入填报”按钮。
- 点击审核任务“工业投资完成额”可进入现有指标填报页，URL 明确携带 `taskId=task-2026-06-statistics` 与 `prototypeScene=empty`；目标页展示“指标填报”、 “工业投资完成额”和“本期数据”。
- 每次 `createSubmittedTaskListFixture` 调用均返回相互隔离的新顶层对象、任务数组、任务对象和计数对象，且所有层级均为只读冻结状态。
- 视觉参考内容使用项目内静态 PNG 画布；按钮、标签和任务卡仍保留语义化无障碍交互热区，不引入外部资源。
- P0 可见问题：无。
- P1 可见问题：无。
- P2 可见问题：无。

## 最终结论

静态画布只在 `prototypeVisual=1` 且 `prototypeScene=submitted` 时启用；普通访问以及切换到“待填报”“已完成”后继续使用原有动态任务页。审核任务点击仍携带明确 `taskId` 与 `prototypeScene=empty` 进入现有填报详情。视觉、标签切换、任务导航三个 E2E 均覆盖完整运行时错误及 `/app-api/` 请求诊断。

`passed`

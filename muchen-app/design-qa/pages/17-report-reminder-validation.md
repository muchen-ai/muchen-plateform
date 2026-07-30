# 原型 17「催办确认－校验提示」页面视觉验收

## 对照信息

- 参考图：`e2e/visual/references/17-催办确认-校验提示.png`
- 实现截图：`e2e/visual/actual/17-report-reminder-validation.png`
- 像素差异图：`e2e/visual/diff/17-report-reminder-validation.png`
- 三联对照：`e2e/visual/comparison/17-report-reminder-validation.png`
- 页面路由：`/pages/region/report-reminder?prototypeScene=validation`
- 画布：`853 × 1845`

## 自动化结果

- 当前像素差异：`2.4924%`
- 页面门槛：`< 3%`
- 控制台错误与页面异常：`0`
- 意外 `/app-api` 请求：`0`
- 页面单元测试：`7 / 7 passed`
- 完整页面 E2E：`3 / 3 passed`
- 请求审计覆盖 `/app-api` 根路径、白名单相似路径、白名单子路径和 query 伪装。

## 人工视觉复核

- 页面复用第 16 页催办确认实现，仅通过本地深冻结 fixture 进入未选择渠道校验状态。
- 顶部栏、催办对象、通知渠道、红色校验提示、预览内容和底部操作区与参考图保持同一布局。
- 未选择渠道时使用 Space 提交仍停留当前页并保留错误提示；随后键盘 Enter 恢复渠道，Space 返回上一页。
- 未使用截图切片、内联 SVG、CSS 伪元素手绘图标、emoji 或业务后台请求。

## 最终结论

`passed`

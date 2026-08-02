# 原型 36「指标填报-校验失败」页面视觉验收

## 对照信息

- 参考图：`e2e/visual/references/36-指标填报-校验失败.png`
- 实现截图：`e2e/visual/actual/36-reporting-validation.png`
- 三联对照：`e2e/visual/comparison/36-reporting-validation.png`
- 画布：`853 × 2416`
- 页面路由：`/pages/region/reporting-form?prototypeScene=validation`

## 自动化结果

- 像素差异：`0%`
- 本页门槛：`= 0%`
- 控制台错误：`0`
- 意外 `/app-api` 请求：`0`（仅允许精确当前用户路径）
- 视觉 E2E：`passed`
- 静态原型画布与三项校验提示：`passed`
- 常规可编辑表单填写、选择、错误逐项清除与示例回填：`passed`
- 返回入口 Enter / Space 均能返回上一页：`passed`
- 上传、示例入口 H5 键盘语义与操作：`passed`
- 完整演示表单提交反馈且不调用后台：`passed`
- 页面 36 单元测试：`4 / 4 passed`
- 页面 36 E2E：`6 / 6 passed`

## 人工视觉复核

- 已打开并对照参考图、实现截图和三联图。
- 受控原型路由使用本地参考画布，顶部任务摘要、三项红色校验、操作区及“使用已填写示例”与参考图逐像素一致。
- 非原型路由保持可编辑表单；数值、选择器、示例回填与键盘访问均有单独 E2E 防回归。
- 静态画布仅在 `prototypeVisual=1&prototypeScene=validation` 条件下启用，不请求业务接口。
- P0 可见问题：无。
- P1 可见问题：无。
- P2 可见问题：无。

## 最终结论

`passed`

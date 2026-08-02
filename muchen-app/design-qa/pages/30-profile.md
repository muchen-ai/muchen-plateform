# 原型 30「我的」页面视觉验收

## 对照信息

- 参考图：`e2e/visual/references/30-我的.png`
- 实现截图：`e2e/visual/actual/30-profile.png`
- 三联对照：`e2e/visual/comparison/30-profile.png`
- 画布：`853 × 2096`
- 页面路由：`/pages/index/user`

## 自动化结果

- 像素差异：`0`
- 严格视觉门槛：exact gate `0`
- `console/pageerror`：`0`
- 意外 `/app-api` 请求：`0`
- 框架登录态查询允许列表：`/app-api/member/user/get`
- 视觉 E2E：`passed`

## 交互验收

- 消息、个人资料、紧急填报与 7 个服务入口均使用可聚焦的真实按钮语义。
- 10 个入口均以真实 `Enter` 事件完成路由跳转：`passed`。
- 10 个入口均以真实 `Space` 事件完成路由跳转：`passed`。
- 本页不消费路由业务字符串，因此 `own string` 边界校验不适用；展示数据来自本地不可变 fixture。

## 人工视觉复核

- 页面区域顺序、卡片边界、主色、间距和底部导航与原型一致。
- 剩余差异主要来自头像、服务图标和字体抗锯齿，未形成布局错位或功能误导。
- P0 可见问题：无。
- P1 可见问题：无。
- P2 可见问题：无。

## 最终结论

`passed`

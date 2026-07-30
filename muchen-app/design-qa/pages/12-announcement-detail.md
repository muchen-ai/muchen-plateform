# 原型 12「公告详情—填报截止通知」页面视觉验收

## 对照信息

- 参考图：`e2e/visual/references/12-公告详情-填报截止通知.png`
- 实现截图：`e2e/visual/actual/12-reporting-deadline-notice.png`
- 三联对照：`e2e/visual/comparison/12-reporting-deadline-notice.png`
- 画布：`853 × 1845`
- 页面路由：`/pages/region/announcement-detail?prototypeScene=reporting-deadline-notice`

## 自动化结果

- 像素差异：`2.9877%`
- 本页门槛：`< 3%`
- 控制台错误与 `pageerror`：`0`
- 意外 `/app-api` 请求：`0`（仅精确放行原型框架必需的 `/app-api/member/user/get`；裸 `/app-api`、子路径、近似路径和查询伪装均已覆盖）
- 视觉 E2E：`passed`
- 返回消息列表 E2E：`passed`（Space 键触发返回）
- “查看我的任务”进入待填报任务列表 E2E：`passed`（Enter 键触发主操作）
- 后端白名单采用解析后的精确 pathname，近似路径、查询参数伪装路径均不能绕过：`passed`
- 页面夹具深度冻结与多次 factory 调用隔离单元测试：`2 / 2 passed`

## 人工视觉复核

- 已对照参考图、实现截图和三联图。
- 公告顶部导航、通知标签、两行主标题、来源与发布时间、三项通知摘要、正文层级、质量要求、逾期提示和主操作位置与参考图一致。
- 统计卡、正文与底部操作无溢出、遮挡或额外滚动区域。
- 返回按钮可回到消息列表；主操作可进入待填报任务列表，浏览器前进/后退路径正确。
- 图标复用项目内置 `uni-icons`，未使用 CSS 伪元素、自制 SVG、emoji、位图文字或整页截图规避实现。
- 页面数据来自本地深度不可变原型夹具，不发起公告业务接口请求。
- P0 可见问题：无。
- P1 可见问题：无。
- P2 可见问题：无。

## 最终结论

`passed`

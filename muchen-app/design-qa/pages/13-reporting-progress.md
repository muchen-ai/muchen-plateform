# 原型 13「填报进度总览」页面视觉验收

## 对照信息

- 参考图：`e2e/visual/references/13-填报进度总览.png`
- 实现截图：`e2e/visual/actual/13-reporting-progress.png`
- 像素差异图：`e2e/visual/diff/13-reporting-progress.png`
- 三联对照：`e2e/visual/comparison/13-reporting-progress.png`
- 页面路由：`/pages/region/reporting-progress`
- 默认状态：`prototypeScene=reporting-progress`
- 画布：`853 × 1845`
- 密度归一化：无；参考图和实现截图尺寸一致。

## 自动化结果

- 当前像素差异：`2.8744%`
- 本页门槛：`< 3%`
- 控制台错误与页面异常：`0`
- 意外 `/app-api` 请求：`0`（仅精确放行原型框架必需的 `/app-api/member/user/get`）
- 页面单元测试：`4 / 4 passed`
- 完整页面 E2E：连续两轮 `6 / 6 passed`
- H5、微信小程序、App Plus：构建全部通过。

## 人工视觉复核

- 顶部返回栏、标题、副标题和“演示数据”标记与参考图的层级、尺寸和位置一致。
- 总体完成率环、三项填报统计、截止时间、部门进度列表及底部双操作区均与参考图保持同一构图。
- 页面使用本地深冻结夹具；筛选操作仅在本地切换正常/异常部门，不发起业务后台请求。
- 筛选、部门行、批量催办、查看我的填报和返回操作均由 Playwright 聚焦后真实发送 Enter/Space 验证，并导航到本地业务页面。
- 完成率环由 Canvas 绘制；其余图标复用项目现有图标字体和 `uni-icons`，未使用参考图、base64、截图切片、自制 SVG 或 emoji。
- 视觉 E2E 同时审计 `console`、`pageerror` 和所有 `/app-api` 请求，结果均为零异常；审计回归覆盖 `/app-api` 根路径、白名单相似路径、白名单子路径和查询参数伪装。

## 未关闭项

- 无。

## 最终结论

`passed`

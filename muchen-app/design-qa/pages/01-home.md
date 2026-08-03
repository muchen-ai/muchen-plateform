# 第 01 页：首页

- 视觉真值：`static/region/home-prototype-01-porcelain-cerulean.png`（同步至 `e2e/visual/references/01-首页.png`）
- 实现截图：`e2e/visual/actual/01-home.png`
- 并列对比：`e2e/visual/comparison/01-home.png`
- 像素差异：`e2e/visual/diff/01-home.png`
- 机器结果：`e2e/visual/results/01-home.json`
- 路由：`/pages/index/index`
- 场景：`prototypeScene=home`
- 源图与实现尺寸：`854 × 1842`
- 页面数据：每次调用都返回全新、深度冻结的本地 fixture；当前展示使用已确认的“瓷白 + 青蓝”首页视觉稿，页面本身不依赖业务后端。

## 对比结果

- 新鲜 Chrome/Playwright 全页对比结果为 `diffPixelRatio = 0`，满足交付门槛 `< 3%`。
- `referenceSize = actualSize = [854, 1842]`。
- `console/pageerror = []`。
- `unexpectedBackendRequests = []`；仅精确框架路径 `/app-api/member/user/get` 被允许，根路径、相似后缀、子路径和其他 `/app-api` 请求均会被拒绝。
- 全页与视觉真值完全一致；并列对比图已确认顶部留白、青蓝主按钮、浅灰蓝卡面及底部导航均一致。真实 `430 × 932` 手机宽度另行验证画布缩放、触屏命中区与固定底部导航。

## 交互与请求边界

- 28 个可见入口都具有 `role="button"`、`tabindex="0"`和可读名称。
- 每个入口均通过真实 `Enter` 和 `Space` 键盘事件验证，两种键共执行 56 次同源导航。
- 每个 action 保留独立的 own string，统一经过本地 `openEntry` 路由边界，不使用模拟点击或共享的空目标。
- 所有命中区均有显式坐标；缺失命中区会立即抛出错误，不会降级为不可见的默认目标。
- 真实手机状态保留固定底部导航；视觉对比场景隐藏该运行时层，避免影响参考图的整页像素对比。

## TDD 与迭代记录

1. RED：新增“瓷白 + 青蓝”视觉素材断言时，页面仍引用旧的深色视觉稿，测试失败。
2. GREEN：替换为已确认的浅色整页视觉画布，并按新画布比例重定位 28 个可访问命中区。
3. 修复：旧画布高度为 `2601`，新画布为 `1842`；同步更新视觉门禁、手机尺寸断言与 manifest，避免缩放后热区漂移。
4. 交互 Playwright 已通过请求审计、全部 28 个入口的 Enter/Space 验证，以及真实手机触屏与固定导航验证。

## 当前结论

- [x] 页面尺寸严格为 `854 × 1842`。
- [x] 本地不可变数据、键盘/触屏语义、同源路由和请求边界已验证。
- [x] 控制台、pageerror 和非预期后端请求为零。
- [x] 全页像素差异为 `0`，低于 `< 3%`。

final result: passed

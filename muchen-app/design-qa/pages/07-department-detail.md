# 原型 07「部门详情—市统计局」页面视觉验收

## 对照信息

- 参考图：`e2e/visual/references/07-部门详情-市统计局.png`
- 实现截图：`e2e/visual/actual/07-statistics-department.png`
- 差异图：`e2e/visual/diff/07-statistics-department.png`
- 三联对照：`e2e/visual/comparison/07-statistics-department.png`
- 结构化结果：`e2e/visual/results/07-statistics-department.json`
- 视口与截图尺寸：`853 × 1935`
- 浏览器像素密度：`1`
- 页面路由：`/pages/region/department-detail?prototypeScene=statistics-bureau`

## TDD 记录

- RED 单元测试：先验证本地不可变 fixture、页面结构、禁止的视觉捷径和登录保护边界。
- RED 视觉/交互 E2E：先验证参考图尺寸、四个子分类、五条更新、返回和键盘交互。
- GREEN 单元测试：`5 / 5 passed`。
- GREEN 视觉/交互 E2E：`4 / 4 passed`。

## 自动化结果

- 像素差异：`2.8427%`
- 本页门槛：`< 3%`
- 控制台错误与 `pageerror`：`0`
- 意外 `/app-api/` 请求：`0`（仅精确放行原型框架必需的 `/app-api/member/user/get`）
- 参考图尺寸：`853 × 1935`
- 实现图尺寸：`853 × 1935`
- 最终视觉结果：`passed`
- 子分类和最近更新的点击、键盘操作及本地反馈：`passed`
- 订阅按钮的 `Enter` / `Space` 单次触发：`passed`
- 返回按钮的 `Space` 操作与浏览器历史：`passed`
- 损坏 URI、继承属性及超长路由参数安全回退：`passed`
- 嵌套在查询参数内的 `/app-api/` 文本不会绕过 pathname 审计：`passed`
- fixture 新实例隔离、顶层/数组/子对象冻结：`passed`

## 人工视觉复核

- 已对照参考图、实现截图、差异图与三联图。
- 顶部部门标题、画像卡、三项摘要、四个子分类、五条最近更新和联络信息的顺序、尺寸与间距符合参考图。
- 页面只使用项目已有 `uni-icons`、`cicon` 和组件布局；未增加参考图裁切、截图背景、SVG、emoji 或 CSS 手绘图标。
- 页面只读取本地深冻结 fixture；运行期间未触发业务后端请求。
- 分类、指标、订阅和返回均提供边界明确的本地演示交互，不改变后端状态。
- P0 可见问题：无。
- P1 可见问题：无。
- P2 可见问题：项目内置图标与参考图的少量轮廓差异已记录，不影响信息识别和交付验收。

## 像素收敛记录

- 首版完整实现：`3.4644%`
- 布局、字体与图标尺寸收敛：`3.2500%`
- 字重、位置与抗锯齿收敛：`3.0511%`
- 最终画像、摘要、列表和状态标签收敛：`2.8427%`

## 最终结论

`passed`

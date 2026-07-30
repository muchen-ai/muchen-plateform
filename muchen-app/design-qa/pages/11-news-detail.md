# 原型 11「资讯详情」页面视觉验收

## 对照信息

- 参考图：`e2e/visual/references/11-资讯详情.png`
- 实现截图：`e2e/visual/actual/11-news-detail.png`
- 像素差异图：`e2e/visual/diff/11-news-detail.png`
- 三联对照：`e2e/visual/comparison/11-news-detail.png`
- 页面路由：`/pages/region/news-detail`
- 默认状态：`prototypeScene=economic-news`
- 画布：`853 × 2000`
- 密度归一化：无；参考图和实现截图尺寸一致。

## 自动化结果

- 当前像素差异：`2.8426%`
- 本页门槛：`≤ 2.9%`
- 控制台错误：`0`
- 意外 `/app-api` 请求：`0`（仅精确放行原型框架必需的 `/app-api/member/user/get`）
- 页面单元测试：`16 / 16 passed`（覆盖默认文章、全部五条普通新闻映射、继承键与未知 ID 安全回退、页面到夹具的原始 route option 传递，以及 `2.9%` 自动化门槛）
- 完整页面 E2E：`3 / 3 passed`（视觉对照、Enter/Space 返回、新闻列表选文联动；连续两次独立复跑结果一致）
- 视觉 E2E：`passed`（连续两次均为 `0.028426143024618992 ≤ 0.029`）

## 人工视觉复核

- 顶部返回栏、栏目标签、两行标题、来源与日期、文章配图、正文、重点任务、强调语、结语和演示声明的构图与参考图一致。
- 配图使用独立运行时资产 `static/regional/news-detail-hero.webp`；资产为 `780 × 451` 的完整不透明矩形工业机器人照片，不烘焙白色圆角，也不包含标题、标签或正文等页面 UI；页面圆角仅由 CSS 裁切。
- 默认无 `newsId` 时展示第 11 页参考文章；由新闻列表进入时读取 `newsId` 和 `prototypeScene`，六条资讯分别返回独立标题、来源、日期和正文，不复用同一篇文章。
- 返回控件支持触屏、Enter 和 Space，具备 `button` 语义、键盘焦点顺序与可见焦点环。
- 图标全部复用 `uni-icons`，未使用自制 SVG、emoji、CSS 伪元素手绘图标或文字字形代替图标。
- 页面使用本地不可变夹具，不发起业务后台请求。
- 运行时请求审计仅按 URL `pathname` 判断，只有精确的 `/app-api/member/user/get` 被允许；裸 `/app-api` 根路径、相似路径、子路径和 query 夹带均有回归覆盖。
- 配图门禁读取整张解码图片，校验原始尺寸、全图 alpha 和四个角点，防止透明像素或白色烘焙圆角回归。

## 未关闭项

- 无。

## 最终结论

`passed`

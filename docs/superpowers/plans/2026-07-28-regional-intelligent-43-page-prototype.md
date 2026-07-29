# 区域智能问数 43 页高清原型一比一还原 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有 `muchen-app` uni-app 脚手架中完整实现《高清原型图.zip》的 43 个页面和页面状态，以确定性 Mock 数据形成可点击业务闭环，并让每一页独立通过 E2E 交互测试和原型视觉对比。

**Architecture:** 继续复用现有 `s-*`、`su-*`、`uni-ui`、Pinia、路由和底部导航，不引入第二套 UI 框架。页面数据统一来自前端 Mock Gateway，页面不直接访问后台；填报、催办、预警处置、OCR 回填和 AI 对话状态存放在区域业务 Store 中，保证跨页面交互闭环。原型 PNG 是唯一视觉真值，Playwright 在 853px 标准画布捕获实现截图并生成原型、实现、差异三联图，人工和机器两道门禁均通过后才能提交该页面。

**Tech Stack:** Vue 3、uni-app、Pinia、现有 `s-* / su-* / uni-ui`、Vitest、Playwright、PNGJS、Pixelmatch、pnpm。

---

## 1. 范围锁定

### 本次必须完成

- 43 个原型页面和页面状态全部实现，编号必须连续为 `01–43`。
- 页面间入口、返回、搜索、筛选、Tab、弹窗、表单、OCR 校对、提交、催办、预警处置、AI 追问和依据查看能够闭环。
- 使用与原型一致的确定性 Mock 数据；刷新后仍能恢复当前演示状态。
- 每完成一个页面立即执行：单元测试、H5 构建、该页 E2E、同尺寸视觉对比、浏览器人工验收、独立 Git 提交。
- H5 是自动化视觉验收基准；每个阶段结束后补充微信小程序和 App Plus 构建验证。

### 本次明确不做

- 不连接 Spring、NestJS、WeKnora、Langflow、MCP、Text2SQL、OCR 服务或真实大模型。
- 不新增数据库、后端接口、身份体系、组织体系和服务端权限。
- 不开发原型中没有出现的注册、审批配置、后台管理、数据导入、导出或分享能力。
- 不重构 `sheep/` 脚手架内核；只在现有扩展点接入区域业务。
- 不用整页截图充当页面背景，不用 emoji、文本符号、CSS 图形或临时占位图冒充原型资产。
- 不以“风格相近”“功能可用”代替一比一视觉验收。

## 2. 视觉真值与完成定义

### 原型真值

- 原始压缩包：`/Users/mac/Downloads/高清原型图.zip`
- 目标仓库：`/Users/mac/myworkspace/区域智能问数/muchen-plateform-mobile`
- 客户端目录：`/Users/mac/myworkspace/区域智能问数/muchen-plateform-mobile/muchen-app`
- 原型统一宽度：`853px`
- 原型数量：`43`
- 参考文件落点：`muchen-app/e2e/visual/references/01-*.png` 至 `43-*.png`
- 尺寸清单落点：`muchen-app/e2e/visual/prototype-manifest.json`

### 单页完成定义

每个页面同时满足以下条件才可标记完成：

1. 对应原型 PNG、页面路由或可复现状态、Mock 场景、E2E 用例、QA 报告均存在。
2. 从真实入口点击可进入该页面或状态，不仅能通过测试参数直接打开。
3. 页面中的主按钮、Tab、筛选、返回、弹窗和表单操作与原型一致。
4. 页面文案、数据、顺序、图标、图片、字体层级、边距、圆角、边框、阴影、渐变和底部导航与原型一致。
5. 实现截图和原型截图使用相同宽度、相同状态、相同滚动位置进行比较。
6. Pixelmatch 默认可见差异比例目标不高于 `0.5%`；对于仅有扁平 PNG、缺少原始字体与图标源文件的页面，经客户逐页确认后允许该页采用不高于 `5%` 的可实施阈值。任何 P0、P1、P2 可见问题即使低于阈值仍不得通过。
7. 浏览器控制台没有 error；页面没有意外后台请求；E2E 交互和视觉测试均通过。
8. 当前 manifest 记录的 `prototypeKey` 对应的 `muchen-app/design-qa/pages/${prototypeKey}.md` 最终结果为 `passed`。
9. 页面完成后立即产生一个 Conventional Commit，不把多个未验收页面混入同一提交。

## 3. 文件职责

### 参考与测试基础设施

- Create: `muchen-app/e2e/visual/prototype-manifest.json`
  - 保存 43 页编号、中文名称、参考图、路由、场景、宽高、前置入口和预期下一页。
- Create: `muchen-app/e2e/visual/references/*.png`
  - 保存从压缩包原样提取的 43 张原型，禁止二次压缩。
- Create: `muchen-app/playwright.config.ts`
  - 固定 H5 地址、853px 视口、时区、截图目录和 webServer。
- Create: `muchen-app/e2e/helpers/prototype-page.ts`
  - 注入 Mock 场景、冻结时间、禁用动画、等待字体与图片加载、捕获页面根节点。
- Create: `muchen-app/e2e/helpers/visual-compare.ts`
  - 比较尺寸和像素，生成 reference / implementation / diff 三联图。
- Create: `muchen-app/e2e/visual/*.spec.ts`
  - 每个编号一个独立视觉用例，名称与原型编号一致。
- Create: `muchen-app/design-qa/pages/*.md`
  - 每页保存视觉差异、修复记录和最终结论。
- Modify: `muchen-app/design-qa.md`
  - 改为 43 页总账，只汇总已经通过的页面。
- Modify: `muchen-app/package.json`
  - 增加 Playwright、Pixelmatch、PNGJS 和视觉测试脚本。
- Modify: `muchen-app/.gitignore`
  - 忽略运行时截图、diff 和 Playwright 临时报告，保留参考原型与 QA Markdown。

### Mock 与状态

- Create: `muchen-app/region/mock/home.js`
- Create: `muchen-app/region/mock/data.js`
- Create: `muchen-app/region/mock/content.js`
- Create: `muchen-app/region/mock/reporting.js`
- Create: `muchen-app/region/mock/alerts.js`
- Create: `muchen-app/region/mock/ai.js`
- Create: `muchen-app/region/mock/profile.js`
- Create: `muchen-app/region/mock/session.js`
- Create: `muchen-app/region/mock/index.js`
  - 统一导出冻结的 Mock 数据工厂；页面不得散落硬编码演示数据。
- Create: `muchen-app/region/mock/gateway.js`
  - 以 Promise 形式提供页面查询和动作，禁止发起网络请求。
- Create: `muchen-app/region/shared/prototype-scenes.js`
  - 定义 43 页测试场景键，生产页面只使用真实交互产生状态。
- Modify: `muchen-app/sheep/store/region.js`
  - 保存期次、搜索条件、任务状态、表单草稿、OCR 校对结果、催办结果、预警处置和 AI 会话。
- Modify: `muchen-app/sheep/store/user.js`
  - 仅在 `MUCHEN_REGION_DATA_MODE=mock` 时加载现有 Store 结构兼容的演示用户，不创建第二套 Token 或会话存储。
- Modify: `muchen-app/.env`
  - 增加 `MUCHEN_REGION_DATA_MODE=mock`，保证本阶段手工预览和 E2E 不依赖后台。

### 共享视觉组件

只抽取至少在 3 个页面重复出现的结构，页面专属布局保留在页面内，避免过度抽象。

- Modify: `muchen-app/region/shared/page.scss`
  - 固定原型色板、字体、间距、圆角、阴影、分割线和安全区变量。
- Modify: `muchen-app/region/components/region-topbar.vue`
  - 实现原型通用品牌栏、城市、期次、消息入口。
- Modify: `muchen-app/region/components/region-detail-topbar.vue`
  - 实现详情页返回栏和标题。
- Create: `muchen-app/region/components/prototype-section-card.vue`
  - 复用列表卡片边界和标题区。
- Create: `muchen-app/region/components/prototype-filter-tabs.vue`
  - 复用原型的筛选 Tab。
- Create: `muchen-app/region/components/prototype-status-tag.vue`
  - 复用逾期、待填报、待审核、预警级别状态。
- Modify: `muchen-app/sheep/components/s-tabbar/s-tabbar.vue`
  - 仅调整与原型一致的图标、文案、尺寸和选中态，保留脚手架组件。
- Modify: `muchen-app/pages.json`
  - 注册全部页面路由和原型要求的导航样式。

## 4. 43 页开发顺序与交互闭环

顺序按“产生数据 → 管理进度 → 查询分析 → 风险处置 → 资讯依据 → AI 研判 → 首页汇总”安排。首页最后完成，因为它依赖其他业务域的完整 Mock 状态。

| 开发序号 | 原型 | 页面/状态 | 实现位置 | 必须验证的交互 | 提交信息 |
|---:|---:|---|---|---|---|
| 01 | 30 | 我的 | `pages/index/user.vue` | 消息、我的填报、退出等原型入口可点击 | `feat: match prototype 30 profile page` |
| 02 | 31 | 消息中心 | `pages/region/messages.vue` | 消息分类、消息点击 | `feat: match prototype 31 message center` |
| 03 | 32 | 消息中心-填报通知 | `pages/region/message-detail.vue` | 返回、进入对应填报任务 | `feat: match prototype 32 reporting notice` |
| 04 | 33 | 我的填报-待填报 | `pages/region/reporting-tasks.vue` | Tab 切换、进入填报 | `feat: match prototype 33 pending report tasks` |
| 05 | 34 | 我的填报-待审核 | `pages/region/reporting-tasks.vue` | 待审核 Tab、任务详情 | `feat: match prototype 34 pending review tasks` |
| 06 | 35 | 指标填报-空表单 | `pages/region/reporting-form.vue` | 输入、拍照识别、保存、提交 | `feat: match prototype 35 empty reporting form` |
| 07 | 36 | 指标填报-校验失败 | `pages/region/reporting-form.vue` | 空值提交后定位错误字段 | `feat: match prototype 36 reporting validation` |
| 08 | 37 | 指标填报-手工填写完成 | `pages/region/reporting-form.vue` | 手工完成、保存草稿、提交 | `feat: match prototype 37 completed manual report` |
| 09 | 38 | OCR拍照识别 | `pages/region/ocr-camera.vue` | 拍照/选择演示图片、开始识别 | `feat: match prototype 38 ocr capture` |
| 10 | 39 | OCR识别校对 | `pages/region/ocr-review.vue` | 识别项勾选、字段编辑 | `feat: match prototype 39 ocr review` |
| 11 | 40 | OCR人工修正完成 | `pages/region/ocr-review.vue` | 修正值、确认回填 | `feat: match prototype 40 corrected ocr result` |
| 12 | 41 | OCR回填后表单 | `pages/region/reporting-form.vue` | OCR 值回填、来源标识、提交 | `feat: match prototype 41 ocr filled report` |
| 13 | 42 | 提交成功 | `pages/region/report-success.vue` | 查看任务、返回首页 | `feat: match prototype 42 report success` |
| 14 | 43 | 提交后任务列表 | `pages/region/reporting-tasks.vue` | 已提交状态正确、不能重复提交 | `feat: match prototype 43 submitted task list` |
| 15 | 13 | 填报进度总览 | `pages/region/reporting-progress.vue` | 部门筛选、进入部门详情 | `feat: match prototype 13 reporting progress` |
| 16 | 14 | 部门填报详情 | `pages/region/reporting-department.vue` | 查看任务、选择部门 | `feat: match prototype 14 department reporting detail` |
| 17 | 15 | 部门填报详情-逾期筛选 | `pages/region/reporting-department.vue` | 逾期筛选、选择催办对象 | `feat: match prototype 15 overdue reporting filter` |
| 18 | 16 | 催办确认 | `pages/region/report-reminder.vue` | 选择渠道、填写内容、确认 | `feat: match prototype 16 reminder confirmation` |
| 19 | 17 | 催办确认-校验提示 | `pages/region/report-reminder.vue` | 缺失必填项时显示原型提示 | `feat: match prototype 17 reminder validation` |
| 20 | 18 | 催办成功 | `pages/region/reminder-success.vue` | 返回进度、查看催办结果 | `feat: match prototype 18 reminder success` |
| 21 | 02 | 全部数据-按板块 | `pages/region/indicators.vue` | 板块 Tab、搜索、进入板块 | `feat: match prototype 02 data by sector` |
| 22 | 03 | 全部数据-搜索结果 | `pages/region/indicators.vue` | 搜索命中、清空关键词、进入指标 | `feat: match prototype 03 data search results` |
| 23 | 04 | 全部数据-搜索空状态 | `pages/region/indicators.vue` | 无结果、清空搜索恢复列表 | `feat: match prototype 04 empty data search` |
| 24 | 05 | 全部数据-按部门 | `pages/region/indicators.vue` | 部门 Tab、进入部门 | `feat: match prototype 05 data by department` |
| 25 | 06 | 板块详情-经济态势 | `pages/region/sector-detail.vue` | 指标列表、趋势切换、进入指标 | `feat: match prototype 06 sector detail` |
| 26 | 07 | 部门详情-市统计局 | `pages/region/department-detail.vue` | 子分类、指标、填报进度入口 | `feat: match prototype 07 statistics department` |
| 27 | 08 | 部门子分类-宏观经济 | `pages/region/department-category.vue` | 分类筛选、指标点击 | `feat: match prototype 08 department category` |
| 28 | 09 | 指标详情-地区生产总值 | `pages/region/indicator-detail.vue` | 期次、趋势、来源、关联入口 | `feat: match prototype 09 indicator detail` |
| 29 | 19 | 数据预警总览 | `pages/region/alerts.vue` | 级别 Tab、进入预警 | `feat: match prototype 19 alert overview` |
| 30 | 20 | 数据预警-紧急筛选 | `pages/region/alerts.vue` | 紧急筛选、数量联动 | `feat: match prototype 20 urgent alert filter` |
| 31 | 21 | 数据预警详情 | `pages/region/alert-detail.vue` | 查看依据、进入处置回执 | `feat: match prototype 21 alert detail` |
| 32 | 22 | 预警处置回执 | `pages/region/alert-receipt.vue` | 填写处置、附件演示、提交 | `feat: match prototype 22 alert receipt` |
| 33 | 23 | 数据预警-处置后列表 | `pages/region/alerts.vue` | 已处置状态、列表数量更新 | `feat: match prototype 23 disposed alert list` |
| 34 | 10 | 新闻动态 | `pages/region/news.vue` | 分类、列表、点击资讯 | `feat: match prototype 10 news feed` |
| 35 | 11 | 资讯详情 | `pages/region/news-detail.vue` | 返回、正文滚动、来源展示 | `feat: match prototype 11 news detail` |
| 36 | 12 | 公告详情-填报截止通知 | `pages/region/announcement-detail.vue` | 返回、进入填报进度 | `feat: match prototype 12 reporting deadline notice` |
| 37 | 24 | AI问数首页 | `pages/region/ai-assistant.vue` | 推荐问题、输入、发送 | `feat: match prototype 24 ai assistant home` |
| 38 | 25 | AI指标分析回答 | `pages/region/ai-chat.vue` | 展开图表、追问、查看依据 | `feat: match prototype 25 ai indicator answer` |
| 39 | 26 | AI政策知识回答 | `pages/region/ai-chat.vue` | 政策回答、查看原文 | `feat: match prototype 26 ai policy answer` |
| 40 | 27 | AI二轮追问回答 | `pages/region/ai-chat.vue` | 保留上下文、展示二轮结果 | `feat: match prototype 27 ai follow up answer` |
| 41 | 28 | AI回答依据 | `pages/region/ai-sources.vue` | 指标/政策依据切换、打开依据 | `feat: match prototype 28 ai answer sources` |
| 42 | 29 | AI依据-政策原文详情 | `pages/region/policy-detail.vue` | 返回依据、正文锚点 | `feat: match prototype 29 policy source detail` |
| 43 | 01 | 首页 | `pages/index/index.vue` | 数据入口、资讯、进度、预警、AI、我的均可达 | `feat: match prototype 01 regional home` |

### prototypeKey 固定清单

E2E、截图、diff 和 QA 文件统一使用以下键，执行时不得临时改名：

```text
01-home
02-data-by-sector
03-data-search-results
04-data-search-empty
05-data-by-department
06-sector-detail
07-statistics-department
08-department-category
09-indicator-detail
10-news-feed
11-news-detail
12-reporting-deadline-notice
13-reporting-progress
14-department-reporting-detail
15-overdue-reporting-filter
16-reminder-confirmation
17-reminder-validation
18-reminder-success
19-alert-overview
20-urgent-alert-filter
21-alert-detail
22-alert-receipt
23-disposed-alert-list
24-ai-assistant-home
25-ai-indicator-answer
26-ai-policy-answer
27-ai-follow-up-answer
28-ai-answer-sources
29-policy-source-detail
30-profile
31-message-center
32-reporting-notice
33-pending-report-tasks
34-pending-review-tasks
35-empty-reporting-form
36-reporting-validation
37-completed-manual-report
38-ocr-capture
39-ocr-review
40-corrected-ocr-result
41-ocr-filled-report
42-report-success
43-submitted-task-list
```

## 5. Task 0：锁定 43 张参考原型

**Files:**

- Create: `muchen-app/e2e/visual/references/*.png`
- Create: `muchen-app/e2e/visual/prototype-manifest.json`
- Create: `muchen-app/region/shared/prototype-manifest.spec.js`

- [ ] **Step 1: 原样解压参考图**

从 `/Users/mac/Downloads/高清原型图.zip` 提取非 `__MACOSX` 文件到 `muchen-app/e2e/visual/references/`，保持编号和中文文件名，不重新导出 PNG。

- [ ] **Step 2: 创建清单校验测试**

测试必须验证：

```js
expect(manifest).toHaveLength(43);
expect(manifest.map((item) => item.id)).toEqual(
  Array.from({ length: 43 }, (_, index) => String(index + 1).padStart(2, '0')),
);
expect(new Set(manifest.map((item) => item.reference))).toHaveSize(43);
expect(manifest.every((item) => item.width === 853)).toBe(true);
expect(manifest.every((item) => existsSync(resolve(referenceRoot, item.reference)))).toBe(true);
```

- [ ] **Step 3: 运行测试确认 RED**

Run:

```bash
cd /Users/mac/myworkspace/区域智能问数/muchen-plateform-mobile/muchen-app
pnpm test:unit -- region/shared/prototype-manifest.spec.js
```

Expected: FAIL，因为 manifest 尚未建立。

- [ ] **Step 4: 建立完整 manifest**

每条记录必须包含：

```json
{
  "id": "01",
  "name": "首页",
  "reference": "01-首页.png",
  "route": "/pages/index/index",
  "scene": "home",
  "width": 853,
  "height": 2601,
  "entry": "app-start",
  "next": ["/pages/region/indicators", "/pages/region/alerts"]
}
```

- [ ] **Step 5: 运行测试确认 GREEN**

Expected: 43 项、编号、文件、尺寸全部通过。

- [ ] **Step 6: 提交**

```bash
git add muchen-app/e2e/visual/references muchen-app/e2e/visual/prototype-manifest.json muchen-app/region/shared/prototype-manifest.spec.js
git commit -m "test: lock 43 prototype visual references"
```

## 6. Task 1：建立单页 E2E 视觉门禁

**Files:**

- Modify: `muchen-app/package.json`
- Modify: `muchen-app/.gitignore`
- Create: `muchen-app/playwright.config.ts`
- Create: `muchen-app/e2e/helpers/prototype-page.ts`
- Create: `muchen-app/e2e/helpers/visual-compare.ts`
- Create: `muchen-app/e2e/visual/prototype-harness.spec.ts`

- [ ] **Step 1: 写失败测试**

测试必须验证：

```ts
test('captures the app at the prototype width without backend traffic', async ({ page }) => {
  const backendRequests: string[] = [];
  page.on('request', (request) => {
    if (/\/app-api\/eco\//.test(request.url())) backendRequests.push(request.url());
  });

  await openPrototypeScene(page, '30-profile');
  const box = await page.locator('#app').boundingBox();

  expect(Math.round(box?.width || 0)).toBe(853);
  expect(backendRequests).toEqual([]);
});
```

- [ ] **Step 2: 运行测试确认 RED**

```bash
pnpm exec playwright test e2e/visual/prototype-harness.spec.ts
```

Expected: FAIL，因为 Playwright 配置和 helper 尚不存在。

- [ ] **Step 3: 增加依赖与脚本**

`package.json` 增加：

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:visual": "playwright test e2e/visual",
    "test:e2e:visual:update": "UPDATE_PROTOTYPE_VISUALS=1 playwright test e2e/visual"
  },
  "devDependencies": {
    "@playwright/test": "^1.54.0",
    "pixelmatch": "^7.1.0",
    "pngjs": "^7.0.0"
  }
}
```

- [ ] **Step 4: 固定视觉环境**

`playwright.config.ts` 必须固定：

```ts
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 30_000,
  use: {
    baseURL: 'http://127.0.0.1:18300',
    viewport: { width: 853, height: 1845 },
    deviceScaleFactor: 1,
    timezoneId: 'Asia/Shanghai',
    locale: 'zh-CN',
    colorScheme: 'light',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'pnpm dev:h5',
    url: 'http://127.0.0.1:18300',
    reuseExistingServer: true,
    timeout: 120_000
  }
});
```

- [ ] **Step 5: 实现比较产物**

每次比较必须输出：

- `actual/${prototypeKey}.png`
- `diff/${prototypeKey}.png`
- `comparison/${prototypeKey}.png`
- `results/${prototypeKey}.json`

结果 JSON 至少包含：

```json
{
  "reference": "01-首页.png",
  "referenceSize": [853, 2601],
  "actualSize": [853, 2601],
  "diffPixelRatio": 0.0,
  "consoleErrors": [],
  "unexpectedBackendRequests": [],
  "finalResult": "passed"
}
```

- [ ] **Step 6: 运行测试确认 GREEN**

```bash
pnpm test:e2e:visual -- e2e/visual/prototype-harness.spec.ts
```

- [ ] **Step 7: 提交**

```bash
git add muchen-app/package.json muchen-app/pnpm-lock.yaml muchen-app/.gitignore muchen-app/playwright.config.ts muchen-app/e2e
git commit -m "test: add prototype visual regression gate"
```

## 7. Task 2：建立确定性 Mock 数据与跨页状态

**Files:**

- Create: `muchen-app/region/mock/*.js`
- Create: `muchen-app/region/mock/gateway.js`
- Create: `muchen-app/region/mock/gateway.spec.js`
- Create: `muchen-app/region/shared/prototype-scenes.js`
- Modify: `muchen-app/sheep/store/region.js`
- Modify: `muchen-app/sheep/store/user.js`
- Modify: `muchen-app/.env`
- Test: `muchen-app/region/shared/prototype-flow.spec.js`

- [ ] **Step 1: 写状态闭环失败测试**

必须覆盖：

```js
it('moves a task from pending to submitted without mutating the original fixture', () => {
  const before = createReportingFixture();
  const after = submitReport(before, 'task-2026-06-statistics');

  expect(before.tasks[0].status).toBe('pending');
  expect(after.tasks[0].status).toBe('submitted');
});

it('moves an alert from urgent to disposed after a receipt is submitted', () => {
  const before = createAlertFixture();
  const after = submitAlertReceipt(before, 'alert-001', {
    result: '已核查并完成处置'
  });

  expect(before.records[0].status).toBe('pending');
  expect(after.records[0].status).toBe('disposed');
});

it('backfills corrected OCR values into the reporting draft', () => {
  const corrected = correctOcrResult(createOcrFixture(), 'gdp', '1296.5');
  const draft = applyOcrToDraft(createEmptyDraft(), corrected);

  expect(draft.fields.gdp.value).toBe('1296.5');
  expect(draft.fields.gdp.source).toBe('ocr');
});

it('uses the existing user store shape for the mock demonstration session', () => {
  const session = createDemoSession();

  expect(session).toMatchObject({
    isLogin: true,
    userInfo: {
      nickname: '兰州市区域智能问数演示用户'
    }
  });
  expect(session).not.toHaveProperty('regionalToken');
});
```

- [ ] **Step 2: 运行测试确认 RED**

```bash
pnpm test:unit -- region/mock/gateway.spec.js region/shared/prototype-flow.spec.js
```

- [ ] **Step 3: 实现最小 Mock Gateway**

Gateway 只提供原型需要的动作：

```js
export const PrototypeGateway = Object.freeze({
  getHome,
  searchData,
  getSector,
  getDepartment,
  getIndicator,
  getNews,
  getReportingTasks,
  saveReportDraft,
  recognizeDemoImage,
  submitReport,
  getReportingProgress,
  sendReminder,
  getAlerts,
  submitAlertReceipt,
  getAiConversation
});
```

- [ ] **Step 4: 固定演示时间和数据**

- 城市固定为“兰州市”。
- 当前期次固定为“2026年6月”。
- 所有时间、数量、指标值和消息未读数由 Mock 提供，不读取系统当前时间。
- AI 与 OCR 明确是前端演示结果，不请求外部服务。
- Mock 模式复用现有用户 Store 形状自动建立演示会话；关闭 Mock 模式后恢复脚手架原认证行为。

- [ ] **Step 5: 运行测试确认 GREEN**

- [ ] **Step 6: 提交**

```bash
git add muchen-app/region/mock muchen-app/region/shared/prototype-scenes.js muchen-app/region/shared/prototype-flow.spec.js muchen-app/sheep/store/region.js muchen-app/sheep/store/user.js muchen-app/.env
git commit -m "feat: add deterministic prototype mock flows"
```

## 8. Task 3：共享视觉壳与路由

**Files:**

- Modify: `muchen-app/pages.json`
- Modify: `muchen-app/region/shared/page.scss`
- Modify: `muchen-app/region/components/region-topbar.vue`
- Modify: `muchen-app/region/components/region-detail-topbar.vue`
- Create: `muchen-app/region/components/prototype-section-card.vue`
- Create: `muchen-app/region/components/prototype-filter-tabs.vue`
- Create: `muchen-app/region/components/prototype-status-tag.vue`
- Modify: `muchen-app/sheep/components/s-tabbar/s-tabbar.vue`
- Test: `muchen-app/region/prototype-shell.spec.js`

- [ ] **Step 1: 写失败测试**

验证 43 页所需路由全部注册、主 Tab 页面复用 `s-layout` 和 `s-tabbar`、没有 `u-*` 第二套组件、原型通用 Token 存在。

- [ ] **Step 2: 运行测试确认 RED**

```bash
pnpm test:unit -- region/prototype-shell.spec.js
```

- [ ] **Step 3: 实现共享壳**

只实现原型中确实重复的视觉结构；页面专有模块不得塞入通用组件。

- [ ] **Step 4: H5 与多端构建**

```bash
pnpm build:h5
pnpm build:mp-weixin
pnpm build:app-plus
```

- [ ] **Step 5: 提交**

```bash
git add muchen-app/pages.json muchen-app/region/shared/page.scss muchen-app/region/components muchen-app/sheep/components/s-tabbar/s-tabbar.vue muchen-app/region/prototype-shell.spec.js
git commit -m "feat: add prototype navigation and visual shell"
```

## 9. Task 4–46：按表逐页实现

从开发序号 01 开始，到开发序号 43 结束。每个页面必须严格执行同一节奏，不能先批量写完页面再统一补测试。

### 每页固定执行模板

开始当前页前，从“prototypeKey 固定清单”选择与原型编号一致的键。例如开发原型 30 时：

```bash
prototypeKey=30-profile
```

**Files:**

- Modify/Create: 第 4 节“实现位置”中的页面文件
- Modify: 对应 `region/mock/<domain>.js`
- Test: `region/pages/${prototypeKey}.spec.js`
- Test: `e2e/visual/${prototypeKey}.spec.ts`
- Create: `design-qa/pages/${prototypeKey}.md`

- [ ] **Step A: 打开并测量原型**

记录以下可复查数据：

- 原型像素宽高。
- 顶部栏和底部栏高度。
- 首屏各区域起止坐标。
- 左右边距、卡片间距、圆角、边框、阴影。
- 标题、正文、辅助文字的字号、字重和行高。
- 图标来源、尺寸和颜色。
- 图片裁切方式、焦点和透明边缘。
- 当前页面可点击元素及点击后的目标状态。

- [ ] **Step B: 写单元测试和 E2E 失败测试**

E2E 必须从前置页面或入口点击进入当前页面，例如：

```ts
test('35 指标填报空表单与原型一致', async ({ page }) => {
  await openPrototypeScene(page, '33-pending-report');
  await page.getByText('地区生产总值').click();
  await expect(page).toHaveURL(/reporting-form/);
  await comparePrototype(page, '35');
});
```

- [ ] **Step C: 运行 RED**

```bash
pnpm test:unit -- region/pages/${prototypeKey}.spec.js
pnpm test:e2e:visual -- e2e/visual/${prototypeKey}.spec.ts
```

Expected: 当前页面或视觉比较失败。

- [ ] **Step D: 最小实现**

- 使用原型文案和 Mock 数据。
- 使用真实可点击控件。
- 使用现有 `s-*`、`su-*`、`uni-ui` 组件；确需页面专属结构时写在页面内。
- 使用现有精确资产或独立制作的原型匹配资产。
- 不引入后台调用。

- [ ] **Step E: 单元测试、构建和 E2E**

```bash
pnpm test:unit -- region/pages/${prototypeKey}.spec.js
pnpm build:h5
pnpm test:e2e:visual -- e2e/visual/${prototypeKey}.spec.ts
```

- [ ] **Step F: 视觉对比修复循环**

1. 打开原型图、实现截图和三联对比图。
2. 修复全部 P0/P1/P2。
3. 重新捕获同一视口和同一状态。
4. 重新比较，直到 `final result: passed`。
5. P3 也尽量修复；不得用 P3 分类隐藏明显差异。

- [ ] **Step G: 浏览器人工验收**

- 点击该页面全部主交互。
- 检查滚动起点、中段和底部。
- 检查返回、刷新和再次进入。
- 检查控制台 error。
- 检查没有 `/app-api/eco/**` 网络请求。

- [ ] **Step H: 写 QA 记录**

每页 QA 文件必须包含：

```md
source visual truth: e2e/visual/references/${prototypeKey}.png
implementation: test-results/prototype-visual/actual/${prototypeKey}.png
comparison: test-results/prototype-visual/comparison/${prototypeKey}.png
viewport: 853px
state: <页面状态>
interaction checked: <入口与操作>
console errors: 0
unexpected backend requests: 0
final result: passed
```

- [ ] **Step I: 独立提交**

使用第 4 节指定的提交信息。提交前只暂存当前页面、当前页面测试、Mock 增量和 QA 记录。

## 10. Task 47：43 页完整闭环回归

**Files:**

- Create: `muchen-app/e2e/flows/reporting-flow.spec.ts`
- Create: `muchen-app/e2e/flows/progress-reminder-flow.spec.ts`
- Create: `muchen-app/e2e/flows/alert-disposal-flow.spec.ts`
- Create: `muchen-app/e2e/flows/data-navigation-flow.spec.ts`
- Create: `muchen-app/e2e/flows/ai-evidence-flow.spec.ts`
- Create: `muchen-app/e2e/flows/home-navigation-flow.spec.ts`
- Modify: `muchen-app/design-qa.md`

- [ ] **Step 1: 填报闭环**

```text
我的 → 我的填报 → 待填报 → 空表单 → 校验失败
→ 手工填写或 OCR → 校对 → 回填 → 提交成功 → 提交后列表
```

- [ ] **Step 2: 进度催办闭环**

```text
进度总览 → 部门详情 → 逾期筛选 → 催办确认
→ 校验提示 → 修正 → 催办成功 → 进度更新
```

- [ ] **Step 3: 预警处置闭环**

```text
预警总览 → 紧急筛选 → 预警详情 → 处置回执
→ 提交 → 处置后列表
```

- [ ] **Step 4: 数据与资讯闭环**

```text
全部数据 → 板块/部门 → 分类 → 指标详情
新闻动态 → 资讯详情
公告详情 → 填报进度
```

- [ ] **Step 5: AI 依据闭环**

```text
AI 问数首页 → 指标分析 → 政策问答 → 二轮追问
→ 回答依据 → 政策原文 → 返回对话
```

- [ ] **Step 6: 首页全入口闭环**

首页所有显式入口都必须进入已有原型页面，不允许进入空白页、临时页或未定义页面。

- [ ] **Step 7: 执行全量检查**

```bash
pnpm test:unit
pnpm build:h5
pnpm build:mp-weixin
pnpm build:app-plus
pnpm test:e2e
```

Expected:

- 43/43 原型页面视觉通过。
- 43/43 页面主交互通过。
- 6 条完整业务流通过。
- 0 个控制台 error。
- 0 个意外后台请求。
- H5、微信小程序、App Plus 构建通过。

- [ ] **Step 8: 更新总账**

`design-qa.md` 必须逐页列出：

```text
01 passed
02 passed
...
43 passed
```

缺少任何编号时，整个任务不得宣称完成。

- [ ] **Step 9: 提交**

```bash
git add muchen-app/e2e/flows muchen-app/design-qa.md
git commit -m "test: verify all 43 prototype flows and visuals"
```

## 11. 执行纪律

- 同一时间只开发一个页面。
- 当前页未通过视觉 QA 前，不开始下一页。
- 发现原型中不可见的状态，不自行设计新页面；使用现有 Toast、原型已有弹窗或保持当前页。
- 原型中相同页面的不同状态必须分别测试，不能用一张截图代表多个状态。
- 修改共享组件后，立即回归此前已经通过的所有相关页面。
- 只提交当前页面需要的文件，保留工作区中用户已有的无关改动。
- 不删除现有功能代码；只有在原型页面已经替代并通过验收时，才清理同职责旧代码。
- 每完成 5 页执行一次 H5 全量视觉回归；每完成一个业务阶段执行三端构建。
- 所有截图、diff 和 QA 判断必须基于实际浏览器渲染，不依据代码或记忆判断。

## 12. 最终验收门槛

- [ ] 原型清单是 43 项，编号连续，无遗漏、无重复。
- [ ] 所有页面从真实交互路径可以进入。
- [ ] 所有原型状态都能通过确定性 Mock 数据复现。
- [ ] 每页都有单元测试、E2E 测试、实际截图、差异图和 QA 报告。
- [ ] 每页 `final result: passed`。
- [ ] 原型与实现同尺寸比较，没有 P0/P1/P2 差异。
- [ ] 所有主交互闭环通过。
- [ ] 没有后台接口依赖或意外网络请求。
- [ ] H5、微信小程序和 App Plus 构建通过。
- [ ] Git 历史可以按页面回溯，每个页面都有独立提交。
- [ ] `design-qa.md` 明确记录 `43/43 passed` 后才允许交付。

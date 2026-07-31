# 08 部门子分类—宏观经济

- Scope: `/pages/region/department-category` renders the approved macroeconomy category from a local deeply frozen fixture.
- Reference: `e2e/visual/references/08-部门子分类-宏观经济.png` at 853x1845.
- Visual gate: fresh visual comparison uses `maxDiffPixelRatio: 0.0299`, strictly below 3%.
- Fresh visual result: real Chrome produced `diffPixelRatio: 0.02973849668156705` (2.9739%), below the strict 2.99% gate.
- Interaction gate: real Enter and Space events cover the back control, period filters, and local indicator feedback.
- Diagnostics gate: all three browser page cases passed with empty console/pageerror and unexpected request arrays; the fourth passing case is the pure pathname-audit test.
- Request gate: exact `/app-api` audit allows only `/app-api/member/user/get` and rejects root, similar, child, and query-masquerade paths.
- Business traffic: the page uses only its local fixture and does not issue business requests.
- Visual policy: only existing `s-layout`, `uni-icons`, and `cicon` resources are used; no SVG, canvas, emoji, hidden element, reference overlay, or screenshot slice is present.
- Verification: targeted Vitest passed 5/5, page Playwright passed 4/4, the fresh visual comparison passed, and `pnpm run build:h5` completed successfully (with pre-existing Sass deprecation warnings).

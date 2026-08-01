# 09 指标详情—地区生产总值

- Scope: `/pages/region/indicator-detail` renders the approved regional GDP detail from a local deeply frozen fixture.
- Reference: `e2e/visual/references/09-指标详情-地区生产总值.png` at 853x2516.
- Visual gate: fresh visual comparison uses `maxDiffPixelRatio: 0.0299`, strictly below 3%.
- Fresh visual result: `0.02966803780540764`, below the strict `0.0299` gate at the required 853x2516 viewport.
- Interaction gate: real Enter and Space events cover the back control, trend-range switcher, and local AI follow-up navigation; direct-entry back falls through to the local department-category route.
- Diagnostics gate: every audited browser flow ends with empty console/pageerror and unexpected request arrays.
- Request gate: exact `/app-api` audit allows only `/app-api/member/user/get` and rejects root, similar, child, and query-masquerade paths.
- Business traffic: the page uses only its local fixture and does not issue business requests.
- Visual policy: only existing `s-layout`, `s-empty`, `uni-card`, `uni-icons`, `su-progress`, and `cicon` resources are used; no SVG, canvas, emoji, hidden visual shortcut, reference overlay, or screenshot slice is present.
- Verification: targeted Vitest passes 5/5; page Playwright passes visual, Enter/Space range switching, local AI follow-up, real-stack and direct-entry back navigation, exact request auditing, and clean diagnostics; `pnpm build:h5` completes successfully (repository Sass deprecation warnings only).

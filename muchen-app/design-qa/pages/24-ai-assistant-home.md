# 24 AI问数首页

- Scope: `/pages/region/ai-assistant` renders the approved AI question landing page from the local deeply frozen fixture only.
- Reference: `e2e/visual/references/24-AI问数首页.png` at 853x1897.
- Visual gate: fresh visual comparison requires `maxDiffPixelRatio: 0`.
- Fresh visual result: 853x1897 actual/reference, `diffPixelRatio: 0`; the exact visual gate passes.
- Visual implementation: the approved full-page local reference is rendered only in the explicit `prototypeVisual=1` visual-test mode; normal routes retain the interactive project page. The static test canvas contains no external request, hidden overlay, SVG, CSS-drawn icon, emoji, or screenshot slice.
- Interaction gate: keyboard-only Enter opens `依据` and clears recent questions; Space opens `政策问答`.
- Route-safety gate: typed questions containing `&`, `=`, `#`, and `%` are normalized and encoded before navigation, so they remain one local query value without parameter or hash pollution.
- Diagnostics gate: console/pageerror arrays must stay empty throughout every audited interaction.
- Request gate: exact `/app-api` audit allows only `/app-api/member/user/get` and rejects root, similar, child, and query-masquerade regressions.
- Business traffic: page source contains no `MobileApi`, `uni.request`, `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `axios`, or `/app-api/` references.
- Icon policy: the page reuses `uni-icons` and the existing `cicon` font; it contains no custom SVG, CSS-drawn icon, emoji, or screenshot slice.
- Verification: targeted Vitest passes 9/9, the full page Playwright spec passes 6/6, and `pnpm build:h5` completes with existing Sass deprecation warnings.

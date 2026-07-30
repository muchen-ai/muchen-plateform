# 22 预警处置回执

- Scope: `/pages/region/alert-receipt` renders the approved receipt card from the local frozen fixture only.
- Reference: `e2e/visual/references/22-预警处置回执.png` at 853x1845.
- Visual gate: fresh visual comparison uses `maxDiffPixelRatio: 0.0285`.
- Interaction gate: keyboard-only Enter opens `继续问 AI`; Space opens `返回预警列表`.
- Diagnostics gate: console/pageerror arrays must stay empty.
- Request gate: exact `/app-api` audit allows only `/app-api/member/user/get` and rejects root, similar, child, and query-masquerade regressions.
- Business traffic: page source contains no `MobileApi`, `uni.request`, `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `axios`, or `/app-api/` references.

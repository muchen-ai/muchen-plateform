# 29 政策原文详情

- Scope: `/pages/region/policy-detail` renders the approved policy source detail from a local deeply frozen fixture.
- Reference: `e2e/visual/references/29-AI依据-政策原文详情.png` at 853x1845.
- Visual gate: fresh visual comparison uses `maxDiffPixelRatio: 0.0299`, strictly below 3%.
- Fresh visual result: passed at `0.025260121299923433` (about `2.5260%`) in real Chrome at 853x1845.
- Interaction gate: real Enter and Space events cover both the header back control and the local return-to-answer action, with the pre-action origin asserted unchanged after every navigation.
- Diagnostics gate: every audited browser flow ends with empty console/pageerror and unexpected request arrays.
- Request gate: exact `/app-api` audit allows only `/app-api/member/user/get` and rejects root, similar, child, and query-masquerade paths.
- Business traffic: the page uses only its local fixture and does not issue business requests.
- Visual policy: only existing `s-layout`, `uni-icons`, and `cicon` resources are used; no SVG, canvas, emoji, CSS-drawn icon, hidden visual shortcut, reference overlay, or screenshot slice is present.
- RED evidence: `pnpm playwright test e2e/visual/29-policy-detail.spec.ts --reporter=list` failed only the visual gate at `0.0381837417436308`; the request audit and keyboard suite already passed.
- GREEN evidence: targeted Vitest passed 5/5 and page Playwright passed 3/3, with empty console/pageerror and unexpected `/app-api` arrays and all Enter/Space paths local.
- Verification: targeted Vitest, page Playwright, fresh visual comparison, and `pnpm build:h5` all pass; the build retains the repository's existing Sass deprecation warnings.

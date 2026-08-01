# 28 AI 回答依据

## Fresh page-level QA evidence

- fresh visual: `e2e/visual/results/28-ai-answer-sources.json`
- reference / actual: `853 x 1845` / `853 x 1845`
- diff ratio: `0.02978106920576826`, strict gate `< 0.0299`
- console/pageerror: `0`
- unexpected `/app-api` requests: `0`
- evidence controls: all six destinations verified with real `Enter` and `Space`
- back control: local navigation verified with real `Enter` and `Space`
- final result: passed

Verification command:

```bash
pnpm exec playwright test e2e/visual/28-ai-sources.spec.ts --reporter=list
```

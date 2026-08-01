# 26 AI问数-政策知识回答

## Fresh page-level QA evidence

- fresh visual: `e2e/visual/results/26-ai-policy-answer.json`
- reference / actual: `853 x 1845` / `853 x 1845`
- diff ratio: `0.029118335732009136`, strict gate `< 0.0299`
- console/pageerror: `0`
- unexpected `/app-api` requests: `0`
- visible controls: back, answer evidence, and send verified with real `Enter` and `Space`
- keyboard dispatch: every action must add exactly one same-origin history entry
- typed follow-up: reserved route characters verified with real `Enter`
- data source: deeply frozen local mock fixture only
- final result: passed

Verification command:

```bash
pnpm exec playwright test e2e/visual/26-ai-policy-answer.spec.ts --reporter=list
```

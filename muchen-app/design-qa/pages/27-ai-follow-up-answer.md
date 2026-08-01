# 27 AI问数-二轮追问回答

- fresh visual：真实 Chrome 复跑通过，`853×1845`，diff `0.029710538605972225 < 0.0299`
- console/pageerror：`0`
- `/app-api`：只允许 `/app-api/member/user/get`，非白名单业务请求 `0`
- 可见控件：返回、回答依据、发送追问，角色按钮精确 `3`，全部通过真实 `Enter` 与 `Space`
- 导航：全部同源，每次历史记录精确 `+1`
- 传输：组合保留字符 `& = # %` 通过输入框 Enter 完整往返
- 自动化：Playwright `5/5`，Vitest `12/12`，H5 build 通过

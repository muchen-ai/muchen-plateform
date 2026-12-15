# muchen-admin-front

使用 Node 22 和项目锁定的 pnpm 10.15.1。根目录 `bash scripts/dev.sh` 可同时启动三端，本目录也可独立运行。

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm dev
corepack pnpm ts:check
corepack pnpm build:local
corepack pnpm smoke
```

默认使用 `env.local` 模式，开发配置在 `.env.env.local`，初始化器生成的覆盖文件为 `.env.env.local.local`。模板地址为 http://127.0.0.1:8080，接口根地址为 http://127.0.0.1:48080，前端自动追加 /admin-api。登录只可记住租户和账号。smoke 复用同仓 muchen-app 的 Playwright，先在移动端安装依赖及 Chromium，或指定 `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`。

工作台仅展示当前账号可用的入口。业务视图放在 `src/views`，请求放在 `src/api`。配置和装修使用平台租户权限。预览通过指定的 H5 窗口展示临时稿，发布时会校验内容和版本，遇到冲突请保留草稿并重读。只读角色没有保存、受理和回复权限。反馈权限与状态流转参见[后端说明](../muchen-server/README.md)。

正式构建使用 `corepack pnpm build:prod`。必须设置公开的 HTTPS 地址 VITE_BASE_URL 和 VITE_APP_H5_DOMAIN，开启验证码。禁止注入演示账号、密码和加密密钥。详见[发布检查](../docs/template-v1.1.0.md)。

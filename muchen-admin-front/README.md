# muchen-admin-front

`muchen-admin-front` 是 `muchen` 模板平台的后台管理前端，用于维护系统、基础设施、会员和应用平台配置。

## Requirements

- Node.js `>= 20.19.0`
- pnpm `>= 8.6.0`

安装依赖：

```bash
pnpm install --frozen-lockfile
```

## Environment

本地开发默认读取 `.env` 和 `.env.local`：

```text
VITE_APP_TITLE=沐辰管理平台
VITE_PORT=80
VITE_BASE_URL=http://localhost:48080
VITE_API_URL=/admin-api
VITE_APP_H5_DOMAIN=http://localhost:3000
VITE_APP_DEFAULT_LOGIN_TENANT=沐辰平台
VITE_APP_DEFAULT_LOGIN_USERNAME=admin
VITE_APP_DEFAULT_LOGIN_PASSWORD=admin123
```

最终请求地址：

```text
http://localhost:48080/admin-api
```

模板默认关闭 API 加密。生产项目如需开启，需要同时配置前端 key 和后端 `yudao.api-encrypt`。

## Development

```bash
pnpm dev
```

访问：

```text
http://localhost:80
```

默认账号：

```text
租户：沐辰平台
账号：admin
密码：admin123
```

## Build

```bash
pnpm build:local
```

产物目录：

```text
dist
```

## Docker

推荐从仓库根目录全栈启动：

```bash
docker compose -f docker-compose.local.yml up -d --build
```

后台容器服务名为 `muchen-admin-front`，访问端口为 `80`。

## Menus

- 首页
- 系统管理
- 基础设施
- 会员中心
- 应用平台

应用平台页面：

- 应用配置：`/app/config`
- 首页装修：`/app/decorate`

## Cleanup Boundary

商城、支付、BPM、CRM、ERP、AI、IoT、MES、WMS、IM、MP 等业务页面、API、store、组件和直接依赖不进入模板。后台保留 Element Plus、表单设计器、富文本、图表、代码生成器等通用开发能力。

## Template Notes

Skill 复制模板生成新项目后，后台至少需要替换：

- 页面标题和 Logo。
- 默认租户、默认账号提示。
- 后端 API 域名。
- 新业务菜单、路由、API 和权限。
- README 中的新业务说明。

## Checks

```bash
pnpm build:local
```

服务联调时检查：

- 后台能打开登录页，不停留在启动页。
- 使用 `admin / admin123` 能登录。
- 系统管理、基础设施、会员中心、应用平台菜单能打开。
- 应用配置保存后，小程序 `/app-api/app/config` 能读取更新。
- 首页装修保存后，小程序首页无需改代码即可展示模板内容。

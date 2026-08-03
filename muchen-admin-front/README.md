# muchen-admin-front

`muchen-admin-front` 是沐辰通用小程序开发平台的后台管理前端，用于维护系统、基础设施、会员和应用平台配置。

## 环境要求

- Node.js `>= 20.19.0`
- pnpm `>= 8.6.0`

安装依赖：

```bash
pnpm install
```

## 环境变量

本地开发默认读取 `.env` + `.env.env.local`：

```text
VITE_APP_TITLE=区域指标采集平台
VITE_PORT=80
VITE_BASE_URL=http://localhost:48080
VITE_API_URL=/admin-api
VITE_APP_H5_DOMAIN=http://localhost:3000
VITE_APP_DEFAULT_LOGIN_TENANT=区域指标采集平台
VITE_APP_DEFAULT_LOGIN_USERNAME=admin
VITE_APP_DEFAULT_LOGIN_PASSWORD=admin123
```

最终请求地址会组合为：

```text
http://localhost:48080/admin-api
```

## 启动

```bash
pnpm dev
```

访问：

```text
http://localhost:80
```

默认账号：

```text
租户：区域指标采集平台
账号：admin
密码：admin123
```

## 构建

```bash
pnpm build:local
```

产物目录：

```text
dist
```

说明：当前上游后台模板仍有一批严格类型检查遗留问题，`pnpm ts:check` 尚未作为阻断项通过；实际构建已验证通过。后续接入 CI 前，建议先专项治理通用组件、布局、系统管理、基础设施页面的类型债。

## 保留菜单

- 首页
- 系统管理
- 基础设施
- 会员中心
- 应用平台

应用平台页面：

- 应用配置：`/app/config`
- 首页装修：`/app/decorate`

## 清理范围

商城、支付、BPM、CRM、ERP、AI、IoT、MES、WMS、IM、MP 等业务页面、API、store、组件和直接依赖已从首版底座移除。后台仍保留 Element Plus、表单设计器、富文本、图表、代码生成器等通用开发能力。

## 品牌资源

后台 Logo 文件：

```text
src/assets/imgs/logo.png
public/logo.png
public/favicon.ico
```

页面标题：

```text
区域指标采集平台
```

## 自测清单

```bash
pnpm build:local
```

服务联调时检查：

- 后台能打开登录页，不再卡在启动页。
- 使用 `admin / admin123` 能登录。
- 系统管理、基础设施、会员中心、应用平台菜单能打开。
- 应用配置保存后，小程序 `/app-api/app/config` 能读取到更新。
- 首页装修保存后，小程序首页无需改代码即可展示模板内容。

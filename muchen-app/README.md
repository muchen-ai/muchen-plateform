# muchen-app

`muchen-app` 是 `muchen` 模板平台的小程序端底座，首版支持 H5 和微信小程序。

## Requirements

- Node.js `>= 20.19.0`
- pnpm `>= 8.6.0`

安装依赖：

```bash
pnpm install --frozen-lockfile
```

## Environment

配置文件：`.env`

本地开发关键项：

```text
MUCHEN_DEV_BASE_URL=http://127.0.0.1:48080
MUCHEN_API_PATH=/app-api
MUCHEN_DEV_PORT=3000
MUCHEN_H5_URL=http://127.0.0.1:3000
MUCHEN_TENANT_ID=1
MUCHEN_UPLOAD_TYPE=server
```

本地开发最终请求地址：

```text
http://127.0.0.1:48080/app-api
```

生产项目上线前必须替换正式环境域名、静态资源域名、微信 AppID 和分享信息。

## H5

开发：

```bash
pnpm dev:h5
```

访问：

```text
http://localhost:3000
```

构建：

```bash
pnpm build:h5
```

产物：

```text
dist/build/h5
```

## WeChat Mini Program

开发：

```bash
pnpm dev:mp-weixin
```

构建：

```bash
pnpm build:mp-weixin
```

微信开发者工具导入：

```text
dist/build/mp-weixin
```

`manifest.json` 默认只保留 H5 和微信小程序配置，微信 `appid` 留空，导入微信开发者工具前填入自己的 AppID。

## Docker

推荐从仓库根目录全栈启动：

```bash
docker compose -f docker-compose.local.yml up -d --build
```

H5 容器服务名为 `muchen-app-h5`，访问端口为 `3000`。

## Backend Interfaces

小程序启动时读取：

- `GET /app-api/app/config`：应用名称、Logo、分享、主题、默认租户等基础配置。
- `GET /app-api/app/decorate/template`：当前启用的小程序装修模板。

后台修改应用配置和首页装修后，小程序端无需改代码即可展示。

## Capabilities

- 请求、路由、Pinia、鉴权。
- 上传、WebView、富文本、错误页。
- 首页、我的、登录、个人资料。
- 通用 UI、布局、tabbar。
- 首页装修渲染内核。

商城、交易、营销、支付等业务能力不进入模板默认代码。

## Decorate Blocks

首版保留通用 block：

- 轮播
- 图片
- 宫格
- 列表
- 搜索
- 公告
- 标题
- 富文本
- 视频
- 分割线
- 热区

## Template Notes

Skill 复制模板生成新项目后，小程序至少需要替换：

- `manifest.json` 应用名和微信 AppID。
- H5 域名、后端 API 域名、静态资源域名。
- Logo、favicon、默认分享图。
- 新业务页面、API、store 和装修 block。
- README 中的新业务说明。

## Checks

```bash
pnpm build:h5
pnpm build:mp-weixin
```

服务联调时检查：

- H5 首页能正常展示后台配置的装修模板。
- 登录、我的、个人资料、WebView、错误页能打开。
- 微信构建产物包含 `app.json`、`app.js`、`app.wxss`、`project.config.json`。

构建时 Sass 可能输出旧 `@import` 语法弃用警告，不影响当前产物。

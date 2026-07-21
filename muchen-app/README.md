# 区域智能问数 App

面向市、县领导的宏观经济数据决策端。该应用复用宏观经济指标采集后台的 JWT 登录和汇总数据，只提供领导端只读浏览：总览、指标、预警、部门专题和数据简报。

首版的“智能问数”仅保留产品入口，明确显示“能力准备中”；不会调用模型、生成模拟结论或暴露内部智能体技术。

## 运行环境

- Node.js `>= 20.19.0`
- pnpm `>= 8.6.0`
- 已启动的宏观经济填报后台

安装依赖：

```bash
pnpm install
```

## 环境配置

开发环境在 `.env` 配置：

```text
MUCHEN_REGION_API_BASE_URL=http://localhost:4400
```

该地址只适用于本地 H5 开发。微信小程序和 Android 打包前，必须由部署环境注入后台的 HTTPS 地址；不要在页面或请求源码中写入 `localhost`。

后台需要配置允许的前端来源：

```text
MOBILE_CORS_ORIGINS=https://your-mobile-api-origin.example
```

开发环境默认允许 `http://localhost:3000`、`http://localhost:5173`、`http://localhost:8080` 和 `http://localhost:9000`。

## 构建

```bash
# H5 本地开发与构建
pnpm dev:h5
pnpm build:h5

# 微信小程序：导入微信开发者工具预览
pnpm build:mp-weixin

# Android：导入 HBuilderX 生成调试/演示 APK
pnpm build:app-plus
```

产物目录：

- H5：`dist/build/h5`
- 微信小程序：`dist/build/mp-weixin`
- Android App：`dist/build/app`

## 后台接口

全部接口由系统管理员角色 `super` 或 `superAdmin` 访问，并使用现有 Bearer JWT：

- `GET /mobile/overview`
- `GET /mobile/indicators`、`GET /mobile/indicators/:code`
- `GET /mobile/alerts`、`GET /mobile/alerts/:id`
- `GET /mobile/departments`、`GET /mobile/departments/:id`
- `GET /mobile/brief`

App 仅调用这些聚合接口，不直接读取数据库。

## 验证

```bash
pnpm test:unit
pnpm build:h5
pnpm build:mp-weixin
pnpm build:app-plus
```

手工验收：使用系统管理员账号登录；切换期次，分别打开指标详情、预警详情、部门专题和数据简报；确认“问数”页只显示能力准备状态；退出登录后回到登录页。

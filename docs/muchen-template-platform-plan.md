# muchen template platform plan

## Summary

`muchen` 是通用小程序开发模板平台，目标是让 agent 或 skill 能快速复制出一个可继续开发的新项目。模板只提供基础能力，不预置任何具体业务实现。

三端名称固定为：

- `muchen-server`
- `muchen-admin-front`
- `muchen-app`

Java 包名保留 `cn.iocoder.yudao`，降低后续合并上游基础框架补丁的成本。

## Template Boundary

模板保留：

- 系统管理、租户、权限、字典、参数配置。
- 基础设施、文件、代码生成器、定时任务、API 日志。
- 会员用户、标签、等级、积分、签到等基础会员能力。
- 应用配置、首页装修、小程序基础渲染。
- H5 与微信小程序构建能力。

模板不内置：

- 商城、支付、BPM、CRM、ERP、AI、IoT、MES、WMS、IM、MP、报表等业务模块。
- 任何项目专属需求、原型、事项库、消费券、审批、缴费等业务资料。

## Naming Rules

- 仓库、目录、镜像、容器使用 `muchen-*`。
- 数据库使用 `muchen_platform`。
- 页面展示使用“沐辰管理平台”“沐辰应用”。
- 文档文件名使用 `muchen-*` 英文短横线风格。
- 后续业务复制模板后，应把业务名写入新项目文档，不要反向污染模板仓。

## Public Interfaces

接口前缀保持不变：

- 后台接口：`/admin-api`
- 小程序接口：`/app-api`

通用应用接口：

- `GET /app-api/app/config`
- `GET /app-api/app/decorate/template`
- `GET /admin-api/app/config/get`
- `PUT /admin-api/app/config/update`
- `GET /admin-api/app/decorate-template/get`
- `PUT /admin-api/app/decorate-template/update`

## Development Rules

- 新业务必须独立建模块，不直接写进 `system`、`infra`、`member`、`app` 基础模块。
- 后台新增菜单必须同步权限标识和初始化 SQL。
- 小程序新增页面必须同步 `pages.json`。
- 装修组件保持通用，不把业务 block 写死进 `s-block-item`。
- 支付、审批、商城等能力按需作为可选模块接回，不进入模板默认启动链路。

## Acceptance

- 后端可构建 `muchen-server.jar`。
- 后台可完成 `pnpm build:local`。
- 小程序可完成 H5 与微信小程序构建。
- 全栈 Docker 可启动 MySQL、Redis、后端、后台、H5。
- 初始化 SQL 不包含已删除业务模块菜单和业务表。
- 文档和 README 均使用 `muchen` 模板平台命名风格。

# muchen 通用小程序开发平台

`muchen` 是一套可继续开发的通用小程序平台底座，当前工作区包含三端项目：

| 项目 | 作用 | 默认端口 |
| --- | --- | --- |
| `muchen-server` | 后端服务，提供 `/admin-api` 和 `/app-api` | `48080` |
| `muchen-admin-front` | 后台管理前端 | `80` |
| `muchen-app` | H5 / 微信小程序端 | `3000` |

首版底座只保留系统管理、基础设施、会员基础管理、应用配置、首页装修能力。商城、支付、BPM、CRM、ERP、AI、IoT、MES、WMS、IM、MP 等业务模块不进入默认启动链路；后续业务按模块重新接入。

## 快速启动

先在根目录启动基础服务和后端：

```bash
docker compose -f docker-compose.local.yml up -d mysql redis muchen-server
```

后台：

```bash
cd muchen-admin-front
pnpm install
pnpm dev
```

小程序 H5：

```bash
cd muchen-app
pnpm install
pnpm dev:h5
```

访问入口：

| 入口 | 地址 |
| --- | --- |
| 后台 | `http://localhost:80` |
| H5 | `http://localhost:3000` |
| 后端健康检查 | `http://localhost:48080/actuator/health` |

默认后台账号：

```text
租户：区域指标采集平台
账号：admin
密码：admin123
```

## 初始化 SQL

Docker 本地开发使用分拆脚本，由 `docker-compose.local.yml` 自动挂载：

- `muchen-server/sql/mysql/quartz.sql`
- `muchen-server/sql/mysql/muchen_platform.sql`
- `muchen-server/sql/mysql/member_schema.sql`
- `muchen-server/sql/mysql/eco_reporting.sql`
- `muchen-server/sql/mysql/eco_reporting_responsibility.sql`
- `muchen-server/sql/mysql/eco_reporting_identity.sql`

手动初始化使用已导出的总 SQL：

```bash
mysql -uroot -p < muchen-server/sql/init/muchen_platform_mysql_init.sql
```

总 SQL 会自动创建 `muchen_platform` 数据库，并初始化 Quartz、系统管理、基础设施、会员、应用配置、应用装修表和默认数据。

## 自测命令

后端：

```bash
cd muchen-server
mvn -pl :muchen-server -am -DskipTests package
```

后台：

```bash
cd muchen-admin-front
pnpm build:local
```

小程序：

```bash
cd muchen-app
pnpm build:h5
pnpm build:mp-weixin
```

Docker 配置校验：

```bash
docker compose -f docker-compose.local.yml config --services
```

## 文档索引

- `docs/handoffs/2026-08-10-local-android-debugging-handoff.md`：本地电脑接手、荣耀手机真机白屏排查与交付标准。
- `docs/通用小程序基础架构-拆分改造方案.md`：拆分改造设计。
- `docs/muchen-通用开发底座执行说明.md`：阶段执行记录、自测记录、清理边界。
- `muchen-server/README.md`：后端模块、数据库、Docker、接口说明。
- `muchen-admin-front/README.md`：后台启动、构建、菜单和清理范围。
- `muchen-app/README.md`：H5 / 微信小程序启动、构建、环境变量和装修渲染说明。

# muchen template platform

`muchen` 是一套面向小程序项目的通用模板平台，不是具体业务项目。仓库保留三端基础底座，供后续 skill 或 agent 复制后生成新的业务项目。

| 项目 | 作用 | 默认端口 |
| --- | --- | --- |
| `muchen-server` | 后端服务，提供 `/admin-api` 和 `/app-api` | `48080` |
| `muchen-admin-front` | 后台管理前端 | `80` |
| `muchen-app` | H5 / 微信小程序端 | `3000` |

首版只保留系统管理、基础设施、会员基础管理、应用配置、首页装修能力。商城、支付、BPM、CRM、ERP、AI、IoT、MES、WMS、IM、MP 等业务模块不进入默认启动链路，后续业务按独立模块接入。

## Template Usage

推荐让 skill 固定引用模板 tag，例如：

```bash
git clone --branch template-v1.0.0 git@four.github.com:muchen-ai/muchen-plateform.git my-new-miniapp
```

复制成新项目后，至少替换：

- 项目显示名、Logo、域名、数据库名。
- 后台标题和默认租户名称。
- 小程序 `manifest.json`、微信 AppID、H5 域名。
- 新业务模块、菜单、权限、SQL 和 README。

Skill 只应保存模板调用说明和初始化流程，不应把本仓库源码直接塞入 skill 仓库。

## Quick Start

全栈 Docker 启动：

```bash
docker compose -f docker-compose.local.yml up -d --build
```

访问入口：

| 入口 | 地址 |
| --- | --- |
| 后台 | `http://localhost:80` |
| H5 | `http://localhost:3000` |
| 后端健康检查 | `http://localhost:48080/actuator/health` |

默认后台账号：

```text
租户：沐辰平台
账号：admin
密码：admin123
```

## Database

本模板已验证的默认数据库是 MySQL 8，数据库名为：

```text
muchen_platform
```

Docker 本地开发使用分拆脚本：

- `muchen-server/sql/mysql/quartz.sql`
- `muchen-server/sql/mysql/muchen_platform.sql`
- `muchen-server/sql/mysql/member_schema.sql`

手动初始化使用总 SQL：

```bash
mysql -uroot -p < muchen-server/sql/init/muchen_platform_mysql_init.sql
```

达梦、人大金仓、OpenGauss 等信创数据库只保留适配方向说明，当前模板不宣称已完成验证。

## Local Checks

后端：

```bash
cd muchen-server
mvn -pl :muchen-server -am -DskipTests package
```

后台：

```bash
cd muchen-admin-front
pnpm install --frozen-lockfile
pnpm build:local
```

小程序：

```bash
cd muchen-app
pnpm install --frozen-lockfile
pnpm build:h5
pnpm build:mp-weixin
```

Docker 配置：

```bash
docker compose -f docker-compose.local.yml config --services
```

## Documentation

- `docs/muchen-template-platform-plan.md`：模板平台设计与边界。
- `docs/muchen-template-execution-guide.md`：清理、启动和自测记录。
- `docs/muchen-skill-usage.md`：skill 调用模板的推荐流程。
- `muchen-server/README.md`：后端模块、数据库、Docker、接口说明。
- `muchen-admin-front/README.md`：后台启动、构建、菜单和清理范围。
- `muchen-app/README.md`：H5 / 微信小程序启动、构建、环境变量和装修渲染说明。

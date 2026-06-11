# muchen-server

`muchen-server` 是 `muchen` 模板平台的后端服务。它提供 `/admin-api` 和 `/app-api`，供后台前端与小程序端调用。

Java 包名保留 `cn.iocoder.yudao`，项目名、应用名、Docker 容器名和打包产物统一为 `muchen-server`。

## Module Scope

默认启动链路只包含：

- `yudao-framework`：Web、权限、租户、数据权限、MyBatis、Redis、Job、文件、监控等基础能力。
- `yudao-module-system`：后台用户、角色、菜单、租户、字典、参数、OAuth2。
- `yudao-module-infra`：文件、代码生成器、定时任务、API 日志。
- `yudao-module-member`：会员用户、标签、分组、等级、积分、签到。
- `yudao-module-app`：应用配置和小程序装修模板。
- `yudao-server`：Spring Boot 启动工程。

AI、BPM、CRM、ERP、IM、IoT、Mall、MES、MP、Pay、Report、WMS 等业务模块不进入模板默认启动链路。

## Database

已验证基线：

```text
MySQL 8
muchen_platform
```

Docker 自动执行：

- `sql/mysql/quartz.sql`
- `sql/mysql/muchen_platform.sql`
- `sql/mysql/member_schema.sql`

手动初始化：

```bash
mysql -uroot -p < sql/init/muchen_platform_mysql_init.sql
```

达梦、人大金仓、OpenGauss 等数据库只保留后续适配方向，当前模板不宣称已完成验证。

## Docker

推荐从仓库根目录全栈启动：

```bash
docker compose -f docker-compose.local.yml up -d --build
```

只启动后端依赖和后端：

```bash
docker compose -f docker-compose.local.yml up -d --build mysql redis muchen-server
```

检查：

```bash
curl http://localhost:48080/actuator/health
```

## Local Build

需要 JDK 8 和 Maven：

```bash
mvn -pl :muchen-server -am -DskipTests package
```

产物：

```text
yudao-server/target/muchen-server.jar
```

本地运行：

```bash
java -jar yudao-server/target/muchen-server.jar --spring.profiles.active=local
```

## Interfaces

- 后台接口：`/admin-api`
- 小程序接口：`/app-api`

通用应用接口：

- `GET /app-api/app/config`
- `GET /app-api/app/decorate/template`
- `GET /admin-api/app/config/get`
- `PUT /admin-api/app/config/update`
- `GET /admin-api/app/decorate-template/get`
- `PUT /admin-api/app/decorate-template/update`

## Template Notes

Skill 复制模板生成新项目后，后端至少需要替换：

- `spring.application.name`
- 数据库名和连接信息
- Docker 镜像名、容器名
- 默认租户和应用配置
- 新业务 module、菜单、权限、SQL

不要把业务代码直接写入 `system`、`infra`、`member`、`app` 基础模块。

## Checks

```bash
mvn -pl :muchen-server -am -DskipTests package
docker compose -f ../docker-compose.local.yml config --services
```

服务启动后检查：

- `GET http://localhost:48080/actuator/health`
- 后台登录、菜单、字典、文件上传。
- 会员列表、会员标签、会员等级、积分配置。
- 小程序接口 `/app-api/app/config`、`/app-api/app/decorate/template`。

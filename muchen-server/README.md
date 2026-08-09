# muchen-server

`muchen-server` 是沐辰通用小程序开发平台的后端服务。项目名、应用名、Docker 容器名和打包产物已统一为 `muchen-server`；Java 包名保留 `cn.iocoder.yudao`，避免一次性全量迁移带来不必要风险。

## 模块范围

当前启动链路只包含：

- `yudao-framework`：通用 Web、权限、租户、数据权限、MyBatis、Redis、Job、文件、监控等基础能力。
- `yudao-module-system`：后台用户、角色、菜单、租户、字典、参数、OAuth2 等系统能力。
- `yudao-module-infra`：文件、代码生成器、定时任务、API 日志等基础设施能力。
- `yudao-module-member`：会员用户、等级、标签、分组、积分和经验基础能力。
- `yudao-module-app`：应用基础配置和小程序装修模板。
- `yudao-server`：后端启动容器工程。

AI、BPM、CRM、ERP、IM、IoT、Mall、MES、MP、Pay、Report、WMS 等业务模块不进入首版默认启动链路。

## 目录说明

```text
sql/mysql/        Docker 初始化使用的分拆 SQL
sql/init/         手动初始化和交付归档使用的总 SQL
yudao-framework/  后端基础框架
yudao-module-*/   已保留业务/平台模块
yudao-server/     Spring Boot 启动工程
```

## 数据库

默认数据库：

```text
muchen_platform
```

Docker 启动时自动执行：

- `sql/mysql/quartz.sql`
- `sql/mysql/muchen_platform.sql`
- `sql/mysql/member_schema.sql`
- `sql/mysql/eco_reporting.sql`
- `sql/mysql/eco_reporting_responsibility.sql`
- `sql/mysql/eco_reporting_identity.sql`

手动初始化使用已导出的总 SQL：

```bash
mysql -uroot -p < sql/init/muchen_platform_mysql_init.sql
```

总 SQL 会自动创建 `muchen_platform` 数据库，并初始化 Quartz、系统管理、基础设施、会员、应用配置、应用装修表和默认数据。SQL 目录说明见 `sql/init/README.md`。

默认后台账号：

```text
租户：沐辰平台
账号：admin
密码：admin123
```

## 本地 Docker

在工作区根目录执行：

```bash
docker compose -f docker-compose.local.yml up -d mysql redis muchen-server
```

镜像拉取不稳定时可指定镜像源：

```bash
MYSQL_IMAGE=docker.m.daocloud.io/library/mysql:8.0 \
REDIS_IMAGE=docker.m.daocloud.io/library/redis:7-alpine \
MUCHEN_SERVER_JRE_IMAGE=docker.m.daocloud.io/library/eclipse-temurin:8-jre \
docker compose -f docker-compose.local.yml up -d mysql redis muchen-server
```

常用检查：

```bash
docker compose -f docker-compose.local.yml ps
curl http://localhost:48080/actuator/health
```

## 本地构建

需要 JDK 8 和 Maven。

```bash
mvn -pl :muchen-server -am -DskipTests package
```

产物：

```text
yudao-server/target/muchen-server.jar
```

本地直接运行时，默认读取 `yudao-server/src/main/resources/application-local.yaml`：

```bash
java -jar yudao-server/target/muchen-server.jar --spring.profiles.active=local
```

## 接口前缀

- 后台接口：`/admin-api`
- 小程序接口：`/app-api`

通用应用接口：

- `GET /app-api/app/config`
- `GET /app-api/app/decorate/template`
- `GET /admin-api/app/config/get`
- `PUT /admin-api/app/config/update`
- `GET /admin-api/app/decorate-template/get`
- `PUT /admin-api/app/decorate-template/update`

## 自测清单

```bash
mvn -pl :muchen-server -am -DskipTests package
docker compose -f docker-compose.local.yml config --services
```

服务启动后检查：

- `GET http://localhost:48080/actuator/health`
- 后台登录、菜单、字典、文件上传。
- 会员列表、会员标签、会员等级等基础页面。
- 小程序接口 `/app-api/app/config`、`/app-api/app/decorate/template`。

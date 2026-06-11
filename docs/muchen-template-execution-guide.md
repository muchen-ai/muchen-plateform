# muchen template execution guide

## Current Structure

```text
muchen-plateform/
├── muchen-server
├── muchen-admin-front
├── muchen-app
├── docker-compose.local.yml
└── docs
```

模板仓不保留具体业务需求、原型、交互稿或本地备份包。

## Local Requirements

- JDK 8
- Maven 3.9+
- Node.js 20.19+
- pnpm 8+
- Docker Desktop

## Docker Startup

全栈启动：

```bash
docker compose -f docker-compose.local.yml up -d --build
```

服务：

- `muchen-mysql`：MySQL 8，数据库 `muchen_platform`。
- `muchen-redis`：Redis 7。
- `muchen-server`：后端服务，端口 `48080`。
- `muchen-admin-front`：后台前端，端口 `80`。
- `muchen-app-h5`：小程序 H5，端口 `3000`。

常用检查：

```bash
docker compose -f docker-compose.local.yml ps
curl http://localhost:48080/actuator/health
```

如果已初始化过旧数据，重建本地数据库前先确认可以清空本地数据：

```bash
docker compose -f docker-compose.local.yml down -v
```

## Manual Checks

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

## SQL Baseline

Docker 自动执行：

- `muchen-server/sql/mysql/quartz.sql`
- `muchen-server/sql/mysql/muchen_platform.sql`
- `muchen-server/sql/mysql/member_schema.sql`

手动导入：

```bash
mysql -uroot -p < muchen-server/sql/init/muchen_platform_mysql_init.sql
```

验收点：

- `system_menu` 中“应用平台”只有一个根菜单。
- 默认租户为 `1 / 沐辰平台`。
- 默认管理员为 `admin / admin123`。
- 不存在 `mall_%`、`trade_%`、`pay_%`、`bpm_%` 等已删除业务表。

## Cleanup Checks

推荐残留扫描。下面的命令请把占位词替换为旧业务名、旧工程名和旧演示域名：

```bash
rg "<old-business-name>|<old-project-name>|<old-demo-domain>" .
rg "<old-mobile-prefix>|<old-mobile-name>|<old-business-route>" muchen-app muchen-admin-front muchen-server
```

允许保留：

- `cn.iocoder.yudao` Java 包名。
- 上游框架源码里的必要历史注释或 issue 链接。
- 第三方组件内部与模板运行无关的通用字符串。

## Release

清理和自测通过后打模板 tag：

```bash
git tag template-v1.0.0
git push origin main --tags
```

后续 skill 固定引用该 tag，避免模板变更影响已生成业务项目。

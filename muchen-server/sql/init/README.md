# 服务端初始化 SQL

本目录存放可直接手动导入的初始化 SQL。

## MySQL

导出文件：

```text
muchen_platform_mysql_init.sql
```

用途：

- 自动创建 `muchen_platform` 数据库。
- 按顺序初始化 Quartz、系统管理、基础设施、会员、应用配置、应用装修表和默认数据。
- 适合本地手动初始化、交付归档、后续环境迁移前的基线导入。

导入命令：

```bash
mysql -uroot -p < muchen_platform_mysql_init.sql
```

Docker 本地开发仍使用 `sql/mysql/` 下的分拆脚本，由根目录 `docker-compose.local.yml` 自动挂载执行：

- `sql/mysql/quartz.sql`
- `sql/mysql/muchen_platform.sql`
- `sql/mysql/member_schema.sql`
- `sql/mysql/eco_reporting.sql`
- `sql/mysql/eco_reporting_responsibility.sql`
- `sql/mysql/eco_reporting_identity.sql`

已存在的数据库不会再次执行 Docker 初始化目录中的脚本。为已有环境启用区域指标采集能力时，请在完成备份后依次执行后三个 `eco_reporting*.sql` 脚本；身份脚本会以可重复方式创建“区域指标填报”菜单、系统管理员和填报员权限。

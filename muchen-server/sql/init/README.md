# MySQL 空库安装器

仅对空数据库执行一次。总脚本由仓库根目录的 `python3 scripts/baseline.py` 根据 sql/mysql 下的 quartz、muchen_platform、member_schema 依次生成。可用 `--check` 检查一致性。

```bash
mysql -uroot -p -e 'CREATE DATABASE city_help CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci'
mysql -uroot -p city_help < muchen_platform_mysql_init.sql
```

总脚本不创建数据库、不选择固定库名、不删除已有表。请勿使用 `--force` 或在已有数据库重复导入。Docker 本地安装使用相同的三份分拆脚本，再执行 sql/local/admin.sql 加载本地管理员、关闭外发的短信模板和本地文件存储。交付环境不得加载该文件。

服务启动时由 Flyway 执行增量，详见[升级说明](../../../docs/template-v1.1.0.md)。已有库必须先核对表结构、数据归属和恢复方案。

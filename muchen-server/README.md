# muchen-server

框架层在 `yudao-framework`，系统管理、基础设施、会员、应用配置分属 system、infra、member、app。保留 `cn.iocoder.yudao` 包名。新业务参照 `yudao-module-feedback`，在根 POM 和 `yudao-server/pom.xml` 注册。

## 构建与运行

从仓库根目录执行 `bash scripts/dev.sh --server-only`。本目录内可单独构建后连接已准备好的本机 MySQL 与 Redis。

```bash
mvn -pl :muchen-server -am package -DskipTests
java -jar yudao-server/target/muchen-server.jar --spring.profiles.active=local
curl -fsS http://127.0.0.1:48080/app-api/app/config
```

原模板 local 默认数据库为 muchen_platform。派生项目由 Compose 使用生成的连接参数，原生运行时需同步数据源和 Redis 地址。默认启动环境为 prod，缺少生产配置将停止，见[发布说明](../docs/template-v1.1.0.md)。

## 数据与授权

空库按 [SQL 安装说明](sql/init/README.md) 初始化，启动时 Flyway 登记版本 0 并应用 `sql/migrations`。已发布脚本禁止改写。应用配置及装修按部署共享，管理操作同时验证原登录租户、当前租户及按钮权限。装修基于启用模板 id 和 version 更新，409 表示需重新读取，上一版快照留在数据库。

会员只能读取自己的反馈。运营人员按租户和 query、accept、reply 权限处理。0 待处理、1 处理中、2 已回复，状态变更使用条件更新。创建按租户、会员及 requestId 去重。附件为私有 JPEG 或 PNG，每张不超过 2 MiB，最多三张。未绑定的过期图片在本租户下次上传时清理。大文件和高吞吐场景应评估私有对象存储和独立清理任务。

## 检查

```bash
mvn -pl :muchen-server -am package -Dtest='cn.iocoder.yudao.module.app.**.*Test,cn.iocoder.yudao.module.feedback.**.*Test' -Dsurefire.failIfNoSpecifiedTests=false
```

根目录 `scripts/ci_server.sh` 使用独立的临时 Compose 项目和空库，需要已构建 JAR 及空闲的默认端口。仅在干净副本执行。单独联调时，只在隔离库导入 `scripts/test_members.sql` 后运行 `API_BASE_URL=http://127.0.0.1:48080 python3 scripts/test_api.py`。脚本实际创建反馈，修改后恢复品牌和装修内容，会增加模板版本号。

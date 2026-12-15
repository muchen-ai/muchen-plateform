# template-v1.1.0 发布与升级

## 本版边界

同一仓库保留五轮成果。前两轮集中在登录续接、昵称保存、返回和两个根栏目的视觉交互。第三轮加入可重复初始化、Compose 隔离、空库与升级分离、环境检查及三端 CI。第四轮统一刷新、上传、直达、品牌协议、装修版本和权限反馈。第五轮用会员反馈贯通移动端、后台、服务端和迁移，并增加生成器和配套技能。

默认按独立项目交付。应用配置和装修按部署共享，平台租户 1 负责维护。单库多客户独立品牌还需重新设计应用标识、文件路径、缓存及配置边界。

## 交付前检查

1. 在独立环境准备空库，按 [SQL 安装说明](../muchen-server/sql/init/README.md) 导入一次。已有库按下节升级。新库预置角色与用户编号 1 的关联，正式管理员需由运维写入 system_users，id 和 tenant_id 均为 1，口令使用独立 BCrypt 哈希。已有库核对实际关联与账号状态。禁止导入 sql/local 和 scripts/test_members.sql。
2. 配置启用的短信渠道和会员登录模板 user-sms-login，按启用功能配置其他验证码模板。检查正式的文件存储、OAuth2 客户端、微信参数、回调域名和租户。部署前使用受控预发布环境完成这些数据配置，检查已有短信和第三方客户端，轮换旧环境使用过的测试凭据。
3. 后端使用 prod，环境变量由部署系统注入。前端只能接收公开参数。配置正式用户协议、隐私政策、Logo、分享和品牌色后执行发布检查。预览使用指定后台来源和 H5 窗口，保持协议、域名与端口完全一致。
4. 正式发布前分别检查后台验证码登录、真实短信接收、分享落地、真机授权和私有附件。用普通会员、其他会员、只读运营和可回复运营分别验证访问边界。H5 需配置 history 路由回退到 index.html。

| 环境 | 必需配置 |
| --- | --- |
| 后端 | MUCHEN_DB_URL（MySQL JDBC URL）、MUCHEN_DB_USER、MUCHEN_DB_PASSWORD、MUCHEN_REDIS_HOST、MUCHEN_REDIS_PASSWORD、MUCHEN_ENCRYPTOR_KEY、MUCHEN_ADMIN_ORIGIN。Redis 默认 6379，可设 MUCHEN_REDIS_PORT |
| 数据加密 | MUCHEN_ENCRYPTOR_KEY 使用独立生成的 16、24 或 32 字节 AES 密钥。已有加密字段须先确认旧密钥并计划重加密，直接替换会导致无法读取 |
| 微信接入 | 按需注入后端 MUCHEN_WX_APPID、MUCHEN_WX_SECRET，公众号使用 MUCHEN_MP_APPID、MUCHEN_MP_SECRET。移动端 manifest.json 设置同一小程序 AppID 和 urlCheck |
| H5 和小程序 | MUCHEN_BASE_URL、MUCHEN_H5_URL、MUCHEN_ADMIN_ORIGIN 为 HTTPS 地址。体验版可单设 MUCHEN_TRIAL_BASE_URL，未设时跟随正式 API |
| 管理端 | VITE_BASE_URL 指向 HTTPS API 根地址，VITE_APP_H5_DOMAIN 指向 H5，验证码启用。不要把密码或服务端密钥放进 Vite 环境 |

```bash
(cd muchen-server && mvn -pl :muchen-server -am package -DskipTests)
(cd muchen-admin-front && corepack pnpm build:prod)
(cd muchen-app && corepack pnpm build:h5 && corepack pnpm build:mp-weixin)
python3 scripts/check_release.py https://api.example.org
```

将示例 API 替换为实际部署地址。脚本只读公开配置和装修，无法代替真实短信、存储、分享和微信平台测试。部署脚本使用 muchen-server.jar、prod 和 /app-api/app/config。

## 从旧版本升级

1. 记录现有提交、JAR、前端产物和配置，备份数据库、文件及密钥。在隔离库恢复并验证会员、角色、菜单、装修和现有业务。只在恢复验证通过后安排升级。
2. 对比现有库和 sql/mysql，确认表及列兼容、只有一份启用模板、app_config 编号 1 有效。服务启动会检查六张关键表的必要列。已有同名 Flyway 历史、目标表或新增列时先做差异评估，不能直接套用。旧 Compose 项目沿用原项目名 muchen-platform 与原卷，勿运行 down -v。
3. 无历史表的兼容库登记基线 0。V001 新增 app_config.agreements、app_decorate_template.version 和 previous_snapshot，只移除完整匹配的原始示例分享内容。V002 新增 feedback_ticket、feedback_attachment 及会员中心下的反馈菜单和三项权限，默认授予 super_admin。若定制项目已更改 /member 父菜单，应增加修正迁移。
4. 先发后端，再同步更新管理端和移动端。旧管理端没有版本号，须升级后才能发布装修。查 flyway_schema_history 和服务日志，验证内容保留、重启无重复菜单。迁移失败先停发，核对已执行的 DDL 和备份。不要删除历史表、强行重跑安装器或直接覆盖已发布的迁移文件。
5. 回退时保留新增字段和表，使用已验证兼容的旧应用包。若数据不兼容，暂停写入，恢复预演过的备份并核对升级后的新增数据。装修发布失误可直接在管理端恢复上一版，版本号继续递增。

## 关闭反馈与回带修复

初始化用 --no-feedback。已有项目将根 .env 的 FEEDBACK_ENABLED、后台 VITE_FEEDBACK_ENABLED 和移动端 MUCHEN_FEEDBACK_ENABLED 同时设为 false。原生后端设置 MUCHEN_FEEDBACK_ENABLED=false。重建应用，检查自定义菜单和装修链接。关闭保留数据和迁移历史。彻底移除时再删除模块注册、两端 API 和页面、pages.json 注册、首页与个人页入口，并用新迁移收回菜单和授权。按项目留存要求单独处理数据，始终保留历史 V002。

配套技能导出后用 template-source.json 记录模板提交。早期 template-v1.0.0 与当前 main 历史分开，先比较目录和迁移差异。使用 git merge-base 确认共同历史再择取提交。独立导出的项目可在模板检出中用 git diff old new -- 公共路径 生成补丁，在客户分支执行 git apply --check。保留业务页面和数据库定制，记录回带的提交及验收结果。不能用模板整树覆盖客户项目。

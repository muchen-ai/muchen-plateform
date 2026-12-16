# 沐辰小程序脚手架

以一个客户一个独立部署为默认方式。后端是 Spring Boot 模块化单体，管理端使用 Vue 3，移动端共用 uni-app H5 和微信小程序。模板包含系统管理、基础设施、会员、应用配置与装修。可选的意见反馈演示一条从会员提交到后台回复的业务流程。

## 在新副本启动

准备 Git、Python 3.9+、JDK 11、Maven 3.9、Node 22 与 Corepack、Docker Compose v2。配套 [沐辰开发技能](https://github.com/muchen-ai/muchen-skills/tree/main/skills/muchen-xiaochengxu-develop) 默认选择最新正式标签，并在 `template-source.json` 记录版本和提交号。

手动创建 `template-v1.1.1` 项目时，先启动 Docker，再在项目的父目录执行以下命令。此版本补充了中文注释和脚本说明，从 `template-v1.1.0` 升级无需新增数据库迁移。

```bash
git clone --branch template-v1.1.1 https://github.com/muchen-ai/muchen-plateform.git city-help
cd city-help
git remote rename origin template
git switch -c main
python3 scripts/init_project.py --id city-help --name 社区服务 --base-port 51000
bash scripts/dev.sh
```

直接试用原模板时可略过初始化，执行 `bash scripts/dev.sh`。脚本先构建 JAR，再启动 MySQL、Redis 和后端，读到有效应用配置后安装两端锁定依赖并启动前端。只启动后端加 `--server-only`。Apple Silicon 使用已有 amd64 镜像时可在命令前指定 `DOCKER_DEFAULT_PLATFORM=linux/amd64`。

| 服务 | 原模板端口 | 上述示例 | 用途 |
| --- | --- | --- | --- |
| API | 48080 | 51000 | `/app-api/app/config` 验证业务就绪 |
| 后台 | 8080 | 51001 | `http://127.0.0.1:51001` |
| H5 | 3000 | 51002 | `http://127.0.0.1:51002` |
| MySQL | 3306 | 51003 | 本地数据卷 |
| Redis | 6379 | 51004 | 本地缓存卷 |

空库本地管理员为 `admin / admin123`，租户为项目名，原模板为「沐辰平台」。本地短信码为 `9999`，新副本默认不外发短信。正式库须单独配置账号和短信。停止前端用 Ctrl+C，停止当前项目服务用 `docker compose -f docker-compose.local.yml down`，保留卷。

## 初始化约定

- 项目标识隔离 Compose 网络和卷。起始端口可省略，由标识推导。并行开发请选不同标识和互不重叠的端口段。`--db` 覆盖库名，`--logo` 接收 PNG，`--appid` 设置微信 AppID 并启用合法域名校验。
- `--domain example.org` 生成公开地址，分别指向 `api.example.org`、`admin.example.org` 和 `example.org`。不同域名可通过构建环境覆盖。新增的 `project.json` 记录非敏感初始化参数。保管根目录 `.env` 中的本地数据库凭据。
- 再次执行 `python3 scripts/init_project.py` 只补缺失的本机文件。接手已有数据库时先恢复原本的 `.env`，不要替换已有数据库密码。已运行项目通过后台调整品牌，通过新迁移升级数据库。
- `--no-feedback` 同步关闭管理菜单、移动入口和后端接口，保留表、权限记录和迁移历史。完全移除样板的步骤见[版本说明](docs/template-v1.1.0.md)。

## 业务开发和验证

先跑「我的 → 登录 → 修改昵称 → 保存 → 返回」，再跑「首页提交反馈 → 我的反馈 → 管理端受理和回复 → 会员查看详情」。在应用配置中管理名称、标志、主题、分享和协议，在首页装修中预览、发布或恢复上一版。

```bash
python3 scripts/new_feature.py --name repairs --title 报修
```

生成器写入移动端列表、详情、表单和 API 草稿，按生成的 README 注册页面、设计数据归属和菜单权限。已有同名模块会被保护。服务端新业务建立独立模块，按需接入。

- [后端与迁移](muchen-server/README.md) · [后台与权限](muchen-admin-front/README.md) · [移动端与交互](muchen-app/README.md)
- [发布配置、升级与回退](docs/template-v1.1.0.md) · [三端 CI](.github/workflows/member-profile.yml)

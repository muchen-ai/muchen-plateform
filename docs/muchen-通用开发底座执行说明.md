# muchen 通用开发底座执行说明

## 当前结构

```text
新星慧享/
├── muchen-server
├── muchen-admin-front
├── muchen-app
├── docker-compose.local.yml
└── docs
```

原始 zip 备份保留在根目录，不参与构建。

## 本地环境

建议版本：

- JDK 8
- Maven 3.9+
- Node.js 20.19+
- pnpm 8+
- Docker Desktop

本机没有全局 Maven 时，可使用临时 Maven：

```bash
/tmp/apache-maven-3.9.16/bin/mvn -s /tmp/muchen-maven-settings.xml -pl :muchen-server -am -DskipTests package
```

## 后端

目录：

```bash
cd muchen-server
```

打包：

```bash
mvn -pl :muchen-server -am -DskipTests package
```

产物：

```text
muchen-server/yudao-server/target/muchen-server.jar
```

默认接口：

- 后台接口：`http://localhost:48080/admin-api`
- 小程序接口：`http://localhost:48080/app-api`
- 本地烟测：`http://localhost:48080/app-api/app/config`
- 本地烟测：`http://localhost:48080/app-api/app/decorate/template`

说明：当前 `local` 配置未对外暴露 Actuator，`/actuator` 与 `/actuator/health` 返回 404。验收时以真实业务烟测接口为准；如果后续需要纳入监控，再单独开启 Actuator 暴露范围。

## 后台前端

目录：

```bash
cd muchen-admin-front
```

安装与构建：

```bash
pnpm install
pnpm build:local
```

开发启动：

```bash
pnpm dev
```

默认连接：

```text
VITE_BASE_URL=http://localhost:48080/admin-api
```

当前本地预览会话：

```bash
tmux attach -t muchen-admin
```

访问地址：`http://localhost:80/`

CLI 烟测如果遇到本机 `localhost` 优先解析到 IPv6，可使用 `http://127.0.0.1:80/`；当前 Vite 开发服务监听 IPv4 `0.0.0.0`。

说明：当前后台模板仍存在一批上游严格类型检查遗留问题，`pnpm ts:check` 尚未作为阻断项通过；`pnpm build:local` 已验证通过。后续如果要把类型检查纳入 CI，需要单独治理 `src/components`、`src/layout`、`src/views/system`、`src/views/infra` 的类型债。

## 小程序

目录：

```bash
cd muchen-app
```

安装与构建：

```bash
pnpm install
pnpm peers check
pnpm build:h5
pnpm build:mp-weixin
```

产物：

- H5：`muchen-app/dist/build/h5`
- 微信小程序：`muchen-app/dist/build/mp-weixin`

默认连接：

```text
MUCHEN_BASE_URL=http://localhost:48080
```

微信开发者工具导入 `dist/build/mp-weixin` 即可调试。微信端编译依赖 `@dcloudio/uni-mp-weixin` 已保留，`vite` 固定为 `5.2.8` 以匹配当前 DCloud 插件 peer 版本。构建时会出现 Sass `@import` 旧语法弃用警告，不影响当前产物。

`manifest.json` 已清理为首版 H5 + 微信小程序配置，微信 `appid` 默认留空；导入微信开发者工具前，按实际小程序主体补入自己的 AppID。

当前 H5 预览会话：

```bash
tmux attach -t muchen-app
```

访问地址：`http://localhost:3000/`

## Docker 本地启动

根目录执行：

```bash
docker compose -f docker-compose.local.yml build muchen-server
docker compose -f docker-compose.local.yml up -d mysql redis muchen-server
```

服务：

- `muchen-mysql`：MySQL 8，数据库 `muchen_platform`
- `muchen-redis`：Redis 7
- `muchen-server`：后端服务，端口 `48080`

初始化脚本：

- `muchen-server/sql/mysql/quartz.sql`
- `muchen-server/sql/mysql/muchen_platform.sql`
- `muchen-server/sql/mysql/member_schema.sql`

如果 Docker Hub 拉取不稳定，可替换镜像源：

```bash
MYSQL_IMAGE=docker.m.daocloud.io/library/mysql:8.0 \
REDIS_IMAGE=docker.m.daocloud.io/library/redis:7-alpine \
MUCHEN_SERVER_JRE_IMAGE=docker.m.daocloud.io/library/eclipse-temurin:8-jre \
docker compose -f docker-compose.local.yml build muchen-server

MYSQL_IMAGE=docker.m.daocloud.io/library/mysql:8.0 \
REDIS_IMAGE=docker.m.daocloud.io/library/redis:7-alpine \
MUCHEN_SERVER_JRE_IMAGE=docker.m.daocloud.io/library/eclipse-temurin:8-jre \
docker compose -f docker-compose.local.yml up -d mysql redis muchen-server
```

如果已初始化过旧数据，重建本地数据库前先确认可以清空本地数据，再执行：

```bash
docker compose -f docker-compose.local.yml down -v
```

## 品牌资产

当前统一使用 `docs/assets/muchen-logo-mark-v1.png` 作为原始预览稿，透明底标准图为 `docs/assets/muchen-logo-transparent.png`。

已落地的运行时 logo：

- 后台侧边栏、登录页、二维码登录：`muchen-admin-front/src/assets/imgs/logo.png`
- 后台启动加载页：`muchen-admin-front/public/logo.png`
- 后台浏览器图标：`muchen-admin-front/public/favicon.ico`
- 小程序/H5 默认头像、应用配置、分享图：`muchen-app/static/logo.png`
- 小程序/H5 浏览器图标：`muchen-app/static/favicon.png`

后端默认应用配置和初始化 SQL 已同步指向 `/static/logo.png`；本地 PostgreSQL 运行库也已同步更新 `app_config.logo`、`app_config.share.image` 和默认 OAuth2 客户端 logo。

## 自测记录

最近一次自测时间：`2026-06-04 19:15:42 +0800`

已执行并通过：

- 后端：`mvn -pl :muchen-server -am -DskipTests package`，通过，生成 `muchen-server.jar`。
- 后端接口：`GET /app-api/app/config`，返回 `沐辰应用`、默认租户 `1`。
- 后端接口：`GET /app-api/app/decorate/template`，返回 `默认首页`，包含默认首页组件。
- 后台：`pnpm build:local`，通过。
- 后台预览：`http://localhost:80/`，Chrome 截图验证为 `沐辰管理平台` 登录页，没有旧加载页。
- 小程序：`pnpm peers check`，通过。
- 小程序：`pnpm build:h5`，通过。
- 小程序：`pnpm build:mp-weixin`，通过。
- 小程序 H5 预览：`http://localhost:3000/`，Chrome DevTools 强制 390px 移动视口验证通过，首页无“未找到模板”，宫格无横向溢出。
- Docker：`docker compose -f docker-compose.local.yml config --services`，通过，服务为 `mysql`、`redis`、`muchen-server`。

已执行但未作为通过项：

- 后台：`pnpm ts:check`，未通过，剩余为模板遗留严格类型问题，已记录为后续治理项；当前 `pnpm build:local` 可通过。
- Docker：使用镜像源参数拉取 MySQL/JRE 时，Redis 镜像已存在，MySQL 大层下载速度过慢，本次手动中止；没有启动或删除业务容器。编排文件已校验，网络稳定后重新执行 Docker 启动命令即可继续完整容器化验证。

Logo 更换自测时间：`2026-06-04 21:35:26 +0800`

- 后台：`pnpm build:local`，通过；`http://localhost:80/logo.png`、`/favicon.ico` 返回 200。
- 小程序 H5：`pnpm build:h5`，通过；`http://localhost:3000/static/logo.png`、`/static/favicon.png` 返回 200。
- 小程序微信端：`pnpm build:mp-weixin`，通过；产物包含 `dist/build/mp-weixin/static/logo.png` 和 `static/favicon.png`。
- 后端接口：`GET /app-api/app/config` 返回 `logo: "/static/logo.png"`、`share.image: "/static/logo.png"`。
- Playwright：后台登录页、H5 首页、H5 我的页 console error 均为 0；截图保存于 `output/playwright/admin-logo.png`、`output/playwright/app-home.png`、`output/playwright/app-user-logo.png`。
- 未执行：后端 Maven 编译。本机当前 shell 没有 `mvn`，项目也没有 Maven wrapper；本次后端改动仅为默认 logo 字符串，并已通过运行中接口验证。

依赖清理复核时间：`2026-06-04 21:39:42 +0800`

- 后台：移除未直接使用的 `sortablejs` 依赖；`vuedraggable` 自身仍按需携带 `sortablejs`。
- 小程序：移除未启用的 `vconsole` 依赖，并删除对应空调试入口。
- 复核扫描：`sortablejs`、`vconsole`、已删除业务模块启动依赖无源码命中。
- 复核构建：`muchen-admin-front pnpm build:local`、`muchen-app pnpm build:h5`、`muchen-app pnpm build:mp-weixin` 均通过。

README 和 SQL 交付复核时间：`2026-06-04 21:50:28 +0800`

- 根目录 `README.md` 已补齐三端职责、默认端口、启动顺序、默认账号、初始化 SQL、常用自测命令和文档索引。
- `muchen-server/README.md` 已补齐模块范围、目录说明、Docker/手动数据库初始化、本地构建、接口前缀和自测清单。
- `muchen-admin-front/README.md` 已补齐环境变量、启动/构建、保留菜单、清理范围、品牌资源和联调自测清单。
- `muchen-app/README.md` 已补齐环境变量、H5/微信小程序启动构建、后端接口、装修组件、品牌资源和联调自测清单。
- 服务端初始化总 SQL 已导出到 `muchen-server/sql/init/muchen_platform_mysql_init.sql`，可直接执行 `mysql -uroot -p < muchen_platform_mysql_init.sql`。
- SQL 导出目录说明已新增到 `muchen-server/sql/init/README.md`；Docker 仍使用 `sql/mysql/` 下的分拆脚本。

README 和 SQL 自测时间：`2026-06-04 21:55:29 +0800`

- SQL 总文件存在且非空，包含 `CREATE DATABASE IF NOT EXISTS muchen_platform`、`USE muchen_platform`、Quartz、系统用户、应用配置、应用装修、会员用户等关键表。
- Docker 编排校验：`docker compose -f docker-compose.local.yml config --services` 返回 `mysql`、`redis`、`muchen-server`。
- 后端构建：指定 JDK 8 执行 `mvn -pl :muchen-server -am -DskipTests package`，22 个模块全部 `SUCCESS`，产物为 `muchen-server/yudao-server/target/muchen-server.jar`。
- 后台构建：`pnpm build:local` 通过，产物包含 `muchen-admin-front/dist/index.html`。
- 小程序 H5 构建：`pnpm build:h5` 通过，产物包含 `muchen-app/dist/build/h5/index.html`。
- 小程序微信端构建：`pnpm build:mp-weixin` 通过，产物包含 `app.json`、`app.js`、`app.wxss`、`project.config.json`。
- 残留扫描：已删除模块和旧品牌关键字未发现会进入当前启动链路的源码残留；命中项仅为文档原型、图标字体名、通用英文 `small`、示例 VO 字符串等非启动链路内容。

## 清理确认

已删除或移出首版构建链路：

- 后端业务模块：AI、BPM、CRM、ERP、IM、IoT、Mall、MES、MP、Pay、Report、WMS。
- 后台业务页面/API/store/组件：商城、支付、BPM、CRM、ERP、AI、IoT、MES、WMS、IM、MP。
- 小程序业务页面/API/store/组件：商品、购物车、订单、售后、分销、秒杀、拼团、优惠券、支付等。
- 小程序非首版平台配置：App 原生、支付宝、百度、头条、京东小程序 manifest 配置。
- 三端上游演示截图目录：`.image`，不参与首版运行，已删除。

已扫描初始化 SQL，商城、支付、BPM、CRM、ERP、AI、IoT、MES、WMS、IM、MP、交易、营销、统计等已删除模块关键字无残留。

阶段性扫描显示，首版启动链路已移除商城、支付、BPM、CRM、ERP、AI、IoT、MES、WMS、IM、MP 等业务模块引用；后端 Java 包名仍按方案保留 `cn.iocoder.yudao`。

最新残留扫描已覆盖旧品牌、旧前端工程名、报表、支付宝、非首版模块模板名、已删除工作流组件等关键字。扫描范围包含 `muchen-server`、`muchen-admin-front`、`muchen-app`、`docs`，并排除 `node_modules`、`target`、`dist`、`unpackage`、锁文件和第三方 `uni_modules`。结果为空。`muchen-app/uni_modules` 是第三方组件源码目录，内部可能保留跨端条件编译字符串，不计入本项目运行源码残留。

# 区域智能问数阿里云部署实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将管理后台、Spring 后端、MySQL、Redis、移动 H5 和 WeKnora 能力安全部署到阿里云 `47.116.36.151`，具备 HTTPS、备份、健康检查、回滚和发布后监控。

**Architecture:** 使用独立的生产 Docker Compose 项目部署业务系统，不复用现有 Hami 数据库容器；公网只暴露统一 HTTPS 入口，MySQL、Redis、Spring Boot 和 WeKnora 内部服务只在 Docker 网络或回环地址开放。移动 App 只访问统一 HTTPS API，WeKnora 由 Spring 后端通过受控 API 调用，不向 App 暴露内部密钥。

**Tech Stack:** Ubuntu 26.04、Docker 29、Docker Compose、Caddy/Nginx、Spring Boot 2.7 / Java 8、MySQL 8、Redis 7、UniApp H5、WeKnora Docker Compose

---

### Task 1: 服务器容量和发布前安全门禁

**Files:**
- Create: `deploy/preflight.sh`
- Create: `deploy/README.md`

- [ ] 备份现有 `/srv/kepugansu`、`/opt/region-demo` 的编排文件和数据库；此步骤只复制，不删除。
- [ ] 将系统盘从 40GB 扩容到至少 80GB；若暂不扩容，必须先经用户批准清理旧 release、incoming 包和无引用 Docker 镜像，使可用空间达到至少 15GB。
- [ ] 编写预检脚本，检查剩余磁盘、内存、Docker、端口、DNS、TLS、镜像拉取和备份目录。
- [ ] 运行预检；磁盘不足、域名未解析或备份失败时禁止继续部署。
- [ ] 提交：`ops: add aliyun deployment preflight`。

### Task 2: 建立生产编排和秘密管理

**Files:**
- Create: `deploy/docker-compose.prod.yml`
- Create: `deploy/.env.example`
- Create: `deploy/nginx/admin.conf`
- Create: `deploy/nginx/mobile.conf`
- Modify: `.gitignore`

- [ ] 定义 `mysql`、`redis`、`muchen-server`、`muchen-admin` 和 `muchen-mobile-h5` 服务及健康检查。
- [ ] MySQL、Redis 不映射公网端口；Spring Boot 仅在内部网络暴露 48080。
- [ ] 将数据库密码、JWT、API 加密密钥、OSS 和 WeKnora Token 放入服务器 `.env`，仓库只保留变量名和安全说明。
- [ ] Nginx 为管理端和移动 H5 配置 SPA 回退，并将 `/admin-api/`、`/app-api/` 代理到 Spring Boot。
- [ ] 运行 `docker compose -f deploy/docker-compose.prod.yml config`，确认无明文秘密和端口冲突。
- [ ] 提交：`ops: add production compose stack`。

### Task 3: 构建可重复发布制品

**Files:**
- Create: `muchen-admin-front/Dockerfile`
- Create: `muchen-app/Dockerfile.h5`
- Modify: `muchen-server/yudao-server/Dockerfile`
- Create: `deploy/build-release.sh`

- [ ] 后端运行单元与集成测试，并使用 Maven 生成 `muchen-server.jar`。
- [ ] 管理端运行 ESLint、E2E 和 `pnpm build:prod`；生产 API 改为同源相对路径，禁止 `localhost`。
- [ ] 移动端以 `live` 模式和生产 HTTPS 地址运行测试并构建 H5。
- [ ] 构建带唯一版本标签的三个镜像，记录 Git commit、构建时间和 SHA-256。
- [ ] 导出镜像或推送到受控镜像仓库，禁止在服务器现场用未锁定源码直接构建。
- [ ] 提交：`ops: add reproducible release build`。

### Task 4: 数据库初始化、迁移和回滚基线

**Files:**
- Create: `deploy/scripts/backup-db.sh`
- Create: `deploy/scripts/migrate-db.sh`
- Create: `deploy/scripts/restore-db.sh`

- [ ] 对本地 `muchen_platform` 做结构、菜单、角色、模拟业务数据和文件引用审计。
- [ ] 生成部署前数据库备份并校验可恢复性。
- [ ] 在阿里云独立 MySQL 8 容器初始化基础 SQL，再按版本顺序应用 eco reporting 迁移。
- [ ] 验证 `admin` 账号启用、`super_admin` 角色绑定和 `/eco/dashboard` 菜单授权不会因重建数据库丢失。
- [ ] 执行接口冒烟测试：登录、权限、dashboard overview、任务、填报和汇总。
- [ ] 提交：`ops: add database backup and migration workflow`。

### Task 5: 部署管理端、后端和移动 H5

**Files:**
- Create: `deploy/deploy.sh`
- Create: `deploy/rollback.sh`

- [ ] 将发布目录固定为 `/opt/regional-intelligence/releases/${RELEASE_VERSION}`，`current` 软链接指向当前版本。
- [ ] 上传镜像与生产配置，先启动 MySQL、Redis，再启动 Spring Boot，健康后启动两个前端。
- [ ] 为系统分配独立域名并将 DNS A 记录指向 `47.116.36.151`；域名未确定前不生成正式 APK。
- [ ] 在现有 80/443 入口增加反向代理和自动 TLS，不新增公网数据库端口。
- [ ] 验证管理后台、大屏、移动 H5 和 API；随后再让 Android APK 指向正式 HTTPS 域名。
- [ ] 演练回滚：切回上一镜像版本和上一数据库备份，记录恢复时间。
- [ ] 提交：`ops: add versioned deployment and rollback`。

### Task 6: 补全 WeKnora 并通过后端集成

**Files:**
- Modify: `deploy/docker-compose.prod.yml`
- Create: `deploy/weknora.env.example`
- Modify: `muchen-server/yudao-module-eco-reporting/**`

- [ ] 按 WeKnora 官方最小 Compose 补齐 `app` 和 `docreader`；官方编排显示核心运行还依赖 frontend、PostgreSQL 和 Redis。
- [ ] 生产环境设置独立 JWT、系统加密密钥、管理员、LLM/Embedding 和存储配置；禁用公开注册。
- [ ] 将 WeKnora API 仅暴露在内部网络，通过 Spring 后端实现知识检索、证据引用和问数编排。
- [ ] 为问数接口增加超时、限流、审计、敏感信息过滤和无证据拒答。
- [ ] 验证知识导入、检索、引用链、模型异常降级和权限隔离。
- [ ] 提交：`feat: integrate WeKnora through backend gateway`。

### Task 7: 上线验收与持续运维

**Files:**
- Create: `deploy/smoke-test.sh`
- Create: `deploy/operations-runbook.md`

- [ ] 自动检查 HTTPS、健康接口、登录、权限、管理大屏、移动 H5、真实数据和 WeKnora 问答。
- [ ] 配置容器日志轮转、数据库每日备份、文件备份、磁盘 80% 告警和服务健康告警。
- [ ] 完成 1920×1080 大屏截图、Android 真机截图和接口测试报告。
- [ ] 记录域名、镜像版本、数据库版本、回滚命令和负责人。
- [ ] 发布后观察 30 分钟，确认错误率、内存、磁盘和响应时间稳定。
- [ ] 提交：`docs: add production operations runbook`。

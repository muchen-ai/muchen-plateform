# 区域智能问数 App 打包实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 `muchen-app` 从当前可编译的 UniApp 原型，交付为连接生产服务、可安装验收、可持续升级的 Android APK；iOS 在取得苹果证书后沿同一版本线单独交付。

**Architecture:** 继续使用 UniApp Vue 3 作为跨端代码层；CLI 负责 H5、微信小程序和 App Plus 资源编译，HBuilderX 负责 Android 原生云打包。生产地址和数据模式通过发布环境注入，页面代码不得出现服务器 IP、密钥或签名口令。

**Tech Stack:** UniApp Vue 3、Vite 5、Pinia、HBuilderX、Android APK、Playwright、Vitest

---

### Task 1: 建立发布门禁，禁止 Mock 版本误发

**Files:**
- Modify: `muchen-app/.env`
- Create: `muchen-app/.env.production.example`
- Test: `muchen-app/region/release-config.spec.js`

- [ ] 编写失败测试，断言生产构建必须满足 `MUCHEN_REGION_DATA_MODE=live`、API 地址必须是 HTTPS、地址中不得出现 `localhost` 或 `127.0.0.1`。
- [ ] 运行 `pnpm vitest run region/release-config.spec.js`，确认当前配置因 `mock` 和本机地址而失败。
- [ ] 增加不含秘密的生产配置模板，并让打包命令在配置不合规时立即退出。
- [ ] 运行发布配置测试，确认通过。
- [ ] 提交：`test: guard mobile production configuration`。

### Task 2: 完成真实接口闭环验收

**Files:**
- Modify: `muchen-app/region/shared/*-live.js`
- Modify: `muchen-app/sheep/request/index.js`
- Test: `muchen-app/region/**/*.spec.js`
- Test: `muchen-app/e2e/**/*.spec.ts`

- [ ] 逐页盘点总览、指标、预警、部门、填报、智能问数仍使用 Mock 的位置。
- [ ] 为每条真实 API 写失败测试，覆盖登录、Token、租户头、401 刷新、403 权限和接口异常降级。
- [ ] 将可由 `muchen-server` 提供的数据切换到 `/admin-api/eco/mobile/**` 或最终确定的 App API 门面。
- [ ] 保留演示数据时必须显示“示例数据”，生产模式不得静默回落到 Mock。
- [ ] 运行 `pnpm test:unit` 和关键页面 E2E，确认真实接口闭环。
- [ ] 提交：`feat: connect mobile app to production data`。

### Task 3: 固化应用身份、版本和视觉资产

**Files:**
- Modify: `muchen-app/manifest.json`
- Create: `muchen-app/static/app-icons/`
- Create: `muchen-app/docs/release-metadata.md`

- [ ] 确认 Android 包名、DCloud AppID、应用名称“区域智能问数”和首发版本号。
- [ ] 准备 Android 自适应图标、普通图标、启动图和隐私政策地址。
- [ ] 将 `versionName` 与 `versionCode` 设为单调递增，并记录版本规则。
- [ ] 运行 `pnpm build:app-plus`，检查 manifest 和资源均进入 `dist/build/app`。
- [ ] 提交：`chore: configure mobile release identity`。

### Task 4: 建立 Android 签名和 HBuilderX 打包环境

**Files:**
- Create: `muchen-app/docs/android-signing.md`
- Modify: `.gitignore`

- [ ] 安装与当前 UniApp 编译器兼容的 HBuilderX 正式版。
- [ ] 生成或导入正式 JKS；证书文件和密码只进入本机安全存储，不进入 Git。
- [ ] 在 `.gitignore` 中拒绝 `*.jks`、`*.keystore`、签名口令文件和原生临时产物。
- [ ] 在 HBuilderX 中导入 `muchen-app`，配置包名、DCloud AppID、证书和 APK 格式。
- [ ] 记录证书 SHA-256 指纹、有效期、保管人和恢复流程，不记录明文密码。
- [ ] 提交：`docs: add android signing runbook`。

### Task 5: 生成并验收首个 APK

**Files:**
- Output: `muchen-app/releases/android/区域智能问数-${RELEASE_VERSION}-release.apk`
- Create: `muchen-app/releases/android/${RELEASE_VERSION}-checksums.txt`
- Create: `muchen-app/docs/release-checklist.md`

- [ ] 运行 `pnpm test:unit`。
- [ ] 运行 `pnpm build:h5 && pnpm build:mp-weixin && pnpm build:app-plus`。
- [ ] 使用 HBuilderX“发行 → App-Android/iOS-云打包”生成签名 APK；DCloud 官方说明云打包需配置包名、证书和安装包格式。
- [ ] 在至少一台 Android 真机安装，验证首次启动、登录、总览、指标、填报、智能问数、附件和退出登录。
- [ ] 验证断网、Token 过期、接口超时和服务端 5xx 的可理解提示。
- [ ] 生成 SHA-256 校验文件并完成发布检查表。
- [ ] 提交：`chore: prepare android release artifacts`，APK 本体按项目制品策略保存，不直接提交 Git。

### Task 6: iOS 独立发布分支

**Files:**
- Modify: `muchen-app/manifest.json`
- Create: `muchen-app/docs/ios-release.md`

- [ ] 取得 Apple Developer Team、Bundle ID、Distribution Certificate 和 Provisioning Profile 后再启动本任务。
- [ ] 配置隐私清单、网络权限、图标、启动图和最低 iOS 版本。
- [ ] 使用 HBuilderX 云打包或 Xcode 离线打包生成 IPA。
- [ ] 通过 TestFlight 完成真机、审核元数据和隐私合规验收。
- [ ] 提交：`docs: add ios release runbook`。

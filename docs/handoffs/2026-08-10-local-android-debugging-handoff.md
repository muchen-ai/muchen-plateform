# 如何在本地电脑接手区域智能问数 App 真机调试

这份文档是给本地电脑上的 Codex 和开发人员使用的交接说明。当前唯一主线是：连接荣耀 Android 手机，复现 App 启动白屏，取得完整运行日志，定位根因并完成真机回归。

## 给本地 Codex 的第一条指令

在仓库根目录把下面这段话发给 Codex：

```text
请先完整阅读 docs/handoffs/2026-08-10-local-android-debugging-handoff.md，严格按“下一步执行顺序”接手。当前首要目标是解决 muchen-app 在荣耀 Android 真机启动白屏。先确认分支、环境和 HBuilderX 运行方式，再用 adb/HBuilderX 获取日志；没有日志证据前不要猜测修改。修复时先写能复现根因的测试，完成后运行文档中的回归命令，并在荣耀手机上确认登录页或首页真实可见。不要提交 APK、签名证书、密码、设备日志或 HBuilderX 临时产物，不要强推，不要擅自合并 main。
```

## 当前代码位置

### 主工程

| 项目 | 值 |
| --- | --- |
| GitHub | `git@github.com:muchen-ai/muchen-plateform.git` |
| 当前开发分支 | `feat/mobile-decision-app-v2` |
| 交接基线提交 | `7f1b88e` |
| App 目录 | `muchen-app` |
| 管理端和大屏 | `muchen-admin-front` |
| Spring 后端 | `muchen-server` |
| 生产部署配置 | `deploy` |

区域智能问数的 App、大屏、后端和部署配置目前都在 `feat/mobile-decision-app-v2`，尚未合并到 `main`。本地电脑不能直接在 `main` 上继续，否则会缺少最新实现。

### WeKnora

WeKnora 是独立仓库，当前不阻塞 App 启动白屏排查。

| 用途 | 分支 | 交接基线提交 |
| --- | --- | --- |
| 区域智能问数知识库与治理工作台 | `gov` | `455cc7a` |
| 按用户隔离的嵌入会话历史 | `gov_hami` | `caa2bd1` |

仓库地址：`git@github.com:muchen-ai/WeKnora.git`。

只有排查智能问数嵌入、知识检索或会话历史时才需要拉取 WeKnora。单纯解决 Android 启动白屏，先只处理 `muchen-plateform/muchen-app`。

## 在本地电脑取得正确代码

首次克隆：

```bash
git clone git@github.com:muchen-ai/muchen-plateform.git
cd muchen-plateform
git switch feat/mobile-decision-app-v2
git pull --ff-only origin feat/mobile-decision-app-v2
git status --short --branch
```

已经克隆过：

```bash
cd muchen-plateform
git fetch origin --prune
git switch feat/mobile-decision-app-v2
git pull --ff-only origin feat/mobile-decision-app-v2
git status --short --branch
```

期望状态：

```text
## feat/mobile-decision-app-v2...origin/feat/mobile-decision-app-v2
```

如果工作区已有修改，先检查修改归属，不要执行 `git reset --hard` 或覆盖未知文件。

## 当前实现状态

### 已完成

- App 名称：`区域智能问数`。
- DCloud AppID：`__UNI__65A3809`。
- Android 包名：`com.muchen.regionintelligence`。
- 版本：`versionName=2026.04.2`，`versionCode=185`。
- Android ABI：`armeabi-v7a`、`arm64-v8a`。
- 已声明网络权限，并允许当前演示环境使用 HTTP 明文流量。
- App 图标已经写入 `muchen-app/static/app-icons/`。
- `APP-PLUS` 平台现在会识别为 `name=App`、`platform=app`，不再弹“暂不支持该平台”。
- 首页读取 `window` 和 URL 参数的逻辑已限制为 H5 编译，避免直接进入 App 运行时。
- CLI 构建已经通过：H5 和 App-Plus 均可产出。
- App 单元测试已通过：72 个测试文件、397 个测试。

### 尚未完成

- 荣耀手机上打开 App 仍然显示白屏。
- 目前没有从出问题手机取得 HBuilderX 控制台日志或 `adb logcat`，因此根因尚未确认。
- 最新源码还没有在本地电脑连接荣耀手机后重新运行和验收。
- 真机白屏修复完成前，不应把当前 APK 当作可交付版本。

## 关键配置参考

### 开发运行配置

`muchen-app/.env` 当前包含：

```text
MUCHEN_DEV_BASE_URL=http://127.0.0.1:48080
MUCHEN_REGION_API_BASE_URL=http://localhost:18405
MUCHEN_REGION_DATA_MODE=mock
```

`127.0.0.1` 和 `localhost` 在手机里指向手机自身，不是开发电脑。HBuilderX 真机运行若加载开发配置，接口请求一定无法访问电脑上的服务。调试时需要根据目标选择：

1. 只验证页面能否启动：保持 Mock 数据，但确认 App 初始化不会依赖无法访问的开发接口。
2. 联调本地后端：将地址改为开发电脑在同一局域网中的 IP，并确认手机能够访问该端口。
3. 联调演示服务器：使用阿里云可访问地址，先用手机浏览器验证网络连通性。

不要把个人电脑局域网 IP 直接提交为公共默认值。

### 当前生产演示配置

`muchen-app/.env.production` 指向：

```text
http://47.116.36.151:18401
```

当前 `manifest.json` 已设置 `usesCleartextTraffic=true`，用于兼容这个 HTTP 演示地址。正式交付仍应切换到 HTTPS；本次白屏排查不要顺带改造生产域名和证书。

### 启动链路

```text
main.js
  -> 创建 Vue App 和 Pinia
App.vue onLaunch
  -> MuchenInit()
  -> 初始化 app store、平台、路由与用户状态
页面进入
  -> sheep/request/index.js 使用 MUCHEN_REGION_API_BASE_URL
  -> 读取 token、refresh-token、tenant-id
```

优先检查启动链路中的同步异常。任何模块在页面挂载前抛错，都可能表现为整页白屏。

## 本地环境准备

需要安装：

- Git。
- Node.js `>=20.19.0`。
- pnpm `>=8.6.0`。
- 与项目 UniApp 编译器兼容的 HBuilderX 正式版。
- Android Platform Tools，确保终端能执行 `adb`。
- 荣耀手机已开启“开发者选项”和“USB 调试”。

安装前端依赖并验证基线：

```bash
cd muchen-app
pnpm install
pnpm test:unit
pnpm build:app-plus
```

期望结果：397 个测试通过，并生成 `muchen-app/dist/build/app`。

## 下一步执行顺序

### 1. 先建立可重复的真机运行路径

1. 用 HBuilderX 导入仓库内的 `muchen-app` 源码目录。
2. 连接荣耀手机，执行：

   ```bash
   adb devices
   ```

3. 确认设备状态为 `device`，不是 `unauthorized` 或 `offline`。
4. 在 HBuilderX 选择“运行到 Android App 基座”。
5. 记录 HBuilderX 版本、手机型号、Android/MagicOS 版本、运行基座类型和构建模式。

不要先做新的云打包。调试基座能提供更直接的 JavaScript 和原生日志。

### 2. 复现前清空日志

macOS/Linux：

```bash
adb logcat -c
adb shell am force-stop com.muchen.regionintelligence
adb logcat -v time | tee regional-intelligence-app.log
```

Windows PowerShell：

```powershell
adb logcat -c
adb shell am force-stop com.muchen.regionintelligence
adb logcat -v time | Tee-Object -FilePath regional-intelligence-app.log
```

然后在手机上启动 App，等待白屏出现 10 秒，再停止日志命令。设备日志可能包含账号、Token 或设备信息，只保存在本机，不提交 Git。

建议同时保留一份过滤视图：

```bash
adb logcat -v time | grep -iE 'AndroidRuntime|FATAL|chromium|console|uniapp|weex|plus|muchen|regionintelligence'
```

Windows 可使用：

```powershell
adb logcat -v time | Select-String -Pattern 'AndroidRuntime|FATAL|chromium|console|uniapp|weex|plus|muchen|regionintelligence'
```

### 3. 按证据判断故障层级

| 现象 | 优先检查 |
| --- | --- |
| App 进程直接退出或重启 | `AndroidRuntime`、原生插件、manifest、ABI |
| 进程存在但页面全白 | JavaScript 首屏异常、`MuchenInit()`、页面挂载、条件编译 |
| 页面出现后数据为空 | 实际加载的 `.env`、API 地址、HTTP/HTTPS、权限和租户头 |
| 只在自定义基座失败 | HBuilderX/CLI 编译器版本、基座版本、原生模块配置 |
| 只在云打包 APK 失败 | 云端构建模式、签名包配置、生产环境变量、版本缓存 |

先锁定第一条明确异常及其调用栈。不要同时重构启动、网络、页面和打包配置。

### 4. 重点核查四个高概率位置

1. `muchen-app/App.vue`：`onLaunch` 中的 `MuchenInit()` 是否同步抛错。
2. `muchen-app/sheep/index.js` 和 `muchen-app/sheep/store/app.js`：初始化是否在无后端或无 Token 时中断页面挂载。
3. `muchen-app/sheep/request/index.js`：模块加载时是否因 API 地址、平台信息或运行时对象异常而抛错。
4. `muchen-app/pages/index/index.vue` 及其直接依赖：是否还有未被条件编译保护的浏览器专属 API。

同时打印或通过调试器确认 App 实际获得的以下值，但不要打印 Token：

```text
process.env.NODE_ENV
MUCHEN_BASE_URL
MUCHEN_REGION_API_BASE_URL
平台 name/platform/os
当前首屏路由
```

### 5. 用测试固定根因后再修复

发现根因后：

1. 先在 `muchen-app/region/` 下添加最小失败测试，或扩展已有的 `platform-app.spec.js`、`app-shell.spec.js`、认证测试。
2. 运行该测试确认修复前失败。
3. 做最小修改。
4. 运行目标测试和全量单测。
5. 重新运行到同一台荣耀手机。

不要用延时、吞异常或整段 `try/catch` 隐藏启动错误。界面可以优雅降级，但日志必须保留根因。

### 6. 完成回归

```bash
cd muchen-app
pnpm test:unit
pnpm build:h5
pnpm build:app-plus
```

真机至少验证：

- 冷启动能显示登录页或已登录首页，不出现白屏。
- 清除 App 数据后重新启动正常。
- 断网启动时出现可理解状态，不白屏、不闪退。
- 登录失败有提示，成功后能进入首页。
- 总览、指标、预警、部门、智能问数和“我的”可进入。
- App 退到后台再返回仍正常。
- 杀死进程后重新启动仍正常。

## 提交规则

修复仍提交到：

```text
feat/mobile-decision-app-v2
```

建议提交格式：

```bash
git add <明确的源码和测试文件>
git commit -m "fix: resolve Android app startup blank screen"
git push origin feat/mobile-decision-app-v2
```

禁止提交：

- APK、AAB、HBuilderX 构建缓存和 `dist/`。
- `*.jks`、`*.keystore`、证书密码和 DCloud 登录信息。
- `adb logcat` 原始日志、手机截图中的个人信息。
- 本地 IP、临时代理地址、真实 Token 和账号密码。

不要强推，不要在真机验证前合并 `main`。

## 完成标准

只有同时满足以下条件，才能报告白屏已解决：

1. 有日志或可重复测试说明原始根因。
2. 修复包含自动化回归测试。
3. `pnpm test:unit` 全部通过。
4. `pnpm build:h5` 和 `pnpm build:app-plus` 通过。
5. 荣耀手机冷启动、清数据启动、断网启动均不白屏。
6. 登录与至少一个核心业务页面完成真机验证。
7. 修复已提交并 push 到 `feat/mobile-decision-app-v2`。

## 已知验证基线

Mac Studio 交接前最后一次验证：

- App 单元测试：72 个文件、397 个测试通过。
- H5 构建：通过。
- App-Plus 构建：通过。
- 管理端生产构建：通过。
- 区域智能问数大屏 E2E：3 条通过，包含 1920×1080 无横向溢出。
- Spring 后端：23 个 Maven 模块测试通过。
- WeKnora `gov_hami`：245 个前端测试、类型检查和生产构建通过；相关 Go 包测试通过。

这些结果证明源码能编译，但不能替代荣耀手机真机验收。

## 相关文档

- [区域智能问数 App 打包实施计划](../superpowers/plans/2026-08-10-regional-intelligence-app-packaging.md)
- [区域智能问数阿里云部署实施计划](../superpowers/plans/2026-08-10-regional-intelligence-aliyun-deployment.md)
- [App 工程说明](../../muchen-app/README.md)

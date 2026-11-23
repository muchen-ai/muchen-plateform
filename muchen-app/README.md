# muchen-app

`muchen-app` 是沐辰通用小程序开发平台的小程序端底座，首版支持 H5 和微信小程序。

## 环境要求

- Node.js `>= 20.19.0`
- pnpm `>= 8.6.0`

安装依赖：

```bash
pnpm install
```

## 环境变量

配置文件：`.env`

本地开发关键项：

```text
MUCHEN_DEV_BASE_URL=http://127.0.0.1:48080
MUCHEN_API_PATH=/app-api
MUCHEN_DEV_PORT=3000
MUCHEN_H5_URL=http://127.0.0.1:3000
MUCHEN_TENANT_ID=1
MUCHEN_UPLOAD_TYPE=server
```

本地开发最终请求地址：

```text
http://127.0.0.1:48080/app-api
```

模板默认连接本机后端。微信真机和发布构建需要将 `MUCHEN_BASE_URL`、`MUCHEN_TRIAL_BASE_URL` 指向该项目的服务域名，同时配置项目的静态资源地址。

## H5

开发：

```bash
pnpm dev:h5
```

访问：

```text
http://localhost:3000
```

构建：

```bash
pnpm build:h5
```

产物：

```text
dist/build/h5
```

## 微信小程序

开发：

```bash
pnpm dev:mp-weixin
```

构建：

```bash
pnpm build:mp-weixin
```

微信开发者工具导入：

```text
dist/build/mp-weixin
```

`manifest.json` 默认只保留 H5 + 微信小程序配置，微信 `appid` 留空，导入微信开发者工具前填入自己的 AppID。

## 后端接口

小程序启动时会读取：

- `GET /app-api/app/config`：应用名称、Logo、分享、主题、默认租户等基础配置。
- `GET /app-api/app/decorate/template`：当前启用的小程序装修模板。

后台修改应用配置和首页装修后，小程序端无需改代码即可展示。

## 保留能力

- 请求、路由、Pinia、鉴权。
- 上传、WebView、富文本、错误页。
- 首页、我的、登录、个人资料。
- 通用 UI、布局、tabbar。
- 首页装修渲染内核。

商品、购物车、订单、售后、分销、秒杀、拼团、优惠券、支付等商城业务能力已从首版底座移除。

## 通用装修组件

首版保留通用 block：

- 轮播
- 图片
- 宫格
- 列表
- 搜索
- 公告
- 标题
- 富文本
- 视频
- 分割线
- 热区

## 品牌资源

小程序 Logo 文件：

```text
static/logo.png
static/favicon.png
```

默认应用名：

```text
沐辰应用
```

## 自测清单

```bash
pnpm build:h5
pnpm build:mp-weixin
```

服务联调时检查：

- H5 首页能正常展示后台配置的装修模板。
- 登录、我的、个人资料、WebView、错误页能打开。
- 微信构建产物包含 `app.json`、`app.js`、`app.wxss`、`project.config.json`。

构建时 Sass 会输出旧 `@import` 语法弃用警告，不影响当前产物；后续升级 DCloud/uni-app 生态时再统一处理。

### 复用首页和「我的」

后台「首页装修」的 `home` 设为 `{}` 时，首页从应用配置读取名称和 Logo，显示个人资料和系统设置入口。已保存的装修会继续按原配置展示，`{ "components": [] }` 表示有意留空。旧项目如需从原示例切换到新版，更新移动端和装修接口，再将 `home` 设为 `{}` 即可。

新增入口可沿用这两页的做法。使用 `.s-root-page` 保持相同页边距，在 `.s-root-list` 中放置菜单行，`icon` 取自项目已有的 `uni-icons`。行组件处理按压和键盘焦点，目的地由页面决定。

```vue
<view class="s-root-list">
  <s-menu-row title="个人资料" icon="person" @select="sheep.$router.go('/pages/user/info')" />
</view>
```

表单主操作使用 `s-primary-button` 的 `activate` 事件、`disabled` 和 `loading` 属性。主题色、按压反馈和加载时禁止重复提交由组件处理，可参考昵称编辑页。底部栏目沿用装修的文字、颜色和图片，默认「首页」「我的」使用本地图标。

### 会员昵称流程

从「我的」点「登录」，完成后会继续进入「个人资料」。保存昵称后重新读取会员信息，返回「我的」即可看到新昵称。

- 新增受保护的业务页面时，在 `pages.json` 设置 `meta.auth`，入口直接调用 `sheep.$router.go(目标路径)`。登录弹窗负责记住目标，取消留在原页。
- 首页和「我的」在 `pages.json` 注册为根栏目。公共布局负责标题栏和装修底栏，普通详情页使用页面栈返回。
- 昵称仅向基础资料接口提交 `nickname`。手机号在此页只读，更换手机号由独立验证接口处理。项目上线前，在 `sheep/config/index.js` 的 `loginAgreements` 中填入实际协议正文。

在已安装 Chrome 的机器上运行浏览器回归。测试会启动本地预览并模拟会员接口，覆盖取消登录、连续切换栏目、登录续接、保存失败重试和成功回显。

```bash
pnpm build:h5
pnpm test:member
```

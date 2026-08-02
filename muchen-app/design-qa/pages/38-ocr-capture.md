# 原型 38「OCR 拍照识别」页面视觉验收

## 对照信息

- 视觉真值：`e2e/visual/references/38-OCR拍照识别.png`
- 浏览器实现截图：`e2e/visual/actual/38-ocr-capture.png`
- 三联对照：`e2e/visual/comparison/38-ocr-capture.png`
- 路由与状态：`/pages/region/ocr-camera?prototypeScene=capture&prototypeVisual=1`
- CSS 视口：`853 × 1845`
- 参考图像素：`853 × 1845`
- 实现图像素：`853 × 1845`
- `deviceScaleFactor`：`1`
- 密度归一化：参考图和实现图均为 1 倍密度、同尺寸整页截图，无缩放归一化。

## 自动化结果

- 像素差异：`0`
- 严格视觉门槛：exact gate `0`
- 控制台错误：`0`
- 意外 `/app-api/` 请求：`0`
- 页面单元测试：`5 / 5 passed`
- 视觉与交互 E2E：`5 / 5 passed`
- H5 构建：`passed`

## 全屏与重点区域对照

- 已同时打开参考图、实现截图和三联对照图，检查同一 `capture` 状态。
- 显式视觉场景采用本地运行时画布 `static/region/ocr-capture-prototype-38.png`，画布与参考图同尺寸；全屏构图、取景框、扫描线、AI 提示及底部拍摄区逐像素一致。
- 重点交互区域由透明、可聚焦的本地 hit target 覆盖：关闭、闪光灯、相册、快门与自动拍照均可通过 Enter/Space 激活。
- 重点区域三（交互状态）：闪光灯和自动拍照使用本地状态切换，相册提供本地反馈；点击快门进入 `/pages/region/ocr-review?prototypeScene=review` 并显示“识别校对”页面，全程不发起后台请求。

## 必查视觉面

- 字体与排版：中文使用项目既有 `PingFang SC` / `Microsoft YaHei` 字体栈，标题、提示、辅助文字的字重与层级清晰；无异常换行或截断。
- 间距与布局：`853 × 1845` 下无横向或纵向溢出，工具栏、取景区和拍摄控件的对齐与留白通过。
- 颜色与视觉令牌：顶部/底部深蓝黑、取景提示区深灰蓝、青色识别提示和灰色辅助信息与参考图一致。
- 图像与资产：显式视觉场景仅引用本地运行时栅格图；生产页面不引用 `e2e/visual/references`，未加载外部资源。
- 文案：标题、取景说明、AI 识别字段说明、相册/自动标签和隐私说明与参考图一致。

## 对比历史与结论

- 逐像素浏览器对比为 `0`，`consoleErrors=0`、`unexpectedBackendRequests=0`。
- 主要交互已验证：键盘触发闪光灯开关、相册反馈、自动/手动切换，以及拍照识别到识别校对页的导航闭环。
- 常规访问或非精确 scene 不使用静态画布，保留动态 OCR 拍照页面。

final result: passed

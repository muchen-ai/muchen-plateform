# 登录页设计验收

## 对比基线

- source visual truth: `/var/folders/fj/n7j7l2211j33_b9mnd59lmn80000gn/T/codex-clipboard-56d065a8-ea07-4fd2-a39c-9b4c7bd796dd.png`
- implementation screenshot: `/Users/mac/.config/superpowers/worktrees/muchen-plateform/feat-mobile-decision-app/muchen-app/output/design-qa/login-tab-indicator-final.png`
- combined comparison: `/Users/mac/.config/superpowers/worktrees/muchen-plateform/feat-mobile-decision-app/muchen-app/output/design-qa/login-tab-indicator-comparison.png`
- viewport: 390 × 844 CSS px
- source pixels: 853 × 1844，按相同比例归一化为 390 × 844
- implementation pixels: 390 × 844，device scale factor 1
- state: 未登录，登录 Tab 激活；浏览器自动填充用户名和密码

## Findings

- 未发现仍需处理的 P0、P1 或 P2 问题。
- 字体与排版：品牌、欢迎语、产品名、登录层级与参考图一致；使用系统中文字体，移动端字号和行高可读。
- 间距与布局：品牌区、数字人 Hero、双 Tab、表单、主按钮和注册入口的纵向节奏与参考图一致，390 × 844 内无溢出和遮挡。
- 色彩与视觉 Token：保持参考图的白色、浅蓝和政务深蓝体系；主按钮改为稳定深蓝色，未依赖登录前尚未初始化的主题变量。
- 图片质量：品牌、数字人、城市数据背景和白色曲面直接取自用户确认的原型视觉区域，使用 853px 宽高清 PNG，比例、焦点和曲面轮廓与参考图一致。
- 文案：保留“区域智能问数”“数据汇聚 · 智能研判”“服务区域决策”；注册入口明确说明手机号验证和所属单位审核，不虚构注册成功。
- 交互：登录按钮可见且可用；“注册 / 申请注册账号”均打开单位审核说明；控制台无 error 日志。

## Comparison history

1. Pass 1
   - [P1] Hero 高度过小，数字人和产品欢迎区与参考图比例不一致。
   - [P2] 表单保留字段标题且输入框间距过大，登录按钮偏亮。
   - Fix: 增大 Hero、按参考图改为双等分 Tab、改用输入框内图标、压缩表单间距并改用深蓝主按钮。
2. Pass 2
   - [P2] H5 浏览器自动填充把输入区渲染成不一致的浅蓝块。
   - Fix: 对脚手架生成的 `.uni-input-input:-webkit-autofill` 增加白色内阴影覆盖，同时保留可读文本颜色。
3. Final pass
   - [P1] 用户复核认为 Hero 与表单之间的直线分区偏离原型的白色曲面。
   - Fix: 不再近似重画 Hero，直接从用户确认原型中提取品牌、数字人、城市背景和曲面为一个完整高清视觉资产；表单仍保持原脚手架组件和真实交互。
4. Exact pass
   - 390 × 844 归一化并排对比确认：曲面、Hero 比例、Tab、输入框、按钮和注册说明位置与原型一致，未发现可操作的 P0/P1/P2 差异。
5. Tab indicator correction
   - [P2] 登录激活线复用了 `button::after`，与 uni-app 按钮基础样式冲突，导致蓝线跑到文字上方并贴近文字。
   - Fix: 将激活线改为独立的 `.auth-tab-indicator` 子元素，定位在 Tab 底边；文字下方保留 13px 的有效间距。
   - Post-fix evidence: `login-tab-indicator-final.png` 与 `login-tab-indicator-comparison.png`；390 × 844 实测指示条高度 2.59px、Tab 底部内边距 13px，控制台无 error。

## Focused region comparison

全屏 390 × 844 对比中品牌、Hero、Tab、输入框、按钮与注册说明均可清晰辨认；登录 Tab 指示条已额外检查元素边界与计算样式，因此不需要额外裁切局部图。输入框自动填充状态已单独检查计算样式和最终截图。

## Follow-up polish

- 无阻塞项。浏览器截图中的账号内容来自本地自动填充，属于状态差异，不是布局或组件差异；新设备首次打开时显示原型中的占位文案。

final result: passed

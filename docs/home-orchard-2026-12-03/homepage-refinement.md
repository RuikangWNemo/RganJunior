# 首页滚动与响应式优化

- 固定首屏使用稳定的合成层；吉祥物停止独立订阅滚动，滚动编排由 useOrchardScroll 单独负责。可见性观察改为稳定的 section，避免移动中的图标反复触发暂停/恢复。
- 鼠标跟随使用独立 shell，保留工作区并行新增的点击互动和成长动画。
- 标题 20.4rem → 25.5rem，桌面副标题 2.25rem → 2.8125rem；文字右移 12px、下移 20px，图标右移 16px。窄屏使用适配字号防止溢出。
- 768px 起保留左右两栏；手机图标宽度 200px。
- 右侧独立生成素材：public/images/home/orchard/right-branch.webp，使用内置 image_gen，原始生成图保留在生成目录，WebP 保留透明通道。

## 图像提示词

Create a standalone botanical illustration asset for the RIGHT edge of a forest-green orchard website hero. A single natural citrus branch enters from the UPPER RIGHT edge and curves diagonally down toward the lower left. Two small ripe muted orange mandarins hang down naturally under the branch, 8-10 asymmetrically arranged olive sage green leaves, fine visible veins. Vintage watercolor and colored pencil on textured paper aesthetic, softly worn, muted organic pigments, no hard outlines. Entire branch and leaves visible except stem at right edge. Genuine transparent background with clean alpha, no paper rectangle, no shadow, no text. Landscape composition 3:2. Keep the left quarter mostly empty. This must be a distinct new composition, not a mirror of a left-side twig.

## 验证边界

浏览器验证桌面 1280×800、iPad 横屏尺寸 1024×768、手机 390×844 的布局、中文/英文手机无横向溢出、鼠标跟随，以及 reduced-motion 静态模式。没有使用真实 iPad 或手机验收，也不能用截图保证所有 GPU/浏览器均无闪烁。

本地磁盘余量约 136 MiB，小于 public 目录 223 MiB；采用 Vite write:false 完成内存构建，不生成发布包，不部署。

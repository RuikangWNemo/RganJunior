# 柑橘园首屏

用户已确认绿色柑橘园、手绘植物与鼠标微风交互方案，并要求使用 GPT 图像生成工具生成实际素材，再展示本地预览。

## 实现

1. 使用内置 GPT image_gen 工具生成背景及透明枝叶，原始 PNG 保存在本目录。
2. 本地 cwebp 压缩为 public/images/home/orchard 下的网页素材，保持枝叶透明通道。
3. OrchardBackdrop 独立组件接入首页，替换 BlobCursor。背景、光影和前景使用不同 transform 位移；文案固定。鼠标离开后回位，收敛后停止 RAF，离屏和后台停止计算。减少动态效果或粗指针设备使用静态布局。
4. 独立 CSS 限定 orchard-hero，不修改现有吉祥物动作或其他页面。调整吉祥物尺寸、留白与文字对比度。

## 本地验证

- 首页、吉祥物、动作和运动 hook：20 项测试通过。
- TypeScript app 检查及本次 TSX 文件 ESLint 通过。
- 浏览器确认两张素材完成加载，实际鼠标输入改变远景及枝叶 transform。
- 390px 手机与 1280px 桌面浏览器布局无横向溢出，中英文检查通过；模拟减少动态效果后背景 transform 为 none，位移归零。
- 完整开发构建复制历史 public 照片时因 ENOSPC 失败；关闭 copyPublicDir 后代码打包通过。这是代码打包验证，不是可部署的完整发布包。
- 桌面效果图：desktop-preview.jpg；交互预览：http://127.0.0.1:5173/。
- 不发布、不部署；已有工作区修改不纳入本次改动。

## 素材

- orchard-original.png：GPT 生成的柑橘园背景，非真实铁牛村摄影。
- twig-original.png：GPT 生成的透明枝叶。
- 网页资源：/images/home/orchard/orchard.webp 与 /images/home/orchard/twig.webp。

## 第二版：分层视差滚动

用户要求继续实现随滚动上移、淡出、下一屏覆盖首屏的效果，沿用 GPT 图像工具处理素材。

- GPT 编辑原始背景，提取透明田野层 landscape-cutout.webp，并生成移除全部景物的纯绿色纸张底图 paper.webp；twig.webp 作为独立枝叶层。素材属于生成插画，不称为真实地点摄影。
- 三层植物与田野具有不同滚动速度；阿柑轻微倾身上移，文案单独上移淡出。近期活动保留原有真实照片，通过纸色圆角页面向上覆盖首屏。
- runway + sticky 保留原生滚动；CSS transform/opacity 由一帧一次的滚动位置更新，无滚轮劫持和时间驱动自动滚动。向上滚动时完全可逆。
- 手机保留较小构图；减少动态效果时关闭 sticky、覆盖、位移与淡出，恢复普通文档流。
- 11 项首页与滚动测试通过；桌面 1280×800、手机 390×844 无横向溢出；浏览器验证滚动中 hero top=0、内容覆盖、逆向恢复及 reduced-motion 静态布局。
- 效果截图：parallax-start.jpg、parallax-mid.jpg。继续保留本地预览，不部署。

图像编辑提示词（内置 GPT image_gen）：

1. 从原 orchard-original.png 中仅保留底部田野、柑橘树、山丘和草地；删除上方纯绿背景与左右枝叶，删除区域用真实 alpha 透明，保持原插画纹理、色彩和山丘轮廓，用作独立视差前景。
2. 从同一原图中移除全部植物、果实、田野和山丘；用中央空白处原有深绿色纸张肌理无缝填满全画布，不添加景物、文字或边框，用作底图。

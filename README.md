# FlexSense

运行 `python build.py`（Python 3.10 以上，无额外依赖），再用 `python -m http.server 8000 --bind 127.0.0.1` 访问 http://127.0.0.1:8000/ 。直接打开 index.html 也可以浏览，Service Worker 需要 localhost 或 HTTPS。

## 构建和发布

编辑五个 HTML 的正文、各模块 JS、CSS 或媒体后，重新执行 `python build.py`。把生成的 site.js、site.css、assets/sample.bin、HTML 引用及 sw.js 末尾的清单随源文件一起提交。GitHub Pages 直接提供静态文件。构建会更新 HTML 头部的资源链接，保留每页的独立入口。site.js 包含站内切换所需的菜单和正文，site.css 内嵌小图，源样式中的 `preview(name)` 由构建脚本替换。

静态资源用内容摘要生成版本参数。Service Worker 只缓存当前清单中的静态资源，导航重新校验 HTML，视频交给浏览器处理 Range。新 worker 在旧标签页关闭后清理过期资源。验证时用全新浏览器上下文访问项目子路径，依次切换五个入口，再回访并刷新，检查 Network、Cache Storage、视频跳转以及画布复用。

## 读取器电路板

Technology 的样例装配模型使用 viewer.js 和 Three.js r160。在网络环境下读取由 assets/sample-model.js 无损打包的 assets/sample.bin，本地文件模式使用原始脚本。以下电路板导出说明针对旧版板体，当前页面不会预加载 board.js。

如需重新导出本版数据，在项目目录运行 `python export_board.py "ProDoc_Board1_2026-12-17.epro2" "HP-MAIN-R1_Gerber.zip"`。脚本针对本版矩形板、单孔径和特定 Gerber 指令集，核对板框与 181 个孔位。网页运行不需要 Python。

发布前请确认外层设计可以公开。assets/board.js 包含可下载的双面外层图形、孔位及尺寸数据。原始工程、内层走线、网表和飞针文件未打包到网站中。

拖动或方向键调整角度，双指或加减按钮缩放。点击画布聚焦后可用滚轮。手动操作会暂停旋转。系统减少动态效果时默认静止。无 WebGL 时显示提示。

## 验证

运行 `node --check script.js` 和 `node --check viewer.js`。用 Chrome 检查首屏旋转、暂停、触摸、缩放、重置、菜单和锚点。切换语言、主题和货币，展开图表，检查 PDF 及邮件链接。1000 人首年费用估算为 66,000 美元或 475,200 元人民币，未含替换贴片。

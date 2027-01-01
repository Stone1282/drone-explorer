# Drone Explorer

[产品概览](https://stone1282.github.io/drone-explorer/) · [技术专题](https://stone1282.github.io/drone-explorer/topics/) · [28 秒短片](https://stone1282.github.io/drone-explorer/assets/film/explorer.mp4) · [三维爆炸图](https://stone1282.github.io/drone-explorer/#exploded) · [整机装配](https://stone1282.github.io/drone-explorer/#assembled) · [部件图鉴](https://stone1282.github.io/drone-explorer/#catalog)

在浏览器里探索一架 280 mm 轴距的 AI 四旋翼无人机。打开首页即可观看整机、深度相机、激光雷达、[AI 计算核心](https://stone1282.github.io/drone-explorer/#payload)、ARM 强化学习飞控、四合一 FOC 电调与三叶桨动力系统的自动轮播。也可以直接进入 3D 拆解。

拖动滑块可连续调整拆解程度，点击机身、部件名称或手机上的编号可单独查看相应部件。

[![四旋翼无人机爆炸图，标注 12 组部件](assets/exploded.png)](https://stone1282.github.io/drone-explorer/#exploded)

## 结构与数据来源

- 机架、上层安装板、支柱、起落架、相机支架、传感器外形及电机基于 STEP 装配几何。展示网格经过简化并复用了重复零件。原始工程文件保存在本地。
- [自研 ARM 强化学习飞控](https://stone1282.github.io/drone-explorer/topics/arm-flight/)在机上执行策略推理，经控制分配形成四路目标推力。[查看三维飞控](https://stone1282.github.io/drone-explorer/#fc)
- [自研四合一 FOC 电调](https://stone1282.github.io/drone-explorer/topics/foc/)采用直接式定推力环控制的设计，区分目标推力、推力反馈和电流内环。三维视图标出了控制单元、飞控接口、电源输入和功率级。[查看三维电调](https://stone1282.github.io/drone-explorer/#esc)
- 感知组件可查阅 [Livox Mid-360](https://www.livoxtech.com/cn/mid-360) 和 [RealSense D435i](https://www.realsenseai.com/product-family/430-series/) 产品资料。
- 螺旋桨按参考图和 [HQProp 7×4×3 Light Grey 规格](https://www.hqprop.com/hq-durable-prop-7x4x3-light-grey-2cw2ccw-poly-carbonate-popo-p0133.html)重建。四组直径 177.8 mm 的三叶桨分成两组正旋和两组反旋。AI 计算核心的尺寸取自装配模型中的预留空间。

## 浏览与操作

| 操作 | 方法 |
| --- | --- |
| 切换特写 | 滚动、点选缩略图或按左右方向键，空格暂停或继续运镜 |
| 切换视图 | 选择爆炸视图、装配视图或部件图鉴 |
| 旋转与缩放 | 拖动或用方向键旋转，滚轮、双指或加减键缩放 |
| 平移与复位 | 右键拖动或双指拖动，按 R 复位 |
| 查看细节 | 点击标注或部件。按 Esc 返回 |
| 播放装拆 | 点击播放或按空格键 |

开场使用同一套装配网格在 Blender 中布光、运镜和渲染。七段循环片和一段 28 秒短片均为 1080p、24 fps、无声。启用减少动态效果时，开场默认展示静帧。

三维拆解使用 WebGL 2。网页还提供整机静态图和部件图鉴。

## 技术专题

[25 个独立页面](https://stone1282.github.io/drone-explorer/topics/)分为六类。每个分类都可直接分享，文章页顶部的分类名称可返回同组文章。

| 分类 | 篇数 |
| --- | ---: |
| [自主飞行智能模型](https://stone1282.github.io/drone-explorer/topics/?group=models) | 2 |
| [机载计算与飞控](https://stone1282.github.io/drone-explorer/topics/?group=computing) | 2 |
| [环境感知与定位](https://stone1282.github.io/drone-explorer/topics/?group=perception) | 4 |
| [无人机整机平台](https://stone1282.github.io/drone-explorer/topics/?group=airframes) | 2 |
| [动力与配套系统](https://stone1282.github.io/drone-explorer/topics/?group=systems) | 6 |
| [仿真与开发平台](https://stone1282.github.io/drone-explorer/topics/?group=simulation) | 9 |

专题包含方案介绍、流程图与可切换的情境示例。FOC 专题通过三条示意曲线对比不同的推力反馈状态。

修改 scripts/library.mjs 中的正文、scripts/plates.mjs 中的插图或 scripts/build-topics.mjs 中的模板，再运行 npm run build，即可生成目录和全部文章。文章正文与链接均为静态 HTML。

## 高校课程、科研方向与行业应用

| 栏目 | 内容 | 使用方式 |
| --- | --- | --- |
| [高校课程体系](https://stone1282.github.io/drone-explorer/courses/) | 高职专科 3 套、本科 4 套、研究生 3 套 | 按专业和课程名检索，点击任意一门课直达大纲。每套有 5 门课和一项综合实践。 |
| [科研方向](https://stone1282.github.io/drone-explorer/research/) | 对应六类架构的 10 个研究选题 | 对照研究问题、实验方案、评价指标和预期成果。 |
| [行业应用](https://stone1282.github.io/drone-explorer/applications/) | 10 个行业试点构想 | 按现场任务查看数据需求、作业流程、交付物和评价方式。 |

课程大纲含学习目标、主要内容和实践成果。每个详情页都支持打印或保存为 PDF，打印课程体系时会自动展开所有大纲。专题页和新栏目的详情页可相互跳转。

三组内容分别维护在 `scripts/curricula.mjs`、`scripts/research.mjs` 和 `scripts/applications.mjs`。执行 `npm run build` 生成包含三个目录和 30 个详情页的静态网站。

## 本地预览

仓库已包含浏览器资源。进入项目目录后运行以下命令，访问 [本地页面](http://127.0.0.1:8080/)。

~~~sh
python -m http.server 8080 --bind 127.0.0.1
~~~

修改 src 中的代码后，运行以下命令更新 assets 中的浏览器脚本。

~~~sh
npm ci
npm run build
~~~

## 模型与缩略图

现有展示网格可直接用于网页开发。重新转换时需要对应的原始装配文件和 Python 3.12。转换脚本面向这套装配的部件顺序，首次处理其他文件须检查映射。

~~~sh
python -m pip install -r scripts/requirements.txt
python scripts/read_step.py "/path/to/assembly.step"
python scripts/pack.py
~~~

本地预览服务运行后，可使用 Playwright 从实际场景生成预览图。

~~~sh
python -m pip install playwright
python -m playwright install chromium
python scripts/previews.py
~~~

## 重新渲染开场

成片随网页资源一同提供。更新镜头时，先安装 Node.js 依赖、Playwright、Blender 4.5 和 FFmpeg，保持本地预览服务运行，然后在仓库根目录执行以下命令。中间网格和帧序列保存在已忽略的 .work 目录。

~~~sh
python scripts/export_film.py
blender -b --factory-startup --python-exit-code 1 --python scripts/studio.py -- --width 1920 --samples 24 --frames 96 --out .work/film
python scripts/encode.py
~~~

网站由 GitHub Pages 使用 main 分支根目录发布。[Three.js 许可](assets/three-license.txt)

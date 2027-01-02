# Drone Explorer

[产品概览](https://stone1282.github.io/drone-explorer/) · [40 秒双机短片](https://stone1282.github.io/drone-explorer/assets/film/explorer-duo.mp4) · [技术专题](https://stone1282.github.io/drone-explorer/topics/) · [28 秒短片](https://stone1282.github.io/drone-explorer/assets/film/explorer.mp4) · [三维爆炸图](https://stone1282.github.io/drone-explorer/#exploded) · [整机装配](https://stone1282.github.io/drone-explorer/#assembled) · [部件图鉴](https://stone1282.github.io/drone-explorer/#catalog)

首页并列展示两款 AI 四旋翼无人机。选择 [Explorer 280](https://stone1282.github.io/drone-explorer/#exploded) 查看 12 组部件，或选择 [Explorer 550](https://stone1282.github.io/drone-explorer/550/) 组合载荷与定位设备。

首屏使用双机同框的静音镜头。下滑时镜头推向 280，字标滑入左侧。七段特写的构图和字幕随滚动变化，末段带动三维模型分层展开。反向滚动可依次收回。暂停视频后，滚动仍能控制画面。系统开启减少动态效果时，页面采用轻量淡入淡出。点击「观看双机短片」加载 40 秒的有声版（1920 × 1080、24 fps），可直接跳转到 280 拆解、顶部换电、550 拆解、双光云台与双叶桨。原机 28 秒短片仍可从下方产品特写打开。

[![Explorer 280 和 Explorer 550](assets/film/lineup.webp)](https://stone1282.github.io/drone-explorer/)

## 全站动效

桌面导航右侧的波形按钮可切换完整动效和轻量动效。手机端可在菜单中切换，三维视图在「操作指南」中提供同一开关。首次访问跟随系统动态效果偏好，手动选择保存在本机浏览器中。

所有静态页面通过 `motion.js` 和 `motion.css` 使用同一套转场。跨页切换采用浏览器原生视图过渡，目录卡片与对应文章共享封面。浏览器兼容性受限时使用普通导航与页内入场动画。两款 3D 展示保留独立的相机、载荷和拆解逻辑。

## Explorer 550 室外平台

两款机型共用「爆炸视图」「装配视图」「部件图鉴」导航。右上角的机型入口保留当前视图和拆解进度。可对照 [280 拆解 50%](https://stone1282.github.io/drone-explorer/?split=50#exploded) 与 [550 拆解 50%](https://stone1282.github.io/drone-explorer/550/?split=50#exploded)，或打开 [550 的 18 组部件图鉴](https://stone1282.github.io/drone-explorer/550/#catalog)。两款动力组的分离行程按各自对角轴距换算。

在 [3D 选装页](https://stone1282.github.io/drone-explorer/550/) 切换下视相机、双光云台、系留模块、喊话器、探照灯相机云台。可以独立切换双天线 RTK，播放分层拆解，在[挂载特写](https://stone1282.github.io/drone-explorer/550/#M2-RTK-pod)中调整云台角度，或在[换电演示](https://stone1282.github.io/drone-explorer/550/#M2-RTK-battery)中查看锁片、提手和电池盒的运动。尺寸和间隙来自三维装配模型。详见[机型介绍](https://stone1282.github.io/drone-explorer/topics/outdoor/)。

三维页按需读取 `assets/550/airframe.bin`，使用 `src/550/` 内的交互与标注程序。550 的 H 形机架派生自 goodrobots/devFrame。[修改与来源](assets/550/credits.txt) · [CERN OHL v1.2](assets/550/CERN-OHL-1.2.txt)

## Explorer 280 室内平台

从首页向下滚动即可观看整机、深度相机、激光雷达、[AI 计算核心](https://stone1282.github.io/drone-explorer/#payload)、ARM 强化学习飞控、四合一 FOC 电调与三叶桨动力系统的自动轮播。也可以直接进入 3D 拆解。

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
| [高校课程体系](https://stone1282.github.io/drone-explorer/courses/) | 36 套体系，共 180 门课。高职专科、本科和研究生各 12 套 | 在[课程地图](https://stone1282.github.io/drone-explorer/courses/?view=map)按六个技术方向和三个培养层次选课。每套含 5 门课和一项综合实践。 |
| [科研方向](https://stone1282.github.io/drone-explorer/research/) | 对应六类架构的 10 个研究选题 | 对照研究问题、实验方案、评价指标和预期成果。 |
| [行业应用](https://stone1282.github.io/drone-explorer/applications/) | 10 个行业试点构想 | 按现场任务查看数据需求、作业流程、交付物和评价方式。 |

[经典课程](https://stone1282.github.io/drone-explorer/courses/?view=classic)从 180 份大纲中选出 20 门，按视觉与空间感知、人工智能与机器学习、计算机与信号处理、机器人与控制分组。点击[计算机视觉](https://stone1282.github.io/drone-explorer/courses/visual-inertial/#course-2)可查看图像特征跟踪的课堂示例和转角实训。支持按课名、原实训名称、专业和知识点搜索。课程数据中的 `classic` 字段保存实训主题、检索词和课堂示例，`scripts/build-programs.mjs` 中的 `classicGroups` 维护分组和显示顺序。

36 套高校课程中有 29 套包含狭小空间实训，10 个行业应用中有 8 个面向狭小空间。科研方向包括 7 个通用课题和 3 个[狭小空间课题](https://stone1282.github.io/drone-explorer/research/?space=tight)，点击“只看狭小空间”即可筛选。目录中的“场景对照”直达预设回放。课程大纲含学习目标、主要内容、实践成果、场景实训与配置对照。每个详情页都支持打印或保存为 PDF，打印课程体系时会自动展开所有大纲。专题页和新栏目的详情页可相互跳转。

## 机载 AI 与算力需求

10 个研究方向围绕多模态基础模型、视觉语言动作模型、神经场景记忆、物理约束神经网络、跨机队时序学习、语义通信与生成式世界模型展开，每页列有论文与可借鉴的方法。课程按高职专科的模型应用、本科的系统集成和研究生的算法研究分层。行业方案用现场取证和补拍决策说明端侧推理的用途。

每个详情页都说明两条并行计算分支怎样产生一个可验证的结果。点击[时延预算](https://stone1282.github.io/drone-explorer/research/inference-scheduling/#compute)比较回传地面、机上串行与机上并行的单轮耗时，点击[内存预算](https://stone1282.github.io/drone-explorer/research/inference-scheduling/#memory)估算不同位宽下的模型、缓存与其他任务占用。输入为可调的教学示例。实际选型还要结合任务精度、排队时间、散热和持续能耗。

## 场景与实验对照

[窄门装调](https://stone1282.github.io/drone-explorer/courses/integration/#replay) · [折返走廊定位](https://stone1282.github.io/drone-explorer/research/indoor-fusion/#replay) · [箱梁复查](https://stone1282.github.io/drone-explorer/applications/bridges/#replay)

在浏览器内播放合成场景，拖动时间轴或点选关键帧。切换 Explorer 与对照配置时会暂停并保留进度。观测层可单独显示，电气试验按任务展示参考测力、单体电压或分路负载。

对照范围按 [Holybro X500 V2 的 Pixhawk 6C 与 M10 套件](https://holybro.com/products/px4-development-kit-x500-v2)或 [DJI Mini 4K 原厂配置](https://www.dji.com/mini-2-se/specs)界定。比较聚焦标配传感器、机上处理及所需交付物。[PX4 视觉定位](https://docs.px4.io/main/en/ros/external_position_estimation)、[伴随计算机](https://docs.px4.io/main/en/companion_computer/)及定制载荷可扩展能力。Explorer 部分描述方案目标，场地灯塔、测力台与选配传感器按场景单列。

场景输入与配置对照见 `scripts/missions.mjs`，30 个基础推理工作负载见 `scripts/ai-workloads.mjs`。原有 10 套体系的 50 门课见 `scripts/curricula.mjs`。新增 26 套体系的 130 门课、场景关联和各自的计算任务见 `scripts/course-expansion.mjs`。预演图形由 `scripts/replay-scene.mjs` 生成，交互由 `replay.js` 实现。

科研方向与行业应用分别维护在 `scripts/research.mjs` 和 `scripts/applications.mjs`。执行 `npm run build` 生成三个目录和 56 个详情页。构建时会校验各层次和方向的课程数量、课程名称及大纲字段。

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

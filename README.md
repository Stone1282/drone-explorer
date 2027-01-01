# Drone Explorer

[打开三维爆炸图](https://stone1282.github.io/drone-explorer/) · [整机装配](https://stone1282.github.io/drone-explorer/#assembled) · [部件图鉴](https://stone1282.github.io/drone-explorer/#catalog)

在浏览器里拆解一架 280 mm 轴距的四旋翼无人机。拖动滑块可连续调整拆解程度，点击机身、部件名称或手机上的编号可单独查看相应部件。

[![四旋翼无人机爆炸图，标注 12 组部件](assets/exploded.png)](https://stone1282.github.io/drone-explorer/)

## 结构与数据来源

- 机架、上层安装板、支柱、起落架、相机支架、传感器外形及电机基于 STEP 装配几何。展示网格经过简化并复用了重复零件。原始工程文件未包含在仓库中。
- [H7D Pro MK1 飞控特写](https://stone1282.github.io/drone-explorer/#fc)参照 [FlyingRC 飞控尺寸图与布局](https://www.flyingrctech.com/zh/wiki/h7d-pro/)绘制。主控芯片、USB-C、电调接口与外设焊盘均可点选标注。
- [75A 四合一电调特写](https://stone1282.github.io/drone-explorer/#esc)参照 [FlyingRC 四合一电调资料](https://www.flyingrctech.com/zh/wiki/am32-4in1-75a/)绘制。一路电源输入供四个电机通道使用。图中只有飞控和电调两块电路板。
- 感知组件可查阅 [Livox Mid-360](https://www.livoxtech.com/cn/mid-360) 和 [RealSense D435i](https://www.realsenseai.com/product-family/430-series/) 产品资料。
- 桨叶按模型中 153 mm 的扫掠圆盘补绘。机载设备位仅表达安装空间。板上元件、外观、材质和爆炸间距用于讲解，实际装机、接线与尺寸请核对实物和厂商图纸。

## 浏览与操作

| 操作 | 方法 |
| --- | --- |
| 切换视图 | 选择爆炸视图、装配视图或部件图鉴 |
| 旋转与缩放 | 拖动或用方向键旋转，滚轮、双指或加减键缩放 |
| 平移与复位 | 右键拖动或双指拖动，按 R 复位 |
| 查看细节 | 点击标注或部件。按 Esc 返回 |
| 播放装拆 | 点击播放或按空格键 |

网页使用 WebGL 2。无法使用三维渲染时，网页提供整机静态图和图鉴。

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

在已有网页资源上开发无需安装 CAD 工具。重新转换时需要对应的原始装配文件和 Python 3.12。转换脚本面向这套装配的部件顺序，首次处理其他文件须检查映射。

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

网站由 GitHub Pages 使用 main 分支根目录发布。[Three.js 许可](assets/three-license.txt)

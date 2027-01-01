// Anchor points and exploded offsets are in millimetres in the aligned frame.
export const parts=[
  {
    id:'lidar', topic:'lidar', name:'激光雷达', model:'Livox Mid-360', category:'感知与计算',
    side:'left', point:[-13,92,17],
    description:'扫描机身四周，把物体的方向和距离记录成三维点云。上层安装位为雷达留出环视空间，点云可用于定位、建图和避障。',
    facts:[['水平视场','360°'],['垂直视场','59°'],['安装位置','机身顶部']],
    link:'https://www.livoxtech.com/cn/mid-360'
  },
  {
    id:'plate', name:'上层安装板', model:'雷达与相机支撑', category:'机体结构',
    side:'right', point:[54,43.4,-11],
    description:'四根支柱把上层安装板架在主机架上方。板面固定雷达，前缘连接相机支架，中间留出安装设备的空间。',
    facts:[['板厚','3 mm'],['支柱','4 根 × 40 mm'],['主要连接件','雷达、相机支架']]
  },
  {
    id:'camera', topic:'depth', name:'深度相机', model:'RealSense D435i', category:'感知与计算',
    side:'left', point:[-25,37,97],
    description:'左右红外相机从不同位置观察同一目标，通过视差估计距离。彩色画面和惯性数据可帮助机载设备识别前方目标、判断自身运动。',
    facts:[['采集内容','深度、彩色图像'],['惯性测量','内置 IMU'],['安装位置','机头前方']],
    link:'https://www.realsenseai.com/depth-camera-d435i/'
  },
  {
    id:'payload', topic:'tensor', name:'AI 计算核心', model:'机载智能计算', category:'感知与计算',
    side:'right', point:[42,21,28],
    description:'AI 计算核心位于主机架与上层安装板之间，设计用于处理深度相机图像和激光雷达点云，为目标识别、环境建图和定位提供算力。飞行控制器负责姿态控制与电机指令。',
    facts:[['安装位置','机架中层'],['输入数据','图像、深度、点云'],['安装空间','100.4 × 105.68 × 10 mm']],
    note:'尺寸取自装配模型的预留空间。散热片和铭牌为示意，具体芯片与算力规格待定。'
  },
  {
    id:'frame', topic:'indoor', name:'一体式机架', model:'5 mm 主承力板', category:'机体结构',
    side:'right', point:[70,2.5,-70],
    description:'中央板和四条机臂连成一体。机臂末端固定电机，中央孔位连接上下支柱和飞控组件，把四个动力点的载荷传到机身。',
    facts:[['对角电机轴距','280 mm'],['主板厚度','5 mm'],['电机安装位','4 处']]
  },
  {
    id:'motor', topic:'foc', name:'无刷电机', model:'T-Motor MN2806 × 4', category:'动力系统',
    side:'left', point:[-8,-12,10], index:0,
    description:'电调依次驱动电机绕组，使外转子带动螺旋桨转动。四台电机安装在机臂下方，分别调速以改变推力分布。',
    facts:[['数量','4 台'],['外径','约 35 mm'],['安装方式','机臂下挂']],
    single:true
  },
  {
    id:'prop', name:'三叶螺旋桨', model:'HQProp 7×4×3', category:'动力系统',
    side:'right', point:[39,-24.65,-30], index:1,
    description:'四组浅灰色三叶桨安装在电机下方。每组的三片桨叶相隔 120°，两组顺时针旋转、两组逆时针旋转。飞控通过改变各组推力调整姿态。',
    facts:[['直径','7 英寸 · 177.8 mm'],['标称螺距','4 英寸 · 101.6 mm'],['桨叶','3 叶 · 浅灰色聚碳酸酯'],['轮毂','直径 13.5 mm · 厚 6.8 mm'],['轴孔','5 mm']],
    note:'按 HQProp 公开尺寸和参考照片重建。叶片曲面为示意，装机前仍需核对轴端与旋转间隙。',
    link:'https://www.hqprop.com/hq-durable-prop-7x4x3-light-grey-2cw2ccw-poly-carbonate-popo-p0133.html',
    topic:'indoor', single:true
  },
  {
    id:'fc', name:'自研 ARM 强化学习飞控', model:'端侧策略推理', category:'飞行控制',
    side:'left', point:[-3,-6.7,-2.5],
    description:'ARM 处理器在机上运行离线训练的控制策略。它根据惯性测量、机身状态和目标运动计算控制量，经约束检查和分配后，向电调下达四路推力目标。',
    facts:[['计算架构','ARM'],['控制方式','强化学习策略推理'],['输出','四路推力目标']],
    note:'自研方案示意。元件布局与接口位置用于讲解功能，未指定芯片型号和定版尺寸。',
    topic:'arm-flight',
    details:[
      ['调试接口','连接开发工具，读取飞行记录。',[-16,-5,-5],'left'],
      ['ARM 主控','执行策略推理和控制量检查。',[-4.5,-6.7,1.6],'left'],
      ['电调接口','传递各动力通道的目标推力。',[0,-5.6,-15.8],'right'],
      ['惯性测量','提供角速度与加速度观测。',[10.5,-7.1,8.15],'right']
    ]
  },
  {
    id:'esc', name:'自研四合一 FOC 电调', model:'直接式定推力环控制', category:'飞行控制',
    side:'right', point:[14.96,-15,5.96],
    description:'直接式定推力环控制把单台电机的目标推力作为输入。每一路比较目标与推力反馈，用偏差修正转矩请求，再由磁场定向控制（FOC）调节电机电流。',
    facts:[['核心功能','直接式定推力环控制'],['通道','四路独立驱动'],['内环','FOC 电流控制']],
    note:'自研方案示意。推力反馈的获取方式、额定电流和持续负载能力须以定版设计与台架验证为准。',
    topic:'foc',
    details:[
      ['功率级','按控制指令切换三相电流。',[-15,-14.8,-5.96],'left'],
      ['电源输入','向四路功率级分配电池电能。',[-5,-16,19.35],'left'],
      ['飞控接口','接收各通道的目标推力。',[0,-13.6,-19.45],'right'],
      ['FOC 控制单元','将转矩请求转换为电流调节量。',[6,-15,6.47],'right']
    ]
  },
  {
    id:'tray', name:'电池托架', model:'下层支撑组件', category:'机体结构',
    side:'left', point:[-27,-50,38], index:1,
    description:'通过四根支柱连接主机架，承托电池并固定两侧起落架。上下两层之间的间距给飞控和电调留出安装空间。',
    facts:[['托板宽度','56 mm'],['托板长度','105 mm'],['支柱','4 根 × 40 mm']]
  },
  {
    id:'battery', topic:'bms', name:'动力电池', model:'机载电源', category:'动力系统',
    side:'right', point:[21.5,-81,-7],
    description:'为动力系统提供直流电。电池沿机身纵向布置在托架下方，前端引出主电源线。容量和电芯串数需要结合实物确认。',
    facts:[['电池本体','141 × 44 × 37 mm'],['安装位置','机腹下方'],['供电对象','动力系统']],
    note:'外形依据装配文件中的电池占位件，外包装和端子为示意。'
  },
  {
    id:'legs', name:'起落架', model:'前后双支架', category:'机体结构',
    side:'left', point:[-33,-101,54.5],
    description:'前后两片支架形成四个接地点，着陆时把机体重量传到地面，并为下挂的电池与桨叶留出离地间隙。',
    facts:[['支架数量','2 片'],['单片高度','65 mm'],['板厚','4 mm']]
  }
];
parts.forEach((v,i)=>v.number=String(i+1).padStart(2,'0'));
export const findPart = id => parts.find(p=>p.id===id);

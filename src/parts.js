// Anchor points and exploded offsets are in millimetres in the aligned frame.
export const parts=[
  {
    id:'lidar', name:'激光雷达', model:'Livox Mid-360', category:'感知与计算',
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
    id:'camera', name:'深度相机', model:'RealSense D435i', category:'感知与计算',
    side:'left', point:[-25,37,97],
    description:'左右红外相机从不同位置观察同一目标，通过视差估计距离。彩色画面和惯性数据可帮助机载设备识别前方目标、判断自身运动。',
    facts:[['采集内容','深度、彩色图像'],['惯性测量','内置 IMU'],['安装位置','机头前方']],
    link:'https://www.realsenseai.com/depth-camera-d435i/'
  },
  {
    id:'payload', name:'AI 计算核心', model:'机载智能计算', category:'感知与计算',
    side:'right', point:[42,21,28],
    description:'AI 计算核心位于主机架与上层安装板之间，设计用于处理深度相机图像和激光雷达点云，为目标识别、环境建图和定位提供算力。飞行控制器负责姿态控制与电机指令。',
    facts:[['安装位置','机架中层'],['输入数据','图像、深度、点云'],['安装空间','100.4 × 105.68 × 10 mm']],
    note:'尺寸取自装配模型的预留空间。散热片和铭牌为示意，具体芯片与算力规格待定。'
  },
  {
    id:'frame', name:'一体式机架', model:'5 mm 主承力板', category:'机体结构',
    side:'right', point:[70,2.5,-70],
    description:'中央板和四条机臂连成一体。机臂末端固定电机，中央孔位连接上下支柱和飞控组件，把四个动力点的载荷传到机身。',
    facts:[['对角电机轴距','280 mm'],['主板厚度','5 mm'],['电机安装位','4 处']]
  },
  {
    id:'motor', name:'无刷电机', model:'T-Motor MN2806 × 4', category:'动力系统',
    side:'left', point:[-8,-12,10], index:0,
    description:'电调依次驱动电机绕组，使外转子带动螺旋桨转动。四台电机安装在机臂下方，分别调速以改变推力分布。',
    facts:[['数量','4 台'],['外径','约 35 mm'],['安装方式','机臂下挂']],
    single:true
  },
  {
    id:'prop', name:'螺旋桨', model:'Ø153 mm × 4', category:'动力系统',
    side:'right', point:[36,-24.65,-25],index:1,
    description:'桨叶旋转时推动空气向下流动，产生向上的推力。四组桨叶分别由对应的电机驱动，位于机架下方。',
    facts:[['扫掠直径','153 mm'],['数量','4 组'],['图示桨型','双叶桨']],
    note:'原模型用圆盘表示旋转范围。这里按圆盘直径补画双叶桨，实际叶型、桨距和旋向待定。',
    single:true
  },
  {
    id:'fc', name:'飞行控制器', model:'FlyingRC H7D Pro MK1', category:'飞行控制',
    side:'left', point:[0,-6.7,4],
    description:'飞控读取惯性传感器数据，估计机身姿态，再根据控制指令计算四路电机输出。四合一电调接收这些信号，分别调节电机。',
    facts:[['主控芯片','STM32H743'],['板外形','36.6 × 36.6 mm'],['安装孔距','30.5 × 30.5 mm']],
    note:'参照 FlyingRC 尺寸图补绘。器件布局为功能示意，具体版本以实物为准。',
    link:'https://www.flyingrctech.com/zh/wiki/h7d-pro/',
    details:[
      ['USB-C 接口','连接电脑，配置飞控参数。',[-15,-5,-4],'left'],
      ['主控芯片','处理传感器数据，计算控制输出。',[-4.1,-6.7,3.7],'left'],
      ['电调接口','向四合一电调传递控制信号。',[0,-5.6,-7.6],'right'],
      ['外设焊盘','连接通信和供电线路。',[10,-8,17],'right']
    ]
  },
  {
    id:'esc', name:'四合一电调', model:'FlyingRC 75A 4-in-1', category:'飞行控制',
    side:'right', point:[14,-14.8,6],
    description:'从电池接入一路直流电，通过四套独立的功率电路驱动四个无刷电机。每一路根据飞控信号控制对应电机的转速。',
    facts:[['产品标称','75 A 级 · 四通道'],['板外形','45 × 45.2 mm'],['安装孔距','30.5 × 30.5 mm']],
    note:'参照 FlyingRC 尺寸图补绘。75 A 为产品标称值，实际负载受散热和工作时长影响。图中未另设分电板。',
    link:'https://www.flyingrctech.com/zh/wiki/am32-4in1-75a/',
    details:[
      ['功率器件','切换绕组电流，驱动无刷电机。',[-18,-14.9,-4],'left'],
      ['电源输入','由同一组电池向四个通道供电。',[-6.4,-16,22.55],'left'],
      ['飞控接口','接收飞控发出的电机控制信号。',[0,-13.6,-17],'right'],
      ['控制芯片','分别处理各通道的电机控制。',[4.28,-15.1,4.59],'right']
    ]
  },
  {
    id:'tray', name:'电池托架', model:'下层支撑组件', category:'机体结构',
    side:'left', point:[-27,-50,38], index:1,
    description:'通过四根支柱连接主机架，承托电池并固定两侧起落架。上下两层之间的间距给飞控和电调留出安装空间。',
    facts:[['托板宽度','56 mm'],['托板长度','105 mm'],['支柱','4 根 × 40 mm']]
  },
  {
    id:'battery', name:'动力电池', model:'机载电源', category:'动力系统',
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

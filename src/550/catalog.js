// Filter the same meshes that are displayed in the assembled 550.
export const parts=[
 ['lidar','感知与定位','激光雷达','Livox Mid-360','半埋在机头上方，从周围物体的激光回波生成点云。与前置双目相机配合，提供近场几何和空间参照。',o=>o.kind==='lidar'],
 ['battery','机架与供电','机顶电池盒','上提式 · 折叠提手','电池盒沿机身中部的导槽竖直提出，双侧锁片与折叠提手依次动作。回到整机的换电视角可操作完整行程。',o=>['battery','handle','bay','lockLeft','lockRight'].includes(o.kind)],
 ['depth','感知与定位','深度相机','RealSense D435i','位于前横梁下方。左右镜头从两个角度观察前方，利用图像视差估计目标与飞机的距离。',o=>o.kind==='depth'],
 ['compute','机载计算','AI 计算核心','计算板与散热结构','布置在上下纵梁之间，汇集图像与点云，运行感知和任务规划模型。散热结构位于机顶电池舱下方。',o=>o.kind==='compute'],
 ['frame','机架与供电','H 形机架','550 mm 对角轴距','纵梁连接前后两组横臂。夹座固定碳管和电机座，机身中部留出定位、计算与载荷接口的安装空间。',o=>o.kind==='frame'],
 ['power','动力系统','下置无刷电机','四组倒置动力','电机固定在机臂末端下方，带动双叶桨。上部空间用于布置环视相机和选配的 RTK 天线。',o=>o.kind==='motors'&&o.name.startsWith('FR-')],
 ['prop','动力系统','双叶螺旋桨','12 英寸 · 304.8 mm','两片桨叶围绕电机轴旋转。机架前后轴间距为 340 mm，相邻桨盘之间的名义间隙为 35.2 mm。',o=>o.kind==='blades'&&o.name.startsWith('FR-')],
 ['avionics','机载计算','飞控与电调','姿态控制与动力执行','飞控结合惯性数据和运动目标计算控制量。电调驱动四路电机，将推力请求落实到各副桨叶。',o=>o.kind==='avionics'&&!o.name.startsWith('End-block')],
 ['surround','感知与定位','环视相机','四角布置 · 展示一组','相机位于电机座上方。四组镜头分别观察机体周边，几何检查可按目标半径估算同高圆周上的视场覆盖。',o=>['surround','pads'].includes(o.kind)&&o.name.startsWith('FR-')],
 ['rtk','感知与定位','双天线 RTK','后侧天线 · 选装','两副天线在后侧电机座上方形成约 432.3 mm 基线，为室外定位与航向估计提供观测。图中展示单侧天线组件。',o=>o.kind==='rtk'&&o.name.startsWith('RR-')],
 ['shell','机架与供电','机身与承载板','侧壳与上下安装面','侧壳包围计算平台，顶板支承雷达并留出换电通道。底部安装面连接机腹挂座。',o=>['body','carriers'].includes(o.kind)],
 ['gear','机架与供电','高脚起落架','双滑橇支承','两组滑橇和斜支柱承担地面支承，并为中间的任务载荷留出空间。',o=>o.kind==='gear'],
 ['dock','任务载荷','机腹共用挂座','82 × 78 mm 孔距','四点紧固接口和偏置定位销连接可替换的载荷接口板。下视、双光、系留、喊话与灯光模块共用一个挂点。',o=>o.kind==='dock']
];
export function catalog(options){
 return [...parts,...Object.entries(options).map(([id,[name,,caption,description]])=>
  [id,'任务载荷',name,id+' · '+caption,description,o=>o.opt===id&&o.kind!=='cable']
 )].map(([key,category,name,caption,description,test],i)=>({key,category,name,caption,description,test,index:i,number:String(i+1).padStart(2,'0')}));
}

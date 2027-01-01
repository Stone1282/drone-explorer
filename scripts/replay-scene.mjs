// Schematics for the classroom player. Positions are in drawing coordinates.
// The replay always uses one shared path and one clock for both configurations.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rect=(x,y,w,h,cls='surface',r=3)=>`<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
const circle=(x,y,r,cls='detail')=>`<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const p=(d,cls='detail')=>`<path class="${cls}" d="${d}"/>`;
const sides=()=>rect(20,16,600,61)+rect(20,223,600,61);
const pillar=(x,y)=>rect(x,y,24,27)+rect(x+4,y+5,16,17,'detail');
const row=(y)=>repeat(9,i=>rect(22+i*67,y,60,56)+rect(28+i*67,y+7,46,36,'detail')+rect(48+i*67,y+40,23,6,'slot'));
const route='M60 164 C190 164 206 140 314 140 S508 155 580 155';
const elbow='M54 232 H267 Q334 232 334 175 V128 Q334 69 391 69 H588';
const elbowWalls=()=>rect(18,14,251,153)+rect(399,132,225,156);
const trace=(base,amp,offset)=>'M'+repeat(94,i=>
  (44+i*5.94).toFixed(2)+' '+(base-amp*(1-Math.exp(-Math.max(i-24-offset,0)/7))+
  (i>24+offset?Math.sin((i-offset-24)*.28)*amp*.29*Math.exp(-(i-24)/24):0)).toFixed(1)+' ');
function telemetry(kind){
  const loads=kind==='loads';
  const curve=(f)=>'M'+repeat(121,i=>`${(44+i*4.6).toFixed(1)} ${f(i/120).toFixed(1)} `);
  const channel=(k)=>curve(t=>{
    const step=Math.min(1,Math.max(0,(t-.32)*8))*(1-Math.min(1,Math.max(0,(t-.75)*6)));
    const d=Math.sin(t*13)*3+Math.sin(32*t)*1.7;
    if(loads)return 98+d+step*[-38,42,-20,25][k]+(k-1.5)*5;
    return 69+35*t+d*.45+step*(k===1?44:7)+(k-1.5)*5;
  });
  const series=repeat(4,k=>pathLine(channel(k),['#91def7','#ff8d54','#a5b6ff','#69c5a9'][k]));
  const baseline=curve(t=>212+4*Math.sin(14*t)+((t>.32&&t<.8)?(loads?-16:13):0));
  return [repeat(4,i=>p(`M44 ${50+i*57}H596`))+
    `<g class="instrument"><text x="44" y="31">${loads?'各通道负载':'单体电压'}</text>${series}`+
    repeat(4,i=>`<text x="${383+i*55}" y="31" style="fill:${['#91def7','#ff8d54','#a5b6ff','#69c5a9'][i]}">${loads?'M':'C'}${i+1}</text>`)+'</g>'+
    `<text x="44" y="188">${loads?'整机功率':'整包电压'}</text>`+p(baseline,'current-trace'),
    'M44 263H596',0,0];
}
const pathLine=(d,c)=>`<path d="${d}" stroke="${c}" fill="none" stroke-width="2.5"/>`;
// Illustrative traces. The two rows share a clock; each row is normalized separately.
const pulse=(t,centre,width)=>Math.exp(-(((t-centre)/width)**2));
const step=t=>1/(1+Math.exp(-50*t));
const command=t=>step(t-.31)-.87*step(t-.58);
const edge=t=>.5+.4*Math.sin(t*9.6-2.15);
const response=t=>pulse(t,.33,.10)-.7*pulse(t,.58,.09)+.55*pulse(t,.83,.08);
export const series={
  queues:{
    layer:'任务等待时间',stock:'整机功率',
    lines:[['图像等待',t=>.1+.8*pulse(t,.47,.11)],['点云等待',t=>.14+.7*pulse(t,.59,.12)]],
    base:t=>.19+.55*pulse(t,.52,.17)+.05*Math.sin(t*45)
  },
  policy:{
    layer:'策略输出',stock:'姿态响应',
    lines:[['参考动作',command],['ARM 输出',t=>Math.round(13*command(t-.055))/14]],
    base:t=>.09+.8*(step((t-.404)*.49)-.88*step((t-.70)*.54))
  },
  sync:{
    layer:'雷达投影',stock:'图像边缘位置',
    lines:[['校正前',t=>edge(t-.085)],['校正后',t=>edge(t-.007)]],
    base:edge
  },
  streams:{
    layer:'视频帧龄',stock:'遥测帧龄',
    lines:[['共用队列',t=>.08+.83*pulse(t,.57,.156)],['时效调度',t=>.08+.51*pulse(t,.52,.126)]],
    base:t=>.11+.37*pulse(t,.495,.13)+.035*Math.sin(67*t)
  },
  transfer:{
    layer:'模型预测',stock:'参考角速度',
    lines:[['标称模型',t=>.46+.34*response(t-.065)],['校正模型',t=>.46+.48*response(t-.009)]],
    base:t=>.46+.5*response(t)
  }
};
function signalComparison({lines,stock,base,layer}){
  const colors=['#89dbfa','#ff9763'];
  const curve=(f,bottom,height)=>'M'+repeat(161,i=>
    (44+552*i/160).toFixed(1)+' '+(bottom-height*f(i/160)).toFixed(1)+' ');
  const labels=lines.map(([name],i)=>{
    const x=328+135*i;
    return `<circle cx="${x}" cy="29" r="4" fill="${colors[i]}"/><text x="${x+12}" y="34">${name}</text>`;
  }).join('');
  const plots=lines.map(([,f],i)=>pathLine(curve(f,138,90),colors[i])).join('');
  return [repeat(4,i=>p(`M44 ${52+i*60}H596`))+
    `<g class="instrument"><text x="44" y="34">${layer}</text>${labels}${plots}</g>
    <text x="44" y="172">${stock}</text>`+p(curve(base,246,66),'current-trace'),
    'M44 263H596',0,0];
}
const fields={
  loads:()=>telemetry('loads'),
  cells:()=>telemetry('cells'),
  door:()=>[sides()+[188,368,489].map(x=>rect(x,76,21,46)+rect(x,184,21,39)).join('')+rect(364,113,41,13,'slot'),route,383,120],
  field:()=>[rect(38,28,566,239,'detail')+repeat(3,i=>rect(71+191*i,40,108,53)+rect(108+180*i,209,95,37))+rect(280,90,51,15,'slot'),route,301,96],
  pipes:()=>[sides()+repeat(3,i=>rect(24,18+19*i,590,9,'pipe')+rect(24,227+19*i,590,10,'pipe'))+
    repeat(5,i=>rect(71+i*115,53,28,33)+circle(85+i*115,89,24,'meter')+circle(85+i*115,89,17)+p(`M${85+i*115} 89l${i%2?8:-7} -11`,'needle'))+
    rect(271,29,14,78,'pipe')+rect(271,98,37,12,'pipe'), 'M54 173H216Q338 173 401 153T589 159',315,89],
  beam:()=>[rect(20,264,602,21)+rect(20,16,602,24)+[119,295,489].map((x,i)=>rect(x,39,49,[40,86,57][i])).join('')+rect(310,125,33,9,'slot')+rect(390,220,54,46),
    'M50 131C184 131 224 191 308 191S433 135 590 152',324,127],
  bend:()=>[elbowWalls()+rect(18,285,603,9)+rect(18,5,602,9)+pillar(236,138)+pillar(399,131)+circle(121,229,29)+circle(534,67,29),elbow,412,149],
  rack:()=>[row(20)+row(225)+rect(290,66,74,34)+rect(308,78,28,13,'slot')+pillar(276,75)+pillar(346,72),
    'M50 176 C179 177 221 146 330 160S503 162 591 163',321,90],
  tunnel:()=>[elbowWalls()+repeat(4,i=>rect(30+i*59,149,43,15,'pipe')+rect(405+i*54,134,43,15,'pipe'))+
    rect(262,25,16,144)+rect(390,131,17,149)+pillar(392,133)+pillar(270,273),elbow,399,148],
  wall:()=>[rect(24,248,592,30)+rect(24,26,592,65)+rect(220,91,212,26)+repeat(10,i=>p(`M${231+i*21} 100l9 9`,'detail')),
    'M50 178C159 177 250 149 330 150 S495 175 586 177',322,115],
  solar:()=>[repeat(4,j=>repeat(8,i=>{
    const x=49+i*69,y=25+j*64;
    return rect(x,y,61,53,'plot')+p(`M${x+20} ${y}v53m20 0v-53M${x} ${y+26}h61`);
  })) + rect(326,90,60,50,'slot'),'M53 79H554 Q590 79 590 111 V156Q590 181 566 181H58',355,114],
  bins:()=>[rect(22,25,597,22)+rect(22,258,597,18)+repeat(3,i=>rect(119+i*197,47,15,66)+rect(119+i*197,209,15,50))+
    repeat(5,i=>circle(222,93,49-i*10,'pile')+circle(418,230,53-i*10,'pile')),'M45 152Q172 162 280 158T582 159',324,111],
  eaves:()=>[rect(20,27,600,31)+rect(20,240,600,20)+repeat(6,i=>pillar(42+i*106,65)+pillar(42+i*106,210)+p(`M${54+i*106} 54v53M${54+i*106} 189v49`))+rect(353,73,36,17,'slot'),route,368,82],
  beds:()=>[row(22)+row(224)+repeat(18,i=>(i===10?'':circle(34+i*33,93,10,'plant'))+circle(34+i*33,212,11,'plant'))+
    rect(352,81,25,23,'detail'),route,364,92],
  forest:()=>[repeat(37,i=>circle(65+(i*103)%504,44+(i*131)%206,12+(i*13)%18,'plant'))+
    p('M305 191l62 25 32 -46 -54 -23Z','pile'),'M83 191Q173 43 339 90T554 239',351,185],
  bench:()=>[repeat(3,i=>p(`M44 ${60+i*71}H597`))+
     p('M43 129H185V53H597','target-trace')+p(trace(127,73,0),'trace')+p(trace(243,56,3),'current-trace')+
     '<text class="force-label" x="48" y="37">目标与测力</text><text x="48" y="191">电流</text>',
     'M44 263H598',321,68]
};
export function diagram(m) {
  const comparison=series[m.scene];
  const [background,line,x,y]=comparison?signalComparison(comparison):fields[m.scene]();
  const bench=!!comparison||['bench','cells','loads'].includes(m.scene);
  const aircraft=bench?p(comparison?'M0 -218V6':'M0 -229V6','needle'):`<g class="symbol">
    ${repeat(4,i=>`<g transform="rotate(${i*90})"><path d="M0 0L14 14"/><circle cx="14" cy="14" r="8"/></g>`)}
    <circle cx="0" cy="0" r="8"/><path d="M-4 -3L4 0 -4 3Z" class="nose"/></g>`;
  return `<svg viewBox="0 0 640 300" class="schematic" role="img" aria-label="${m.place} · 合成数据回放" data-x="${x}" data-y="${y}" data-layout="${comparison?'bench':m.scene}"${comparison?` data-series="${m.scene}"`:''}>
    <defs>
      <pattern id="field-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20V0H20" stroke="#53687b" stroke-width=".7" opacity=".38" fill="none"/></pattern>
      <radialGradient id="range"><stop stop-color="#47b6ec" stop-opacity=".21"/><stop offset="1" stop-color="#47b6ec" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="640" height="300" fill="url(#field-grid)"/>
    <g class="scene-geometry">${background}</g>
    <path d="${line}" class="reference-path"/>
    <path d="${line}" class="played-path" pathLength="100"/>
    ${bench?'':`<g class="optic"><path d="M0 0L102 -60V60Z"/></g>
    <g class="scan"><circle r="136" fill="url(#range)"/><circle r="108" fill="none" stroke="#88c8ea" opacity=".35" stroke-dasharray="3 7"/></g>
    <path class="rays"/><path class="hits"/>
    <path class="match"/><g class="selection" transform="translate(${x} ${y})"><circle r="16"/><circle r="23"/><path d="M-30 0h15m30 0h15M0 -30v15m0 30v15"/></g>`}
    <g class="cursor">${aircraft}</g>
  </svg>`;
}

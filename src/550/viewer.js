import {modelNav,initialSplit} from '../model-nav.js';
import {catalog} from './catalog.js';
import D from './config.json';
import {icon,setupIcons} from '../icons.js';
import {markParts} from './leaders.js';
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const motion=window.ExplorerMotion;
const reduced=motion?.preference??matchMedia('(prefers-reduced-motion: reduce)');
const updateNav=modelNav(550);
setupIcons();
const $=k=>document.getElementById(k),Q=s=>[...document.querySelectorAll(s)],V=(...p)=>new T.Vector3(...p),F=D.checks,host=$('stage'),rad=Math.PI/180;
const options={
 M1:['下视相机','下视相机','垂直向下 · 独立定焦','从正下方观察地面纹理，辅助近地定位。按 80° × 58° 视场估算，脚架底平面的观察范围约 247 × 163 mm。'],
 M2:['双光云台吊舱','双光云台','可见光 + 热成像','可见光记录目标细节，热成像观察温度分布。选择「挂载」调整航向和俯仰，查看两路镜头的观察方向。'],
 M3:['系留模块','系留供电','机载端 · 中心出线','采用中心出线布局。按线缆偏转 10° 的静态模型计算，线缆到达脚垫平面前与起落架的最小距离约为 114 mm。'],
 M4:['喊话器','喊话器','前向声口 · 固定支座','声口朝向机头，用于远距离语音提示。独立支座固定在共用挂点，安装空间按 73 × 70 × 52 mm 预留。'],
 M5:['云台探照灯与相机','灯光云台','双灯与相机同轴转动','双灯头与中央观察相机同步转动，使照明和取景指向同一区域。选择「挂载」调整角度并查看光轴。']
};
let selected='M2',rtk=true,mode='iso',ghost=false,tab='payload',ready=false,raf=0,active=[];
const scene=new T.Scene(),cam=new T.OrthographicCamera(-480,480,300,-300,.1,5000),group=new T.Group(),guides=new T.Group(),parts={},worldUp=V(0,0,1),items=[];
cam.up.copy(worldUp);
let renderer,controls,discs=[],arrow,beam;
const steps=['iso','top','side','roof','bottom','pod','base','battery'];
const names=['整机装配','俯视布局','右侧结构','半埋式雷达','机腹挂点','挂载特写','后电机座','顶部换电'];
const format=m=>m.toFixed(1).replace(/\.0$/,'');
function addCylinder(r,h,x,y,z,c){
 const ob=new T.Mesh(new T.CylinderGeometry(r,r,h,36),new T.MeshStandardMaterial({color:c,metalness:.32,roughness:.28}));
 ob.position.set(x,y,z);ob.rotation.x=10*rad;return ob;
}
async function model(){
 const response=await fetch('../assets/550/airframe.bin');
 if(!response.ok)throw Error('Model HTTP '+response.status);
 const raw=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const len=new DataView(raw).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(raw,4,len)));
 let offset=4+len;
 const color={alloy:0x485560,gun:0x374752,motor:0x253340,carbon:0x202d39,blade:0x253541,pearl:0xe6e9e7,glass:0x142532,ledger:0x1d4a4b,black:0x101a24,bright:0xc3cfd4,accent:0xe85b1f,silver:0x94a4ad};
 for(const [name,g,mat,h,n,nf] of head.items){
  const geo=new T.BufferGeometry(),xyz=Float32Array.from(new Int16Array(raw,offset,n*3),v=>v/50);
  offset+=6*n;
  const normals=Float32Array.from(new Int8Array(raw,offset,n*3),v=>v/120);offset+=3*n;offset=(offset+3)&~3;
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));
  geo.setAttribute('normal',new T.BufferAttribute(normals,3));geo.normalizeNormals();
  geo.setIndex(new T.BufferAttribute(new Uint32Array(raw,offset,nf*3),1));offset+=nf*12;
  const opt=g.startsWith('M')?g.slice(0,2):'',kind=opt?g.slice(3):g;
  let surface=new T.MeshStandardMaterial({color:name==='D435i-case'?0x22313c:(color[mat]??parseInt(head.palette[mat],16)),roughness:['glass','lens','thermal'].includes(mat)?.155:.45,metalness:['silver','alloy','gun','bright'].includes(mat)?.53:.18,side:T.DoubleSide});
  if(mat==='lamp'){surface.emissive.set(0xffcf61);surface.emissiveIntensity=.7}
  const mesh=new T.Mesh(geo,surface);mesh.castShadow=mesh.receiveShadow=true;
  const ob=new T.Group();ob.add(mesh);group.add(ob);parts[name]=ob;
  ob.userData={name,kind,opt,h,mat};items.push(ob);
 }
 for(const [x,r] of [[-31,5.64],[-14.5,4.7],[19,4.42],[32,5.03]]){
  for(const [s,c,h] of [[1,0x8196a2,.28],[.85,0x10191f,.42],[.61,0x24476a,.56],[.35,0x101625,.68]])parts['D435i-window'].add(addCylinder(r*s,.16,x,237+h,-42.32+.176*h,c));
 }
 for(const s of [-1,1]){
  const c=document.createElement('canvas');c.width=610;c.height=150;const ctx=c.getContext('2d');
  ctx.fillStyle='#30414c';ctx.fillRect(0,0,610,150);ctx.fillStyle='#e3eae8';ctx.font='bold 77px Arial';ctx.fillText('EXPLORER',20,103);ctx.fillStyle='#ff722e';ctx.fillText('550',452,103);
  let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const badge=new T.Mesh(new T.PlaneGeometry(74,19),new T.MeshBasicMaterial({map:tex}));
  badge.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(0,s,0),V(0,0,1),V(s,0,0)));badge.position.set(58.55*s,-17,0);parts['Service-panel-'+s].add(badge);
 }
 scene.add(group,guides);
 for(const [x,y,z] of F.axes){
  const disk=new T.Group();disk.position.set(x,y,z);
  const mesh=new T.Mesh(new T.CylinderGeometry(152.4,152.4,12,128).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0x16839e,transparent:true,opacity:.11,depthWrite:false}));
  disk.add(mesh);
  for(const dd of [6,-6])disk.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:128},(_,i)=>V(152.4*Math.cos(Math.PI*i/64),152.4*Math.sin(Math.PI*i/64),dd))),new T.LineBasicMaterial({color:0x40849c,transparent:true,opacity:dd>0?.75:.26,depthWrite:false})));
  discs.push(disk);scene.add(disk);
 }
}
function field(eye,heading,tilt,hf,vf,span,color,extra=0){
 let y=heading*rad,x=tilt*rad,p=V(...eye);
 const pos=(d,u,v)=>V(u*(d*Math.tan(hf*rad/2)+extra),d,v*d*Math.tan(vf*rad/2)).applyAxisAngle(V(1,0,0),x).applyAxisAngle(worldUp,-y).add(p);
 let pts=[.2,span].flatMap(d=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>pos(d,a,b)));
 let g=new T.BufferGeometry().setFromPoints(pts),seq=[];
 for(let i=0;i<4;i++){let j=(i+1)%4;seq.push(i,j,i+4,i+4,j,j+4);
  guides.add(new T.Line(new T.BufferGeometry().setFromPoints([pts[i],pts[i+4],pts[j+4]]),new T.LineBasicMaterial({color,transparent:true,opacity:.57,depthWrite:false})))}
 g.setIndex(seq);guides.add(new T.Mesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity:.077,depthWrite:false,side:T.DoubleSide})));
}
function yawData(){return [Number($('yaw').value),Number($('tilt').value)]}
function setGuides(){
 for(const c of guides.children){c.geometry?.dispose();c.material?.dispose()}
 guides.clear();
 if(Number($('explode').value)>0||mode==='battery')return;
 let [yaw,tilt]=yawData(),g=F.modules[selected];
 if($('fields').checked){
  if(['iso','top','side','roof'].includes(mode)){
   for(const [c,x,y,z,yaw0] of F.eyes)field([x,y,z],yaw0,0,140,30,81,0x15898a);
   field(F.depth_eye,0,10,87,58,155,0x4779a1,45);
  }
  if(selected==='M1')field(g.eye,0,-90,80,58,147,0x168787);
  if(selected==='M3'){
   const cone=new T.Mesh(new T.CylinderGeometry(2,22.28,115,60).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0xf1851d,transparent:true,opacity:.22,depthWrite:false}));cone.position.z=-184.5;guides.add(cone)
  }
 }
 if(g.pivot&&(mode==='pod'||$('fields').checked)){
  if($('fields').checked)field(g.pivot,yaw,tilt,selected==='M5'?25:48,selected==='M5'?25:30,230,selected==='M5'?0xdf9d12:0x07798f);
  if(mode==='pod'){
   let p=V(...g.pivot),u=V(0,1,0).applyAxisAngle(V(1,0,0),tilt*rad).applyAxisAngle(worldUp,-yaw*rad);
   const cast=new T.Raycaster(p,u,42,550),all=items.filter(o=>!o.userData.opt&&o.userData.kind==='gear');
   group.updateMatrixWorld(true);
   const hit=cast.intersectObjects(all,true)[0];
   let col=hit?0xef4c1a:0x008779;
   const ray=new T.Line(new T.BufferGeometry().setFromPoints([p.clone().addScaledVector(u,selected==='M5'?37:35),p.clone().addScaledVector(u,hit?hit.distance:195)]),new T.LineDashedMaterial({color:col,dashSize:7,gapSize:4}));ray.name='optical-axis';ray.computeLineDistances();guides.add(ray);
   $('rayText').textContent=hit?'光轴与脚架相交，可调整航向或俯仰。':'光轴通过脚架之间的空间。';
   $('rayText').className=hit?'warn':'';
  }
 }
}
// Distances follow each airframe's diagonal, so the same slider fraction reads alike.
const links=new T.Group();
const explodingLines=[];
scene.add(links);
function makePaths(){
 const segment=(start,end)=>{
  const g=new T.BufferGeometry().setFromPoints([start.clone(),start.clone()]);
  const line=new T.Line(g,new T.LineDashedMaterial({color:0x99a8bd,dashSize:5,gapSize:6,transparent:true,opacity:.57,depthWrite:false}));
  line.frustumCulled=false;links.add(line);
  explodingLines.push({line,start,end});
 };
 for(const [x,y] of F.axes){
  const [sx,sy]=[Math.sign(x),Math.sign(y)];
  segment(V(x,y,0),(k,s)=>V(x+sx*s.x*k,y+sy*s.y*k,0));
  segment(V(x,y,0),(k,s)=>V(x+sx*s.x*k,y+sy*s.y*k,-46-s.z*.48*k));
  segment(V(x,y,0),(k,s)=>V(x+sx*s.x*k,y+sy*s.y*k,28+s.z*(y<0&&rtk?.75:.33)*k));
 }
 for(const x of [-40,40]){
  segment(V(x,-18,0),(k,s)=>V(x,-18,66+s.z*.75*k));
  segment(V(x,-18,0),(k,s)=>V(x,-18,-47-s.z*.59*k));
 }
 segment(V(0,98,45),(k,s)=>V(0,98,47+s.z*1.74*k));
 segment(V(0,-24,45),(k,s)=>V(-s.x*k,-24,56+s.z*1.44*k));
 segment(V(0,170,-26),(k,s)=>V(s.camera*k,230+s.nose*k,-35+s.z*1.75*k));
}
function updatePaths(level,spread){
 links.visible=level>.08&&['iso','side','top'].includes(mode)&&!inspected;
 if(!links.visible)return;
 explodingLines.forEach(({line,start,end},i)=>{
  const p=start.clone(),q=end(level,spread);
  if(i<12&&i%3){p.x=q.x;p.y=q.y}
  const g=line.geometry;
  g.attributes.position.setXYZ(0,p.x,p.y,p.z);
  g.attributes.position.setXYZ(1,q.x,q.y,q.z);g.attributes.position.needsUpdate=true;
  if(!g.attributes.lineDistance)line.computeLineDistances();
  else{g.attributes.lineDistance.setX(1,p.distanceTo(q));g.attributes.lineDistance.needsUpdate=true}
 });
}
function travel(){
 const full=['iso','side','top'].includes(mode);
 // Z offsets come from the assembly groups. Spread the four motor stacks radially as separate units.
 if(!full)return {x:0,y:0,z:88,camera:0,nose:57};
 const aspect=host.clientHeight/Math.max(1,host.clientWidth);
 const extra=Math.max(0,Math.min(.43,(aspect-.78)*.84));
 const scale=550/280;
 return {x:64*scale,y:39*scale,z:81*scale*(1+extra),camera:130*scale,nose:41*scale};
}
const presets={iso:[[-.325,1,.468],[0,0,-55],894,536],side:[[1,0,0],[0,0,-55],718,442],top:[[0,-.00001,1],[0,0,0],820,675],roof:[[.82,.76,.59],[0,60,65],395,287],bottom:[[.89,.42,-.48],[0,19,-97],544,374],pod:[[.50,1,-.18],[0,0,-127],367,244],base:[[1,-1,.54],[216.16,-170,4],210,156],battery:[[1,.5,.79],[0,-10,102],397,285]};
// Interpolate a real orbit and orthographic framing instead of stretching the rendered image.
let flyFrame=0,seatFrame=0,seatDistance=0;
function stopFlight(){
 cancelAnimationFrame(flyFrame);flyFrame=0;
}
function cameraPose(){
 const v=cam.position.clone().sub(controls.target);
 return {
  origin:controls.target.clone(),distance:v.length(),bearing:Math.atan2(v.y,v.x),
  pitch:Math.atan2(v.z,Math.hypot(v.x,v.y)),scale:(cam.right-cam.left)/cam.zoom
 };
}
function flyTo(next){
 const from=cameraPose();
 view(next);
 if(motion?.preference.matches||!ready)return;
 const to=cameraPose();
 const delta=to.bearing-from.bearing;
 const arc=Math.atan2(Math.sin(delta),Math.cos(delta));
 const start=performance.now();
 function move(now){
  const t=Math.min(1,(now-start)/740);
  const u=t*t*(3-2*t);
  const theta=from.bearing+arc*u,phi=T.MathUtils.lerp(from.pitch,to.pitch,u);
  const r=T.MathUtils.lerp(from.distance,to.distance,u);
  const width=T.MathUtils.lerp(from.scale,to.scale,u)*(1+.10*Math.sin(Math.PI*u));
  controls.target.lerpVectors(from.origin,to.origin,u);
  cam.position.set(r*Math.cos(theta)*Math.cos(phi),r*Math.sin(theta)*Math.cos(phi),r*Math.sin(phi)).add(controls.target);
  cam.zoom=t===1?1:(cam.right-cam.left)/width;
  cam.updateProjectionMatrix();cam.lookAt(controls.target);controls.update();draw();
  flyFrame=t===1?0:requestAnimationFrame(move);
 }
 move(start);
}
function seatPayload(){
 cancelAnimationFrame(seatFrame);seatDistance=0;
 if(motion?.preference.matches||!['iso','top','side','pod','bottom'].includes(mode))return;
 const start=performance.now();
 function lower(now){
  const t=Math.min(1,(now-start)/520);
  seatDistance=38*(1-t)**3;
  if(ready&&!catalogOpen&&!inspected)update();
  seatFrame=t===1?0:requestAnimationFrame(lower);
 }
 lower(start);
}
function view(v,keep=false){
 if(!keep)stopFlight();
 if(inspected||catalogOpen)return;
 if(v!==mode)stopLift();
 if(!keep)pauseOrbit();
 if(!keep){
  if(v==='battery'||v==='pod'||mode==='battery')$('explode').value=0;
  unfold=+$('explode').value<100;
  stopDisassembly();
 }
 if(v==='battery'&&mode!=='battery'){
  $('explode').value=0;$('rotors').checked=$('fields').checked=false;ghost=false;$('clear').setAttribute('aria-pressed','false');
  $('lift').value=0;liftGoal=1000;
 }
 if(v!=='battery')$('lift').value=0;
 $('service').hidden=$('serviceInfo').hidden=v!=='battery';$('explRow').hidden=v==='battery';
 $('view').classList.toggle('servicing',v==='battery');
 $('brief').hidden=tab==='audit'||v==='battery';
 mode=v;const at=steps.indexOf(v),[vec,center,w,h]=presets[v];
 $('heading').textContent=v==='pod'?options[selected][0]:names[at];$('modeNo').textContent='EXPLORER 550   /   '+selected;
 $('motion').hidden=!(v==='pod'&&F.modules[selected].pivot);
 $('view').classList.toggle('adjust',!$('motion').hidden);
 $('explRow').hidden=mode==='battery'||!$('motion').hidden;
 Q('[data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
 if(!keep){
  let p=V(...center);
  if(v==='pod'&&!F.modules[selected].pivot)p.z=selected==='M3'?-106:-75;
  controls.target.copy(p);cam.position.copy(V(...vec).normalize().multiplyScalar(1300).add(p));cam.zoom=1;cam.lookAt(p);controls.update()
 }
 const W=host.clientWidth,H=host.clientHeight,d=Number($('explode').value)/100,pad=$('fields').checked||$('rotors').checked?1.13:1;
 const spread=travel();
 const top=v==='top',whole=top||v==='side'||v==='iso';
 const horizontal=whole&&!top&&W>=980?Math.max(650,W-(260+40*d)):W;
 const factor=Math.max((w+2*spread.x*d)/horizontal*pad,(h+(whole?(top?2*spread.y:spread.z*2.19):210)*d)/H*pad);
 Object.assign(cam,{left:-W*factor/2,right:W*factor/2,top:H*factor/2,bottom:-H*factor/2});cam.updateProjectionMatrix();update();
}
function update(){
 if(!ready)return;
 const level=Number($('explode').value)/100,[yaw,tilt]=yawData();
 const spread=travel();
 $('explode').style.setProperty('--split',Math.round(level*100)+'%');
 const viewName=level>0?'exploded':'assembled';
 updateNav(viewName,Math.round(level*100));
 if(mode==='iso')$('heading').textContent=level>0?'爆炸视图':'整机装配';
 if(!disassemblyFrame)saveHash();
 $('yNum').value=yaw+'°';$('tNum').value=tilt+'°';$('explNum').textContent=Math.round(level*100)+'%';
 const service=mode==='battery',pose=battPose(service?+$('lift').value:0);
 if(service)liftOutput(pose);
 for(const o of items){
  let {name,kind,opt,h}=o.userData;
  o.visible=(!opt||opt===selected)&&(kind!=='rtk'||rtk)&&(kind!=='cable'||$('cord').checked);
  if(mode==='base')o.visible=o.visible&&(name.startsWith('RR-')||name.startsWith('DF-MotorClamp-RR')||name.startsWith('DF-Tube12-RR'));
  if(mode==='pod')o.visible=o.visible&&(!!opt||['dock','gear'].includes(kind)||name==='H03-Belly');
  if(mode==='roof'&&['gear','blades','motors','surround','rtk','pads'].includes(kind))o.visible=false;
  if(service&&(['gear','blades','motors','rtk','surround','pads','dock'].includes(kind)||opt))o.visible=false;
  if(!o.visible)continue;
  const fade=(ghost&&['body','carriers','backup'].includes(kind))||(mode==='pod'&&kind==='gear')||(mode==='bottom'&&['gear','blades'].includes(kind));
  for(const mesh of o.children)if(mesh.isMesh){const m=mesh.material;m.transparent=!!fade;m.opacity=fade?.12:1;m.depthWrite=!fade;mesh.castShadow=!fade}
  o.position.set(0,0,0);o.quaternion.identity();
  if(kind==='yaw'||kind==='pitch'){
   let base=V(...F.modules[selected].pivot);
   o.quaternion.setFromAxisAngle(worldUp,-yaw*rad);
   if(kind==='pitch')o.quaternion.multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),tilt*rad));
   o.position.copy(base.clone().sub(base.applyQuaternion(o.quaternion)));
  }
  if(service)placeBattery(o,kind,pose);
  if(/^[FR][LR]-/.test(name)&&['motors','blades','rtk','surround','pads'].includes(kind)){
   o.position.x=(name[1]==='L'?-1:1)*spread.x*level;
   o.position.y=(name[0]==='F'?1:-1)*spread.y*level;
  }
  if(kind==='depth'){
   o.position.x=spread.camera*level;o.position.y=level*spread.nose;
   if(spread.camera)h=1.75;
  }
  if(kind==='blades')h=-.48;
  if(name==='H7D-Pro-ref'){h=-.52;o.position.x=spread.x*level}
  if(name==='ESC75A-ref'){h=-.68;o.position.x=-spread.x*level}
  if(kind==='compute'&&spread.x){
   h+=.24;
   o.position.y=-spread.y*1.45*level;
  }
  if(name==='H01-Compute')h=.42;
  if(kind==='body'&&/^(Flank|Service-panel|Mark)-/.test(name))o.position.x=level*(name.includes('--')?-1:1)*(72+spread.x*.44);
  if(opt&&kind!=='mount')h=-1.08;
  if(name.startsWith('B02-')||kind==='handle'){h=1.44;o.position.x=-spread.x*level}
  if(kind==='lockLeft'||kind==='lockRight')o.position.x=(kind==='lockRight'?1:-1)*D.battery.travel*Math.min(1,level*10);
  if(name.startsWith('Mid360'))h=1.74;
  if(name==='H06-Radar-Seat')h=.58;
  if(kind==='rtk'&&name.includes('post'))h=.54;
  if(mode==='base')h*=.7;
  o.position.z+=level*h*spread.z-(opt?seatDistance:0);
 }
 discs.forEach((o,i)=>{
  const [x,y]=F.axes[i];
  o.visible=$('rotors').checked&&mode!=='pod'&&mode!=='roof'&&mode!=='base';
  o.position.set(x+Math.sign(x)*spread.x*level,y+Math.sign(y)*spread.y*level,-46-level*.48*spread.z);
 });
 updatePaths(level,spread);
 setGuides();renderer.shadowMap.needsUpdate=true;draw();
}
function draw(){
 if(raf||!ready||catalogOpen)return;
 raf=requestAnimationFrame(()=>{raf=0;renderer.render(scene,cam);markers()});
}
function markers(){
 if(inspected||catalogOpen){$('pins').replaceChildren();return}
 markParts({cam,items,mode,selected,collection,explode:+$('explode').value,title:options[selected][1],rtk,host,root:$('pins'),enabled:$('labels').checked,axis:guides.getObjectByName('optical-axis'),out:mode==='battery'&&+$('lift').value>555});
}
const B=D.battery;
let liftAnim=0,liftGoal=1000;
function battPose(t){
 const bound=x=>Math.max(0,Math.min(x,1));
 return {t,unlock:B.travel*bound(t/200),angle:90*bound((t-200)/270),up:B.lift*bound((t-470)/530)};
}
function placeBattery(o,k,pose){
 if(k==='lockLeft'||k==='lockRight')o.position.x=(k==='lockRight'?1:-1)*pose.unlock;
 if(k==='handle'){
  const pivot=V(...B.hinge);o.quaternion.setFromAxisAngle(V(1,0,0),pose.angle*rad);
  o.position.copy(pivot.clone().sub(pivot.applyQuaternion(o.quaternion)));
 }
 if(k==='battery'||k==='handle')o.position.z+=pose.up;
}
function liftOutput({t,unlock,angle,up}){
 const phase=t===0?'电池已锁定':t<200?'锁片外移 '+format(unlock)+' mm':t<470?'提手角度 '+Math.round(angle)+'°':(up>27?'已脱离导向槽':'上提行程')+' · '+format(up)+' mm';
 $('liftState').textContent=phase;$('lift').setAttribute('aria-valuetext',phase);
 $('runLift').textContent=liftAnim?'暂停':t>=1000?'装回电池 ↓':t===0?'提出电池 ↑':liftGoal===0?'继续装回 ↓':'继续提出 ↑';
}
function stopLift(){cancelAnimationFrame(liftAnim);liftAnim=0}
function playLift(){
 if(liftAnim){stopLift();update();return}
 const start=+$('lift').value;
 if(start===1000)liftGoal=0;
 if(start===0)liftGoal=1000;
 const t0=performance.now(),duration=reduced.matches?0:Math.abs(liftGoal-start)*3.25;
 const tick=now=>{
  const t=duration?Math.min(1,Math.max(0,(now-t0)/duration)):1;
  $('lift').value=Math.round(start+(liftGoal-start)*(t*t*(3-2*t)));
  liftAnim=t===1?0:requestAnimationFrame(tick);update();
 };
 liftAnim=requestAnimationFrame(tick);
}
function coverage(){
 const r=Number($('range').value);let ok=0;
 for(let i=0;i<36000;i++){
  let x=r*Math.sin(i*rad/100),y=r*Math.cos(i*rad/100);
  if(F.eyes.some(([,a,b,z,u])=>(x-a)*Math.sin(rad*u)+(y-b)*Math.cos(rad*u)>=Math.hypot(x-a,y-b)*Math.cos(70*rad)))ok++
 }
 $('radius').textContent=r+' mm';$('percent').textContent=(ok/360).toFixed(1)+'%';
 $('coverNote').textContent=r>=F.cover_min?'按标称视场角计算，同高圆周形成连续覆盖。':'近场仍有盲区。镜头间距较大，越靠近机身，环视画面的空隙越明显。';
}
function selection(){
 const m=F.modules[selected],s=options[selected];
 $('rtk').setAttribute('aria-checked',rtk);$('count').textContent=selected+(rtk?' + RTK':'');
 $('lineToggle').hidden=selected!=='M3';$('mass').innerHTML=format(m.ground)+' <span>mm</span>';
 $('brief').innerHTML='<b>'+selected+'　'+s[0]+'</b><p>'+s[3]+'</p>';
 $('limit').textContent=m.pivot?'按旋转包络计算，离地至少 '+m.moving_ground_min+' mm。机械可转动的方向仍可能看到起落架。':s[3];
 $('measure').innerHTML=[['机架对角轴距','550 mm'],['下置桨直径','304.8 mm'],['桨盘至机腹板','14.92 mm'],['RTK 至雷达下视边界估算',rtk?'6.39 mm':'标准版'],['模块到桨盘（含接口板）',m.gap.toFixed(2)+' mm']].map(([k,v])=>'<div class="spaced"><span>'+k+'</span><b>'+v+'</b></div>').join('');
 for(const b of Q('[data-code]')){
  let yes=b.dataset.code===selected;b.classList.toggle('sel',yes);b.setAttribute('aria-checked',yes);
 }
 document.body.dataset.option=selected;document.body.dataset.rtk=String(rtk);
 view(mode);
}
function saveHash(){
 if(!ready||catalogOpen||inspected)return;
 const percent=+$('explode').value;
 const suffix=['battery','pod'].includes(mode)?'-'+mode:percent?'-exploded':'';
 const hash='#'+selected+(rtk?'-RTK':'-STD')+suffix;
 const query=percent&&percent<100?'?split='+percent:'';
 if(location.hash!==hash||location.search!==query)history.replaceState(null,'',location.pathname+query+hash);
}
function reset(){
 pauseOrbit();
 if(inspected){setPartCamera(true);return}
 stopLift();$('lift').value=0;
 $('explode').value=$('yaw').value=$('tilt').value=0;
 ghost=false;$('clear').setAttribute('aria-pressed','false');
 $('fields').checked=$('rotors').checked=false;$('labels').checked=$('cord').checked=true;view('iso');
}
function resize(){if(!ready||catalogOpen)return;if(inspected){setPartCamera(false);return}renderer.setSize(host.clientWidth,host.clientHeight,false);view(mode,true)}
let disassemblyFrame=0,unfold=true;
function stopDisassembly(){
 const moving=!!disassemblyFrame;
 cancelAnimationFrame(disassemblyFrame);disassemblyFrame=0;
 if(moving)saveHash();
 const btn=$('autoExplode');
 btn.innerHTML=icon('play');
 btn.ariaLabel=btn.title=unfold?'播放拆解':'播放装配';
}
function explodeTo(percent){
 $('explode').value=percent;
 if(percent>0){$('fields').checked=false;$('yaw').value=$('tilt').value=0}
 if(percent<=0)unfold=true;
 if(percent>=100)unfold=false;
 view(mode,true);
}
function animateDisassembly(jump=false){
 if(disassemblyFrame){stopDisassembly();return}
 const quick=jump===true,reduce=reduced.matches;
 let start=+$('explode').value,goal=unfold?100:0;
 let duration=reduce?0:quick?830:Math.abs(goal-start)/.038;
 let returnToExploded=!quick&&!reduce&&start>0&&goal===0;
 let when;
 function animate(t){
   when??=t;
   const u=duration?Math.min(1,(t-when)/duration):1;
   explodeTo(start+(goal-start)*(quick?u*u*(3-2*u):u));
   if(u===1&&returnToExploded){
    start=0;goal=100;duration=100/.038;when=t;returnToExploded=false;
   }else if(u===1){stopDisassembly();saveHash();return}
   disassemblyFrame=requestAnimationFrame(animate);
 }
 const btn=$('autoExplode');
 btn.innerHTML=icon('pause');btn.ariaLabel=btn.title='暂停';
 disassemblyFrame=requestAnimationFrame(animate);
}
const collection=catalog(options);
let inspected=null, catalogOpen=false, orbitFrame=0;
const main=document.querySelector('main');
function pauseOrbit(){
 cancelAnimationFrame(orbitFrame);orbitFrame=0;
 $('spin').setAttribute('aria-pressed','false');$('spin').title=$('spin').ariaLabel='自动旋转';
}
function toggleOrbit(){
 if(orbitFrame){pauseOrbit();return}
 $('spin').setAttribute('aria-pressed','true');$('spin').title=$('spin').ariaLabel='停止旋转';
 let previous=performance.now();
 const travel=t=>{
  const v=cam.position.clone().sub(controls.target);
  v.applyAxisAngle(worldUp,Math.min(64,t-previous)*.00028);
  previous=t;cam.position.copy(controls.target).add(v);controls.update();
  orbitFrame=requestAnimationFrame(travel);
 };
 orbitFrame=requestAnimationFrame(travel);
}
function switchDisplay(sheet,detail=null){
 stopFlight();cancelAnimationFrame(seatFrame);seatDistance=0;
 pauseOrbit();stopLift();stopDisassembly();
 catalogOpen=sheet;inspected=detail;
 main.hidden=sheet;$('gallery').hidden=!sheet;
 $('config-panel').hidden=!!detail;$('part-note').hidden=!detail;
 main.classList.toggle('single-part',!!detail);
 if(sheet||detail)updateNav('catalog');
 if(sheet){history.replaceState(null,'',location.pathname+'#catalog');if(!$('part-grid').children.length)fillCatalog()}
 window.scrollTo(0,0);
 motion?.scene(sheet?'gallery':detail?'part':'viewer');
}
function fillCatalog(group='全部'){
 const groups=['全部',...new Set(collection.map(p=>p.category))];
 $('categories').innerHTML=groups.map(n=>'<button aria-pressed="'+(group===n)+'">'+n+'</button>').join('');
 for(const btn of $('categories').children)btn.onclick=()=>fillCatalog(btn.textContent);
 $('part-grid').replaceChildren();
 for(const p of collection){
  if(group!=='全部'&&p.category!==group)continue;
  const card=document.createElement('button');
  card.className='part-card';card.dataset.key=p.key;
  card.innerHTML='<span>'+p.number+'</span><img alt="" src="../assets/550/parts/'+p.key+'.webp"><b>'+p.name+'</b><small>'+p.caption+'</small>'+icon('arrow');
  card.onclick=()=>motion?motion.swap(()=>showPart(p.index)):showPart(p.index);
  $('part-grid').appendChild(card);
 }
}
function showPart(index){
 const p=collection[(index+collection.length)%collection.length];
 switchDisplay(false,p);
 $('part-category').textContent=p.category+'  /  '+p.number;
 $('part-name').textContent=p.name;$('part-caption').textContent=p.caption;
 $('part-copy').textContent=p.description;
 $('part-number').textContent=p.number+' / '+collection.length;
 $('part-open').onclick=()=>{
  if(p.key.startsWith('M'))selected=p.key;
  if(p.key==='rtk')rtk=true;
  const v=({battery:'battery',lidar:'roof',dock:'bottom',rtk:'base',power:'base',surround:'base'})[p.key]||(/M[1-5]/.test(p.key)?'pod':'iso');
  switchDisplay(false);$('explode').value=0;$('yaw').value=$('tilt').value=0;mode='iso';selection();view(v);
 };
 $('modeNo').textContent='EXPLORER 550  /  '+p.number;
 $('heading').textContent=p.name;
 setPartCamera(true);
}
function setPartCamera(reset){
 const p=inspected;
 if(!p||main.hidden)return;
 const bounds=new T.Box3();
 guides.clear();discs.forEach(d=>d.visible=false);links.visible=false;
 for(const o of items){
  o.visible=p.test(o.userData);
  if(!o.visible)continue;
  o.position.set(0,0,0);o.quaternion.identity();
  for(const c of o.children)if(c.isMesh){c.material.opacity=1;c.material.transparent=false;c.material.depthWrite=c.castShadow=true}
  bounds.expandByObject(o);
 }
 const size=bounds.getSize(V()),center=bounds.getCenter(V());
 const diagonal=Math.max(...size.toArray(),1);
 if(reset){
  const a=({prop:[-.1,.26,1],avionics:[-.5,1,1.15],frame:[-.33,1,1.12],M1:[.3,1,-.65],M3:[-.6,1,-.55],compute:[-.45,1,.84],M2:[.52,1,-.15],M5:[-.46,1,-.2],dock:[.45,1,-.85]})[p.key]||[-.52,1,.43];
  controls.target.copy(center);
  cam.position.copy(center).addScaledVector(V(...a).normalize(),1300);
  cam.zoom=1;cam.lookAt(center);controls.update();
 }
 const w=host.clientWidth,h=host.clientHeight;
 const multiplier=({depth:1.28,frame:1.23,prop:1.12,battery:1.16,avionics:1.16})[p.key]||1.34;
 const scale=Math.max(multiplier*diagonal/w,multiplier*diagonal/h);
 Object.assign(cam,{left:-w*scale/2,right:w*scale/2,top:h*scale/2,bottom:-h*scale/2});
 renderer.setSize(w,h,false);cam.updateProjectionMatrix();
 renderer.shadowMap.needsUpdate=true;draw();
}
function setMode(name,instant=false){
 const wasSheet=catalogOpen||inspected;
 switchDisplay(name==='catalog');
 if(name==='catalog')return;
 const value=name==='exploded'?100:0;
 if(wasSheet||!['iso','side','top'].includes(mode)){
  $('explode').value=value;
  $('fields').checked=false;
  view('iso');return;
 }
 if(instant||+$('explode').value===value)explodeTo(value);
 else{unfold=value===100;animateDisassembly(true)}
}
function initNav(){
 $('pins').addEventListener('click',e=>{
  const key=e.target.closest('[data-component]')?.dataset.component;
  const i=collection.findIndex(p=>p.key===key);
  if(i!==-1)showPart(i);
 });
 $('spin').onclick=toggleOrbit;
 controls.addEventListener('start',()=>{stopFlight();pauseOrbit()});
 $('help').onclick=()=>{pauseOrbit();stopDisassembly();stopLift();$('guide').showModal()};
 $('close').onclick=()=>$('guide').close();
 $('guide').addEventListener('click',ev=>{if(ev.target===$('guide'))$('guide').close()});
 $('back-gallery').onclick=()=>motion?motion.swap(()=>setMode('catalog'),true):setMode('catalog');
 $('prev-part').onclick=()=>showPart(inspected.index-1);
 $('next-part').onclick=()=>showPart(inspected.index+1);
 for(const btn of Q('[data-mode]'))btn.onclick=()=>{
  const next=btn.dataset.mode;
  if(motion&&(next==='catalog'||inspected||catalogOpen))motion.swap(()=>setMode(next),next==='catalog');
  else setMode(next);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOrbit()});
}
function initUI(){
 const startMode=location.hash;
 window.addEventListener('hashchange',()=>{
  const key=location.hash.slice(1);
  if(['exploded','assembled','catalog'].includes(key))setMode(key,true);
 });
 makePaths();
 initNav();
 $('autoExplode').onclick=()=>animateDisassembly();
 $('view').addEventListener('click',e=>{
   if(e.target.closest('[data-v],#home,.keys,.tools'))stopDisassembly();
 });
 $('explode').oninput=()=>{
  const percent=+$('explode').value;
  unfold=percent>parseFloat($('explNum').textContent);
  stopDisassembly();explodeTo(percent);stopDisassembly()
 };
 const openBay=location.hash.endsWith('-battery'),showPod=location.hash.endsWith('-pod');let found=location.hash.match(/^#(M[1-5])(?:-(STD|RTK))?/);
 if(found){selected=found[1];rtk=found[2]!=='STD'}
 const startExploded=(!startMode||startMode.endsWith('exploded'));
 $('explode').value=startExploded?initialSplit(100):0;
 for(const [id,[name,short,note]] of Object.entries(options)){
  let b=document.createElement('button');b.className='item';b.dataset.code=id;b.setAttribute('role','radio');b.setAttribute('aria-label',id+' '+name);
  b.innerHTML='<img class="thumb" alt="" src="../assets/550/'+id+'.webp"><span class="model"><b>'+name+'</b><small>'+id+'　'+note+'</small></span><i class="rad"></i>';
  b.onclick=()=>{selected=id;$('yaw').value=$('tilt').value=0;if(!['iso','side','pod','bottom','battery'].includes(mode))mode='iso';selection();seatPayload()};
  $('mainlist').appendChild(b);
 }
 $('mainlist').onkeydown=e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const ix=(+selected[1]-1+(['ArrowUp','ArrowLeft'].includes(e.key)?4:1))%5;let next=Q('[data-code]')[ix];next.click();next.focus()}};
 $('rtk').onclick=()=>{rtk=!rtk;selection()};$('rtkview').onclick=()=>flyTo('base');
 Q('[data-tab]').forEach(el=>el.onclick=()=>{tab=el.dataset.tab;$('payload').hidden=tab!=='payload';$('audit').hidden=tab!=='audit';$('brief').hidden=tab==='audit'||mode==='battery';Q('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b===el));coverage()});
 Q('[data-v]').forEach(el=>el.onclick=()=>flyTo(el.dataset.v));
 $('lift').oninput=()=>{stopLift();liftGoal=+$('lift').value===1000?0:1000;update()};
 $('runLift').onclick=playLift;
 $('home').onclick=reset;$('clear').onclick=()=>{ghost=!ghost;$('clear').setAttribute('aria-pressed',ghost);update()};
 const fullState=()=>!!document.fullscreenElement||document.body.classList.contains('full');
 $('full').onclick=async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  if(!fullState()&&$('view').requestFullscreen){
   try{await $('view').requestFullscreen();return}catch{}
  }
  document.body.classList.toggle('full');
  paintFull();
 };
 function paintFull(){
  const full=fullState();
  $('full').innerHTML=icon(full?'exit':'full');
  $('full').ariaLabel=$('full').title=full?'退出全屏':'全屏';
 }
 document.addEventListener('fullscreenchange',paintFull);
 for(let s of ['labels','fields','cord','rotors'])$(s).onchange=()=>{if(s==='fields'||s==='rotors'){unfold=true;$('explode').value=0;stopDisassembly()}view(mode,true)};
 $('range').oninput=coverage;
 for(let s of ['yaw','tilt'])$(s).oninput=()=>{unfold=true;stopDisassembly();$('explode').value=0;view(mode,true)};
 window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if($('guide').open)return;
  if(e.key==='Escape'){
   if(document.body.classList.contains('full'))$('full').click();
   else if(inspected)setMode('catalog');
   else if(catalogOpen)setMode('exploded');
   return;
  }
  if(catalogOpen)return;
  if(e.key===' '&&!e.target.closest('button,input,a')&&!$('explRow').hidden&&!inspected){
   e.preventDefault();animateDisassembly();return;
  }
  if(e.key.toLowerCase()==='r')reset();
  if(e.target!==host)return;
  const v=cam.position.clone().sub(controls.target);
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   v.applyAxisAngle(worldUp,e.key==='ArrowLeft'?.11:-.11);
   cam.position.copy(controls.target).add(v);
  }else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
   const right=V(1,0,0).applyQuaternion(cam.quaternion);
   v.applyAxisAngle(right,e.key==='ArrowUp'?-.09:.09);
   cam.position.copy(controls.target).add(v);
  }else if(['+','=','-'].includes(e.key)){
   cam.zoom=T.MathUtils.clamp(cam.zoom*(e.key==='-'?.88:1.14),.32,8);
   cam.updateProjectionMatrix();
  }else return;
  e.preventDefault();controls.update();draw();
 });
 selection();coverage();
 if(startMode==='#catalog')setMode('catalog');
 else if(openBay)view('battery');
 else if(showPod)view('pod');
}
async function boot(){
 renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 renderer.setSize(host.clientWidth,host.clientHeight,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 host.prepend(renderer.domElement);
 controls=new OrbitControls(cam,renderer.domElement);controls.minZoom=.32;controls.maxZoom=8;controls.addEventListener('change',draw);
 const pm=new T.PMREMGenerator(renderer),room=new RoomEnvironment();scene.environment=pm.fromScene(room,.04).texture;scene.environmentIntensity=.52;room.dispose();pm.dispose();
 const key=new T.DirectionalLight(0xfffbf4,2.10);key.position.set(230,330,620);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-460,right:460,bottom:-460,top:460,near:10,far:1500});key.shadow.normalBias=.35;key.shadow.bias=-.00028;
 const rim=new T.DirectionalLight(0xc6deff,2.2);rim.position.set(-340,-200,160);const fill=new T.DirectionalLight(0xf0f7ff,1.01);fill.position.set(260,110,-240);
 const warm=new T.DirectionalLight(0xff843e,.80);warm.position.set(200,-450,-20);
 scene.add(key,rim,fill,warm,new T.HemisphereLight(0xffffff,0xc6d6e8,.9));
 await model();ready=true;initUI();$('loading').hidden=true;new ResizeObserver(resize).observe(host);resize();
 document.body.dataset.loaded='true';
 if(!catalogOpen)motion?.scene('viewer');
}
boot().catch(()=>{
 document.body.classList.add('static');
 $('heading').textContent='Explorer 550';
 $('loading').innerHTML='<img src="../assets/film/550.webp" alt="Explorer 550 机身与双光云台"><a href="../topics/outdoor/">浏览机架与载荷介绍 →</a>';
});

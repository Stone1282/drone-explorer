import * as T from 'three';
// Project the actual transformed meshes. Occluded anchors never remain pinned to a stale world coordinate.
const previous=new Map(), geometryCache=new WeakMap();
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),p=new T.Vector3(),inv=new T.Matrix4();
const localRay=new T.Ray(),caster=new T.Raycaster(),xy=new T.Vector2(),mat=new T.Matrix4(),vp=new T.Matrix4();
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let lastMode='',serial=0;
function boundsFor(g){
 if(geometryCache.has(g))return geometryCache.get(g);
 g.computeBoundingBox();
 const v=g.attributes.position,arr=g.index?.array;
 const at=(i,t)=>t.fromBufferAttribute(v,arr?arr[i]:i);
 const count=arr?.length||v.count;
 // Contiguous CAD triangles are surface-local. A small box tree avoids scanning a complete LiDAR shell per label.
 function build(i,j){
  if(j-i<=288){
   const box=new T.Box3();
   for(let u=i;u<j;u++)box.expandByPoint(at(u,p));
   return {box,i,j};
  }
  const mid=i+Math.floor((j-i)/6)*3;
  const l=build(i,mid),r=build(mid,j);
  return {box:l.box.clone().union(r.box),l,r};
 }
 let root;
 function trace(n,limit){
  if(!localRay.intersectsBox(n.box))return limit;
  if(n.l)return trace(n.r,trace(n.l,limit));
  for(let u=n.i;u<n.j;u+=3){
   if(localRay.intersectTriangle(at(u,a),at(u+1,b),at(u+2,c),false,p)){
    const z=localRay.origin.distanceToSquared(p);
    if(z<limit)limit=z;
   }
  }
  return limit;
 }
 const data={center:g.boundingBox.getCenter(new T.Vector3()),half:g.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5),
  cast(ray,mesh,limit){localRay.copy(ray).applyMatrix4(inv.copy(mesh.matrixWorld).invert());return trace(root??=build(0,count),limit)},
  face(index){let i=3*Math.floor((count/3-1)*index);return at(i,a).add(at(i+1,b)).add(at(i+2,c)).multiplyScalar(1/3)}};
 geometryCache.set(g,data);return data;
}
function projectScene(items,cam,w,h){
 const candidates=[],byName=new Map(),stride=6,cols=Math.ceil(w/stride),rows=Math.ceil(h/stride);
 const occupied=new Uint8Array(cols*rows);
 vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 for(const part of items){
  if(!part.visible)continue;
  for(const mesh of part.children){
   if(!mesh.isMesh||!mesh.visible||mesh.material.opacity<.35)continue;
   const geo=boundsFor(mesh.geometry),e=mat.multiplyMatrices(vp,mesh.matrixWorld).elements;
   const v=p.copy(geo.center).applyMatrix4(mat),q=geo.half;
   const x=w*(1+v.x)/2,y=h*(1-v.y)/2;
   const rx=w*(Math.abs(e[0])*q.x+Math.abs(e[4])*q.y+Math.abs(e[8])*q.z)/2;
   const ry=h*(Math.abs(e[1])*q.x+Math.abs(e[5])*q.y+Math.abs(e[9])*q.z)/2;
   if(x+rx<0||y+ry<0||x-rx>w||y-ry>h)continue;
   const item={x,y,rx,ry,mesh,geo,name:part.userData.name};
   candidates.push(item);if(!byName.has(item.name))byName.set(item.name,item);
   const x0=Math.max(0,Math.floor((x-rx)/stride)),x1=Math.min(cols,Math.ceil((x+rx)/stride));
   for(let j=Math.max(0,Math.floor((y-ry)/stride));j<Math.min(rows,Math.ceil((y+ry)/stride));j++)occupied.fill(1,j*cols+x0,j*cols+x1);
  }
 }
 const pick=(x,y)=>{
  caster.setFromCamera(xy.set(x*2/w-1,1-2*y/h),cam);
  let near=Infinity,who=null;
  for(const v of candidates){
   if(Math.abs(x-v.x)>v.rx+.01||Math.abs(y-v.y)>v.ry+.01)continue;
   const result=v.geo.cast(caster.ray,v.mesh,near);
   if(result<near){near=result;who=v.name}
  }
  return who;
 };
 const solid=(x,y)=>occupied[Math.floor(y/stride)*cols+Math.floor(x/stride)]||0;
 function anchor(spec){
  const targets=spec.names.map(n=>byName.get(n)).filter(Boolean);
  const admits=name=>name&&(spec.names.includes(name)||spec.prefix&&name.startsWith(spec.prefix));
  const get=(x,y)=>{
   if(x<6||y<6||x>w-6||y>h-6)return null;
   const name=pick(x,y);return admits(name)?{x,y,name}:null;
  };
  // The preferred point is the visible face closest to the part centre, including moving lenses.
  for(const v of targets){
   for(const [dx,dy] of [[0,0],[-.45,0],[.45,0],[0,-.47],[0,.47]]){
    const a=get(v.x+v.rx*dx,v.y+v.ry*dy);
    if(a)return a;
   }
  }
  // Rings, thin edges, vents and partially occluded surfaces need a real point on a triangle.
  for(const v of targets){
   mat.multiplyMatrices(vp,v.mesh.matrixWorld);
   for(let i=0;i<14;i++){
    const u=v.geo.face((.243+i*.618034)%1).applyMatrix4(mat);
    const a=get(w*(1+u.x)/2,h*(1-u.y)/2);
    if(a)return a;
   }
  }
  return null;
 }
 return {anchor,solid};
}
function specs(mode,rtk,id,title,isOut,rails){
 const obj=(key,label,names,prefix)=>({key,label,names,prefix});
 const laser=obj('lidar','Mid-360',['Mid360-82','Mid360-83','Mid360-100'],'Mid360-');
 const depth=obj('depth','D435i',['D435i-window','D435i-case'],'D435i-');
 const viewPod=mode==='base';
 const wide=obj('wide',viewPod?'后环视相机':'四路环视',(viewPod?['RR']:['FR','FL','RR','RL']).flatMap(q=>['Lens','Face','Body','Barrel'].map(n=>q+'-Wide-'+n)));
 const ant=obj('rtk',viewPod?'RTK 天线':'双天线 RTK',['RR','RL'].flatMap(q=>['cap','patch','datum','rim'].map(n=>q+'-RTK-'+n)));
 const pack=obj('battery',isOut?'电池盒':'上提式电池',['B02-Stripe','B02-Cartridge','B02-Top','B02-Front','B02-Level-0','B02-Level-3']);
 const unit=obj('unit',title,({M1:['Nadir-Lens','Nadir-body','Nadir-bezel'],M2:['EO-frontmask','EO-head','EO-tilt-hub1','EO-tilt-hub-1'],M3:['Tether-air-unit','Tether-outlet','Tether-strain-relief'],M4:['PA-flare','PA-enclosure','PA-bracket'],M5:['Light-glass','Light-mask','Light-lightcase','Light-pivot1','Light-pivot-1']})[id].map(k=>id+'-'+k),id+'-'+({M1:'Nadir',M2:'EO',M3:'Tether',M4:'PA',M5:'Light'})[id]+'-');
 if(mode==='battery'){
  const handle=obj('handle','折叠提手',['B03-Pull','B03-Arm-1','B03-Arm--1'],'B03-');
  const lock=obj('latch','滑动锁片',['B05-Lock-R','B05-Lock-L'],'B05-');
  const seat=obj('slot','导向槽',['B01-Bay-walls']);
  return [handle,lock,pack,...(isOut?[seat]:[]),laser];
 }
 if(mode==='pod'||mode==='bottom')return [unit,obj('dock','共用挂座',['H07-Dock'])];
 if(viewPod)return [wide,obj('motor','下置电机',['RR-RefMotor-4','RR-RefMotor-6'],'RR-RefMotor-'),...(rtk?[ant]:[])];
 if(mode==='roof')return [laser,pack,obj('rim','半埋 30 mm',['H05-Rim'])];
 const basics=[unit,laser,depth,pack,wide,...(rtk?[ant]:[])];
 if(!rails)return basics;
 return [...basics,
  obj('compute','AI 计算核心',['Heat-spreader','S100-PCB','Fin-0','Compute-IC-1']),
  obj('frame','H 形机架',['DF-Tube12-FR','DF-Tube12-RR','DF-Tube12-RL']),
  obj('power','下置无刷电机',['FL-RefMotor-4','FR-RefMotor-4'],'FL-RefMotor-'),
  obj('prop','双叶螺旋桨',['FR-12in','RL-12in']),
  obj('avionics','飞控与电调',['H7D-Pro-ref','ESC75A-ref']),
  obj('shell','机身与承载板',['H02-Top','Service-panel-1','H03-Belly']),
  obj('gear','起落架',['FL-Strut','FR-Strut','Skid--1','Skid-1'])
 ];
}
const orient=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function intersects(a,b,c,d){return orient(a,b,c)*orient(a,b,d)<0&&orient(c,d,a)*orient(c,d,b)<0}
function distanceToSegment(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,t=Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(a.x+t*dx-p.x,a.y+t*dy-p.y);
}
function boxHit(a,b,margin=4){return Math.abs(a.x-b.x)<a.rx+b.rx+margin&&Math.abs(a.y-b.y)<a.ry+b.ry+margin}
function segmentBox(a,b,r,margin=3){
 const l=r.x-r.rx-margin,u=r.x+r.rx+margin,t=r.y-r.ry-margin,v=r.y+r.ry+margin;
 if(Math.min(a.x,b.x)>u||Math.max(a.x,b.x)<l||Math.min(a.y,b.y)>v||Math.max(a.y,b.y)<t)return false;
 const d=[orient(a,b,{x:l,y:t}),orient(a,b,{x:u,y:t}),orient(a,b,{x:u,y:v}),orient(a,b,{x:l,y:v})];
 return Math.min(...d)<=0&&Math.max(...d)>=0;
}
function place(anchors,solid,w,h,blocks,compact,beam){
 const done=[],local=[];
 const sideSpace=compact?8:12,ry=compact?11:13;
 for(const a of anchors){
  const width=Math.max(compact?54:68,[...a.label].reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.63),0)*(compact?11:13)+(compact?15:22));
  const old=previous.get(a.key),rx=width/2;
  let best=Infinity,win;
  for(const sign of [a.x<w/2?-1:1,a.x<w/2?1:-1]){
   const outer=sign<0?rx+sideSpace:w-rx-sideSpace;
   const tail=compact?11:19;
   for(const span of (compact?[18,42,73,122]:[34,68,114,176,238,310])){
    const x=sign<0?Math.max(outer,a.x-span-rx):Math.min(outer,a.x+span+rx);
    const ex=x-sign*rx;
    if((ex-a.x)*sign<tail+3)continue;
    for(const delta of (compact?[-37,37,-62,62,-16,16,0,-96,96]:[-54,54,-90,90,-132,132,-23,23,0,-178,178])){
     const y=Math.round(Math.max(ry+7,Math.min(h-ry-7,a.y+delta)));
     const rect={x,y,rx,ry},edge={x:ex,y},elbow={x:ex-sign*tail,y};
     if(blocks.some(r=>boxHit(rect,r,6))||anchors.some(v=>boxHit(rect,{...v,rx:5,ry:5},6)))continue;
     if(anchors.some(v=>v!==a&&(distanceToSegment(v,a,elbow)<8||distanceToSegment(v,elbow,edge)<8)))continue;
     const segments=[[a,elbow],[elbow,edge]];
     if(done.some(r=>boxHit(r,rect,9)||segments.some(l=>segmentBox(...l,r)||r.segments.some(s=>intersects(...l,...s)||distanceToSegment(l[1],...s)<4))||r.segments.some(l=>segmentBox(...l,rect))))continue;
     if(blocks.some(r=>segments.some(l=>segmentBox(...l,r))))continue;
     let opticalPenalty=0;
     if(beam){
      const [start,end]=beam;
      if(segmentBox(start,end,rect,8))continue;
      const dx=end.x-start.x,dy=end.y-start.y,alignment=(dx*(elbow.x-a.x)+dy*(elbow.y-a.y))/(dist(a,elbow)*Math.hypot(dx,dy)||1);
      if(a.key==='unit'&&alignment>.42)opticalPenalty+=360;
      if(segments.some(seg=>intersects(...seg,start,end)))opticalPenalty+=95;
     }
     let score=opticalPenalty+.42*dist(a,elbow)+.20*Math.abs(Math.abs(y-a.y)-(compact?35:65));
     if((a.x-w/2)*sign<0)score+=Math.min(72,Math.abs(a.x-w/2)*.43);
     if((a.y-h/2)*(y-a.y)<0)score+=15;
     if(Math.abs(y-a.y)<12)score+=10;
     if(old&&(old.sign!==sign||old.delta!==delta||old.span!==span))score+=14;
     for(const f of [-.96,-.5,0,.5,.96])for(const t of [-.95,0,.95])score+=solid(x+f*rx,y+t*ry)*18;
     for(let i=1;i<=8;i++)score+=solid(a.x+(elbow.x-a.x)*i/8,a.y+(elbow.y-a.y)*i/8)*6;
     if(score<best){best=score;win={...rect,edge,elbow,sign,delta,span,segments,a}}
    }
   }
  }
  if(win){done.push(win);local.push([a.key,win])}
 }
 previous.clear();for(const [k,v] of local)previous.set(k,v);
 return done;
}
// A fixed outer rail leaves the centre clear while each dot stays on a visible triangle.
function labelRails(anchors,w,h,collection,selected,root){
 const big=w>1280;
 const indent=Math.max(16,(w-h*1.41)/2-165);
 const padding=big?168:143;
 const rename={wide:'surround',unit:selected};
 const markup=[];
 const sorted=anchors.slice().sort((a,b)=>a.x-b.x);
 const split=Math.ceil(sorted.length/2);
 for(const side of [0,1]){
  const rows=(side?sorted.slice(split):sorted.slice(0,split)).sort((a,b)=>a.y-b.y);
  const top=big?105:97,bottom=h-28;
  const dy=Math.min(big?69:53,(bottom-top)/Math.max(1,rows.length-1));
  const ys=[];
  for(let i=0;i<rows.length;i++)ys[i]=Math.min(bottom-(rows.length-1-i)*dy,Math.max(i?ys[i-1]+dy:top,rows[i].y));
  for(let i=ys.length-2;i>=0;i--)ys[i]=Math.max(top+i*dy,Math.min(ys[i],ys[i+1]-dy));
  const start=side?w-indent-padding:indent;
  const end=side?start-12:start+padding-15;
  rows.forEach((a,i)=>{
   const part=collection.find(p=>p.key===(rename[a.key]||a.key));
   if(!part)return;
   const y=Math.round(ys[i]);
   const elbow=end+(a.x-end)*.29;
   const path='M'+a.x.toFixed(1)+' '+a.y.toFixed(1)+' L'+elbow.toFixed(1)+' '+y+' H'+end;
   const desc=({rtk:'后置定位天线',surround:'四角相机',power:'倒装动力组',compute:'机载智能计算',gear:'双滑橇支承',avionics:'姿态与推力控制'})[part.key]||part.caption;
   const tx=start+(big?26:21);
   markup.push('<g data-key="'+a.key+'" data-component="'+part.key+'" data-part="'+a.name+'">'
    +'<path d="'+path+'" fill="none" stroke="#98a1ae" stroke-opacity=".86" stroke-width="1"/>'
    +'<circle cx="'+a.x+'" cy="'+a.y+'" r="4.4" stroke="#ff7035" stroke-width="3" fill="#fff"/>'
    +'<text x="'+start+'" y="'+(y-4)+'" fill="#ff753f" font-family="Consolas,monospace" font-size="'+(big?13:11)+'" font-weight="600">'+part.number+'</text>'
    +'<text x="'+tx+'" y="'+(y-4)+'" fill="#f6f7f8" font-size="'+(big?16:13)+'" font-weight="600">'+part.name+'</text>'
    +'<text x="'+tx+'" y="'+(y+15)+'" fill="#b0b8c2" font-size="'+(big?13:11)+'">'+desc+'</text></g>');
  });
 }
 root.innerHTML=markup.join('');
 root.dataset.frame=String(++serial);
}
export function markParts({cam,items,mode,selected,title,rtk,host,root,enabled,out,axis,collection,explode}){
 if(!enabled){root.replaceChildren();return}
 const {width:w,height:h,left,top}=host.getBoundingClientRect(),small=w<620;
 if(w<50||h<50)return;
 root.setAttribute('viewBox','0 0 '+w+' '+h);
 if(lastMode!==mode){previous.clear();lastMode=mode}
 const scene=projectScene(items,cam,w,h),anchors=[];
 const rails=mode==='iso'&&w>=980&&h>=520&&explode>=15;
 for(const spec of specs(mode,rtk,selected,title,out,rails)){
  const xy=scene.anchor(spec);
  if(xy&&anchors.every(v=>dist(v,xy)>12))anchors.push({...spec,...xy});
 }
 if(rails)return labelRails(anchors,w,h,collection,selected,root);
 const blocks=[...document.querySelectorAll('.title,.tools,#explRow,.keys,.bar,#motion,#service')].filter(e=>!e.hidden).map(e=>{
  const b=e.getBoundingClientRect();return {x:b.left+b.width/2-left,y:b.top+b.height/2-top,rx:b.width/2,ry:b.height/2}
 });
 const beam=axis&&[0,1].map(i=>{
  const q=new T.Vector3().fromBufferAttribute(axis.geometry.attributes.position,i).project(cam);
  return {x:(1+q.x)*w/2,y:(1-q.y)*h/2};
 });
 const placements=place(anchors,scene.solid,w,h,blocks,small,beam);
 root.innerHTML=placements.map(({x,y,rx,ry,elbow,edge,a})=>{
  const d='M'+a.x+','+a.y+'L'+elbow.x+','+elbow.y+'L'+edge.x+','+edge.y;
  return '<g data-key="'+a.key+'" data-part="'+a.name+'"><path d="'+d+'" fill="none" stroke="#0c0e13" stroke-opacity=".85" stroke-linejoin="round" stroke-width="3.3"/><path d="'+d+'" stroke="#b8c2ce" fill="none" stroke-width="1.2"/><circle cx="'+a.x+'" cy="'+a.y+'" r="'+(small?3.1:3.9)+'" fill="#ff6a32" stroke="white" stroke-width="1.5"/><rect x="'+(x-rx)+'" y="'+(y-ry)+'" width="'+(2*rx)+'" height="'+(2*ry)+'" rx="5" fill="#181b20" fill-opacity=".95" stroke="#505760"/><text x="'+x+'" y="'+y+'" dominant-baseline="central" text-anchor="middle" fill="#f2f3f6" font-size="'+(small?11:13)+'" font-weight="600">'+a.label+'</text></g>';
 }).join('');
 root.dataset.frame=String(++serial);
}

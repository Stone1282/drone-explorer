import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createAircraft} from './aircraft.js';
import {readFrame} from './geometry.js';
import {parts,findPart} from './parts.js';

const clamp=T.MathUtils.clamp, rad=T.MathUtils.degToRad;
const viewAngles={iso:[18,24],top:[0,89.98],front:[0,0],side:[90,0],bottom:[0,-89.98]};
const byId=id=>document.getElementById(id);
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const smooth=t=>t*t*(3-2*t);
const ns='http://www.w3.org/2000/svg';

function svg(type,attrs) {
  const n=document.createElementNS(ns,type);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  return n;
}
export class Viewer {
  constructor(actions) {
    this.actions=actions;
    this.el=byId('viewport');
    this.scene=new T.Scene();
    this.cam=new T.OrthographicCamera(-1,1,1,-1,.1,4000);
    this.gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
    this.gl.setClearColor(0x000000,0);
    this.el.append(this.gl.domElement);
    this.gl.outputColorSpace=T.SRGBColorSpace;
    this.gl.toneMapping=T.ACESFilmicToneMapping;
    this.gl.toneMappingExposure=1.08;
    this.visibleLabels=true;
    this.t=1;
    this.angle='iso';
    this.ray=new T.Raycaster();
    this.labels=[];
    this.reset(false);
    this.observer=new ResizeObserver(()=>this.redraw());
    this.observer.observe(this.el);
    this.capture();
  }
  async load() {
    const frame=await readFrame();
    const pmrem=new T.PMREMGenerator(this.gl);
    const room=new RoomEnvironment();
    this.scene.environment=pmrem.fromScene(room,.035).texture;
    this.scene.environmentIntensity=.78;
    this.gl.shadowMap.enabled=true;
    this.gl.shadowMap.type=T.PCFSoftShadowMap;
    this.gl.shadowMap.autoUpdate=false;
    room.dispose();pmrem.dispose();
    this.scene.add(new T.HemisphereLight(0xffffff,0xbac2d1,.75));
    for (const [x,y,z,u,c] of [[-360,600,400,2.12,0xfff9f2],[260,220,-450,1.75,0xe6edff],[330,90,200,.48,0xffffff],[380,160,-200,1.32,0xadcfff]]) {
      const light=new T.DirectionalLight(c,u);light.position.set(x,y,z);this.scene.add(light);
      if(x<0){
        light.castShadow=true;
        light.shadow.mapSize.set(2048,2048);
        Object.assign(light.shadow.camera,{left:-285,right:285,top:285,bottom:-285,near:100,far:1500});
        light.shadow.camera.updateProjectionMatrix();
        light.shadow.normalBias=.24;light.shadow.bias=-.00007;
      }
    }
    this.units=createAircraft(this.scene,frame);
    this.byPart=Object.fromEntries(parts.map(p=>[p.id,this.units.filter(g=>g.userData.key===p.id)]));
    this.createGuides();
    this.buildLabels();this.redraw();
  }
  createGuides() {
    this.guides=[];
    const connector=(g,p,h,q)=>{
      const geo=new T.BufferGeometry().setFromPoints([vec(...p),vec(...q)]);
      const mat=new T.LineDashedMaterial({color:0x858d98,dashSize:2.8,gapSize:3.1,transparent:true,opacity:.61,depthWrite:false});
      const line=new T.Line(geo,mat);
      line.frustumCulled=false;
      this.scene.add(line);
      this.guides.push({line,g,h,p:vec(...p),q:vec(...q)});
    };
    const {motor,prop,frame,plate,camera,tray,lidar}=this.byPart;
    motor.forEach((m,i)=>{
      const {x,z}=m.userData.origin;
      connector(frame[0],[x,0,z],m,[0,-4,0]);
      connector(m,[0,-20,0],prop[i],[0,-24.65,0]);
    });
    for(const a of [-1,1])for(const b of [-1,1]){
      connector(plate[0],[57.5*a,40,57.5*b],plate[1],[57.5*a,40,57.5*b]);
      connector(plate[1],[57.5*a,1,57.5*b],frame[0],[57.5*a,1,57.5*b]);
      connector(tray[0],[22.5*a,0,40.5*b],frame[0],[22.5*a,0,40.5*b]);
      connector(tray[0],[22.5*a,-40,40.5*b],tray[1],[22.5*a,-40,40.5*b]);
      connector(lidar[0],[24*a,43.5,18*b],plate[0],[24*a,43.4,18*b]);
    }
    connector(plate[0],[0,41,63],camera[0],[0,38,63]);
  }
  updateGuides(){
    for(const {line,g,h,p,q} of this.guides) {
      line.visible=!this.focus&&this.t>.08;
      if (!line.visible)continue;
      const geo=line.geometry;
      const start=p.clone().add(g.position),end=q.clone().add(h.position);
      geo.attributes.position.setXYZ(0,...start.toArray());
      geo.attributes.position.setXYZ(1,...end.toArray());
      geo.attributes.position.needsUpdate=true;
      if(!geo.attributes.lineDistance) line.computeLineDistances();
      else {geo.attributes.lineDistance.setX(1,start.distanceTo(end));geo.attributes.lineDistance.needsUpdate=true}
    }
  }
  setFocus(id) {
    this.focus=id?findPart(id):null;
    this.auto=false;
    this.motion=null;
    this.select(null);
    const bounds=new T.Box3();
    for (const g of this.units) {
      const show=!id || g.userData.key===id && (!this.focus.single || this.byPart[id][0]===g);
      g.visible=show;
      g.position.copy(g.userData.origin);
      if(id&&show) bounds.expandByObject(g,true);
    }
    this.center=bounds.getCenter(new T.Vector3());
    this.size=bounds.getSize(new T.Vector3());
    this.buildLabels();this.reset(false);
    this.redraw();
  }
  setAngle(key,animate=true) {
    this.angle=key;
    this.actions.angle(key);
    let [a,b]=viewAngles[key];
    if (key==='iso'&&this.focus) {
      a=this.focus.details?-15:26; b=this.focus.details?55:27;
      if(['plate','frame'].includes(this.focus.id))b=40;
      if(this.focus.id==='prop'){b=69;a=-7}
      if(this.focus.id==='camera'){a=-20;b=15}
    }
    if(!animate||this.reduced()) {
      this.motion=null; this.yaw=rad(a);this.pitch=rad(b);
    } else {
      const dy=rad(a)-this.yaw;
      this.motion={time:performance.now(),y:this.yaw,p:this.pitch,dy:Math.atan2(Math.sin(dy),Math.cos(dy)),dp:rad(b)-this.pitch};
    }
    this.request();
  }
  reset(animate=true) {
    this.zoom=1;this.panX=this.panY=0;
    this.setAngle('iso',animate);
  }
  changeZoom(factor) {
    this.zoom=clamp(this.zoom*factor,.5,5);
    this.request();
  }
  rotate(dx,dy) {
    this.motion=null;
    this.yaw+=dx;this.pitch=clamp(this.pitch+dy,-Math.PI*.4999,Math.PI*.4999);
    if(this.angle!=='free'){this.angle='free';this.actions.angle('free')}
    this.request();
  }
  project(point) {
    const p=point.clone().project(this.cam);
    return [(p.x+1)*.5*this.w,(1-p.y)*.5*this.h];
  }
  drawCamera() {
    const {w,h,cam,t}=this, narrow=w<740, detail=this.focus;
    let unitsPerPixel,center;
    const dir=vec(Math.sin(this.yaw)*Math.cos(this.pitch),Math.sin(this.pitch),Math.cos(this.yaw)*Math.cos(this.pitch));
    let shiftY=0;
    if(detail) {
      const {x,y,z}=this.size;
      const d=Math.max(x,y,z);
      const factor=detail.details&&this.visibleLabels?1.72:1.32;
      unitsPerPixel=Math.max(d*factor/Math.max(w-(narrow?34:60),1),d*1.37/Math.max(h-98,10));
      center=this.center.clone();
      shiftY=narrow?21:2;
    } else {
      const padX=narrow?70:Math.max(344,Math.min(422,w*.296));
      const padY=narrow?171:Math.max(143,Math.min(166,h*.2));
      unitsPerPixel=Math.max((405+192*t)/(w-padX),(289+136*t)/Math.max(1,h-padY));
      center=vec(0,-2-13*t,0);
      shiftY=narrow?-20:-30;
    }
    const u=unitsPerPixel/this.zoom;
    this.pixels=1/u;
    cam.left=(-w/2-this.panX)*u;cam.right=(w/2-this.panX)*u;
    cam.top=(h/2+this.panY+shiftY)*u;cam.bottom=(-h/2+this.panY+shiftY)*u;
    cam.position.copy(center).addScaledVector(dir,1250);cam.lookAt(center);
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    const floor=byId('ground');
    const [x,y]=this.project(vec(0,-107.5-100*t,0));
    floor.style.cssText='left:'+x+'px;top:'+y+'px;width:'+Math.min(w*.57,(210+t*15)*this.pixels)+'px;opacity:'+(this.pitch<0||detail?0:1);
  }
  reduced() {return (window.ExplorerMotion?.preference??matchMedia('(prefers-reduced-motion: reduce)')).matches}
  render() {
    if(!this.units||!this.el.clientWidth||this.suspended)return;
    const w=this.el.clientWidth,h=this.el.clientHeight;
    if(this.w!==w||this.h!==h) {
      this.w=w;this.h=h;
      this.gl.setPixelRatio(Math.min(devicePixelRatio<1.4?1.5:devicePixelRatio,2,Math.sqrt(3600000/(w*h))));
      this.gl.setSize(w,h,false);
    }
    const stretch=w<740?clamp((h-224)/w*1.48-1,0,1.05):0;
    const shadowKey=[this.t,this.focus?.id,stretch].join(':');
    if (shadowKey!==this.shadowKey) {
      this.shadowKey=shadowKey;
      const lift={lidar:211,plate:130,camera:140,payload:70,frame:0,motor:0,prop:-53,fc:-79,esc:-142,tray:-163,battery:-181,legs:-200};
      for(const g of this.units){
        const {origin,delta,key}=g.userData;
        g.position.copy(origin).addScaledVector(delta,this.focus?0:this.t);
        if(!this.focus) {
          g.position.y+=lift[key]*stretch*this.t;
          if(key==='prop'&&origin.x>0&&origin.z>0)g.position.x+=stretch*22*this.t;
        }
      }
      this.updateGuides();
      this.gl.shadowMap.needsUpdate=true;
    }
    this.drawCamera();
    this.gl.render(this.scene,this.cam);
    this.placeLabels();
    this.drawAxis();
  }
  redraw(){this.request()}
  request() {
    if(this.frame||this.suspended) return;
    this.frame=requestAnimationFrame(now=>{
      this.frame=0;
      const dt=Math.min(64,now-(this.prev||now)); this.prev=now;
      if(this.motion) {
        const m=this.motion,p=clamp((now-m.time)/460,0,1);
        this.yaw=m.y+m.dy*smooth(p); this.pitch=m.p+m.dp*smooth(p);
        if(p===1)this.motion=null;
      } else if(this.auto) {
        this.rotate(dt*.00028,0);
      }
      this.render();
      if(this.motion||this.auto)this.request();
    });
  }
  drawAxis(){
    const axes=byId('axis');
    const p0=this.project(vec(0,0,0));
    const text= [[1,0,0,'X','#e76038'],[0,0,-1,'Y','#459570'],[0,1,0,'Z','#5787bc']].map(([x,y,z,k,c])=>{
      const a=this.project(vec(x,y,z)),dx=(a[0]-p0[0])/this.pixels,dy=(a[1]-p0[1])/this.pixels;
      return '<line x1="40" y1="40" x2="'+(40+dx*26)+'" y2="'+(40+dy*26)+'" stroke="'+c+'" stroke-width="1.8"/><circle cx="'+(40+dx*26)+'" cy="'+(40+dy*26)+'" r="2.5" fill="'+c+'"/><text x="'+(40+dx*37)+'" y="'+(44+dy*37)+'" fill="'+c+'" font-size="11" text-anchor="middle" font-family="Arial" font-weight="bold">'+k+'</text>';
    }).join('');
    axes.innerHTML='<svg width="84" height="84" viewBox="-2 -2 84 84">'+text+'<circle cx="40" cy="40" r="3" fill="#626974"/></svg>';
  }
  select(id) {
    if(!this.units||this.selected===id||this.focus&&id)return;
    this.selected=id;
    for(const g of this.units)g.traverse(node=>{
      if (!node.isMesh) return;
      if(id===g.userData.key) {
        if(!node.base) {
          node.base=node.material;
          const lit=m=>{
            const lit=m.clone();
            if(lit.emissive)lit.emissive.setHex(0xff661f).multiplyScalar(.24);
            return lit;
          };
          node.highlight=Array.isArray(node.base)?node.base.map(lit):lit(node.base);
        }
        node.material=node.highlight;
      }else if(node.base)node.material=node.base;
    });
    for(const lab of this.labels) {
      lab.el.classList.toggle('hot',lab.id===id);
      lab.svg.classList.toggle('hot',lab.id===id);
    }
    this.request();
  }
  buildLabels() {
    byId('labels').replaceChildren();byId('leaders').replaceChildren();byId('detailTip').textContent='';
    const items=this.focus?(this.focus.details||[]).map(([name,model,point,side],k)=>({id:this.focus.id,name,model,point,side,number:'0'+(k+1)})):parts;
    this.labels=items.map((p,i)=>{
      const el=document.createElement('button');
      el.className='label '+p.side; el.dataset.part=p.id;
      el.setAttribute('aria-label',p.name+' '+p.model);
      el.innerHTML='<span class="num">'+p.number+'</span><span class="caption"><b>'+p.name+'</b><small>'+p.model+'</small></span>';
      const g=svg('g',{}),line=svg('path',{}),ring=svg('circle',{r:5.3,class:'pin'}),dot=svg('circle',{r:2.7,class:'core'});
      g.append(line,ring,dot);
      byId('labels').append(el);byId('leaders').append(g);
      const item={...p,el,svg:g,line,ring,dot,group:this.byPart[p.id][p.index||0]};
      el.onclick=()=>{
        if(!this.focus) this.actions.open(p.id);
        else {
          for(const lab of this.labels){
            lab.el.classList.toggle('hot',lab===item);
            lab.svg.classList.toggle('hot',lab===item);
          }
          byId('detailTip').textContent=p.name+' · '+p.model;
        }
      };
      el.onpointerenter=ev=>{if(!this.focus&&ev.pointerType==='mouse')this.select(p.id)};
      el.onpointerleave=()=>{if(!this.focus)this.select(null)};
      return item;
    });
  }
  placeLabels() {
    const {w,h,focus,t}=this, narrow=w<740;
    this.el.parentElement.classList.toggle("compact",narrow);
    const hidden=!this.visibleLabels||this.zoom>2.3;
    byId('labels').hidden=hidden;
    byId('leaders').style.visibility=hidden?'hidden':'';
    if(hidden)return;
    const top=narrow?(focus?72:Math.min(114,h*.18)):(focus?108:Math.max(124,h*.213));
    const bottom=h-(narrow?(focus?56:Math.min(154,h*.335)):focus?96:Math.max(99,h*.149));
    for(const lab of this.labels) {
      const p=vec(...lab.point).add(lab.group.position);
      [lab.x,lab.y]=this.project(p);
      const interior=!focus&&t<.08&&['fc','esc'].includes(lab.id);
      const out=interior||lab.x<1||lab.x>w-1||lab.y<1||lab.y>h-1;
      lab.el.hidden=out;lab.svg.style.display=out?'none':'';
    }
    for (const side of ['left','right']) {
      const group=this.labels.filter(l=>l.side===side&&!l.el.hidden).sort((a,b)=>a.y-b.y);
      const left=side==='left',sign=left?-1:1;
      const gap=(bottom-top)/Math.max(1,group.length-1);
      const standard=!focus && this.angle==='iso' && t>.55 && this.zoom<1.2;
      if(standard)group.sort((a,b)=>Number(a.number)-Number(b.number));
      let last=top-gap;
      for(const lab of group) {
        lab.endY=focus?Math.max(last+Math.min(98,gap),lab.y+(lab.y-h/2)*.19):last+gap;last=lab.endY;
      }
      let next=bottom+gap;
      for(let i=group.length-1;i>=0;i--) {
        const lab=group[i];
        lab.endY=Math.min(lab.endY,next-(focus?Math.min(98,gap):gap));next=lab.endY;
        const anchors={lidar:.224,plate:.155,camera:.348,payload:.273,frame:.372,motor:.482,prop:.54,fc:.697,esc:.655,tray:.782,battery:.797,legs:.871};
        if(standard&&!narrow) {
          lab.endY=anchors[lab.id]*h;
          if(lab.id==='lidar')lab.endY=Math.max(lab.endY,133);
          if(lab.id==='plate')lab.endY=Math.max(lab.endY,96);
          if(lab.id==='legs' && w<1230)lab.endY=.845*h;
          if(lab.id==='battery' && w<1220)lab.endY=.765*h;
        }
        const {x,y,endY}=lab;
        const labelWidth=lab.el.offsetWidth;
        const rail=narrow?12:focus?Math.max(21,(w-this.pixels*this.size.x*1.22)*.5-124):Math.max(25,Math.min(w*.21,(w-this.pixels*(375+180*t))*.5-151));
        const baseX=left?rail:w-rail-(narrow?labelWidth:focus?110:146);
        if(!focus&&!narrow&&lab.id==='battery'&&rail<68)lab.el.style.marginLeft=(rail-68)+'px';
        else lab.el.style.marginLeft='';
        lab.el.style.transform='translate3d('+baseX+'px,'+(endY-lab.el.offsetHeight/2)+'px,0)';
        const endX=(left?baseX+labelWidth:baseX+(parseFloat(lab.el.style.marginLeft)||0))-sign*(narrow?1:9);
        const joint=endX-sign*Math.max(0,Math.min(Math.abs(endX-x)*.65,Math.abs(endX-x)-Math.abs(endY-y)*1.4));
        let path='M'+x+' '+y+' L'+joint+' '+endY+' H'+endX;
        if(standard&&!narrow) {
          if(lab.id==='lidar')path='M'+x+' '+y+' H'+(x-147*this.pixels)+' L'+(endX+22)+' '+endY+' H'+endX;
          if(lab.id==='fc')path='M'+x+' '+y+' l'+(-35*this.pixels)+' '+(endY-y)+' H'+endX;
          if(lab.id==='esc')path='M'+x+' '+y+' l'+(29*this.pixels)+' '+(-6*this.pixels)+' H'+(endX-65)+' L'+(endX-19)+' '+endY+' H'+endX;
        }
        lab.line.setAttribute('d',path);
        for(const n of [lab.ring,lab.dot]){n.setAttribute('cx',x);n.setAttribute('cy',y)}
      }
    }
  }
  hit(ev) {
    if(!this.units||this.focus) return null;
    const r=this.el.getBoundingClientRect();
    this.ray.setFromCamera(new T.Vector2((ev.clientX-r.left)/r.width*2-1,1-(ev.clientY-r.top)/r.height*2),this.cam);
    const picks=this.ray.intersectObjects(this.units,true);
    return picks[0]?.object.userData.key||null;
  }
  capture() {
    const active=new Map();
    let start,previous,moved=false;
    const pos=()=>{
      const [a,b]=[...active.values()];
      return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]:[...a,0];
    };
    this.el.oncontextmenu=e=>e.preventDefault();
    this.el.onpointerdown=e=>{
      if(!this.units||!byId('teardown').classList.contains('in-view'))return;
      this.actions.stopOrbit();
      this.el.setPointerCapture(e.pointerId);
      active.set(e.pointerId,[e.clientX,e.clientY]);
      previous=start=pos();moved=active.size>1;
      this.el.style.cursor='grabbing';
    };
    this.el.onpointermove=e=>{
      if(!active.has(e.pointerId)) {
        if(e.pointerType==='mouse'&&!this.focus) {
          this.hoverEvent=e;
          if(!this.pickTick)this.pickTick=requestAnimationFrame(()=>{
            this.pickTick=0;
            if(active.size||!this.hoverEvent)return;
            const id=this.hit(this.hoverEvent);
            this.el.style.cursor=id?'pointer':'grab';this.select(id);
          });
        }
        return;
      }
      active.set(e.pointerId,[e.clientX,e.clientY]);
      const now=pos(),dx=now[0]-previous[0],dy=now[1]-previous[1];
      if(!moved&&Math.hypot(now[0]-start[0],now[1]-start[1])<4)return;
      moved=true;this.select(null);
      if(active.size>1||e.buttons===2||e.shiftKey) {
        this.panX+=dx;this.panY+=dy;
        if(previous[2]>0&&now[2]>0)this.changeZoom(now[2]/previous[2]);
        this.request();
      } else this.rotate(-dx*.008,dy*.008);
      previous=now;
    };
    const release=e=>{
      if(!active.delete(e.pointerId))return;
      if(active.size){previous=pos();moved=true;return}
      this.el.style.cursor='grab';
      if(!moved&&e.button===0&&e.type==='pointerup') {
        const id=this.hit(e);
        if(id)this.actions.open(id);
      }
    };
    this.el.onpointerup=this.el.onpointercancel=release;
    this.el.onpointerleave=()=>{this.hoverEvent=null;this.select(null)};
    this.el.addEventListener('wheel',e=>{
      if(!byId('teardown').classList.contains('in-view'))return;
      e.preventDefault();
      this.changeZoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?20:1),-160,160)*.0014));
    },{passive:false});
  }
}

import * as T from 'three';
import {M,box,group,put,collar,disk,ink,batch} from './geometry.js';
import {flightController,speedController} from './boards.js';

const signs=[-1,1], offset=140/Math.sqrt(2);
function screw(g,x,y,z,r=2.65) {
  disk(g,M.alloy,x,y+.43,z,r,.86,20);
  disk(g,M.silver,x,y+.9,z,r*.92,.31,20);
  disk(g,M.black,x,y+1.08,z,r*.49,.13,6);
}

// HQProp 7 x 4 x 3 Light Grey. Nominal dimensions in millimetres.
// The silhouette follows the reference photo. These sections are display geometry.
export const PROP = {radius:88.9, pitch:101.6, hub:13.5, bore:5, height:6.8};
export function rotor(spin) {
  const g=new T.Group();
  const xyz=[],idx=[],uvs=[];
  const count=64,n=32;
  const curve=new T.CatmullRomCurve3([
    [4.7,8.6,0],[8,10.2,.64],[15,13.9,1.2],[24,18.1,1.78],
    [34,19.8,1],[47,18.62,-.17],[60,15.14,-1.5],[73,11.07,-3.06],
    [82,8.52,-4.15],[86.4,6.55,-4.7],[88.15,3.98,-4.94],[88.78,.14,-4.93]
  ].map(q=>new T.Vector3(...q)));
  for(let k=0;k<=count;k++){
    const {x:r,y:chord,z:sweep}=curve.getPoint(k/count);
    const pitch=spin*Math.min(.71,Math.atan(PROP.pitch/(2*Math.PI*r)));
    for(let j=0;j<n;j++){
      const a=2*Math.PI*j/n, f=(1+Math.cos(a))/2, span=f-.5;
      const rise=(.069*chord+1.42*Math.exp(-r/12))*Math.sin(a)*(1.25-.58*f)+.057*chord*(1-4*span*span);
      const z=spin*sweep+span*chord*Math.cos(pitch)-rise*Math.sin(pitch);
      xyz.push(Math.min(r,Math.sqrt(PROP.radius**2-z*z)),span*chord*Math.sin(pitch)+rise*Math.cos(pitch),z);
      uvs.push(k/count,f);
      if(!k)continue;
      const u=(k-1)*n+j,v=(k-1)*n+(j+1)%n;
      idx.push(u,u+n,v,v,u+n,v+n);
    }
  }
  const b=count*n;
  for(let j=1;j<n-1;j++)idx.push(b,b+j+1,b+j);
  const blade=new T.BufferGeometry();
  blade.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  blade.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  blade.setIndex(idx);blade.computeVertexNormals();
  for(let k=0;k<3;k++)put(g,blade,M.blade).rotation.y=k*2*Math.PI/3;
  collar(g,M.blade,0,0,0,PROP.hub/2,PROP.bore/2,PROP.height);
  for(const a of signs)collar(g,M.blade,0,3.33*a,0,6.13,2.52,.3);
  return g;
}

export function createAircraft(scene,geos,{markCore=true}={}) {
  const all=[];
  function unit(key,delta,at=[0,0,0]) {
    const g=group(scene,...at);
    g.userData={key,origin:g.position.clone(),delta:new T.Vector3(...delta)};
    all.push(g);return g;
  }
  const entries=(g,pairs)=>pairs.forEach(([n,mat])=>put(g,geos[n],mat));
  const radar=unit('lidar',[0,86,0]);
  const cast=M.silver.clone();cast.side=T.DoubleSide;
  entries(radar,[[82,M.glass],[83,M.alloy],[84,M.charcoal],[100,cast]]);
  disk(radar,M.black,0,103.42,0,8.28,.46,80);
  disk(radar,M.charcoal,0,103.76,0,7.93,.32,80);
  collar(radar,M.silver,0,83.15,0,22.28,21.97,.42);
  ink(radar,'LIVOX',0,103.95,0,11.4,3.3,'#d5d9de','700 italic 78px Arial');
  const marking=ink(radar,'MID-360',0,56.9,32.51,23,4.85,'#292d31');
  marking.rotation.x=0;
  const upper=unit('plate',[0,67,0]);
  entries(upper,[[2,M.carbon]]);
  for(const a of signs)for(const b of signs) {
    screw(upper,57.5*a,43.4,57.5*b);
    disk(upper,M.anodized,a*57.5,36.9,b*57.5,3.25,7);
  }
  batch(upper);
  const sensor=unit('camera',[-131,106,35]);
  entries(sensor,[[93,M.glass],[94,M.ceramic],[95,M.alloy]]);
  const optics=group(sensor,.12,37.1,96.7);
  optics.rotation.x=-10*Math.PI/180;
  for (const [x,r] of [[-31,5.64],[-14.4,4.71],[19,5.64],[32,5.1]]) {
    const lens=group(optics,x,0,.15);
    lens.rotation.x=Math.PI/2;
    disk(lens,M.alloy,0,.08,0,r,.35);
    disk(lens,M.black,0,.29,0,r-.68,.29);
    disk(lens,M.optic,0,.52,0,r*.59,.31);
    disk(lens,M.glass,0,.74,0,r*.36,.16);
    disk(lens,M.white,-r*.27,.89,-r*.25,r*.092,.04,16);
  }
  batch(optics);
  const payload=unit('payload',[16,39,-9]);
  entries(payload,[[90,M.alloy]]);
  // The heat spreader and marking show the module's role, not a specific processor.
  box(payload,M.charcoal,0,20.53,0,94,.28,99,.14);
  for(let i=-9;i<=9;i++)box(payload,M.alloy,i*4.6,20.95,0,1.26,.87,88,.2);
  for(const a of signs)for(const b of signs)screw(payload,a*44.3,20.63,b*46.5,2.4);
  if(markCore){
    box(payload,M.black,-4,21.97,-5,56,1.2,22,.56);
    box(payload,M.orange,-28,22.59,-5,1.2,.18,14,.07);
    ink(payload,'AI CORE',-1,22.62,-7.7,38,9.6,'#d1d9e1');
    ink(payload,'ONBOARD   COMPUTE',-1,22.63,-.76,38,3.4,'#9ca7b8');
  }
  batch(payload);
  const frame=unit('frame',[0,0,0]);
  entries(frame,[[1,M.carbon]]);
  for (const a of signs)for(const b of signs) {
    for(let k=0;k<4;k++)screw(frame,offset*a+9.5*Math.cos(k*Math.PI/2),2.5,offset*b+9.5*Math.sin(k*Math.PI/2));
    screw(frame,a*15.25,2.5,b*15.25,2.4);
  }
  batch(frame);
  const upperPost=unit('plate',[0,32,0]), lowerPost=unit('tray',[0,-49,0]);
  for (const a of signs)for(const b of signs) {
    for(const [base,x,y,z] of [[upperPost,57.5*a,20.4,57.5*b],[lowerPost,22.5*a,-20.5,40.5*b]]) {
      put(base,geos[21],M.anodized,x,y,z);
      for(const sign of signs)collar(base,M.charcoal,x,y+sign*17.1,z,3.13,2.94,3.55);
    }
  }
  batch(upperPost); batch(lowerPost);

  const motor=new T.Group();
  entries(motor,[[16,M.charcoal],[17,M.black],[18,M.silver],[19,M.alloy],[20,M.silver]]);
  collar(motor,M.anodized,0,-9.69,0,17.63,17.24,2.42);
  collar(motor,M.silver,0,-15.95,0,17.56,16.9,.45);
  collar(motor,M.brass,0,-12.1,0,13.69,7.8,7.17);
  for(let k=0;k<12;k++) {
    const coil=group(motor);coil.rotation.y=k*Math.PI/6;
    box(coil,M.brass,0,-10.5,11.36,3.06,7.3,4.34,.7);
  }
  batch(motor);
  const blades=[rotor(-1),rotor(1)];
  for (const [a,b,theta] of [[-1,1,.91],[1,-1,.68],[-1,-1,.36],[1,1,.18]]) {
    const at=[a*offset,0,b*offset];
    const motorGroup=unit('motor',[a*64,-12,b*39],at);
    motorGroup.add(motor.clone());
    const propGroup=unit('prop',[a*64,-41,b*39],at);
    const p=blades[a*b<0?0:1].clone();
    p.position.y=-24.65;p.rotation.y=theta;
    propGroup.add(p);
  }
  flightController(unit('fc',[-57,-45,14]));
  speedController(unit('esc',[51,-53,0]));
  const tray=unit('tray',[0,-73,0]);
  entries(tray,[[80,M.carbon],[81,M.charcoal]]);
  for(const a of signs)for(const b of signs)screw(tray,a*22.5,-40.5,40.5*b,2.41);
  batch(tray);
  const cell=unit('battery',[0,-86,7]);
  entries(cell,[[89,M.rubber]]);
  for(const z of [-46,31.8]) {
    box(cell,M.charcoal,-.5,-78,z,45.2,38.1,12,.6);
    box(cell,M.orange,-.5,-78,z,45.35,38.32,2.1,.6);
    for(const x of [-23.14,22.1])box(cell,M.rubber,x,-77,z,1.15,21,13,.28);
  }
  for(const a of signs) {
    const label=ink(cell,'LiPo',a*22.1-.5,-77,-7.7,41,14.5,'#dee1e3','900 italic 80px Arial');
    label.rotation.set(0,a*Math.PI/2,0);
    const stripe=box(cell,M.orange,a*22.12-.5,-86,-7.7,.1,1.4,32);
    disk(cell,a<0?M.red:M.black,1.4+a*2.4,-78,76.5,2.21,26).rotation.x=Math.PI/2;
  }
  box(cell,M.yellow,1.4,-78,94.85,15,8.6,12,1);
  for(const a of signs)disk(cell,M.black,1.4+a*3.6,-78,101.04,2.54,.58).rotation.x=Math.PI/2;
  batch(cell);
  const feet=unit('legs',[0,-100,0]);
  entries(feet,[[0,M.carbon],[3,M.carbon]]);
  for(const a of signs)for(const b of signs) {
    box(feet,M.anodized,a*32.4,-102,b*54.5,10.5,3.6,4.4,.65);
    box(feet,M.rubber,a*32.4,-106,b*54.5,10.6,4.16,5.66,.82);
  }
  batch(feet);
  for (const unit of all) {
    unit.traverse(n=>{if(n.isMesh){n.userData.key=unit.userData.key; n.castShadow=n.receiveShadow=!n.material.transparent;}});
  }
  return all;
}

import * as T from 'three';
import {M,box,group,put,collar,disk,ink,batch} from './geometry.js';
import {flightController,speedController} from './boards.js';

const signs=[-1,1], offset=140/Math.sqrt(2);
function screw(g,x,y,z,r=2.65) {
  disk(g,M.alloy,x,y+.43,z,r,.86,20);
  disk(g,M.silver,x,y+.9,z,r*.92,.31,20);
  disk(g,M.black,x,y+1.08,z,r*.49,.13,6);
}

// Symmetric pusher propellers fit the diameter of the CAD swept volumes.
// Each half consists of sections with varying pitch, chord and camber.
function rotor(spin) {
  const g=new T.Group();
  const blade=new T.BufferGeometry(), xyz=[], idx=[], uvs=[];
  const stops=[0,.09,.23,.46,.66,.85,.91,.93,.95,.98,1];
  const chords=[9,13,17,18.4,16.5,12.9,11.6,11.2,10.9,9.8,6.7];
  const n=24;
  for (let k=0;k<stops.length;k++) {
    const t=stops[k], chord=chords[k], pitch=(.52-.34*t)*spin;
    for (let j=0;j<n;j++) {
      const a=2*Math.PI*j/n,s=.5+.5*Math.cos(a);
      const cross=chord*(s-.5);
      const height=(.64+.64*(1-t))*Math.sin(a)*(1.3-.62*s)+.92*(1-(s-.5)**2*4);
      xyz.push(4+71.9*t, cross*Math.sin(pitch)+height*Math.cos(pitch),
        spin*(8*t*t-2.5*Math.sin(t*Math.PI))+cross*Math.cos(pitch)-height*Math.sin(pitch));
      uvs.push(t,s);
      if(k===0)continue;
      const u=(k-1)*n+j,v=(k-1)*n+(j+1)%n;
      idx.push(u,v,u+n,v,v+n,u+n);
    }
    if(k>0)blade.addGroup((k-1)*n*6,n*6,k===7||k>=9?1:0);
  }
  const b=(stops.length-1)*n;
  for(let j=1;j<n-1;j++) idx.push(b,b+j,b+j+1);
  blade.addGroup(b*6,(n-2)*3,1);
  blade.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  blade.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  blade.setIndex(idx);blade.computeVertexNormals();
  for(const a of [0,Math.PI])put(g,blade,[M.blade,M.tip]).rotation.y=a;
  disk(g,M.charcoal,0,0,0,8.4,6.7);
  collar(g,M.silver,0,3.28,0,5.3,2.28,.86);
  disk(g,M.black,0,3.44,0,2.25,.44,20);
  for (const s of signs) screw(g,0,3.35,s*6.37,1.55);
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
  for (const [a,b,theta] of [[-1,1,-.23],[1,-1,.6],[-1,-1,.16],[1,1,-.38]]) {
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

import * as T from 'three';
import {M, batch, box, collar, disk, group, ink, put} from './geometry.js';

const signs=[-1,1];
const corners=[[-15.25,-15.25],[-15.25,15.25],[15.25,-15.25],[15.25,15.25]];

// Concept models for the Explorer avionics. The mounting pattern follows
// the frame's existing holes. Placements illustrate functions only.
const copper=Object.assign(M.gold.clone(),{roughness:.42});
copper.color.setHex(0xd9934a);
const mask=M.pcb.clone();mask.color.setHex(0x13272a);
function outline(root,esc) {
  const s=new T.Shape();
  const w=esc?22.5:19,cut=esc?5.4:3.8;
  s.moveTo(-w+cut,-w);
  for(const [x,z] of [[w-cut,-w],[w,-w+cut],[w,w-cut],[w-cut,w],[-w+cut,w],[-w,w-cut],[-w,-w+cut]])s.lineTo(x,z);
  s.closePath();
  const thick=1.6;
  const holes=esc?[...corners,[-5,19.35],[5,19.35]]:corners;
  for(let i=0;i<holes.length;i++){
    const [x,z]=holes[i],r=i<4?2:1.4;
    const cutout=new T.Path();cutout.absarc(x,z,r,0,2*Math.PI,true);s.holes.push(cutout);
    collar(root,copper,x,-thick/2,z,2.38,r,thick+.12);
    if(i<4){
      collar(root,M.rubber,x,-thick/2,z,2,1.52,thick+1);
      collar(root,esc?M.gold:M.white,x,.04,z,2.72,2.6,.05);
    }
  }
  const geo=new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false,curveSegments:18});
  put(root,geo.rotateX(Math.PI/2),esc?M.pcb:mask);
}
function chip(g,x,z,w,n,h=1.1) {
  box(g,M.ic,x,h/2+.12,z,w,h,w,.15);
  disk(g,M.silver,x-w*.36,h+.13,z+w*.36,w*.029,.055,16);
  const pitch=w*.9/n;
  for (let i=0;i<n;i++) for (const s of signs) {
    const q=(i-(n-1)*.5)*pitch, edge=s*(w/2+.28);
    box(g,M.gold,x+q,.06,z+edge,pitch*.59,.1,1);
    box(g,M.tin,x+q,.23,z+edge,pitch*.54,.26,.7);
    box(g,M.gold,x+edge,.06,z+q,1,.1,pitch*.59);
    box(g,M.tin,x+edge,.23,z+q,.7,.26,pitch*.54);
  }
}
function socket(parent,x,z,pins,angle=0) {
  const g=group(parent,x,0,z);
  g.rotation.y=angle;
  const w=pins+3;
  box(g,M.white,0,1.2,0,w,2.35,4.5,.24);
  box(g,M.white,0,2.45,-.24,w-1,.32,3.6,.12);
  box(g,M.rubber,0,1.2,-2.26,w-1,1.5,.11);
  for (let i=0;i<pins;i++) {
    box(g,M.gold,i-(pins-1)/2,1.18,-2.35,.36,.4,.25);
    box(g,M.tin,i-(pins-1)/2,.23,2.62,.48,.39,.84);
  }
  for (const a of signs)box(g,M.tin,(w/2-.13)*a,.3,0,.66,.52,4);
}
function smd(g,x,z,c=0,scale=1) {
  const w=scale, h=.53*scale, d=.57*scale;
  box(g,[M.brass,M.ic,M.tin,M.gold][c%4],x,.12+h*.5,z,w,h,d);
  for(const a of signs)box(g,M.tin,x+a*w*.57,.12+h*.5,z,.21*w,h+.04,d+.04);
}
function terminals(g,list,z) {
  for (const x of list) {
    box(g,M.gold,x,.065,z,1.7,.16,1.9,.06);
    for (const a of signs)disk(g,M.tin,x+a*.4,.156,z,.08,.06,8);
  }
}

export function flightController(parent) {
  const g=group(parent,0,-8.2,0);
  outline(g,false);
  for(const a of signs)for(let i=0;i<17;i++){
    box(g,M.trace,a*8,.042,(i-8)*.64,7,.044,.11);
    box(g,M.trace,(i-8)*.64,.04,a*8,.11,.044,7);
  }
  chip(g,0,0,13.4,22,1.3);
  box(g,M.anodized,0,1.455,-4.75,9.5,.06,.24);
  ink(g,'ARM',0,1.49,-.86,10,3.55,'#f4f7f9');
  ink(g,'RL  CONTROL',0,1.49,2,9.7,1.43,'#becad3');
  socket(g,0,-15.8,10);
  socket(g,-15.75,6.87,6,Math.PI/2);
  socket(g,15.72,-6.9,6,-Math.PI/2);
  const usb=group(g,-15.63,1.61,-5.16);
  box(usb,M.tin,0,0,0,7.66,3.1,9.2,.91);
  box(usb,M.rubber,-3.84,0,0,.11,2.04,7.6);
  box(usb,M.alloy,-3.9,0,0,.18,.6,6.13);
  for(const a of signs)box(usb,M.alloy,1.88,1.55,a*2.5,1,.09,1.54);
  chip(g,10.49,8.15,4.25,6,.91);
  ink(g,'IMU',10.49,1.06,8.15,3.5,1.1);
  box(g,M.silver,-9.73,.99,8.66,4.29,1.86,3.62,.32);
  disk(g,M.black,-10.6,1.96,8.45,.36,.09,16);
  for(const a of signs){
    for(let i=0;i<10;i++){
      smd(g,a*9.35,-7.5+i*1.28,i%3,.94);
      smd(g,-5.86+1.32*i,9*a,2-i%3,.84);
    }
    smd(g,9*a,-11.23,0,2.27);
    smd(g,9*a,-14.1,1,2.27);
    for(let k=0;k<4;k++){
      disk(g,M.gold,a*(4.4+k*2.5),.09,16.61,.92,.17,20);
      disk(g,M.pcb,a*(4.4+k*2.5),.19,16.61,.38,.07,20);
    }
  }
  for(let j=0;j<5;j++){
    box(g,M.gold,16.86,.08,1.87+j*2.19,2,.16,1.33,.07);
    smd(g,14.83,2.02+j*2.21,j%3,.67);
  }
  ink(g,'EXPLORER',0,.12,12.27,13.6,2.12);
  for(const a of signs)box(g,M.orange,a*9.26,.11,12.34,3.44,.12,.5);
  ink(g,'RL  FC',0,.1,-11.39,7,1.59);
  const back=group(g,0,-1.6,0);back.rotation.x=Math.PI;
  socket(back,-6,15,7,Math.PI);socket(back,6,15,7,Math.PI);
  for(const a of signs){
    chip(back,7*a,-3.4,5,7);
    for(let k=0;k<10;k++)smd(back,k*1.7-7.54,8*a,k%4);
  }
  ink(back,'ARM   /   FLIGHT CONTROL',0,.12,2.8,21,1.7);
  batch(g);
}

export function speedController(parent) {
  const g=group(parent,0,-16.18,0);
  outline(g,true);
  socket(g,0,-19.45,10);
  ink(g,'4 IN 1    /    FOC',0,.1,-14.98,16.32,1.92);
  ink(g,'THRUST   LOOP',0,.1,13.93,15.6,1.99,'#f7c48f');
  box(g,M.orange,0,.086,0,1,.13,22.45,.054);
  box(g,M.orange,0,.086,0,21.7,.13,.44);
  const back=group(g,0,-1.6,0);back.rotation.x=Math.PI;
  for(const side of signs) {
    for(const dir of signs) {
      const n=1+Number(side>0)+2*Number(dir>0);
      const x=side*6.02,z=dir*6.47;
      chip(g,x,z,5.27,9,.94);
      ink(g,'FOC '+n,x,1.1,z,4.2,1.1);
      for(let k=0;k<6;k++){
        smd(g,side*(2+k*1.48),dir*10.87,k,1);
        smd(g,side*(2+k*1.48),dir*2.07,k+1,.87);
      }
      for(const a of [g,back]){
        box(a,copper,10.49*side,.19,dir*6.75,1.04,.36,11.7,.09);
        for(let k=0;k<3;k++){
          const y=dir*(2.14+k*3.82);
          box(a,M.tin,14.96*side,.22,y,6.45,.4,3.04,.1);
          box(a,M.black,14.96*side,.71,y,5.24,.85,3.24,.14);
          box(a,M.alloy,14.96*side,1.17,y,4.36,.17,2.6,.06);
          for(let j=0;j<3;j++)box(a,copper,side*17.81,.41,y-.96+j*.96,.86,.57,.46);
          box(a,M.gold,20.48*side,.09,y,2.98,.19,3.04,.05);
        }
      }
      box(g,copper,9*side,.14,15.62*dir,3.1,.22,4.77,.11);
      box(g,M.tin,9*side,.46,15.62*dir,2.51,.46,3.05,.1);
      box(g,M.charcoal,9*side,.7,15.62*dir,2.56,.1,1.13);
      chip(back,x,z,4.6,6,.71);
    }
    ink(g,side<0?'+':'−',side*1.64,.1,19.4,2.11,2.84);
    box(g,copper,side*9.21,.1,19.58,2.56,.24,2.38,.1);
    box(back,M.tin,side*10,.17,0,1.91,.29,24,.1);
  }
  ink(back,'EXPLORER   /   FOC',0,.08,0,15,1.78);
  batch(g);
}

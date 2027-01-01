import * as T from 'three';
import {M, batch, box, collar, disk, group, ink, put} from './geometry.js';

const signs=[-1,1];
const corners=[[-15.25,-15.25],[-15.25,15.25],[15.25,-15.25],[15.25,15.25]];

// Based on the outline drawings, not a wiring diagram or a fabrication model.
// Board surface is y=0. The hole pattern is centred on the origin.
function outline(root,esc) {
  const s=new T.Shape();
  if (esc) {
    s.moveTo(-14.9,-20.3); s.lineTo(14.9,-20.3);
    s.quadraticCurveTo(20.5,-20.3,20.5,-15);
    s.lineTo(20.5,-13); s.lineTo(22.5,-12);s.lineTo(22.5,12);
    s.lineTo(20.5,13); s.lineTo(20.5,15);
    s.quadraticCurveTo(20.5,20.4,15.2,20.4);
    s.lineTo(9.2,20.4); s.lineTo(8.8,24.9); s.lineTo(-8.8,24.9);s.lineTo(-9.2,20.4);s.lineTo(-15.2,20.4);
    s.quadraticCurveTo(-20.5,20.4,-20.5,15);
    s.lineTo(-20.5,13); s.lineTo(-22.5,12); s.lineTo(-22.5,-12);
    s.lineTo(-20.5,-13); s.lineTo(-20.5,-15);
    s.quadraticCurveTo(-20.5,-20.3,-14.9,-20.3);
  } else {
    const w=18.3, r=3.05;
    s.moveTo(-w+r,-w);s.lineTo(w-r,-w);s.absarc(w-r,-w+r,r,-Math.PI/2,0,false);
    s.lineTo(17.5,-13);s.lineTo(17.5,13);s.absarc(w-r,w-r,r,0,Math.PI/2,false);
    s.lineTo(-w+r,w);s.absarc(-w+r,w-r,r,Math.PI/2,Math.PI,false);
    s.lineTo(-17.5,13);s.lineTo(-17.5,-13);s.absarc(-w+r,-w+r,r,Math.PI,1.5*Math.PI,false);
  }
  s.closePath();
  const holes=esc ? [...corners,[-6.4,22.55],[6.4,22.55]] : corners;
  const thick=esc?1.65:1.6;
  for (let i=0; i<holes.length; ++i) {
    const [x,z]=holes[i], r=i<4?2:1;
    const hole=new T.Path();
    hole.absarc(x,z,r,0,2*Math.PI,true); s.holes.push(hole);
    collar(root,M.gold,x,-thick/2,z,i<4?2.34:2.08,r,thick+.08);
    if (i<4) {
      collar(root,M.rubber,x,-thick/2,z,2.04,1.52,thick+1.1);
      collar(root,esc?M.white:M.gold,x,.035,z,esc?2.91:2.53,esc?2.80:2.44,.05);
    }
  }
  const geo=new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false,curveSegments:18});
  put(root,geo.rotateX(Math.PI/2),M.pcb);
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
  for(const a of signs) for(let i=0;i<14;i++) {
    const p=i*.62-4;
    box(g,M.trace,a*9.4,.023,p+4,8,.035,.15);
    box(g,M.trace,p,.03,a*10, .15,.035,10);
  }
  chip(g,0,5,13.8,25,1.34);
  ink(g,'STM32H743',0,1.49,4.6,9,1.7,'#a9acb0');
  ink(g,'ARM  Cortex-M7',0,1.49,6.5,8,.95,'#797e85');
  ink(g,'H7D Pro',8.3,.09,-4.4,5,1.35);
  ink(g,'MK1',8.6,.09,-2.9,3,1.2);
  ink(g,'FlyingRC',-11.8,.09,8.4,7,1.6).rotation.z=-Math.PI/2;
  socket(g,-.4,-7.5,8);
  chip(g,-2.1,-14.32,3.16,4);
  chip(g,11.1,-9.27,3,4);
  for(const [x,z] of [[-8.3,-15.3],[13,-3.1]]) {
    box(g,M.gold,x,.08,z,5.3,.17,3.97);
    box(g,M.silver,x,1.21,z,4.45,2.19,4.3,.26);
    ink(g,'4R7',x,2.32,z,3,1.3,'#545960');
  }
  for (const [x,z] of [[-9.7,-10.2],[-14.4,-10.2],[3.6,-12.6]]) smd(g,x,z,1,3.1);
  const usb=group(g,-14.8,1.59,-3.74);
  box(usb,M.tin,0,0,0,7.5,3.14,9.4,.95);
  box(usb,M.rubber,-3.75,0,0,.12,2.35,8.02,.06);
  box(usb,M.alloy,-3.82,.06,0,.1,.65,6.7);
  for (const a of signs) box(usb,M.alloy,1.9,1.56,a*2.3,.74,.07,1.4);
  for (let i=0;i<10;i++) box(g,M.gold,-10.89,.22,-6.8+i*.67,.75,.35,.32);
  terminals(g,[-10.19,-7.65,-5.11,-2.57,2.57,5.11,7.65,10.19],17);
  terminals(g,[2,4.9,7.8,10.5],-16.87);
  for(let i=0;i<4;i++) {
    box(g,M.gold,16.13,.09,2.5+i*2.54,1.73,.22,1.83);
    disk(g,M.gold,-10.3,.11,1.8+i*1.29,.39,.2,16);
    smd(g,-16,1.8+i*.92,i+2);
    smd(g,16,-10+i*1.51,0,1.55);
  }
  box(g,M.tin,-15.37,.57,8.55,2.95,1.13,3.68,.14);
  disk(g,M.rubber,-15.37,1.32,8.55,1.15,.48,16);
  ink(g,'BOOT',-15.37,.09,11.35,3.44,1);
  for(let i=0;i<9;i++) {
    for(const a of signs) smd(g,a*9.51,2+i*1.12,i);
    smd(g,-5.1+i*1.26,14.68,2+i);
    smd(g,-5.95+i*1.29,-10.73,i,.69);
    smd(g,11.64+i%2*1.7,1+i*1.07,i+1);
  }
  const back=group(g,0,-1.6,0); back.rotation.x=Math.PI;
  socket(back,0,-15.4,8);
  socket(back,-5.1,15.4,6,Math.PI);socket(back,5.5,15.4,6,Math.PI);
  for (const a of signs) {
    socket(back,14.73*a,5.1,5,-a*Math.PI/2);
    socket(back,14.73*a,-5.2,6,-a*Math.PI/2);
    chip(back,5.12*a,1,4.8,6);
    for(let i=0;i<9;i++){smd(back,-7+i*1.74,7,i);smd(back,-7+i*1.74,-6,3-i%4)}
  }
  box(back,M.alloy,1,.58,-9,6,1.07,3.8,.15);
  ink(back,'H7D PRO   MK1',0,.1,10.2,15,2);
  batch(g);
}
export function speedController(parent) {
  const g=group(parent,0,-16.18,0);
  outline(g,true);
  socket(g,0,-17.35,8);
  ink(g,'4 IN 1     75A',0,.09,-12.66,11.2,1.62);
  const back=group(g,0,-1.65,0); back.rotation.x=Math.PI;
  function transistor(parent,x,z,flip=false) {
    const m=group(parent,x,0,z);
    if(flip)m.rotation.y=Math.PI/2;
    box(m,M.gold,0,.07,0,7.04,.12,4.3);
    box(m,M.ic,0,.49,0,6.37,.82,5.1,.15);
    box(m,M.tin,0,.96,0,6.32,.29,5.2,.13);
    box(m,M.gold,0,1.16,0,5.6,.19,4.58,.09);
    for(const s of signs)box(m,M.brass,s*2.55,1.255,0,.065,.03,3.95);
  }
  for (const side of signs) {
    box(g,M.gold,side*13,.22,0,2.27,.46,22.24,.11);
    box(g,M.gold,side*8.4,.22,12.35,8.19,.46,2.25,.11);
    for(let j=0;j<4;j++) {
      const z=-9.45+j*6.3;
      transistor(g,side*18.25,z);
      transistor(back,side*18.25,-z);
    }
    transistor(g,side*9.71,-15.3,true);
    transistor(g,side*8.5,16.75);
    transistor(back,side*9.71,15.3,true);
    transistor(back,side*8.5,-16.75);
    for(const a of signs) {
      chip(g,side*4.28,a*4.59,5.14,10,.86);
      for(let i=0;i<3;i++) for(let k=0;k<3;k++) smd(g,side*(6.5+k*1.68),a*(8.36+i*1.06),i+k);
      for(let i=0;i<3;i++) {
        box(back,M.gold,side*9.71,.1,a*(2.63+4.82*i),6,.27,3.43,.12);
      }
    }
    for(let i=0;i<15;i++) {
      smd(g,side*10.59,-10.52+i*1.52,0,1.17);
      smd(g,side*8.68,-6.8+i*.98,i+1,.91);
    }
    for(let i=0;i<4;i++) for(let j=0;j<2;j++) {
      smd(g,side*(1.32+i*1.31),-10.91+j*1.29,i+j,.75);
      smd(g,side*(1.32+i*1.31),9.38+j*1.29,i+1,.8);
    }
    smd(g,side*1.72,15.75,1,2.5);
    ink(g,side<0?'+':'−',side*3.23,.15,22.3,1.9,2.15);
    box(back,M.alloy,side*2.08,.59,0,3.68,1.1,27,.21);
  }
  chip(g,0,20.48,3.32,4,.93);
  for(let i=0;i<12;i++)disk(g,M.gold,0,.11,-7.6+i*1.36,.24,.21,12);
  batch(g);
}

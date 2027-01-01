import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export async function readFrame() {
  const r = await fetch(new URL('assets/airframe.bin', document.baseURI));
  if (!r.ok) throw new Error('Model: ' + r.status);
  const bytes = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if (String.fromCharCode(...new Uint8Array(bytes, 0, 4)) !== 'DR01') throw new Error('Model format');
  const file = new DataView(bytes), frame = {};
  for (let p = 4; p < bytes.byteLength;) {
    const id = file.getUint32(p,true), nv=file.getUint32(p+4,true), ni=file.getUint32(p+8,true);
    p += 12;
    const points = Float32Array.from(new Int16Array(bytes,p,nv*3), n=>n/200);
    p += nv*6;
    const g = new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(points,3));
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes,p,ni),1));
    p += ni*2;
    // Topological CAD faces have separate edges, preserving creases.
    g.computeVertexNormals();
    const uv = new Float32Array(nv*2), normals=g.attributes.normal.array;
    for (let k=0; k<nv; ++k) {
      const i=k*3;
      uv[k*2] = (points[i]+points[i+1]*.75)/9;
      uv[k*2+1] = (points[i+2]+points[i+1]*.74)/9;
      if(Math.abs(normals[i+2])>.97) uv[k*2+1]=points[i+1]/9;
    }
    g.setAttribute('uv',new T.BufferAttribute(uv,2));
    frame[id]=g;
  }
  return frame;
}
export function paint(color, metalness=0.1, roughness=0.5, extra={}) {
  return new T.MeshStandardMaterial({color,metalness,roughness,...extra});
}
function texture(w,h,draw) {
  const c=document.createElement('canvas');
  c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace; map.anisotropy=8;
  return map;
}
const weave=texture(128,128,(ctx,w,h)=>{
  for(let y=0;y<h;y+=16) for(let x=0;x<w;x+=16) {
    const flip=((x+y)/16%4)<2;
    ctx.save();ctx.translate(x,y);
    if(flip){ctx.translate(16,0);ctx.rotate(Math.PI/2)}
    const gradient=ctx.createLinearGradient(0,0,16,0);
    gradient.addColorStop(0,flip?'#1f2328':'#35373a');
    gradient.addColorStop(.5,flip?'#393c40':'#4b4f54');
    gradient.addColorStop(1,flip?'#2b3036':'#2c3035');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,16,16);
    ctx.fillStyle='rgba(0,0,0,.2)';
    for (let k=2;k<16;k+=3) ctx.fillRect(k,0,1,16);
    ctx.restore();
  }
});
weave.wrapS=weave.wrapT=T.RepeatWrapping;
weave.rotation=.78;
export const M={
  carbon:paint(0xffffff,.37,.48,{map:weave}),
  charcoal:paint(0x282c31,.52,.46), rubber:paint(0x191c22,.08,.69),
  black:paint(0x11141a,.35,.39), alloy:paint(0x737d88,.78,.33),
  silver:paint(0xb7bfc7,.75,.33), ceramic:paint(0xe4e7e7,.27,.34),
  orange:paint(0xff590a,.26,.32), anodized:paint(0xe64a04,.57,.33),
  gold:paint(0xeeba51,.63,.3), brass:paint(0xc27938,.61,.34),
  red:paint(0xb51b10,.16,.45), white:paint(0xf6f6ef,.12,.46),
  glass:paint(0x0d1622,.56,.14), optic:paint(0x133e6a,.58,.18),
  blade:new T.MeshPhysicalMaterial({color:0x646b69,metalness:.24,roughness:.29,
    clearcoat:.49,clearcoatRoughness:.22,envMapIntensity:.75,transparent:true,opacity:.77,side:T.DoubleSide}),
  pcb:paint(0x171d23,.33,.42), ic:paint(0x25272d,.2,.5),
  trace:paint(0x555339,.47,.38), tin:paint(0xd4d8d9,.73,.28),
  yellow:paint(0xffa409,.12,.4),
};
export function put(parent,geo,material,x=0,y=0,z=0) {
  const obj=new T.Mesh(geo,material);
  obj.position.set(x,y,z);parent.add(obj);return obj;
}
export function group(parent,x=0,y=0,z=0) {
  const node=new T.Group();
  node.position.set(x,y,z);parent.add(node);return node;
}
const primitives=new Map();
function cached(id,create) {
  if (!primitives.has(id)) primitives.set(id,create());
  return primitives.get(id);
}
export function box(parent,mat,x,y,z,w,h,d,bevel=0) {
  const geo=cached([w,h,d,bevel].join(),()=>bevel?new RoundedBoxGeometry(w,h,d,2,bevel):new T.BoxGeometry(w,h,d));
  return put(parent,geo,mat,x,y,z);
}
export function disk(parent,mat,x,y,z,radius,height,segments=40) {
  const geo=cached('c'+[radius,height,segments].join(),()=>new T.CylinderGeometry(radius,radius,height,segments));
  return put(parent,geo,mat,x,y,z);
}
export function collar(parent,mat,x,y,z,radius,inner,height) {
  const geo=cached('r'+[radius,inner,height].join(),()=>{
    const p=new T.Shape();
    p.absarc(0,0,radius,0,Math.PI*2,false);
    const cut=new T.Path();
    cut.absarc(0,0,inner,0,Math.PI*2,true); p.holes.push(cut);
    return new T.ExtrudeGeometry(p,{depth:height,bevelEnabled:false,curveSegments:24}).rotateX(-Math.PI/2);
  });
  return put(parent,geo,mat,x,y-height/2,z);
}
export function ink(parent,label,x,y,z,w,h,color='#eeeeed',font='bold 72px Arial') {
  const map=texture(Math.ceil(100*w/h),100,(c,W,H)=>{
    c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(label,W/2,H/2+2,W-2);
  });
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  const plane=put(parent,new T.PlaneGeometry(w,h),mat,x,y,z);
  plane.rotation.x=-Math.PI/2;return plane;
}
// Batch small passives and repeated mechanical details into one draw per finish.
export function batch(root) {
  const groups=new Map();root.updateWorldMatrix(true,true);
  const inv=root.matrixWorld.clone().invert();
  root.traverse(m=>{
    if(!m.isMesh) return;
    if(!groups.has(m.material)) groups.set(m.material,[]);
    groups.get(m.material).push(m);
  });
  for(const [mat,nodes] of groups) {
    if(nodes.length===1) continue;
    const gs=nodes.map(obj=>{
      const geo=obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
      if(!mat.map)geo.deleteAttribute('uv');
      geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld));
      obj.removeFromParent();
      return geo;
    });
    put(root,mergeGeometries(gs),mat);
    for (const g of gs) g.dispose();
  }
}

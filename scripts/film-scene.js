/* Development-only export of the same assembled parts used by the viewer. */
import {Scene} from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {createAircraft} from '../src/aircraft.js';
import {readFrame,M} from '../src/geometry.js';

window.exportAircraft=async()=>{
  const scene=new Scene();
  for(const [name,m] of Object.entries(M))m.name=name;
  const counters={};
  for(const unit of createAircraft(scene,await readFrame(),{markCore:false})) {
    const k=unit.userData.key;
    counters[k]=(counters[k]||0)+1;
    unit.name=k+'_'+counters[k];
    unit.traverse(o=>{
      if(!o.isMesh)return;
      for(const m of [o.material].flat()){
        if(!m.name)m.name=m.isMeshBasicMaterial?'silk':'silver';
      }
    });
  }
  const content=await new GLTFExporter().parseAsync(scene,{binary:true});
  const a=document.createElement('a');
  a.download='aircraft.glb';
  a.href=URL.createObjectURL(new Blob([content],{type:'model/gltf-binary'}));
  a.click();
};

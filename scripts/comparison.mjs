import {references,sensors} from './missions.mjs';
import {diagram,series} from './replay-scene.mjs';
import {icon} from '../src/icons.js';

const chars=(m,limit=5)=>m.inputs.slice(0,limit).map(k=>sensors[k][0].replace(' 激光雷达','').replace(' 双目深度','').replace('惯性测量单元','IMU').split('（')[0]).join(' · ');
export function tileCase(m){
  return `<div class="tile-case"><span>${m.kind}</span> ${m.place}</div><div class="sensor-hint">${chars(m,3)}</div>`;
}
export function scenarioHeader(m){
  return `<div class="equipment">${m.inputs.map(k=>`<a href="../../topics/${sensors[k][1]}/">${sensors[k][0]}</a>`).join('')}</div>`;
}
export function scenarios(s){
 const total=s.data.filter(t=>t.mission.tight).length;
 return `<div class="space-picker">
   <button type="button" aria-pressed="false" id="narrow-only">${icon('layers')} 只看狭小空间 <b>${total}</b></button>
   <span>打开案例，切换两套配置，拖动进度条复盘同一段任务。</span>
 </div>`;
}
export function trial(m){
 const comparison=series[m.scene];
 const r=references[m.ref], bench=!!comparison||['bench','cells','loads'].includes(m.scene);
 const layer=comparison?.layer||{bench:'参考测力',cells:'单体电压',loads:'各通道负载'}[m.scene]||'测距采样';
 const stock=comparison?.stock||{bench:'电流记录',cells:'整包电压',loads:'整机功率'}[m.scene]||(m.ref==='camera'?'单目视场':'位姿记录');
 const gear=r.links.map(([label,url])=>`<a href="${url}" target="_blank" rel="noopener">${label} ${icon('external')}</a>`);
 return `<section class="case-lab" id="replay" data-reference="${m.ref}">
  <div class="lab-head"><div><p class="eyebrow">${m.kind} · 任务对照</p><h2>${m.place}</h2></div>
   <a href="../../topics/simulator/" class="sim-link">教学模拟器 ${icon('arrow')}</a>
  </div>
  <div class="lab-columns">
   <div class="simulator" data-source="explorer">
    <div class="lab-toolbar">
      <div class="mode" role="group" aria-label="对照配置">
        <button type="button" data-config="explorer" aria-pressed="true">Explorer</button>
        <button type="button" data-config="stock" aria-pressed="false">${r.short}</button>
      </div>
      <small>教学预演 · 合成数据</small>
    </div>
    ${diagram(m)}
    <div class="legend"><span>${bench?'采样进度':'参考航迹'}</span><button type="button" class="sensor-key" data-layer="samples" aria-pressed="true">${layer}</button>${bench?'':'<button type="button" data-layer="target" aria-pressed="true">目标关联</button>'}<span class="stock-key" hidden>${stock}</span></div>
    <div class="runbar">
      <button class="run" type="button" aria-label="播放回放">${icon('play')}<span>播放</span></button>
      <input type="range" min="0" max="100" step="1" value="55" aria-label="回放进度">
      <button class="key-frame" type="button">关键帧</button>
      <button class="reset-sim" type="button" aria-label="回到起点" title="回到起点"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2 7M3 4v7h7"/></svg></button>
    </div>
    <div class="readout" aria-live="polite">
     <div data-stage="start" hidden><b>起点</b><p>${bench?'沿同一时间轴回放。点击图例单独查看各组信号，再用关键帧对照。':'沿同一条参考航迹播放。场地图保持固定，切换配置可比较任务所需的观测。'}</p></div>
     <div data-stage="event"><b>关键帧</b><p>${m.event}</p></div>
     <div data-stage="end" hidden><b>预期输出</b><p>${m.outcome}</p></div>
     <div data-stage="stock" hidden><b>${r.short}</b><p>${comparison?'保留'+stock+'作为时间参照。切回 Explorer，比较同一时刻的两条'+layer+'曲线。':m.ref==='camera'?'原厂航拍保留单目视场，画面中的细线表示预设场地参照。切回 Explorer 查看目标与空间观测的关联。':bench?'当前保留基础供电记录。切回 Explorer，对照同一时刻的'+layer+'。':'保留航迹与位置示意。图中的场地轮廓来自预设场景，切回 Explorer 查看机上观测层。'}</p></div>
    </div>
   </div>
   <div class="roles">
    <section><h3>传感器如何配合</h3><p>${m.sense}</p></section>
    <section><h3>机载高算力平台做什么</h3><p>${m.edge}</p></section>
    <section><h3>用模拟器复盘</h3><p>${m.question} 选「关键帧」，开关「${layer}」图层，或切换到 ${r.short} 对照同一时刻。</p></section>
   </div>
  </div>
  <div class="comparison">
    <div><h3>${r.label}</h3><p>${m.gap}</p></div>
    <div><h3>Explorer · 方案目标</h3><p>${m.outcome}</p></div>
  </div>
  <details class="scope"><summary>对照配置与资料来源 ${icon('chev')}</summary>
   <p>${r.spec}</p>
   <p>预演使用合成场景，在相同进度下展示两套配置的观测差异。实际项目按传感器选配、标定和现场试验评估。${m.ref==='kit'?'PX4 支持视觉定位、伴随计算和仿真扩展。':''}</p>
   <div>${gear.join('')}${m.ref==='kit'?`<a href="https://docs.px4.io/main/en/simulation/" target="_blank" rel="noopener">PX4 仿真 ${icon('external')}</a>`:''}</div>
  </details>
 </section>`;
}

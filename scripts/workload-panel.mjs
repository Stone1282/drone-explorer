import {memoryTool} from './memory.mjs';
import {icon} from '../src/icons.js';
import {estimate,ms} from '../timing.js';
const descriptions=[
  ['单轮上行数据','kB',1,100000],
  ['有效上行带宽','Mbps',1,10000],
  ['结果时限','ms',1,100000],
  ['分支 A','ms',1,100000],
  ['分支 B','ms',1,100000],
  ['融合与输出','ms',0,100000],
  ['通信往返','ms',0,100000],
  ['地面处理','ms',1,100000]
];
export function aiPanel(w){
 const e=estimate(w.inputs);
 const rows=['回传地面处理','机上串行','机上并行'];
 return `<section class="inference" aria-label="机上推理设计">
   <div class="architecture">
     <p class="eyebrow">机载高算力平台</p>
     <h2>${w.model}</h2>
     <p>${w.why}</p>
     <p class="test"><b>验证方法</b> ${w.verify}</p>
   </div>
   <div class="flow-box">
     <div class="branch-list">
       <span><b>A</b>${w.first}</span>
       <span><b>B</b>${w.second}</span>
     </div>
     <svg class="merge" viewBox="0 0 84 110" preserveAspectRatio="none" fill="none" aria-hidden="true">
       <path d="M0 25H16Q24 25 28 34L36 47Q41 55 51 55H81M0 85H16Q24 85 28 76L36 63Q41 55 51 55" stroke="#9cafc3" stroke-opacity=".72" stroke-width="1.4"/>
       <path d="M68 55h12m-6-6 6 6-6 6" stroke="#ff8a53" stroke-width="2"/><circle cx="44" cy="55" r="3.5" fill="#ff834b"/>
     </svg>
     <div class="decision"><small>融合输出</small><strong>${w.result}</strong></div>
   </div>
   <details id="compute" class="timing">
     <summary><span>${icon('layers')}计算时延预算</span><small>地面回传与机上推理对照</small>${icon('chev')}</summary>
     <div class="branch-caption"><span><b>A</b> ${w.first}</span><span><b>B</b> ${w.second}</span><span>${icon('arrow')} ${w.result}</span></div>
     <div class="timing-body">
       <div class="timing-form">
         <div class="timing-head"><h3>单轮任务参数</h3><button class="revert" type="button">重置参数</button></div>
         <div class="network" role="group" aria-label="网络条件">
          <button type="button" data-network="5,120" aria-pressed="false">弱网</button>
          <button type="button" data-network="30,45" aria-pressed="false">普通链路</button>
          <button type="button" data-network="200,10" aria-pressed="false">高速链路</button>
         </div>
         <div class="timing-inputs">
           ${descriptions.map(([title,unit,min,max],i)=>`<label>${title}<span><input type="number" inputmode="numeric" required step="1" data-title="${title}" min="${min}" max="${max}" value="${w.inputs[i]}" aria-label="${title}（${unit}）">${unit}</span></label>`).join('')}
         </div>
       </div>
       <div class="input-status" role="status" hidden></div>
       <div class="times">
         <div class="timing-head"><h3>预计耗时</h3><small>时限 <b data-limit>${e.limit}</b> ms</small></div>
         ${rows.map((name,i)=>`<div class="time-bar" data-pass="${e.times[i]<=e.limit}" style="--fill:${100*e.times[i]/e.scale}%;--mark:${100*e.limit/e.scale}%">
           <div><b>${name}</b><output>${ms(e.times[i])} ms</output><span class="verdict">${e.times[i]<=e.limit?'按时':'超时'}</span></div><i></i>
         </div>`).join('')}
         <div class="callout" aria-live="polite"><p>预计上传用时 <b data-upload>${ms(e.upload)}</b> ms。</p><p data-summary>${e.summary} ${e.network}</p></div>
       </div>
     </div>
     <p class="basis"><b>教学估算</b> 预填参数为假设值，可替换成实测数据。地面路径计算上传、通信往返与地面处理之和，上传耗时为 8 × 数据量（kB）÷ 带宽（Mbps）。机上串行累加两条分支和融合耗时，理想并行取较慢分支加融合耗时。单轮模型假设输入就绪、分支独立、回包较小。持续运行还要测量排队、内存带宽与温升。</p>
   </details>
   ${memoryTool(w)}
 </section>`;
}
export function reading(paper) {
 if(!paper)return '';
 const [id,name,focus]=paper;
 return `<section class="reading paper"><h2>研究参考</h2><a href="https://arxiv.org/abs/${id}" target="_blank" rel="noopener">${name} ${icon('external')}</a><p>${focus}</p></section>`;
}

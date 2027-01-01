import {icon} from '../src/icons.js';

export function memoryTool(w) {
  const [size,overhead]=w.memory;
  const fields=[['模型参数量','B',size,.001],['可分配内存','GB',8,.01],['中间激活与缓存','GB',overhead,0],['地图及其他任务','GB',1.5,0]];
  return `<details id="memory" class="timing memory">
    <summary><span>${icon('grid')}模型内存预算</span><small>16 位、8 位与 4 位权重对照</small>${icon('chev')}</summary>
    <div class="timing-body">
      <div class="timing-form">
        <div class="timing-head"><h3>单个模型与运行环境</h3><button type="button" class="revert">重置参数</button></div>
        <div class="network" role="group" aria-label="参数规模示例">
          ${[.5,3,7,13].map(v=>`<button type="button" data-size-b="${v}" aria-pressed="${v===size}">${v}B</button>`).join('')}
        </div>
        <div class="timing-inputs">
          ${fields.map(([name,unit,v,min])=>`<label>${name}<span><input type="number" inputmode="decimal" data-title="${name}" aria-label="${name}（${unit}）" step="any" required min="${min}" max="10000" value="${v}">${unit}</span></label>`).join('')}
        </div>
      </div>
      <div class="input-status" role="status" hidden></div>
      <div class="times">
        <div class="timing-head"><h3>预计总占用</h3><small>预算 <b data-limit>8</b> GB</small></div>
        ${[16,8,4].map(bits=>`<div class="time-bar">
          <div><b>${bits} 位权重</b><output></output><span class="verdict"></span></div><i></i>
        </div>`).join('')}
        <div class="callout" aria-live="polite"><p data-summary></p></div>
      </div>
    </div>
    <p class="basis"><b>教学估算</b> 1B 表示十亿个参数，1 GB 按十亿字节计算。权重大小 = 参数量（B）× 位宽 ÷ 8。图中固定激活、缓存与其他任务占用，对比三种权重位宽。实际部署还要计入量化参数和运行时工作区，并复核任务精度。</p>
  </details>`;
}

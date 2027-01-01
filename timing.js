// One observation, two independent branches and one dependent fusion step.
// Units: decimal kB, Mbps, ms. Communication numbers include a small reply.
export function estimate([kb,bandwidth,limit,a,b,fusion,roundtrip,remote]) {
  const upload=kb*8/bandwidth;
  const serial=a+b+fusion;
  const parallel=Math.max(a,b)+fusion;
  const ground=upload+roundtrip+remote;
  const remaining=limit-roundtrip-remote;
  const threshold=remaining>0?kb*8/remaining:Infinity;
  const times=[ground,serial,parallel];
  const scale=Math.max(limit,...times);
  const summary=parallel>limit
    ? '机上并行仍超时，可优先压缩较慢的分支，或减少本轮输入。'
    : serial<=limit
      ? '机上串行也能按时完成，可进一步比较能耗、内存和并发余量。'
      : '机上串行超时，并行后能按时完成。两条分支可重叠的时间决定所需并行能力。';
  const network=ground<=limit
    ? '当前上行带宽足以支持地面处理。'
    : remaining<=0
      ? '仅通信往返与地面推理就已占满时限。'
      : '若交给地面处理，上行至少需要 '+(Math.ceil(threshold*10)/10).toFixed(1)+' Mbps。';
  return {times,limit,upload,serial,parallel,ground,threshold,scale,summary,network};
}
export function ms(value) {
  return Number.isInteger(value)?String(value):value.toFixed(1).replace(/\.0$/,'');
}
export function memoryEstimate([size,limit,buffers,other]){
  const overhead=buffers+other;
  const weights=[16,8,4].map(bits=>size*bits/8);
  const times=weights.map(v=>v+overhead);
  const scale=Math.max(limit,...times);
  const summary='以 '+size+'B 模型为例，4 位权重约占 '+gb(weights[2])+' GB。激活、缓存与其他任务合计 '+gb(overhead)+' GB。';
  return {limit,times,scale,summary};
}
const gb=value=>Number(value.toFixed(4)).toString();

if(typeof document!=='undefined'){
  for(const tool of document.querySelectorAll('.timing')){
    const memory=tool.id==='memory';
    const fields=Array.from(tool.querySelectorAll('input[type=number]'));
    const bars=Array.from(tool.querySelectorAll('.time-bar'));
    const presets=Array.from(tool.querySelectorAll('.network button'));
    const warning=tool.querySelector('.input-status');
    const render=()=>{
      const invalid=fields.find(el=>!el.validity.valid);
      warning.hidden=!invalid;
      tool.querySelector('.times').hidden=!!invalid;
      if(invalid){
        warning.textContent='请填写'+invalid.dataset.title+'，范围为 '+invalid.min+' 至 '+invalid.max+'。';
        return;
      }
      const values=fields.map(el=>el.valueAsNumber);
      const state=memory?memoryEstimate(values):estimate(values);
      tool.querySelector('[data-limit]').textContent=String(state.limit);
      if(!memory)tool.querySelector('[data-upload]').textContent=ms(state.upload);
      tool.querySelector('[data-summary]').textContent=state.summary+(state.network||'');
      bars.forEach((el,i)=>{
        const value=state.times[i];
        const pass=value<=state.limit+1e-9;
        el.dataset.pass=String(pass);
        el.querySelector('output').textContent=memory?gb(value)+' GB':ms(value)+' ms';
        el.querySelector('.verdict').textContent=memory?(pass?'可容纳':'超额'):(pass?'按时':'超时');
        el.style.setProperty('--fill',(100*value/state.scale)+'%');
        el.style.setProperty('--mark',(100*state.limit/state.scale)+'%');
      });
      for(const button of presets) {
        const active=memory?Number(button.dataset.sizeB)===values[0]:button.dataset.network===[values[1],values[6]].join(',');
        button.setAttribute('aria-pressed',String(active));
      }
    };
    for(const el of fields)el.addEventListener('input',render);
    for(const button of presets)button.onclick=()=>{
      if(memory)fields[0].value=button.dataset.sizeB;
      else [fields[1].value,fields[6].value]=button.dataset.network.split(',');
      render();
    };
    tool.querySelector('.revert').onclick=()=>{
      for(const el of fields)el.value=el.defaultValue;
      render();
    };
    render();
    const go=()=>{
      if(location.hash==='#'+tool.id){
        tool.open=true;
        requestAnimationFrame(()=>tool.scrollIntoView({block:'start',behavior:'instant'}));
      }
    };
    window.addEventListener('hashchange',go);
    for(const a of document.querySelectorAll('a[href="#'+tool.id+'"]'))a.addEventListener('click',()=>{tool.open=true});
    go();
  }
}

import {icon} from './icons.js';

// Both 3D pages share this navigation. Only the destination of the model switch changes.
export function modelNav(id){
  const large=id===550;
  const root=large?'../':'';
  const target=large?'../':'550/';
  const other=large?280:550;
  const modes=[['exploded','layers','爆炸视图'],['assembled','box','装配视图'],['catalog','grid','部件图鉴']];
  const header=document.querySelector('.model-nav');
  header.innerHTML=`<a class="model-logo" href="${root}#overview" title="回到产品概览" aria-label="Drone Explorer 产品概览"><img src="${root}assets/mark.svg?v=3" width="36" height="36" alt=""><span>Drone Explorer</span></a>
  <nav aria-label="展示方式">
    ${modes.map(([key,art,title])=>`<button type="button" data-mode="${key}" aria-pressed="${key==='exploded'}">${icon(art)}${title}</button>`).join('')}
  </nav>
  <div class="model-actions">
    <a id="model-switch" href="${target}#exploded" aria-label="切换到 Explorer ${other}"><span>Explorer </span>${other}${icon('external')}</a>
    <a href="${root}topics/" aria-label="技术专题">${icon('book')}<span>技术专题</span></a>
    <button type="button" id="help" aria-label="操作指南" aria-haspopup="dialog">${icon('help')}<span>操作指南</span></button>
    <a href="https://github.com/Stone1282/drone-explorer" target="_blank" rel="noopener" aria-label="GitHub 仓库">${icon('github')}</a>
  </div>`;
  const alternate=header.querySelector('#model-switch');
  const buttons=header.querySelectorAll('[data-mode]');
  return (mode,percent=0)=>{
    const part=mode==='exploded'&&percent>0&&percent<100?'?split='+Math.round(percent):'';
    alternate.href=target+part+'#'+mode;
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  };
}

export function initialSplit(fallback){
  const q=new URLSearchParams(location.search).get('split');
  if(!location.hash.endsWith('exploded')||!q||!/^\d{1,2}$/.test(q))return fallback;
  return Number(q)||fallback;
}

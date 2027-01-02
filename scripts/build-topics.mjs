import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {topics,groups} from './library.mjs';
import {illustration} from './plates.mjs';
import {icon} from '../src/icons.js';
import {shell,esc} from './page.mjs';
import {courses} from './curricula.mjs';
import {research} from './research.mjs';
import {applications} from './applications.mjs';

const root='topics', drawings='assets/diagrams';
const n=v=>String(v).padStart(2,'0');
const num=t=>n(topics.indexOf(t)+1);
const byId=Object.fromEntries(topics.map(t=>[t.id,t]));
const picture=t=>t.media?'assets/film/'+t.media+'.webp?v=3':drawings+'/'+t.id+'.svg';
const total=topics.length;
const aliases={'arm-flight':'自研ARM飞控 强化学习飞行控制器','foc':'自研四合一FOC控制器 直接式定推力环控制','indoor':'7-8寸 HQProp 三叶桨','brain':'规划与决策','cerebellum':'感知与控制'};
const arrow=icon('arrow'),arrowOut=icon('external');
const slug=t=>'../'+t.id+'/';
const write=(filename,text)=>writeFileSync(filename,text.trim().replace(/[ \t]+$/gm,'')+'\n');
mkdirSync(root,{recursive:true});
mkdirSync(drawings,{recursive:true});
if(total!==25||Object.keys(byId).length!==total)throw Error('Expected 25 unique topics');
for(const t of topics) {
  if(t.links.some(id=>!byId[id])||t.blocks.length!==3||t.flow.length!==4||t.choices.length<2)throw Error(t.id);
  if(t.media){
    if(!existsSync('assets/film/'+t.media+'.webp'))throw Error(t.media);
  }else write(drawings+'/'+t.id+'.svg',illustration(t.id,esc(t.title)));
}
function card(t) {
 const label=esc(t.title)
   .replace('——','<span class="dash">——</span><wbr>')
   .replace(/(张量计算平台|强化学习飞控|FOC 电调|智能电池|与数据链系统|遥控与上位机|与教学模拟器)$/, '<span class="term">$1</span>');
 return `<a data-category="${t.group.id}" class="tile${t.media?' video-tile':''}" href="./${t.id}/" data-text="${esc(t.group.name+' '+t.title+' '+t.english+' '+t.intro+' '+t.flow.join(' ')+' '+(aliases[t.id]||''))}">
  <div class="tile-graphic"><img src="../${picture(t)}" alt="" loading="${topics.indexOf(t)<6?'eager':'lazy'}"><span>${num(t)}</span></div>
  <div class="tile-text"><h3>${label}</h3>${arrowOut}</div>
</a>`;
}

function section(group){
 const {id,name,ids}=group;
 return `<section class="topic-group" data-group="${id}" aria-labelledby="heading-${id}">
    <h2 id="heading-${id}">${name}<span>${ids.length} 篇</span></h2>
    <div class="grid" data-size="${ids.length}">${ids.map(key=>card(byId[key])).join('\n')}</div>
  </section>`;
}

write(root+'/index.html',shell(`<main class="wrap directory" id="top">
  <div class="directory-head">
    <div><p class="eyebrow">Explorer Technology</p><h1>技术专题</h1></div>
    <label class="search">${icon('zoom').replace(/M6\.7 10h6\.6M10 6\.7v6\.6/g,'')}<input type="search" aria-label="搜索技术专题" placeholder="搜索 ${total} 个专题" autocomplete="off"></label>
  </div>
  <div class="filter-row">
    <div class="filter" role="group" aria-label="筛选专题">
    <button data-filter="all" aria-pressed="true">全部</button>
    ${groups.map(g=>`<button data-filter="${g.id}" aria-pressed="false">${g.name}</button>`).join('')}
    </div>
    <output class="count" aria-live="polite">共 ${total} 篇</output>
  </div>
  ${groups.map(section).join('\n  ')}
  <div class="empty" hidden>匹配到 0 篇专题 <button>清除筛选</button></div>
</main>`));

function cover(t) {
 const cover='../../'+picture(t);
 if(!t.media)return `<figure class="drawing"><img src="${cover}" alt="${t.title}原理示意"></figure>`;
 return `<figure class="feature"><video src="../../assets/film/${t.media}.mp4?v=3" poster="${cover}" muted playsinline loop preload="metadata" aria-label="${t.title}三维特写"></video><button id="motion" aria-label="暂停特写"><span>${icon('pause')}</span><span hidden>${icon('play')}</span></button></figure>`;
}
function experiment(t) {
 const highlights=t.id==='foc'?[
 'M12 106 C60 106 78 87 111 59 S178 38 230 37 S316 38 348 38',
 'M12 47 C64 31 88 39 123 37 S198 38 243 37 S318 37 348 37',
 'M12 106 C53 106 66 77 110 70 S205 68 241 68 L348 68'
 ]:null;
 return `<aside class="example">
  <div class="eyebrow">情境推演</div>
  <h2>${t.question}</h2>
  <div class="choices" role="group" aria-label="切换情境">${t.choices.map(([a],i)=>`<button data-case="${i}" aria-pressed="${!i}">${a}</button>`).join('')}</div>
  <div aria-live="polite">
  ${t.choices.map(([,b,c],i)=>`<section class="result"${i?' hidden':''}>
  ${highlights?`<svg viewBox="0 0 360 134" aria-label="恒定目标与推力反馈的趋势示意" role="img">
    <path d="M12 14V116H348 M12 76H348" stroke="#444951" fill="none"/><path d="M12 37H348" stroke="#a0bed4" stroke-width="1.5" stroke-dasharray="6 6"/>
    <path class="trend" d="${highlights[i]}" stroke="#ff793c" stroke-width="3" fill="none"/><text x="12" y="26" fill="#b4cede" font-size="12">目标推力</text><text x="348" y="106" text-anchor="end" fill="#ff935b" font-size="12">反馈趋势</text></svg><small>推力反馈原理示意</small>`:''}
    <h3>${b}</h3><p>${c}</p>${t.id==='outdoor'?`<a class="jump" href="../../550/#M${i+1}-RTK-pod">查看该载荷的 3D 特写 ${arrow}</a>`:''}
  </section>`).join('')}
  </div>
</aside>`;
}
function pathways(t) {
 const related=[['课程体系','courses',courses],['科研方向','research',research],['行业应用','applications',applications]];
 const links=related.map(([label,folder,entries])=>{
   const matches=entries.filter(v=>v.refs.includes(t.id));
   const entry=matches.sort((a,b)=>a.refs.indexOf(t.id)-b.refs.indexOf(t.id))[0];
   if(!entry)return '';
   return `<a href="../../${folder}/${entry.id}/"><small>${label}</small><span>${entry.title}</span>${arrowOut}</a>`;
 });
 return `<nav class="path-links" aria-label="课程、课题与应用">${links.join('')}</nav>`;
}
function replayLinks(t) {
 if(!['simulator','tensor','indoor'].includes(t.id))return '';
 const visits={
  simulator:[['courses/integration','窄门装调实训'],['research/time-alignment','三维模型时空对齐'],['applications/inventory','货架盘点']],
  tensor:[['courses/edge-intelligence','仪表识别调度'],['research/inference-scheduling','多模态推理实验'],['applications/plant-meters','泵房仪表巡读']],
  indoor:[['courses/learning-control','连续窄门实训'],['research/indoor-fusion','神经地图定位实验'],['applications/bridges','箱梁构件复查']]
 };
 return `<section class="more sample-scenes"><h2>在浏览器里预演</h2><p>打开预设场景，点选关键帧，在同一时刻切换基础配置与 Explorer 方案。</p>
   <div>${visits[t.id].map(([target,name])=>`<a href="../../${target}/#replay"><small>${icon('play')}</small><span>${name}</span>${arrowOut}</a>`).join('')}</div>
 </section>`;
}
function article(t) {
 const next=topics[(topics.indexOf(t)+1)%total];
 const prev=topics[(topics.indexOf(t)+total-1)%total];
 const title=t.title.replace('——','<br>').replace(' · ','<br>');
 return `<main class="wrap topic" id="top">
  <div class="crumb"><a href="../">${icon('left')}全部专题</a><span>/</span><a href="../?group=${t.group.id}">${t.group.name}</a><span>/</span><b>${num(t)}</b></div>
  <article>
    <div class="cover">
      <div class="copy">
        <p class="eyebrow">${t.english}</p>
        <h1${t.title.length>10&&!title.includes('<br>')?' class="long"':''}>${title}</h1>
        <p class="lead">${t.intro}</p>
        ${t.id==='outdoor'?`<a class="primary" href="../../550/">${icon('box')} 进入 550 三维选装 ${arrow}</a>`:t.part?`<a class="primary" href="../../#${t.part}">${icon('box')} 查看三维部件 ${arrow}</a>`:`<a class="jump" href="#principles">阅读原理 ${arrow}</a>`}
      </div>
      ${cover(t)}
    </div>
    <ol class="process" aria-label="工作流程">${t.flow.map((p,i)=>`<li><b>0${i+1}</b>${p}${i===3?'':arrow}</li>`).join('')}</ol>
    <div id="principles" class="body-grid">
      <div class="prose">
        ${t.blocks.map(([h,p],i)=>`<section><h2>${h}</h2><p>${p}</p></section>`).join('\n')}
        ${t.ref?`<a class="ref" href="${t.ref[1]}" target="_blank" rel="noopener">${t.ref[0]} ${arrowOut}</a>`:''}
      </div>
      ${experiment(t)}
    </div>
  </article>
  ${t.id==='tensor'?`<section class="more sample-scenes"><h2>机载算力怎么选</h2><p>替换示例参数，对照单轮任务时限、权重占用与多任务负载。</p>
   <div><a href="../../research/inference-scheduling/#compute">比较三种推理路径 ${arrowOut}</a><a href="../../research/inference-scheduling/#memory">估算模型内存 ${arrowOut}</a><a href="../../courses/edge-intelligence/">机载大模型部署课程 ${arrowOut}</a></div></section>`:''}
  ${replayLinks(t)}
  <section class="more"><h2>相关专题</h2><div>${t.links.map(id=>byId[id]).map(v=>`<a href="${slug(v)}"><small>${num(v)}</small><span>${v.title}</span>${arrowOut}</a>`).join('')}</div></section>
  ${pathways(t)}
  <nav class="paging" aria-label="连续阅读"><a href="${slug(prev)}">${icon('left')} 上一篇</a><a href="../">全部专题</a><a href="${slug(next)}">下一篇 ${icon('right')}</a></nav>
</main>`;
}
for(const t of topics) {
  const folder=root+'/'+t.id;
  mkdirSync(folder,{recursive:true});
  write(folder+'/index.html',shell(article(t),t));
}
console.log(total+' topics and an index generated.');

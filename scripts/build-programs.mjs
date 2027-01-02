import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {shell,esc} from './page.mjs';
import {topics,groups} from './library.mjs';
import {courses} from './curricula.mjs';
import {levels,paths} from './course-expansion.mjs';
import {research} from './research.mjs';
import {applications} from './applications.mjs';
import {illustration} from './plates.mjs';
import {missions,sensors,references} from './missions.mjs';
import {scenarios,tileCase,scenarioHeader,trial} from './comparison.mjs';
import {workloads} from './ai-workloads.mjs';
import {aiPanel,reading} from './workload-panel.mjs';
import {icon} from '../src/icons.js';

const disciplines=new Map(groups.map(g=>[g.id,g.name]));
const unitCount=items=>items.reduce((n,t)=>n+t.units.length,0);
const catalogs=[
  {id:'courses',name:'课程体系',heading:'高校课程体系',english:'AI Education',art:'indoor',sample:'edge-intelligence',unit:'套',data:courses,
    intro:`${courses.length} 套课程体系，${unitCount(courses)} 门课程，其中包括 20 门经典课。在无人机实训中学习计算机视觉、机器学习和自动控制原理。`},
  {id:'research',name:'科研方向',heading:'科研方向',english:'Embodied AI Research',art:'ai-flight',sample:'inference-scheduling',unit:'项',data:research,
    intro:'飞行器能否听懂任务、记住三维世界、推演下一步？10 个研究方向探索机载高算力平台如何支撑多模态大模型与具身智能。'},
  {id:'applications',name:'行业应用',heading:'行业应用',english:'AI in the Field',art:'inventory',unit:'项',data:applications,
    intro:'把多模态大模型带到现场。10 个试点展示机载高算力平台如何同时识别目标、检索空间记忆，并在离开前决定下一张照片拍哪里。'}
];
const tech=new Map(topics.map(t=>[t.id,t]));
const catalogIds=catalogs.flatMap(s=>s.data.map(t=>t.id));
if(new Set(catalogIds).size!==catalogIds.length)throw Error('Duplicate catalog identifier');
if(courses.length!==36||unitCount(courses)!==180||new Set(courses.flatMap(t=>t.units.map(u=>u.name))).size!==180)
  throw Error('Expected 36 programmes with 180 distinct courses');
for(const group of groups)if(!paths[group.id])throw Error('Missing track: '+group.id);
const num=i=>String(i+1).padStart(2,'0');
const forward=icon('arrow'),out=icon('external');
function save(path,content){
  mkdirSync(path,{recursive:true});
  writeFileSync(path+'/index.html',content.trim().replace(/[ \t]+$/gm,'')+'\n');
}
const site=(s,t)=>'../../'+s+'/'+t.id+'/';
const topicLink=id=>`<a href="../../topics/${id}/"><span>${tech.get(id).title}</span>${out}</a>`;
const printBtn=`<button class="print-page" type="button"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" fill="none" stroke-width="1.6" aria-hidden="true"><path d="M6 8V3h12v5M5 18H2V8h20v10h-3M6 14h12v7H6zM17 11h2"/></svg>打印 / 保存 PDF</button>`;
const artFolder='assets/diagrams';
mkdirSync(artFolder,{recursive:true});
writeFileSync(artFolder+'/assembly.svg',illustration('assembly','机体装配')+'\n');
for(const k of ['ai-flight','semantics','world','multiview','neural-map','motion-ai'])writeFileSync(artFolder+'/'+k+'.svg',illustration(k,'机载智能研究')+'\n');
for(const a of applications){
  a.art=a.id;
  writeFileSync(artFolder+'/'+a.id+'.svg',illustration(a.id,esc(a.title))+'\n');
}
for(const s of catalogs) {
  if(s.id!=='courses'&&s.data.length!==10)throw Error('Check '+s.id);
  for(const [i,t] of s.data.entries()){
    t.no=num(i);
    const missionId=t.caseId||t.id;
    const profile=missions[missionId];
    if(!profile||!references[profile.ref])throw Error('Missing comparison: '+t.id);
    const general=s.id==='research'&&!profile.tight;
    t.mission={...profile,kind:profile.tight?'狭小空间':general?'通用课题':'拓展场景'};
    t.workload={...workloads[missionId],...t.compute};
    if(t.compute){
      t.mission.question=t.question;
      t.mission.edge='并行处理“'+t.compute.first+'”与“'+t.compute.second+'”两项任务，合并两路结果，'+t.compute.result+'。';
      t.mission.outcome=t.compute.result+'，提交'+t.units.at(-1).work+'。';
    }
    if(t.workload.inputs?.length!==8)throw Error('Missing workload: '+t.id);
    if(!profile.inputs.every(k=>tech.has(sensors[k][1])))throw Error('Unknown sensor reference: '+t.id);
    if(!t.refs.every(k=>tech.has(k)))throw Error('Unknown topic '+t.id);
    t.category??=tech.get(t.refs[0]).group.name;
    if(t.units){
      if(!disciplines.has(t.track)||!t.mission.question||t.units.length!==5||t.units.some(u=>!u.name||u.steps.length!==3||u.steps.some(step=>!step)||!u.goal||!u.work||!u.exercise||!u.comparison))throw Error('Incomplete course '+t.id);
    }else if(!courses.some(c=>t.course===c.id))throw Error('Unknown curriculum '+t.id);
  }
}
function artwork(k,alt,up,large=false,order=0){
  const video=tech.get(k)?.media;
  const path=video?'assets/film/'+video+'.webp':artFolder+'/'+k+'.svg';
  if(!existsSync(path))throw Error('Missing artwork '+path);
  if(large&&!video)return `<figure class="visual vector">${illustration(k,esc(alt))}</figure>`;
  return `<figure class="visual ${video?'photo':'vector'}"><img src="${up}${path}" loading="${order<4?'eager':'lazy'}" alt="${esc(alt)}">${large&&video?`<video data-tour muted loop playsinline preload="none" poster="${up}${path}" data-source="${up}assets/film/${video}.mp4" aria-label="${esc(alt)}"></video><button class="motion-control" type="button" aria-label="播放特写"><span>${icon('play')}</span><span hidden>${icon('pause')}</span></button>`:''}</figure>`;
}
function filters(s){
 const choices=s.id==='research'?groups.map(g=>g.name):[...new Set(s.data.map(t=>t.category))];
 return `<div class="catalog-tools">
  <div class="filter" aria-label="按${s.id==='courses'?'层次':'类别'}筛选" role="group">
    ${['全部',...choices].map((name,i)=>`<button type="button" data-key="${i?name:''}" aria-pressed="${!i}">${name}</button>`).join('')}
  </div>
  ${s.id==='courses'?`<label class="area-select"><select aria-label="按技术方向筛选"><option value="">全部技术方向</option>${groups.map(g=>`<option value="${g.id}">${g.name}</option>`).join('')}</select>${icon('chev')}</label>`:''}
  <label class="search">${icon('zoom').replace(/M6\.7 10h6\.6M10 6\.7v6\.6/g,'')}<input type="search" aria-label="搜索${s.name}" placeholder="搜索${s.id==='courses'?'课程或专业':s.name}" autocomplete="off"></label>
 </div>`;
}
const coverArt={'active-view':'multiview','inference-scheduling':'tensor','policy-latency':'motion-ai','time-alignment':'ai-flight','indoor-fusion':'neural-map','link-scheduling':'semantics','sim-transfer':'world'};
function tile(s,t,i) {
  const href='./'+t.id+'/';
  const m=t.mission;
  const match=['AI 人工智能 机载高算力平台',t.workload.model,t.workload.why,t.paper?.[1],t.workload.first,t.workload.second,t.workload.result,m.kind,m.place,m.sense,m.edge,m.gap,references[m.ref].label,...m.inputs.map(k=>sensors[k][0]),references[m.ref].short,'模拟器 机载高算力',t.title,t.category,t.subject,t.operator,t.lead,...t.refs.map(k=>tech.get(k).title),disciplines.get(t.track),...(t.units||[]).flatMap(lessonTerms)].join(' ');
  const more=t.units?`<ul class="subject-list">${t.units.map((u,j)=>`<li><a${u.classic?' class="classic-unit"':''} href="${href}#course-${j+1}">${u.name}</a></li>`).join('')}</ul>`:`<p>${t.lead}</p>`;
  return `<article class="entry" data-tight="${m.tight}" data-category="${esc(t.category)}"${t.units?` data-track="${t.track}" data-code="${t.id}" data-lessons="${t.units.length}"`:''} data-search="${esc(match)}">
    <a class="art-link" href="${href}" aria-label="${t.title}" tabindex="-1">${artwork(t.id==='integration'?'assembly':(coverArt[t.id]||t.art),'','../',false,i)}</a>
    <div class="entry-copy">
      <div class="entry-tag"><span>${t.no}</span>${t.operator||t.category}${t.units?`<i></i>${disciplines.get(t.track)}`:''}</div>
      <h2><a href="${href}">${t.title}</a></h2>
      <div class="model-tag">${t.workload.model}</div>
      ${tileCase(m)}
      ${more}
      <div class="case-actions"><a class="entry-action" href="${href}" aria-label="查看${t.title}">${t.units?'查看 5 门课程大纲':s.id==='research'?'查看研究设计':'查看试点方案'} ${forward}</a>
        <a class="case-replay" href="${href}#replay" aria-label="${m.place}场景对照">${icon('play')} 场景对照</a>
      </div>
    </div>
  </article>`;
}
const classicGroups=[
  ['视觉与空间感知',['计算机视觉','数字图像处理','模式识别','多传感器信息融合','摄影测量学']],
  ['人工智能与机器学习',['人工智能导论','机器学习','深度学习','自然语言处理','强化学习']],
  ['计算机与信号处理',['Python 程序设计','数据结构与算法','计算机网络','嵌入式系统','数字信号处理']],
  ['机器人与控制',['传感器原理与应用','机器人学基础','自动控制原理','系统辨识','电机学']]
];
const classics=new Map();
for(const t of courses)t.units.forEach((u,i)=>{
  if(!u.classic)return;
  const {lab,terms,example}=u.classic;
  if(!lab||!terms||!example)throw Error('Incomplete classic course '+u.name);
  classics.set(u.name,{t,u,href:`./${t.id}/#course-${i+1}`});
});
const classicNames=classicGroups.flatMap(([,names])=>names);
if(classics.size!==20||classicNames.length!==classics.size||new Set(classicNames).size!==classics.size||classicNames.some(key=>!classics.has(key)))
  throw Error('Check classic course links');
const lessonTerms=u=>[u.name,u.classic?.lab,u.classic?.terms,u.goal,...u.steps];
function classicIndex(){
  return `<div class="classic-index" hidden role="region" aria-label="经典课程">
    ${classicGroups.map(([group,names],i)=>`<section class="classic-group">
      <h2><small>${num(i)}</small>${group}</h2>
      ${names.map(name=>{
        const {t,u,href}=classics.get(name);
        const match=[...lessonTerms(u),t.title,t.category,t.subject,t.mission.place,disciplines.get(t.track),group].join(' ');
        return `<a href="${href}" data-code="${t.id}" data-category="${t.category}" data-track="${t.track}" data-tight="${t.mission.tight}" data-search="${esc(match)}">
          <strong>${name}</strong>${out}<span>${t.category} · ${u.classic.lab}</span>
        </a>`;
      }).join('')}
    </section>`).join('')}
  </div>`;
}
function summary(s){
  if(s.id!=='courses')return s.intro;
  return s.intro.replace(/计算机视觉|机器学习|自动控制原理/g,name=>`<a class="classic-direct" href="${classics.get(name).href}">${name}</a>`);
}
function courseMap(){
  const lookup=new Map(courses.map(t=>[t.id,t]));
  const cell=id=>{
    const c=lookup.get(id);
    return `<a data-programme="${id}" href="./${id}/"><small>${c.no}</small><span>${c.title}</span>${out}</a>`;
  };
  return `<div class="course-map" role="region" hidden aria-label="课程地图">
   <div class="map-head"><span>技术方向</span>${levels.map(label=>`<span data-level="${label}">${label}</span>`).join('')}</div>
   ${groups.map((g,k)=>`<section class="map-row" data-map-group="${g.id}"><h2><small>${num(k)}</small>${g.name}</h2>
    ${paths[g.id].map((ids,i)=>`<div class="map-cell"><b>${levels[i]}</b>${ids.map(cell).join('')}</div>`).join('')}
   </section>`).join('')}
  </div>`;
}
function indexPage(s){
 const sample=s.sample?s.data.find(t=>t.id===s.sample):s.data[0];
 return `<main id="top" class="wrap program-index ${s.id}">
   <div class="hero-band">
    <div class="hero-intro"><p class="eyebrow">${s.english}</p><h1>${s.heading}</h1><p class="summary">${summary(s)}</p>
      <div class="ai-actions"><a class="sample-link" href="./${sample.id}/#compute">${icon('layers')} 推理时延测算</a>
        <a class="sample-link" href="./${sample.id}/#memory">${icon('grid')} 模型内存测算</a>
        <a class="sample-link" href="./${sample.id}/#replay">${icon('play')} 体验场景回放</a></div></div>
    ${artwork(s.art,s.heading,'../',true)}
   </div>
   ${filters(s)}
   ${scenarios(s)}
   <div class="quantity"><output aria-live="polite" data-unit="${s.unit}">共 ${s.data.length} ${s.unit}${s.id==='courses'?` · ${unitCount(s.data)} 门课程`:''}</output><i></i>
     ${s.id==='courses'?`<div class="view-switch" role="group" aria-label="课程视图"><button type="button" data-view="list" aria-pressed="true">${icon('book')}课程目录</button><button type="button" data-view="classic" aria-pressed="false">${icon('layers')}经典课程</button><button type="button" data-view="map" aria-pressed="false">${icon('grid')}课程地图</button></div>`:''}
   </div>
   ${s.id==='courses'?classicIndex()+courseMap():''}
   <div class="entries">${s.data.map((t,i)=>tile(s,t,i)).join('\n')}</div>
   <div class="empty" hidden>匹配到 0 项 <button type="button">清除筛选</button></div>
 </main>`;
}
function syllabus(t) {
 return `<section class="syllabus" id="syllabus">
   <p class="teaching">${t.mission.lead}</p><div class="outline-header"><h2>课程目录与大纲</h2><button id="expand" type="button">全部展开 ${icon('chev')}</button></div>
   ${t.units.map((u,i)=>`<details class="outline" id="course-${i+1}"${i===0?' open':''}>
    <summary><span class="ordinal">${num(i)}</span><h3>${u.name}</h3>${icon('chev')}</summary>
    <div class="lesson">${u.classic?`
      <div class="lesson-context"><a href="../?view=classic">经典课程 ${out}</a><span>${u.classic.lab}</span></div>`:''}
      <h4>学习目标</h4><p>${u.goal}</p>
      <h4>主要内容</h4><ol>${u.steps.map(step=>`<li>${step}</li>`).join('')}</ol>${u.classic?`
      <h4>课堂示例</h4><p class="worked-example">${u.classic.example}</p>`:''}
      <h4>实践成果</h4><p>${u.work}</p>
      <h4>场景实训</h4><p>${u.exercise} <a class="to-replay" href="#replay">回放场景 ${icon('arrow')}</a></p>
      <h4>配置对照</h4><p><b>${references[t.mission.ref].short}</b> · ${u.comparison}</p>
      <a class="lesson-link" href="#course-${i+1}">本门课链接 ${out}</a>
    </div>
   </details>`).join('\n')}
 </section>`;
}
function panel(title,body){
 return `<section class="brief"><h2>${title}</h2><p>${body}</p></section>`;
}
function studyBody(t){
 return `<div class="prose plan">${panel('实验对照组',t.baseline)}${panel('实验设计',t.method)}
  <section class="brief"><h2>评价指标</h2><dl>${t.measures.map(([name,desc])=>`<div><dt>${name}</dt><dd>${desc}</dd></div>`).join('')}</dl></section></div>`;
}
function workflow(t){
 return `<div class="prose plan">${panel('现场准备',t.inputs)}<section class="brief"><h2>作业流程</h2>
   <ol class="workflow">${t.steps.map(([name,text],i)=>`<li><span class="ordinal">${num(i)}</span><div><h3>${name}</h3><p>${text}</p></div></li>`).join('')}</ol></section>
   <section class="brief"><h2>试点评价指标</h2><ul class="indicators">${t.metrics.map(m=>`<li>${m}</li>`).join('')}</ul></section></div>`;
}
function sidebar(t){
 const course=courses.find(c=>c.id===t.course);
 return `<aside class="links-panel">
    <section class="deliverable"><h2 class="eyebrow">${t.units?'综合实践':t.measures?'预期研究成果':'交付成果'}</h2><p>${t.project||t.output}</p></section>
    <section class="reading"><h2>相关技术专题</h2>${[...new Set([...t.refs,'tensor','simulator'])].map(topicLink).join('')}</section>
    ${reading(t.paper)}
    ${course?`<section class="reading"><h2>对应课程体系</h2><a href="${site('courses',course)}">${course.title}${out}</a></section>`:''}
 </aside>`;
}
function connections(s,t){
  const related=catalogs.filter(other=>other.id!=='courses').flatMap(other=>other.data.filter(v=>v.course===t.caseId||v.id===t.caseId).map(v=>[other,v]));
  if(s.id!=='courses'||!related.length)return '';
  return `<section class="more"><h2>相关课题与应用</h2><div>${related.map(([other,v])=>`<a href="${site(other.id,v)}"><small>${other.name}</small><span>${v.title}</span>${out}</a>`).join('')}</div></section>`;
}
function item(s,t,i){
 const action=t.units?'查看课程大纲':t.measures?'查看研究设计':'查看作业流程';
 const content=t.units?syllabus(t):t.measures?studyBody(t):workflow(t);
 const prev=s.data[(i+s.data.length-1)%s.data.length],next=s.data[(i+1)%s.data.length];
 return `<main id="top" class="wrap program">
   <nav class="crumb" aria-label="当前位置"><a href="../">${icon('left')}${s.name}</a><span>/</span><a href="../?type=${encodeURIComponent(t.category)}">${t.category}</a><span>/</span>${t.units?`<a class="track-link" href="../?track=${t.track}&amp;view=map">${disciplines.get(t.track)}</a><span>/</span>`:''}<b>${t.no}</b></nav>
   <article>
    <div class="hero-band">
      <div class="hero-intro">
        <p class="eyebrow">${t.subject||t.operator||t.workload.model}</p>
        <h1>${t.title}</h1><p class="summary">${t.lead}</p>
        ${scenarioHeader(t.mission)}
        <div class="plan-actions"><a class="primary quick-play" href="#replay">${icon('play')}一键试演</a><a class="jump" href="#compute">算力测算 ${forward}</a><a class="jump" href="#outline">${action} ${forward}</a>${printBtn}</div>
      </div>
      ${artwork(coverArt[t.id]||t.art,t.title,'../../',true)}
    </div>
    ${aiPanel(t.workload)}
    ${trial(t.mission)}
    <div class="article-plan" id="outline">${content}${sidebar(t)}</div>
   </article>
   ${t.units?`<div class="course-cross"><a href="../?view=classic">${icon('layers')}浏览经典课程</a><a href="../?view=map">${icon('grid')}查看全部课程地图</a><a href="../?view=map&amp;track=${t.track}">${disciplines.get(t.track)} · 各层次课程 ${forward}</a></div>`:''}
   ${connections(s,t)}
   <nav class="paging" aria-label="连续阅读"><a href="../${prev.id}/" title="${prev.title}">${icon('left')}${t.units?'上一套':'上一项'}</a><a href="../">全部${s.name}</a><a href="../${next.id}/" title="${next.title}">${t.units?'下一套':'下一项'} ${icon('right')}</a></nav>
 </main>`;
}
for(const s of catalogs){
  save(s.id,shell(indexPage(s),null,s.id,s.intro));
  s.data.forEach((t,i)=>save(s.id+'/'+t.id,shell(item(s,t,i),t,s.id)));
}
console.log(`${courses.length} curricula with ${unitCount(courses)} syllabi, ${research.length} research proposals and ${applications.length} industry studies generated.`);

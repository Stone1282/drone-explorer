import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {shell,esc} from './page.mjs';
import {topics,groups} from './library.mjs';
import {courses} from './curricula.mjs';
import {research} from './research.mjs';
import {applications} from './applications.mjs';
import {illustration} from './plates.mjs';
import {missions,sensors,references} from './missions.mjs';
import {scenarios,tileCase,scenarioHeader,trial} from './comparison.mjs';
import {labs} from './labs.mjs';
import {icon} from '../src/icons.js';

const catalogs=[
  {id:'courses',name:'课程体系',heading:'高校课程体系',english:'Higher education',art:'indoor',unit:'套',data:courses,
    intro:'10 套体系，50 门课程。在浏览器里重放窄门、泵房与连廊场景，观察机载 AI 如何融合雷达、双目和惯性数据。'},
  {id:'research',name:'科研方向',heading:'科研方向',english:'Research',art:'foc',sample:'inference-scheduling',unit:'项',data:research,
    intro:'7 个通用课题涵盖计算、控制、感知与仿真。3 个狭小空间课题研究遮挡补拍、连续定位和近壁推力。'},
  {id:'applications',name:'行业应用',heading:'行业应用',english:'Industry applications',art:'inventory',unit:'项',data:applications,
    intro:'10 个行业试点，8 个聚焦狭小空间。看雷达、深度相机与机载 AI 如何把货架、箱梁和暗渠里的观察变成可复查的记录。'}
];
const tech=new Map(topics.map(t=>[t.id,t]));
const catalogIds=catalogs.flatMap(s=>s.data.map(t=>t.id));
if(new Set(catalogIds).size!==30||Object.keys(missions).length!==30)throw Error('Expected one mission per case');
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
for(const a of applications){
  a.art=a.id;
  writeFileSync(artFolder+'/'+a.id+'.svg',illustration(a.id,esc(a.title))+'\n');
}
for(const s of catalogs) {
  if(s.data.length!==10||new Set(s.data.map(t=>t.id)).size!==10)throw Error('Check '+s.id);
  for(const [i,t] of s.data.entries()){
    t.no=num(i);
    const profile=missions[t.id];
    if(!profile||!references[profile.ref])throw Error('Missing comparison: '+t.id);
    const general=s.id==='research'&&!profile.tight;
    t.mission={...profile,kind:profile.tight?'狭小空间':general?'通用课题':'拓展场景'};
    t.originalLead=t.lead;
    if(!profile.inputs.every(k=>tech.has(sensors[k][1])))throw Error('Unknown sensor reference: '+t.id);
    if(s.id!=='research')t.lead=profile.lead;
    if(t.units&&labs[t.id]?.length!==t.units.length)throw Error('Check class exercises: '+t.id);
    if(!t.refs.every(k=>tech.has(k)))throw Error('Unknown topic '+t.id);
    t.category??=tech.get(t.refs[0]).group.name;
    if(t.units){
      if(t.units.length!==5||t.units.some(u=>u.steps.length!==3||!u.goal||!u.work))throw Error('Incomplete course '+t.id);
    }else if(!courses.some(c=>t.course===c.id))throw Error('Unknown curriculum '+t.id);
  }
}
function artwork(k,alt,up,large=false,order=0){
  const video=tech.get(k)?.media;
  const path=video?'assets/film/'+video+'.webp':artFolder+'/'+k+'.svg';
  if(!existsSync(path))throw Error('Missing artwork '+path);
  return `<figure class="visual ${video?'photo':'vector'}"><img src="${up}${path}" loading="${order<4?'eager':'lazy'}" alt="${esc(alt)}">${large&&video?`<video data-tour muted loop playsinline preload="none" poster="${up}${path}" data-source="${up}assets/film/${video}.mp4" aria-label="${esc(alt)}"></video><button class="motion-control" type="button" aria-label="播放特写"><span>${icon('play')}</span><span hidden>${icon('pause')}</span></button>`:''}</figure>`;
}
function filters(s){
 const choices=s.id==='research'?groups.map(g=>g.name):[...new Set(s.data.map(t=>t.category))];
 return `<div class="catalog-tools">
  <div class="filter" aria-label="按${s.id==='courses'?'层次':'类别'}筛选" role="group">
    ${['全部',...choices].map((name,i)=>`<button type="button" data-key="${i?name:''}" aria-pressed="${!i}">${name}</button>`).join('')}
  </div>
  <label class="search">${icon('zoom').replace(/M6\.7 10h6\.6M10 6\.7v6\.6/g,'')}<input type="search" aria-label="搜索${s.name}" placeholder="搜索${s.id==='courses'?'课程或专业':s.name}" autocomplete="off"></label>
 </div>`;
}
function tile(s,t,i) {
  const href='./'+t.id+'/';
  const m=t.mission;
  const match=[m.kind,m.place,m.sense,m.edge,m.gap,references[m.ref].label,...m.inputs.map(k=>sensors[k][0]),references[m.ref].short,'模拟器 机载高算力',t.title,t.category,t.subject,t.operator,t.lead,...t.refs.map(k=>tech.get(k).title),...(t.units||[]).map(u=>u.name)].join(' ');
  const more=t.units?`<ul class="subject-list">${t.units.map((u,j)=>`<li><a href="${href}#course-${j+1}">${u.name}</a></li>`).join('')}</ul>`:`<p>${t.lead}</p>`;
  return `<article class="entry" data-tight="${m.tight}" data-category="${esc(t.category)}" data-search="${esc(match)}">
    <a class="art-link" href="${href}" aria-label="${t.title}" tabindex="-1">${artwork(t.id==='integration'?'assembly':t.art,'','../',false,i)}</a>
    <div class="entry-copy">
      <div class="entry-tag"><span>${t.no}</span>${t.operator||t.category}</div>
      <h2><a href="${href}">${t.title}</a></h2>
      ${tileCase(m)}
      ${more}
      <div class="case-actions"><a class="entry-action" href="${href}" aria-label="查看${t.title}">${t.units?'查看 5 门课程大纲':s.id==='research'?'查看研究设计':'查看试点方案'} ${forward}</a>
        <a class="case-replay" href="${href}#replay" aria-label="${m.place}场景对照">${icon('play')} 场景对照</a>
      </div>
    </div>
  </article>`;
}
function indexPage(s){
 const sample=s.sample?s.data.find(t=>t.id===s.sample):s.data[0];
 return `<main id="top" class="wrap program-index ${s.id}">
   <div class="hero-band">
    <div class="hero-intro"><p class="eyebrow">${s.english}</p><h1>${s.heading}</h1><p class="summary">${s.intro}</p>
      <a class="sample-link" href="./${sample.id}/#replay">${icon('play')} 体验${sample.mission.place}预演 ${forward}</a></div>
    ${artwork(s.art,s.heading,'../',true)}
   </div>
   ${filters(s)}
   ${scenarios(s)}
   <div class="quantity"><output aria-live="polite" data-unit="${s.unit}">共 10 ${s.unit}</output><i></i></div>
   <div class="entries">${s.data.map((t,i)=>tile(s,t,i)).join('\n')}</div>
   <div class="empty" hidden>匹配到 0 项 <button type="button">清除筛选</button></div>
 </main>`;
}
function syllabus(t) {
 return `<section class="syllabus" id="syllabus">
   <p class="teaching">${t.originalLead}</p><div class="outline-header"><h2>课程目录与大纲</h2><button id="expand" type="button">全部展开 ${icon('chev')}</button></div>
   ${t.units.map((u,i)=>`<details class="outline" id="course-${i+1}"${i===0?' open':''}>
    <summary><span class="ordinal">${num(i)}</span><h3>${u.name}</h3>${icon('chev')}</summary>
    <div class="lesson">
      <h4>学习目标</h4><p>${u.goal}</p>
      <h4>主要内容</h4><ol>${u.steps.map(step=>`<li>${step}</li>`).join('')}</ol>
      <h4>实践成果</h4><p>${u.work}</p>
      <h4>场景实训</h4><p>${labs[t.id][i][0]} <a class="to-replay" href="#replay">回放场景 ${icon('arrow')}</a></p>
      <h4>配置对照</h4><p><b>${references[t.mission.ref].short}</b> · ${labs[t.id][i][1]}</p>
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
    ${course?`<section class="reading"><h2>对应课程体系</h2><a href="${site('courses',course)}">${course.title}${out}</a></section>`:''}
 </aside>`;
}
function connections(s,t){
  const related=catalogs.flatMap(other=>other.data.filter(v=>v.course===t.id).map(v=>[other,v]));
  if(s.id!=='courses'||!related.length)return '';
  return `<section class="more"><h2>相关课题与应用</h2><div>${related.map(([other,v])=>`<a href="${site(other.id,v)}"><small>${other.name}</small><span>${v.title}</span>${out}</a>`).join('')}</div></section>`;
}
function item(s,t,i){
 const action=t.units?'查看课程大纲':t.measures?'查看研究设计':'查看作业流程';
 const content=t.units?syllabus(t):t.measures?studyBody(t):workflow(t);
 const prev=s.data[(i+s.data.length-1)%s.data.length],next=s.data[(i+1)%s.data.length];
 return `<main id="top" class="wrap program">
   <nav class="crumb" aria-label="当前位置"><a href="../">${icon('left')}${s.name}</a><span>/</span><a href="../?type=${encodeURIComponent(t.category)}">${t.category}</a><span>/</span><b>${t.no}</b></nav>
   <article>
    <div class="hero-band">
      <div class="hero-intro">
        <p class="eyebrow">${t.subject||t.operator||s.english}</p>
        <h1>${t.title}</h1><p class="summary">${t.lead}</p>
        ${scenarioHeader(t.mission)}
        <div class="plan-actions"><a class="primary quick-play" href="#replay">${icon('play')}一键试演</a><a class="jump" href="#outline">${action} ${forward}</a>${printBtn}</div>
      </div>
      ${artwork(t.art,t.title,'../../',true)}
    </div>
    ${trial(t.mission)}
    <div class="article-plan" id="outline">${content}${sidebar(t)}</div>
   </article>
   ${connections(s,t)}
   <nav class="paging" aria-label="连续阅读"><a href="../${prev.id}/" title="${prev.title}">${icon('left')}${t.units?'上一套':'上一项'}</a><a href="../">全部${s.name}</a><a href="../${next.id}/" title="${next.title}">${t.units?'下一套':'下一项'} ${icon('right')}</a></nav>
 </main>`;
}
for(const s of catalogs){
  save(s.id,shell(indexPage(s),null,s.id,s.intro));
  s.data.forEach((t,i)=>save(s.id+'/'+t.id,shell(item(s,t,i),t,s.id)));
}
console.log('10 curricula with 50 syllabi, 10 research proposals and 10 application studies generated.');

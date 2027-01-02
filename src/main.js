import {modelNav,initialSplit} from './model-nav.js';
import {Viewer} from './viewer.js';
import {setupCinema} from './cinema.js';
import {parts, findPart} from './parts.js';
import {icon, setupIcons} from './icons.js';
const $=id=>document.getElementById(id);
const $$=s=>[...document.querySelectorAll(s)];
const press=(btn,value)=>btn.setAttribute('aria-pressed',String(value));
const attr=(btn,title)=>{btn.setAttribute('aria-label',title);btn.title=title};
let cinema,starting=false,viewer,ready=false,fallback=false,focused=null,category='全部',view='exploded',progress=100;
let preview=null;
let animation=0, direction=-1,returnTo='exploded',fromList=false;
const updateNav=modelNav(280);
setupIcons();

function guide(){$('guide').showModal()}
$('help').onclick=guide;
$('close').onclick=()=>$('guide').close();
$('guide').onclick=e=>{if(e.target===$('guide')) {
  const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('guide').close();
}};
function navigate(id){
  if(location.hash!=='#'+id||location.search.includes('split=')){
    const url=new URL(location.href);url.searchParams.delete('split');url.hash=id;
    history.pushState(null,'',url);
  }
  changeView(id);
}
function changeView(id){
  const home=id==='overview'||!id;
  const sectionChange=home?$('overview').hidden||scrollY>innerHeight*1.2:!$('teardown').classList.contains('in-view');
  const boundary=sectionChange||view==='catalog'||id==='catalog'||!!focused||!!findPart(id);
  if(boundary&&window.ExplorerMotion)window.ExplorerMotion.swap(()=>visit(),home||id==='catalog'&&!!focused);
  else visit();
}
function visit(first=false) {
  const home=!location.hash||location.hash==='#overview';
  if(home){
    stopPlay();stopOrbit();cinema.showOverview();
    if(view!=='exploded'&& (ready||fallback))route(true);
    return;
  }
  cinema.showViewer();
  route(first);
}
function stopOrbit(){
  if(viewer)viewer.auto=false;
  press($('rotate'),false);
  attr($('rotate'),'自动旋转');
}
function stopPlay(){
  cancelAnimationFrame(animation);animation=0;
  $('play').innerHTML=icon('play');attr($('play'),'播放装拆动画');
}
function update(n) {
  progress=Math.min(100,Math.max(0,n));const percent=Math.round(progress)+'%';
  $('amount').value=Math.round(progress);$('amount').style.setProperty('--progress',percent);
  $('value').value=percent;
  if(ready){viewer.t=progress/100;viewer.redraw()}
  if(progress>=100)direction=-1;
  if(progress<=0)direction=1;
  if(!focused&&view!=='catalog')updateNav(percent==='0%'?'assembled':'exploded',Math.round(progress));
}
function playback() {
  if(!ready||focused||view==='catalog')return;
  if(animation){stopPlay();return}
  let prev=performance.now(),legs=progress>0&&direction<0?2:1;
  $('play').innerHTML=icon('pause');attr($('play'),'暂停装拆动画');
  function tick(time) {
    const dt=Math.min(100,time-prev);
    prev=time;
    update(progress+direction*dt*.038);
    if(progress===0||progress===100) {
      if(!--legs){stopPlay();return}
    }
    animation=requestAnimationFrame(tick);
  }
  animation=requestAnimationFrame(tick);
}
function transition(target) {
  stopPlay();
  const origin=progress;
  if(origin===target||!ready||viewer.reduced()){update(target);return}
  const start=performance.now();
  function tick(time){
    const u=Math.max(0,Math.min(1,(time-start)/830));
    update(origin+(target-origin)*u*u*(3-2*u));
    if(u<1)animation=requestAnimationFrame(tick);
    else stopPlay();
  }
  animation=requestAnimationFrame(tick);
}
function changeAngle(key){
  $('view').querySelector('span').textContent=key==='free'?'自由视角':document.querySelector('[data-angle="'+key+'"]').textContent;
  for(const el of $$('[data-angle]'))press(el,el.dataset.angle===key);
}
function toggleViews(show){
  $('view').setAttribute('aria-expanded',String(show));$('views-list').hidden=!show;
}
function labels(on) {
  press($('tags'),on);
  if(ready){viewer.visibleLabels=on;viewer.redraw()}
  if(!on)$('detailTip').textContent='';
}
$('view').onclick=()=>toggleViews($('views-list').hidden);
document.addEventListener('click',e=>{if(!e.target.closest('.view-select'))toggleViews(false)});
$$('[data-angle]').forEach(el=>el.onclick=()=>{
  stopOrbit();if(ready){viewer.panX=viewer.panY=0;viewer.setAngle(el.dataset.angle)}
  toggleViews(false);
});
$('tags').onclick=()=>labels(!viewer?.visibleLabels);
$('play').onclick=playback;
$('amount').oninput=e=>{
  stopPlay();const value=Number(e.target.value);
  direction=value>progress?1:-1;update(value);
};
$('rotate').onclick=()=>{
  if(!ready)return;
  if(viewer.auto){stopOrbit();return}
  viewer.auto=true;press($('rotate'),true);attr($('rotate'),'停止旋转');viewer.redraw();
};
$('zoom-in').onclick=()=>viewer?.changeZoom(1.2);
$('zoom-out').onclick=()=>viewer?.changeZoom(1/1.2);
function reset(){stopOrbit();viewer?.reset();$('detailTip').textContent=''}
$('reset').onclick=reset;
$('fullscreen').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else document.body.classList.toggle('immersive');
  cinema.showViewer();
};
document.addEventListener('fullscreenchange',event=>{
  if(event.target!==document.documentElement)return;
  if(!document.fullscreenElement)cinema.showViewer();
  const btn=$('fullscreen');btn.innerHTML=icon(document.fullscreenElement?'exit':'full');
  btn.dataset.tip=document.fullscreenElement?'退出全屏':'全屏';btn.setAttribute('aria-label',btn.dataset.tip);
});
function back(){
  if(fromList){navigate('catalog');return}
  if(focused) {restore=true;navigate(returnTo)}
  else navigate('exploded');
}
$('back').onclick=back;
$$('[data-mode]').forEach(el=>el.onclick=()=>navigate(el.dataset.mode));
function renderCatalog() {
  const list=parts.filter(p=>category==='全部'||category===p.category);
  const filters=['全部',...new Set(parts.map(p=>p.category))];
  document.querySelector('.filters').innerHTML=filters.map(v=>'<button aria-pressed="'+(v===category)+'">'+v+'</button>').join('');
  $$('.filters button').forEach(b=>b.onclick=()=>{category=b.textContent;renderCatalog()});
  document.querySelector('.cards').innerHTML=list.map(p=>
    '<button class="card" data-id="'+p.id+'"><span class="card-id">'+p.number+'</span><img src="assets/parts/'+p.id+'.webp?v=3" alt=""><div class="row"><div><h3>'+p.name+'</h3><small>'+p.model+'</small></div>'+icon('arrow')+'</div></button>'
  ).join('');
  $$('.card').forEach(b=>b.onclick=()=>navigate(b.dataset.id));
}
function about(p) {
  const idx=parts.indexOf(p),sidebar=$('inspector');
  const facts=p.facts.map(([term,val])=>'<div><dt>'+term+'</dt><dd>'+val+'</dd></div>').join('');
  const note=p.note?'<p class="note">'+p.note+'</p>':'';
  const link=p.link?'<a class="external" target="_blank" rel="noopener" href="'+p.link+'">查看厂商资料 '+icon('external')+'</a>':'';
  const article=p.topic?'<a class="topic-jump" href="topics/'+p.topic+'/">'+icon('book')+' 阅读技术专题 '+icon('arrow')+'</a>':'';
  const features=p.details?'<h3>板上部件</h3><ul>'+p.details.map(d=>'<li><b>'+d[0]+'</b>'+d[1]+'</li>').join('')+'</ul>':'';
  sidebar.innerHTML='<div class="info-head"><div class="eyebrow"><b></b>'+p.category+' &nbsp; / &nbsp; '+p.number+'</div><button id="close-info" aria-label="关闭部件说明">'+icon('close')+'</button></div>'+
    '<div class="read"><h2>'+p.name+'</h2><p class="model">'+p.model+'</p><p class="desc">'+p.description+'</p>'+article+'<dl>'+facts+'</dl>'+features+note+link+'</div>'+
    '<div class="pager"><button id="prev">'+icon('left')+' 上一件</button><span>'+p.number+' / '+parts.length+'</span><button id="next">下一件 '+icon('right')+'</button></div>';
  $('close-info').onclick=back;
  $('prev').onclick=()=>navigate(parts[(idx-1+parts.length)%parts.length].id);
  $('next').onclick=()=>navigate(parts[(idx+1)%parts.length].id);
  $('back').innerHTML=icon('left')+(fromList?'返回图鉴':'返回整机');
  sidebar.scrollTop=0;
}
let restore=false;
function route(first=false){
  const hash=location.hash.slice(1);
  const part=findPart(hash);
  const catalog=hash==='catalog';
  const mode=part?'detail':catalog?'catalog':hash==='assembled'?'assembled':'exploded';
  if(!ready&&!fallback&&mode!=='catalog')return;
  stopPlay(); stopOrbit();toggleViews(false);
  const prev=view;
  if(part&&!focused) {
    fromList=prev==='catalog';
    if(!fromList)returnTo=prev;
  }
  focused=part;view=mode;
  $('catalog').hidden=!catalog;
  $('inspector').hidden=!part;
  $('stage').hidden=catalog;
  $('workspace').classList.toggle('focused',!!part);
  document.querySelector('.focus-bar').hidden=!part;
  $('tags').hidden=!!part&&!part.details;
  updateNav(part?(fromList?'catalog':returnTo):mode,progress);
  if(ready)viewer.suspended=catalog;
  if(catalog){renderCatalog();window.ExplorerMotion?.scene('gallery');return}
  if(part){about(part);window.ExplorerMotion?.scene('part')}
  else if(first||prev==='catalog'||prev==='detail')window.ExplorerMotion?.scene('viewer');
  if(ready) {
    if(prev==='detail'||part||prev==='catalog'||first) {
      viewer.setFocus(part?.id);
      labels(true);
    } else {viewer.reset()}
    if(!part) {
      if(restore)update(progress);
      else if(first||prev==='catalog')update(mode==='exploded'?(first?initialSplit(100):100):0);
      else transition(mode==='exploded'?100:0);
    }
  }else if(fallback){
    $('still').src=(part?'assets/parts/'+part.id+'.webp':(mode==='assembled'?'assets/assembled.png':'assets/exploded.png'))+'?v=3';
  }
  restore=false;
}
history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>changeView(location.hash.slice(1)));
document.addEventListener('keydown',e=>{
  if(!$('teardown').classList.contains('in-view')||$('reel').open||$('guide').open||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape') {
    if(!$('views-list').hidden)toggleViews(false);
    else if(focused||view==='catalog')back();
    return;
  }
  if(!ready||view==='catalog'||e.target.matches('input'))return;
  if(e.key===' '&&e.target.matches('button,a'))return;
  const shortcuts={' ':playback,r:reset,'+':()=>$('zoom-in').click(),'=':()=>$('zoom-in').click(),'-':()=>$('zoom-out').click(),
    ArrowUp:()=>viewer.rotate(0,.105),ArrowDown:()=>viewer.rotate(0,-.105),ArrowLeft:()=>viewer.rotate(-.105,0),ArrowRight:()=>viewer.rotate(.105,0)};
  const fn=shortcuts[e.key];if(fn){e.preventDefault();fn()}
});
function showStill() {
  ready=false;fallback=true;
  document.body.classList.add('fallback');
  $('viewport').innerHTML='<img id="still" alt="无人机结构图"><div id="warning">当前为静态预览 · 打开部件图鉴查看详情</div>';
  $('loader').hidden=true;route(true);
}
async function init() {
  if(starting)return;
  starting=true;
  try {
    viewer=new Viewer({angle:changeAngle,open:navigate,stopOrbit});
    await viewer.load();
    ready=true;route(true);previewSplit(preview);viewer.render();
    $('loader').hidden=true;
    viewer.gl.domElement.addEventListener('webglcontextlost',showStill,{once:true});
  } catch(err){console.error(err);showStill()}
}
// A natural scroll reveals the assembled aircraft first. Leave stored slider state,
// explicit part links and the user's own 3D adjustments untouched.
function previewSplit(t) {
  preview=t;
  if(!ready||view!=='exploded'||animation||focused||location.hash&&location.hash!=='#overview')return;
  const percent=progress*(t??1);
  if(Math.abs(viewer.t*100-percent)<.001)return;
  viewer.t=percent/100;
  $('amount').value=Math.round(percent);
  $('amount').style.setProperty('--progress',Math.round(percent)+'%');
  $('value').value=Math.round(percent)+'%';
  viewer.redraw();
}
cinema=setupCinema({
  unfold:previewSplit,
  open:navigate,
  onApproach:init,
  stopViewer:()=>{stopPlay();stopOrbit()}
});
if(location.hash&&location.hash!=='#overview')visit(true);

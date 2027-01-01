import {icon} from './icons.js';

const $=id=>document.getElementById(id);
const all=selector=>[...document.querySelectorAll(selector)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

// Native scrolling moves between shots. Playback within a shot remains independent.
export function setupCinema({open,stopViewer,onApproach}) {
  const section=$('overview'), pin=$('cinema'), stage=$('teardown');
  const shots=all('.shot'), captions=all('.scene-copy'), cues=all('[data-cue]');
  const reel=$('reel'), movie=$('full-film');
  const last=shots.length-1;
  const url=index=>'assets/film/'+shots[index].dataset.name;
  const progress=()=>Math.max(0,section.offsetHeight-pin.offsetHeight);
  let index=-1, inFrame=true, frozen=reduced.matches||!!navigator.connection?.saveData;
  let scrollTick=0, previouslyVisible=true, active=null;
  function load(id) {
    const video=shots[id].querySelector('video');
    if(!video.poster)video.poster=url(id)+'.webp';
    if(!video.getAttribute('src')&&!frozen)video.src=url(id)+'.mp4';
    return video;
  }
  function syncPlayback() {
    const btn=$('film-motion');
    const isPlaying=inFrame&&!frozen&&!document.hidden&&!reel.open&&!$('guide').open;
    if(active && (!isPlaying || active!==shots[index].querySelector('video'))) {
      active.pause();
      active=null;
    }
    if(isPlaying&&!active) {
      const video=load(index);
      active=video;
      video.muted=true;
      video.play().catch(e=>{
        if(e.name!=='AbortError'&&active===video){frozen=true;syncPlayback()}
      });
    }
    btn.ariaLabel=frozen?'继续运镜':'暂停运镜';
    btn.title=btn.ariaLabel;
    btn.innerHTML=icon(frozen?'play':'pause');
  }
  function switchTo(i) {
    if(i===index)return;
    index=i;
    pin.dataset.shot=shots[i].dataset.name;

    if(inFrame)load(i);
    for(let n=0;n<=last;n++){
      shots[n].classList.toggle('is-on',n===i);
      captions[n].classList.toggle('is-on',n===i);
      captions[n].inert=n!==i;
      cues[n].setAttribute('aria-pressed',String(n===i));
    }
    $('cue-count').textContent=String(i+1).padStart(2,'0');
    $('film-next').ariaLabel=i===last?'进入 3D 拆解':'下一镜';
    $('film-next').title=$('film-next').ariaLabel;
    $('film-prev').disabled=i===0;
    $('scroll-cue').ariaLabel=i===last?'进入 3D 拆解':'向下探索';
    syncPlayback();
  }
  function measure() {
    scrollTick=0;
    const top=stage.getBoundingClientRect().top;
    const position=scrollY/Math.max(1,progress());
    const visible=top>=3&&document.fullscreenElement!==document.documentElement&&!document.body.classList.contains('immersive');
    if(!visible&&inFrame){inFrame=false;syncPlayback()}
    switchTo(Math.max(0,Math.min(last,Math.round(position*(last+.33)))));
    if(visible&&!inFrame){inFrame=true;load(index);syncPlayback()}
    // Let the document finish scrolling before the canvas consumes wheel events.
    const settled=top<3;
    stage.classList.toggle('in-view',settled);
    if(top<innerHeight*1.65)onApproach();
    if(top>=innerHeight&&previouslyVisible)stopViewer();
    previouslyVisible=top<innerHeight;
  }
  function schedule(){if(!scrollTick)scrollTick=requestAnimationFrame(measure)}
  function cue(n){
    if(n>last){open('exploded');return}
    const next=Math.max(0,n);
    const y=next*progress()/(last+.33);
    if(location.hash&&location.hash!=='#overview')history.replaceState(null,'','#overview');
    window.scrollTo(0,Math.round(y));
    switchTo(next);
  }
  function showOverview() {
    window.scrollTo(0,0);
    measure();
  }
  function showViewer(){
    if(document.fullscreenElement)return;
    window.scrollTo(0,stage.offsetTop);
    measure();
  }
  $('film-motion').onclick=()=>{frozen=!frozen;syncPlayback()};
  $('film-prev').onclick=()=>cue(index-1);
  $('film-next').onclick=$('scroll-cue').onclick=()=>cue(index+1);
  $('film-help').onclick=()=>{$('guide').showModal();syncPlayback()};
  $('guide').addEventListener('close',syncPlayback);
  cues.forEach((el,i)=>el.onclick=()=>cue(i));
  $('reel-open').onclick=()=>{
    reel.showModal();
    syncPlayback();
    if(!movie.getAttribute('src'))movie.src='assets/film/explorer.mp4';
    movie.currentTime=0;
    movie.play().catch(()=>{});
  };
  $('reel-close').onclick=()=>reel.close();
  reel.addEventListener('click',e=>{if(e.target===reel)reel.close()});
  reel.addEventListener('close',()=>{movie.pause();syncPlayback()});
  reduced.addEventListener('change',()=>{frozen=reduced.matches;syncPlayback()});
  document.addEventListener('visibilitychange',syncPlayback);
  document.addEventListener('fullscreenchange',schedule);
  document.addEventListener('keydown',e=>{
    if(reel.open||$('guide').open||!inFrame||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();cue(index+(e.key==='ArrowRight'?1:-1));
    } else if(e.key===' '&&!e.target.closest('a,button,input')) {
      e.preventDefault();$('film-motion').click();
    }
  });
  // Links retain real fragment URLs for sharing individual component views.
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault();
    open(a.hash.slice(1));
  }));
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',()=>{
    if(reel.open)return;
    const atEnd=stage.classList.contains('in-view');
    if(atEnd)showViewer();
    else schedule();
  });
  inFrame=!location.hash||location.hash==='#overview';
  switchTo(inFrame?0:last);
  if(!inFrame)showViewer();else showOverview();
  return {showViewer,showOverview};
}

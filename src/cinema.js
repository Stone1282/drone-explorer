import {icon} from './icons.js';
import {filmMotion} from './film-motion.js';

const $=id=>document.getElementById(id);
const all=selector=>[...document.querySelectorAll(selector)];
const reduced=window.ExplorerMotion?.preference??matchMedia('(prefers-reduced-motion: reduce)');

// Native scrolling moves between shots. Playback within a shot remains independent.
export function setupCinema({open,stopViewer,onApproach,unfold}) {
  const section=$('overview'), pin=$('cinema'), stage=$('teardown');
  const shots=all('.shot'), captions=all('.scene-copy'), cues=all('[data-cue]');
  const reel=$('reel'), movie=$('full-film');
  const last=shots.length-1;
  const family=$('lineup'),pair=$('duo-motion'),pairButton=$('duo-pause');
  const film=pin.querySelector('.film-body'),foot=pin.querySelector('.film-foot');
  const offset=()=>pin.offsetHeight*.92;
  let paired=true;
  const url=index=>'assets/film/'+shots[index].dataset.name;
  const progress=()=>Math.max(0,section.offsetHeight-pin.offsetHeight-offset());
  // The seven thumbnails double as immediate first frames, including on slow connections.
  for(const [i,shot] of shots.entries()){
    shot.querySelector('video').poster=cues[i].querySelector('img').src;
    if(i)captions[i].style.display='none';
  }
  let index=-1, inFrame=true, frozen=reduced.matches||!!navigator.connection?.saveData;
  let scrollTick=0, previouslyVisible=true, active=null, scrollScene=-1;
  let warmTimer=0, preparing=false;
  function warmViewer(){
    preparing=true;
    onApproach();
  }
  const motion=filmMotion({pin,stage,shots,captions,family,foot,reduced:()=>reduced.matches&&frozen,unfold});
  function load(id) {
    const video=shots[id].querySelector('video');
    if(!video.getAttribute('src')&&!frozen){
      video.muted=true;
      video.src=url(id)+'.mp4?v=3';
    }
    return video;
  }
  function syncPlayback() {
    const btn=paired?pairButton:$('film-motion');
    const isPlaying=inFrame&&!frozen&&!document.hidden&&!reel.open&&!$('guide').open;
    const target=paired?pair:shots[index].querySelector('video');
    if(active && (!isPlaying || active!==target)) {
      active.pause();
      active=null;
    }
    if(isPlaying&&!active) {
      const video=paired?pair:load(index);
      if(paired&&!pair.getAttribute('src'))pair.src='assets/film/lineup.mp4?v=2';
      active=video;
      video.muted=true;
      if(video.ended)video.currentTime=0;
      video.play().catch(e=>{
        if(e.name!=='AbortError'&&active===video){frozen=true;syncPlayback()}
      });
    }
    btn.ariaLabel=(frozen?'继续':'暂停')+(paired?'双机运镜':'运镜');
    btn.title=btn.ariaLabel;
    btn.innerHTML=icon(frozen?'play':'pause');
  }
  function lineup(on){
    paired=on;
    pin.toggleAttribute('data-lineup',on);
    family.inert=!on;
    film.inert=foot.inert=on;
    $('scroll-cue').ariaLabel=on?'查看 Explorer 280 特写':index===last?'进入 3D 拆解':'向下探索';
    if(!on&&index>=0&&inFrame)load(index);
    if(index>=0)syncPlayback();
  }
  function switchTo(i) {
    if(i===index)return;
    index=i;
    pin.dataset.shot=shots[i].dataset.name;

    if(inFrame&&!paired){
      const v=load(i);
      if(v.readyState>=1 && v.currentTime>0 && !frozen)v.currentTime=0;
    }
    for(let n=0;n<=last;n++){
      shots[n].classList.toggle('is-on',n===i);
      captions[n].classList.toggle('is-on',n===i);
      captions[n].inert=n!==i;
      cues[n].setAttribute('aria-pressed',String(n===i));
    }
    const row=cues[i].parentElement;
    if(row.scrollWidth>row.clientWidth)row.scrollTo({left:cues[i].offsetLeft-(row.clientWidth-cues[i].offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'});
    $('cue-count').textContent=String(i+1).padStart(2,'0');
    $('film-next').ariaLabel=i===last?'进入 3D 拆解':'下一镜';
    $('film-next').title=$('film-next').ariaLabel;
    $('film-prev').disabled=i===0;
    $('scroll-cue').ariaLabel=i===last?'进入 3D 拆解':'向下探索';
    syncPlayback();
  }
  function measure(immediate=false) {
    scrollTick=0;
    // Explicit 3D routes own their viewport. The scroll-linked reveal only runs
    // while reaching the model naturally from the film.
    if(section.hidden){
      stage.classList.add('in-view');
      return;
    }
    const top=stage.offsetTop-scrollY;
    const h=Math.max(1,pin.offsetHeight);
    const start=offset();
    const position=scrollY<start?Math.max(-1,scrollY/Math.max(1,start)-1):
      Math.min(last+.33,(scrollY-start)*(last+.33)/Math.max(1,progress()));
    const atStart=position<-.5;
    if(paired!==atStart)lineup(atStart);
    const visible=top>=3&&document.fullscreenElement!==document.documentElement&&!document.body.classList.contains('immersive');
    if(!visible&&inFrame){inFrame=false;syncPlayback()}
    const scrollToScene=atStart?-1:Math.min(last,Math.round(position));
    if(scrollScene!==scrollToScene) {
      scrollScene=scrollToScene;
      switchTo(Math.max(0,scrollScene));
    }
    if(visible&&!inFrame){inFrame=true;if(!paired)load(index);syncPlayback()}
    // Automatic playback can be ahead of the scroll. Keep the camera moving locally
    // until the user reaches the next chapter marker.
    const at=paired||index===scrollScene?position:Math.max(0,Math.min(last+.33,index+position-scrollScene));
    motion.seek(at,top<3?1:Math.max(0,1-top/h),immediate);
    // Let the document finish scrolling before the canvas consumes wheel events.
    const settled=top<3;
    stage.classList.toggle('in-view',settled);
    // Build the model between gestures. Leave the compositor free during close-up changes.
    if(!preparing){
      clearTimeout(warmTimer);
      if(top<h*1.75)warmViewer();
      else if(top<h*3.3)warmTimer=setTimeout(warmViewer,650);
    }
    if(top>=innerHeight&&previouslyVisible)stopViewer();
    previouslyVisible=top<innerHeight;
  }
  function schedule(){if(!scrollTick)scrollTick=requestAnimationFrame(()=>measure())}
  function cue(n){
    if(n>last){open('exploded');return}
    const next=Math.max(0,n);
    const y=offset()+next*progress()/(last+.33);
    if(location.hash&&location.hash!=='#overview')history.replaceState(null,'','#overview');
    window.scrollTo(0,Math.round(y));
    scrollScene=-2;
    measure();
  }
  function showOverview() {
    const jump=section.hidden||scrollY>pin.offsetHeight*1.2;
    if(section.hidden){section.hidden=false;motion.layout()}
    window.scrollTo(0,0);
    scrollScene=-2;
    measure(jump);
    lineup(true);
  }
  function showViewer(){
    if(location.hash&&location.hash!=='#overview'){
      section.hidden=true;
      stage.classList.add('in-view');
      inFrame=false;
      syncPlayback();
      motion.seek(last,1,true);
      if(!preparing)warmViewer();
      return;
    }
    if(!document.fullscreenElement){
      window.scrollTo(0,stage.offsetTop);
      measure(true);
    }
  }
  // Advance only the visible film, never scroll the document or open a modal.
  shots.forEach((shot,i)=>{
    const v=shot.querySelector('video');
    v.addEventListener('ended',()=>{
      if(active===v && inFrame && i===index&&!frozen && scrollY<=progress()+offset()+1) {
        switchTo((i+1)%shots.length);
        motion.seek(index,0);
      }else if(active===v){v.play().catch(()=>{});}
    });
    v.addEventListener('timeupdate',()=>{
      const progress=v.duration?v.currentTime/v.duration:0;
      cues[i].style.setProperty('--played',(progress*100).toFixed(2));
    });
  });
  pairButton.onclick=$('film-motion').onclick=()=>{
    frozen=!frozen;syncPlayback();
    if(reduced.matches)motion.layout()
  };
  $('film-prev').onclick=()=>cue(index-1);
  $('film-next').onclick=$('scroll-cue').onclick=()=>cue(paired?0:index+1);
  $('film-help').onclick=()=>{$('guide').showModal();syncPlayback()};
  $('guide').addEventListener('close',syncPlayback);
  cues.forEach((el,i)=>el.onclick=()=>cue(i));
  // Only fetch the complete sound film after an explicit play request.
  const chapterBar=reel.querySelector('.film-chapters');
  const chapters=all('[data-second]');
  function activeChapter(){
    if(chapterBar.hidden)return;
    const t=movie.currentTime;
    chapters.forEach((el,i)=>{
      const on=t>=Number(el.dataset.second)&&(!chapters[i+1]||t<Number(chapters[i+1].dataset.second));
      if(on)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');
    });
  }
  function openFilm(duo){
    const path=duo?'assets/film/explorer-duo.mp4':'assets/film/explorer.mp4?v=3';
    const name=duo?'Explorer 280 与 Explorer 550 产品短片，40 秒':'Explorer 280 产品特写，28 秒，无声';
    reel.setAttribute('aria-label',name);
    movie.setAttribute('aria-label',name);
    chapterBar.hidden=!duo;
    reel.classList.toggle('with-chapters',duo);
    reel.showModal();
    syncPlayback();
    if(movie.getAttribute('src')!==path)movie.src=path;
    movie.currentTime=0;
    activeChapter();
    movie.play().catch(()=>{});
  }
  movie.addEventListener('timeupdate',activeChapter);
  movie.addEventListener('seeking',activeChapter);
  for(const el of chapters)el.onclick=()=>{
    movie.currentTime=Number(el.dataset.second);
    movie.play().catch(()=>{});
  };
  $('reel-open').onclick=()=>openFilm(false);
  $('duo-open').onclick=()=>openFilm(true);
  $('reel-close').onclick=()=>reel.close();
  reel.addEventListener('click',e=>{if(e.target===reel)reel.close()});
  reel.addEventListener('close',()=>{movie.pause();syncPlayback()});
  reduced.addEventListener('change',()=>{frozen=reduced.matches;motion.layout();syncPlayback()});
  document.addEventListener('visibilitychange',syncPlayback);
  document.addEventListener('fullscreenchange',schedule);
  document.addEventListener('keydown',e=>{
    if(reel.open||$('guide').open||!inFrame||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault();
      if(paired){if(e.key==='ArrowRight')cue(0)}
      else if(index===0&&e.key==='ArrowLeft')showOverview();
      else cue(index+(e.key==='ArrowRight'?1:-1));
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
    motion.layout();
    if(reel.open)return;
    if(section.hidden)return;
    const atEnd=stage.classList.contains('in-view');
    if(atEnd)showViewer();
    else schedule();
  });
  pin.classList.add('has-motion');
  motion.layout();
  inFrame=!location.hash||location.hash==='#overview';
  switchTo(inFrame?0:last);
  if(!inFrame)showViewer();else showOverview();
  return {showViewer,showOverview};
}

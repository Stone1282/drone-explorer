const index=document.querySelector('.program-index');
if(index) {
  const items=[...index.querySelectorAll('.entry')];
  const options=[...index.querySelectorAll('[data-key]')];
  const input=index.querySelector('input');
  const output=index.querySelector('output');
  const normalize=s=>s.toLowerCase().replace(/[\s·—-]/g,'');
  const map=index.querySelector('.course-map');
  const classic=index.querySelector('.classic-index');
  const subjects=[...index.querySelectorAll('.classic-group a')];
  const directory=index.querySelector('.entries');
  const track=index.querySelector('.area-select select');
  const switchers=[...index.querySelectorAll('[data-view]')];
  const url=new URL(location.href);
  let mode=switchers.find(b=>b.dataset.view===url.searchParams.get('view'))?.dataset.view||'list';
  if(track&&[...track.options].some(o=>o.value===url.searchParams.get('track')))track.value=url.searchParams.get('track');
  function showView(matches,count){
    if(!map)return;
    map.hidden=mode!=='map'||matches.size===0;
    directory.hidden=mode!=='list';
    if(classic)classic.hidden=mode!=='classic'||count===0;
    if(mode==='classic')for(const group of classic.children)group.hidden=!group.querySelector('a:not([hidden])');
    switchers.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===mode)));
    if(map.hidden)return;
    const levels=[...map.querySelectorAll('[data-level]')];
    const active=levels.map(h=>[...matches.values()].includes(h.dataset.level));
    map.style.setProperty('--levels',Math.max(1,active.filter(Boolean).length));
    levels.forEach((h,i)=>h.hidden=!active[i]);
    for(const row of map.querySelectorAll('.map-row')){
      row.querySelectorAll('a[data-programme]').forEach(a=>a.hidden=!matches.has(a.dataset.programme));
      row.hidden=!row.querySelector('a[data-programme]:not([hidden])');
      row.querySelectorAll('.map-cell').forEach((cell,i)=>{
        cell.hidden=!active[i];
        cell.classList.toggle('no-match',!cell.querySelector('a[data-programme]:not([hidden])'));
      });
    }
  }
  const initial=url.searchParams.get('type');
  const narrow=index.querySelector('#narrow-only');
  let confined=url.searchParams.get('space')==='tight';
  let type=options.some(b=>b.dataset.key===initial)?initial:'';
  function show(update=true){
    const q=normalize(input.value);
    for(const button of options)button.setAttribute('aria-pressed',String(type===button.dataset.key));
    narrow.setAttribute('aria-pressed',String(confined));
    let count=0,nearby=0,lessons=0;
    const matches=new Map();
    const classicMode=mode==='classic';
    const eligible=item=>(!type||type===item.dataset.category)&&(!track?.value||track.value===item.dataset.track);
    const exact=q&&subjects.find(a=>eligible(a)&&normalize(a.querySelector('strong').textContent)===q);
    for(const item of classicMode?subjects:items){
      const match=eligible(item)&&(exact?(classicMode?item===exact:item.dataset.code===exact.dataset.code):normalize(item.dataset.search).includes(q));
      const tight=item.dataset.tight==='true';
      if(match&&tight)nearby++;
      item.hidden=!match||(confined&&!tight);
      if(!item.hidden){
        count++;
        if(map&&!classicMode){matches.set(item.dataset.code,item.dataset.category);lessons+=Number(item.dataset.lessons)}
      }
    }
    narrow.querySelector('b').textContent=nearby;
    showView(matches,count);
    output.textContent='共 '+count+' '+(classicMode?'门经典课程':output.dataset.unit+(map?' · '+lessons+' 门课程':''));
    index.querySelector('.empty').hidden=count!==0;
    if(update) {
      for(const [key,value] of [['type',type],['q',input.value.trim()],['space',confined?'tight':''],['track',track?.value],['view',mode==='list'?'':mode]]) {
        if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
      }
      history.replaceState(null,'',url);
    }
  }
  options.forEach(b=>b.onclick=()=>{type=b.dataset.key;show()});
  input.value=url.searchParams.get('q')||'';
  narrow.onclick=()=>{confined=!confined;show()};
  if(track)track.onchange=()=>show();
  for(const btn of switchers)btn.onclick=()=>{mode=btn.dataset.view;show()};
  input.oninput=()=>show();
  index.querySelector('.empty button').onclick=()=>{input.value='';type='';confined=false;if(track)track.value='';show();input.focus()};
  window.addEventListener('pageshow',()=>show(false));
  show(false);
}
const courses=[...document.querySelectorAll('details.outline')];
if(courses.length) {
  const expand=document.getElementById('expand');
  const allOpen=()=>courses.every(item=>item.open);
  function indicator(){
    const open=allOpen();
    expand.firstChild.textContent=open?'全部收起 ':'全部展开 ';
    expand.classList.toggle('is-open',open);
  }
  expand.onclick=()=>{
    const flag=!allOpen();
    courses.forEach(item=>item.open=flag);
    indicator();
  };
  courses.forEach(item=>item.addEventListener('toggle',indicator));
  const openAnchor=first=>{
    const active=courses.find(item=>'#'+item.id===location.hash);
    if(!active)return;
    if(first)courses.forEach(item=>item.open=item===active);
    active.open=true;
    requestAnimationFrame(()=>active.scrollIntoView({block:'start',behavior:'instant'}));
  };
  openAnchor(true);
  window.addEventListener('hashchange',()=>openAnchor(false));
}
const printButton=document.querySelector('.print-page');
if(printButton) {
  let saved;
  window.addEventListener('beforeprint',()=>{
    if(saved)return;
    saved=courses.map(item=>item.open);
    courses.forEach(item=>item.open=true);
  });
  window.addEventListener('afterprint',()=>{
    if(saved)courses.forEach((item,i)=>item.open=saved[i]);
    saved=null;
  });
  printButton.onclick=()=>window.print();
}
const video=document.querySelector('[data-tour]');
if(video){
  const btn=document.querySelector('.motion-control');
  const reduced=window.ExplorerMotion?.preference??matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=!reduced.matches&&!navigator.connection?.saveData;
  let visible=false;
  function paint(){
    btn.setAttribute('aria-label',video.paused?'播放特写':'暂停特写');
    btn.firstElementChild.hidden=!video.paused;
    btn.lastElementChild.hidden=video.paused;
  }
  function sync(){
    if(!enabled||!visible||document.hidden){video.pause();return}
    if(!video.hasAttribute('src'))video.src=video.dataset.source;
    video.muted=true;
    video.play().catch(paint);
  }
  video.onpause=video.onplay=paint;
  btn.onclick=()=>{enabled=video.paused;sync()};
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{enabled=!reduced.matches;sync()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(video);
}

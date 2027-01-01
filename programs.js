const index=document.querySelector('.program-index');
if(index) {
  const items=[...index.querySelectorAll('.entry')];
  const options=[...index.querySelectorAll('[data-key]')];
  const input=index.querySelector('input');
  const output=index.querySelector('output');
  const normalize=s=>s.toLowerCase().replace(/[\s·—-]/g,'');
  const url=new URL(location.href);
  const initial=url.searchParams.get('type');
  const narrow=index.querySelector('#narrow-only');
  let confined=url.searchParams.get('space')==='tight';
  let type=options.some(b=>b.dataset.key===initial)?initial:'';
  function show(update=true){
    const q=normalize(input.value);
    for(const button of options)button.setAttribute('aria-pressed',String(type===button.dataset.key));
    narrow.setAttribute('aria-pressed',String(confined));
    let count=0,nearby=0;
    for(const item of items){
      const match=(!type||type===item.dataset.category)&&normalize(item.dataset.search).includes(q);
      const tight=item.dataset.tight==='true';
      if(match&&tight)nearby++;
      item.hidden=!match||(confined&&!tight);
      if(!item.hidden)count++;
    }
    narrow.querySelector('b').textContent=nearby;
    output.textContent='共 '+count+' '+output.dataset.unit;
    index.querySelector('.empty').hidden=count!==0;
    if(update) {
      for(const [key,value] of [['type',type],['q',input.value.trim()],['space',confined?'tight':'']]) {
        if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);
      }
      history.replaceState(null,'',url);
    }
  }
  options.forEach(b=>b.onclick=()=>{type=b.dataset.key;show()});
  input.value=url.searchParams.get('q')||'';
  narrow.onclick=()=>{confined=!confined;show()};
  input.oninput=()=>show();
  index.querySelector('.empty button').onclick=()=>{input.value='';type='';confined=false;show();input.focus()};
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
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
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

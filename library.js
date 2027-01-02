const list=document.querySelector('.directory');
if(list) {
  const search=list.querySelector('input');
  const filterBtns=[...list.querySelectorAll('[data-filter]')];
  const sections=[...list.querySelectorAll('[data-group]')];
  const normalize=v=>v.toLowerCase().replace(/[\s·—-]+/g,'');
  function currentGroup(){
    const key=new URL(location.href).searchParams.get('group');
    return sections.some(s=>s.dataset.group===key)?key:'all';
  }
  function filter(){
    const query=normalize(search.value);
    const group=currentGroup();
    for(const b of filterBtns)b.setAttribute('aria-pressed',String(b.dataset.filter===group));
    let shown=0;
    for(const section of sections) {
      const selected=group==='all'||section.dataset.group===group;
      let matches=0;
      for(const card of section.querySelectorAll('.tile')) {
        card.hidden=!selected||!normalize(card.dataset.text).includes(query);
        if(!card.hidden)matches++;
      }
      section.hidden=matches===0;
      section.querySelector('h2 span').textContent=matches+' 篇';
      shown+=matches;
    }
    list.querySelector('output').textContent='共 '+shown+' 篇';
    list.querySelector('.empty').hidden=shown!==0;
  }
  function select(key) {
    const url=new URL(location.href);
    if(key==='all')url.searchParams.delete('group');
    else url.searchParams.set('group',key);
    history.replaceState(null,'',url);
    filter();
  }
  filterBtns.forEach(b=>b.onclick=()=>select(b.dataset.filter));
  search.oninput=filter;
  list.querySelector('.empty button').onclick=()=>{search.value='';select('all');search.focus()};
  window.addEventListener('pageshow',filter);
  filter();
}
const controls=[...document.querySelectorAll('[data-case]')];
controls.forEach((btn,i)=>{
  btn.onclick=()=>{
    controls.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    document.querySelectorAll('.result').forEach((s,j)=>s.hidden=i!==j);
  };
});
const clip=document.querySelector('.feature video');
if(clip){
  const toggle=document.querySelector('#motion');
  const paint=()=>{
    toggle.ariaLabel=clip.paused?'播放特写':'暂停特写';
    toggle.firstElementChild.hidden=clip.paused;
    toggle.lastElementChild.hidden=!clip.paused;
  };
  const play=()=>clip.play().catch(paint);
  const reduced=window.ExplorerMotion?.preference??matchMedia('(prefers-reduced-motion: reduce)');
  let enabled=!reduced.matches&&!navigator.connection?.saveData;
  let inView=false;
  reduced.addEventListener('change',()=>{
    enabled=!reduced.matches&&!navigator.connection?.saveData;
    if(enabled&&inView)play();else clip.pause();
  });
  toggle.onclick=()=>{enabled=clip.paused;enabled?play():clip.pause()};
  clip.onplay=clip.onpause=paint;
  paint();
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    if(inView&&enabled)play();else clip.pause();
  }).observe(clip);
}

const list=document.querySelector('.directory');
if(list) {
  const search=list.querySelector('input');
  const filterBtns=[...list.querySelectorAll('[data-filter]')];
  const cards=[...list.querySelectorAll('[data-category]')];
  const normalize=v=>v.toLowerCase().replace(/[\s·—-]+/g,'');
  let group='-1';
  function filter(){
    const query=normalize(search.value);
    const tags=group!=='-1'||query.length>0;
    list.querySelector('.grid').classList.toggle('highlights',!tags);
    for(const b of filterBtns)b.setAttribute('aria-pressed',String(b.dataset.filter===group));
    let shown=0;
    for(const card of cards) {
      card.hidden=(group!=='-1'&&card.dataset.category!==group)||!normalize(card.dataset.text).includes(query);
      if(!card.hidden)shown++;
    }
    list.querySelector('output').textContent='共 '+shown+' 篇';
    list.querySelector('.empty').hidden=shown!==0;
  }
  filterBtns.forEach(b=>b.onclick=()=>{group=b.dataset.filter;filter()});
  search.oninput=filter;
  list.querySelector('.empty button').onclick=()=>{group='-1';search.value='';filter();search.focus()};
  window.addEventListener('pageshow',filter);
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
  let enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData;
  toggle.onclick=()=>{enabled=clip.paused;enabled?play():clip.pause()};
  clip.onplay=clip.onpause=paint;
  paint();
  new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting&&enabled)play();else clip.pause();
  }).observe(clip);
}

{
  const menu=document.querySelector('#site-nav');
  const trigger=document.querySelector('button[aria-controls="site-nav"]');
  function toggleMenu(open){
    menu.toggleAttribute('data-open',open);
    trigger.setAttribute('aria-expanded',String(open));
  }
  trigger.addEventListener('click',()=>{
    const open=!menu.hasAttribute('data-open');
    toggleMenu(open);
    if(open)menu.querySelector('a').focus({preventScroll:true});
  });
  document.addEventListener('click',ev=>{
    if(!trigger.contains(ev.target))toggleMenu(false);
  });
  document.addEventListener('focusin',ev=>{
    if(!menu.contains(ev.target)&&!trigger.contains(ev.target))toggleMenu(false);
  });
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'&&menu.hasAttribute('data-open')){
      toggleMenu(false);
      trigger.focus({preventScroll:true});
    }
  });
  window.addEventListener('pageshow',()=>toggleMenu(false));
  matchMedia('(max-width:1020px)').addEventListener('change',()=>toggleMenu(false));
}

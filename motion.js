// Shared by the static pages and both 3D viewers. Never delay or replace a browser navigation.
(() => {
  const root=document.documentElement;
  const $=(selector,scope=document)=>scope.querySelector(selector);
  const all=(selector,scope=document)=>[...scope.querySelectorAll(selector)];
  const os=matchMedia('(prefers-reduced-motion: reduce)');
  const print=matchMedia('print');
  const preference=new EventTarget();
  const key='drone-explorer-motion';
  const ease='cubic-bezier(.19, .79, .22, 1)';
  const running=new Set(),jobs=new WeakMap();
  let initialized=false;
  function setting(){
    let mode;
    try{mode=localStorage.getItem(key)}catch{}
    return mode==='full'||mode==='quiet'?mode:os.matches?'quiet':'full';
  }
  function sync(mode=setting()){
    const changed=root.dataset.motion!==mode;
    root.dataset.motion=mode;
    preference.matches=mode==='quiet';
    if(preference.matches)for(const a of running)a.cancel();
    for(const b of all('.motion-switch')){
      b.setAttribute('aria-pressed',String(!preference.matches));
      b.title=preference.matches?'开启完整动效':'切换为轻量动效';
      b.setAttribute('aria-label',b.title);
      b.querySelector('span').textContent=preference.matches?'轻量动效':'完整动效';
    }
    if(changed&&initialized)preference.dispatchEvent(new Event('change'));
  }
  sync();
  os.addEventListener('change',()=>sync());
  addEventListener('storage',e=>{if(e.key===key)sync()});
  addEventListener('pageshow',()=>sync());
  const enabled=()=>!preference.matches&&!print.matches;
  // Keep transient effects cancellable on repeated inputs, printing and bfcache restores.
  function animate(el,frames,duration=440,delay=0,channel='enter'){
    if(!enabled()||!el?.animate||el.hidden)return;
    let bag=jobs.get(el);
    if(!bag){bag=new Map();jobs.set(el,bag)}
    bag.get(channel)?.cancel();
    const a=el.animate(frames,{duration,delay,easing:ease,fill:'backwards'});
    const clean=()=>{
      running.delete(a);
      if(bag.get(channel)===a)bag.delete(channel);
    };
    running.add(a);bag.set(channel,a);
    a.onfinish=a.oncancel=clean;
    return a;
  }
  const stop=()=>{for(const a of running)a.cancel()};
  addEventListener('beforeprint',stop);
  addEventListener('pagehide',stop);
  const present=el=>{
    if(!el)return false;
    const r=el.getBoundingClientRect();
    return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight;
  };

  // Match the clicked image to the cover on the new page and back to the same card.
  // Leaving a document, reduced motion or a second navigation may cancel the snapshot.
  function observeTransition(transition){
    transition.ready.catch(error=>{
      if(!['AbortError','InvalidStateError','TimeoutError'].includes(error.name))console.error(error);
    });
  }
  function pageParts(transition,other,reverse,incoming=false){
    if(!transition)return;
    observeTransition(transition);
    if(!enabled()){transition.skipTransition();return}
    const here=new URL(location.href);
    const path=u=>u.pathname.replace(/index\.html$/,'').replace(/\/$/,'');
    const marked=[];
    const name=(el,value)=>{
      if(!present(el))return;
      el.style.viewTransitionName=value;
      marked.push(el);
    };
    const clear=()=>{
      for(const el of marked)el.style.removeProperty('view-transition-name');
      delete root.dataset.journey;
    };
    transition.finished.then(clear,clear);
    const top=all('.film-nav,.top,.model-nav').find(present);
    if(top)name(top,'sitebar');
    if(!other?.url)return;
    const there=new URL(other.url);
    const herePath=path(here),otherPath=path(there);
    const detail=herePath.startsWith(otherPath+'/');
    const listing=otherPath.startsWith(herePath+'/');
    const inside=detail||listing;
    const up=incoming?listing:detail;
    root.dataset.journey=reverse||up?'back':inside?'open':'across';
    if(!inside||here.hash||there.hash)return;
    const hero=detail?$('.cover > figure, article .hero-band > figure'):null;
    if(hero)name(hero,'product');
    if(listing){
      const link=all('.tile,.entry .art-link').find(a=>path(new URL(a.href))===otherPath);
      if(link)name($('.tile-graphic, .visual',link),'product');
    }
  }
  addEventListener('pageswap',e=>pageParts(e.viewTransition,e.activation?.entry,false));
  addEventListener('pagereveal',e=>{
    const nav=window.navigation?.activation;
    const back=nav?.navigationType==='traverse'&&nav.from?.index>nav.entry?.index;
    pageParts(e.viewTransition,nav?.from,back,true);
  });

  function addSwitch(host){
    if(!host)return;
    const button=document.createElement('button');
    button.type='button';
    button.className='motion-switch';
    button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 8v8"/><path d="M9 3v18"/><path d="M15 6v12"/><path d="M21 9v6"/></svg><span></span>';
    button.onclick=()=>{
      const next=preference.matches?'full':'quiet';
      try{localStorage.setItem(key,next)}catch{}
      sync(next);
      if(enabled())enter(button);
    };
    host.appendChild(button);
  }
  function controls(){
    const github=$('.top a.github,.film-nav .actions a[aria-label="GitHub 仓库"]');
    if(github){
      const tray=document.createElement('div');
      tray.className='motion-tools';
      github.before(tray);
      addSwitch(tray);
      tray.appendChild(github);
    }
    addSwitch($('#site-nav'));
    addSwitch($('#guide'));
    sync();
  }
  const isCover='figure.feature, .cover .drawing, .hero-band > figure';
  const cards='.tile,.entry,.map-row,.classic-group,.part-card,.card';
  function enter(el,delay=0){
    if(!enabled()||!el)return;
    if(el.matches(isCover)){
      animate(el,[{opacity:.28,scale:'.93',clipPath:'inset(0 0 0 28% round 15px)'},{opacity:1,scale:'1',clipPath:'inset(0 round 15px)'}],820,delay);
    }else if(el.matches('h1,h2,.process li,.lab-head,.eyebrow')){
      animate(el,[{opacity:0,translate:'0 16px',clipPath:'inset(0 0 86% 0)'},{opacity:1,translate:'none',clipPath:'inset(0)'}],580,delay);
    }else{
      const card=el.matches(cards);
      animate(el,[{opacity:0,translate:'0 '+(card?32:19)+'px',scale:card?'.965':'1'},{opacity:1,translate:'none',scale:'1'}],card?650:510,delay);
    }
  }
  function sequence(list,gap=55){
    let i=0;
    for(const el of list)if(present(el))enter(el,Math.min(i++,6)*gap);
  }
  const selectors=[
    '.directory-head h1','.search','.filter-row','.topic-group h2','.tile','.crumb',
    '.cover .copy > *',isCover,'.process li','.body-grid .prose > section','.example',
    '.hero-intro > *','.catalog-tools','.space-picker','.quantity','.entry','.classic-group','.map-row',
    '.architecture > *','.flow-box','.timing','.case-lab .lab-head','.simulator','.roles section',
    '.comparison > div','.scope','.teaching','.outline-header','.outline','.deliverable','.reading',
    '.plan > section','.workflow li','.indicators li','.more > h2','.more > div > a','.path-links a',
    '.paging','.course-cross','footer.wrap'
  ].join(',');
  function reveal(){
    if(!('IntersectionObserver' in window))return;
    const observed=new IntersectionObserver(batch=>{
      const visible=batch.filter(e=>e.isIntersecting).map(e=>e.target);
      let order=0;
      for(const el of visible){
        observed.unobserve(el);
        if(!enabled()||el.style.viewTransitionName||el.closest(':target'))continue;
        const wait=Math.min(order,5)*54;
        if(el.matches('.entry,.map-row,.tile,.classic-group,.process li,.outline'))order++;
        else if(el.closest('.hero-intro,.copy,.architecture,.roles,.comparison,.more,.path-links'))order++;
        enter(el,wait);
        if(el.matches('.flow-box,.process li,.simulator,.example,.workflow li'))el.classList.add('in-scene');
      }
    },{rootMargin:'0px 0px 0px 0px',threshold:0});
    for(const el of all(selectors))observed.observe(el);
    return observed;
  }

  // Animate filtered items from their last screen coordinates. Layout and focus
  // change synchronously, including after a tab switch or a fast search.
  let watcher;
  const itemKey=el=>el.dataset.id||el.dataset.key||el;
  function positions(scope){
    const result=new Map();
    for(const el of all(cards,scope)){
      const rect=el.getBoundingClientRect();
      if(rect.width&&rect.bottom>0&&rect.top<innerHeight)result.set(itemKey(el),{rect,el});
    }
    return result;
  }
  let groupFrame=0;
  function arrange(parent){
    if(!enabled()||!parent)return;
    const before=positions(parent);
    cancelAnimationFrame(groupFrame);
    groupFrame=requestAnimationFrame(()=>{
      const after=positions(parent);
      let n=0;
      for(const [id,{rect,el}] of after){
        watcher?.unobserve(el);
        const old=before.get(id)?.rect;
        if(!old){enter(el,Math.min(n++,5)*44);continue}
        const dx=old.x-rect.x,dy=old.y-rect.y;
        if(Math.abs(dx)+Math.abs(dy)>2){
          animate(el,[{translate:dx+'px '+dy+'px',opacity:.55},{translate:'none',opacity:1}],425);
        }else if(el.matches('.map-row,.classic-group')){
          animate(el,[{opacity:.5,translate:'0 7px'},{opacity:1,translate:'none'}],330);
        }
      }
      for(const el of all('.count,.quantity output,.empty:not([hidden])',parent))enter(el);
    });
  }

  // The two WebGL viewers also have in-page routes; a page load never fires for them.
  function scene(kind){
    if(!enabled())return;
    switch(kind){
      case 'gallery':
        sequence(all('.catalog-inner h2,.gallery-inner h1,.filters,#categories,.cards .card,#part-grid .part-card'),38);
        break;
      case 'part':
        for(const el of all('#inspector,#part-note')){
          if(present(el))animate(el,[{opacity:.05,translate:'min(5vw, 58px) 0'},{opacity:1,translate:'none'}],470);
        }
        sequence(all('#inspector dl > div, #part-note > *, #inspector .read > p'),40);
        break;
      case 'config':
        sequence(all('#brief > *,#serviceInfo > *,#audit > h3, #measure .spaced'),38);
        break;
      case 'viewer':
        sequence(all('.model-nav,#heading,.title,#views,#explRow,.playback,.tools,.bar'),45);
        break;
    }
    if(kind==='viewer'||kind==='part'){
      const surface=$('#viewport, #view #stage');
      if(surface)animate(surface,[{opacity:.18},{opacity:1}],460);
    }
  }

  // The browser keeps the URL, scroll restoration, keyboard focus and link modifiers.
  let currentSwap;
  function swap(fn,back=false){
    if(!document.startViewTransition||!enabled()||document.hidden||document.fullscreenElement){
      fn();return;
    }
    const transition=document.startViewTransition(fn);
    currentSwap=transition;
    observeTransition(transition);
    root.dataset.journey=back?'back':'open';
    const end=()=>{
      if(currentSwap===transition){currentSwap=null;delete root.dataset.journey}
    };
    transition.finished.then(end,error=>{end();console.error(error)});
  }
  window.ExplorerMotion={preference,scene,swap,enter};
  function feedback(){
    const panel=el=>el.closest('.directory,.program-index,#gallery,#catalog');
    const flash=el=>animate(el,[{opacity:.4,translate:'0 5px'},{opacity:1,translate:'none'}],300);
    document.addEventListener('input',e=>{
      if(e.target.matches('.search input'))arrange(panel(e.target));
    },true);
    document.addEventListener('change',e=>{
      if(e.target.matches('.area-select select'))arrange(panel(e.target));
    },true);
    document.addEventListener('click',e=>{
      if(!enabled())return;
      const b=e.target.closest('button,a,summary');
      if(!b)return;
      if(b.matches('[data-filter],[data-key],[data-view],#narrow-only,.filters button,#categories button,.empty button'))arrange(panel(b));
      if(b.matches('summary'))b.parentNode.classList.add('smooth-toggle');
      if(b.id==='expand')for(const item of all('details.outline'))item.classList.add('smooth-toggle');
      if(b.matches('[data-network],[data-size-b],.revert')){
        requestAnimationFrame(()=>{for(const item of all('.time-bar output,.callout',b.closest('.timing')))flash(item)});
      }
      if(b.matches('[data-v], [data-code], #rtk, #rtkview, [data-tab], #home')){
        requestAnimationFrame(()=>{flash($('#heading'));scene('config')});
      }
      if(b.matches('.key-frame,.reset-sim,[data-config],[data-layer]')){
        requestAnimationFrame(()=>flash($('.readout')));
      }
      if(b.matches('[data-cue],.view-switch button,.filter button,.choices button,.bar button,.model-nav button,[data-case],[data-config],[data-tab]')){
        animate(b,[{scale:'.925'},{scale:'1.035',offset:.55},{scale:'1'}],305,0,'press');
      }
      if(b.matches('.enter,.film-cta,.primary,.play,.circle-btn,.sample-link,#duo-open,#reel-open,.motion-control,.run,.network button')){
        const r=b.getBoundingClientRect();
        const dot=document.createElement('i');
        dot.className='touch-echo';
        dot.style.left=(e.detail?e.clientX:r.x+r.width/2)+'px';
        dot.style.top=(e.detail?e.clientY:r.y+r.height/2)+'px';
        document.body.append(dot);
        const ring=animate(dot,[{opacity:.83,scale:'.15'},{opacity:0,scale:'1'}],460);
        if(ring)ring.finished.then(()=>dot.remove(),()=>dot.remove());else dot.remove();
      }
    },true);
    // Add depth only to the artwork, keeping headings and tap targets still.
    const fine=matchMedia('(hover:hover) and (pointer:fine)');
    let pending=0,active,px,py;
    function reset(){
      cancelAnimationFrame(pending);pending=0;
      if(active)for(const name of ['--pan-x','--pan-y','--light-x','--light-y'])active.style.removeProperty(name);
      active=null;
    }
    document.addEventListener('pointermove',e=>{
      if(!fine.matches||!enabled()||e.pointerType!=='mouse')return;
      const next=e.target.closest('.tile,.entry,.card,.part-card,.drawing,.hero-band .vector,.more>div>a');
      if(active!==next){reset();active=next}
      if(!next)return;
      px=e.clientX;py=e.clientY;
      if(!pending)pending=requestAnimationFrame(()=>{
        pending=0;
        const r=next.getBoundingClientRect();
        const x=(px-r.x)/r.width,y=(py-r.y)/r.height;
        next.style.setProperty('--light-x',x*100+'%');
        next.style.setProperty('--light-y',y*100+'%');
        next.style.setProperty('--pan-x',(x-.5)*12+'px');
        next.style.setProperty('--pan-y',(y-.5)*9+'px');
      });
    },{passive:true});
    document.addEventListener('pointerleave',reset);
    addEventListener('pagehide',reset);
    for(const modal of all('dialog')){
      modal.addEventListener('toggle',()=>{
        if(!modal.open)return;
        if(modal.id==='reel')sequence(all('.film-chapters button',modal),52);
        else sequence(all('dd,.instructions div',modal),45);
      });
    }
  }
  function boot(){
    initialized=true;
    controls();feedback();
    watcher=reveal();
    if(!('onpagereveal' in window)){
      addEventListener('pageshow',()=>{
        const surface=$('main.wrap, #lineup, #view, #workspace');
        if(surface&&present(surface))animate(surface,[{opacity:.25,translate:'0 24px'},{opacity:1,translate:'none'}],500);
      });
    }
    const io=new IntersectionObserver(entries=>{
      for(const e of entries)e.target.classList.toggle('moving',e.isIntersecting);
    });
    for(const el of all('.simulator,.flow-box,.blueprint'))io.observe(el);
    const first=$('#lineup');
    if((!location.hash||location.hash==='#overview')&&first&&enabled()){
      animate($('#lineup h1'),[{opacity:.2,clipPath:'inset(0 100% 0 0)'},{opacity:1,clipPath:'inset(0)'}],740);
      sequence(all('#duo-open, .duo-choices article'),84);
      animate($('#duo-motion'),[{opacity:.15,scale:'.947'},{opacity:1,scale:'1'}],1080);
    }
    // Progress belongs to reading pages only, never to the 3D viewport.
    if($('main.wrap')){
      const bar=document.createElement('div');
      bar.className='reading-progress';
      bar.setAttribute('aria-hidden','true');
      document.body.append(bar);
      let frame=0;
      const update=()=>{
        frame=0;
        const length=root.scrollHeight-innerHeight;
        bar.style.transform='scaleX('+(length>0?Math.min(1,scrollY/length):0)+')';
      };
      const schedule=()=>{if(!frame)frame=requestAnimationFrame(update)};
      addEventListener('scroll',schedule,{passive:true});
      if('ResizeObserver' in window)new ResizeObserver(schedule).observe(document.body);
      update();
    }
  }
  if(document.readyState!=='complete')document.addEventListener('DOMContentLoaded',boot,{once:true});
  else boot();
})();

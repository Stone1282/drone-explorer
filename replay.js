// Browser-only teaching replay. The reference path is fixed across both
// configurations, so switching observations never changes the time or route.
(() => {
  const lab=document.querySelector('.case-lab');
  if(!lab)return;
  const q=selector=>lab.querySelector(selector);
  const stage=q('.simulator'), board=q('.schematic');
  const bench=['bench','cells','loads'].includes(board.dataset.layout);
  const photo=lab.dataset.reference==='camera';
  const route=q('.reference-path'),total=route.getTotalLength();
  const target=[Number(board.dataset.x),Number(board.dataset.y)];
  const control=q('.runbar input'),run=q('.run');
  const playPath=q('.played-path'),cursor=q('.cursor');
  const statuses=[...lab.querySelectorAll('.readout>div')];
  const tabs=[...lab.querySelectorAll('[data-config]')];
  const scene=q('.scene-geometry');
  const rays=q('.rays'),points=q('.hits'),fan=q('.optic'),scan=q('.scan'),match=q('.match');
  let explorer=true,position=55,clock=0,start=0,playing=false,seeked=false;

  // Intersect the illustrated plan's rectangular surfaces with evenly spaced
  // sampling rays. The units here are SVG coordinates, not real sensor ranges.
  const surfaces=[...scene.querySelectorAll('rect.surface,rect.pipe,rect.plot')].map(rect=>{
    const {x,y,width,height}=rect.getBBox();
    return [x,x+width,y,y+height];
  });
  const objects=[...scene.querySelectorAll('circle.plant,circle.pile,circle.meter')].map(c=>{
    const m=c.parentElement.transform?.baseVal.consolidate()?.matrix;
    const cx=c.cx.baseVal.value,cy=c.cy.baseVal.value;
    return [cx+(m?.e||0),cy+(m?.f||0),c.r.baseVal.value];
  });
  const round=n=>Math.round(n*10)/10;
  const directions=Array.from({length:60},(_,k)=>[Math.cos(k*Math.PI/30),Math.sin(k*Math.PI/30)]);
  function returns(x,y){
    let lines='',dots='';
    for(const [a,b] of directions){
      let dist=141;
      const u=a||1e-9,v=b||1e-9;
      for(const [xl,xr,yt,yb] of surfaces){
        const entry=Math.max(Math.min((xl-x)/u,(xr-x)/u),Math.min((yt-y)/v,(yb-y)/v));
        const exit=Math.min(Math.max((xl-x)/u,(xr-x)/u),Math.max((yt-y)/v,(yb-y)/v));
        if(entry>0&&entry<dist&&entry<=exit)dist=entry;
      }
      for(const [cx,cy,r] of objects){
        const dx=cx-x,dy=cy-y;
        const d=dx*a+dy*b;
        const sq=r*r-(dx*dx+dy*dy-d*d);
        if(sq>=0&&d>0) {
          const entry=d-Math.sqrt(sq);
          if(entry>0&&entry<dist)dist=entry;
        }
      }
      if(dist<141) {
        const hx=round(x+a*dist),hy=round(y+b*dist);
        lines+='M'+x+' '+y+'L'+hx+' '+hy;
        dots+='M'+hx+' '+hy+'h.1';
      }
    }
    rays.setAttribute('d',lines);
    points.setAttribute('d',dots);
  }
  function paint(pct){
    position=Math.min(100,Math.max(0,pct));
    const s=total*position/100;
    const point=route.getPointAtLength(s),x=round(point.x),y=round(point.y);
    const next=route.getPointAtLength(Math.min(total,s+1)),prev=route.getPointAtLength(Math.max(0,s-1));
    const heading=Math.atan2(next.y-prev.y,next.x-prev.x)*180/Math.PI;
    const tr='translate('+x+' '+y+')';
    cursor.setAttribute('transform',tr+(bench?'':'rotate('+heading+')'));
    playPath.style.strokeDasharray=position+' 100';
    const phase=position<34?'start':position<72?'event':'end';
    if(!bench) {
      const aim=Math.atan2(target[1]-y,target[0]-x)*180/Math.PI;
      fan.setAttribute('transform',tr+'rotate('+(phase==='event'?aim:heading)+')');
      scan.setAttribute('transform',tr);
      if(explorer){
        returns(x,y);
        match.setAttribute('d','M'+x+' '+y+'L'+target.join(' '));
      }
      q('.selection').classList.toggle('found',phase!=='start');
    }
    stage.dataset.phase=phase;
    const active=explorer?phase:'stock';
    for(const panel of statuses)panel.hidden=panel.dataset.stage!==active;
    control.value=Math.round(position);
    control.style.setProperty('--pct',position+'%');
    control.setAttribute('aria-valuetext',Math.round(position)+'% · '+({start:'起点',event:'关键帧',end:'结果'})[phase]);
  }
  function mode(on){
    explorer=on;
    stage.dataset.source=on?'explorer':'stock';
    tabs.forEach(el=>el.setAttribute('aria-pressed',String((el.dataset.config==='explorer')===on)));
    lab.querySelectorAll('[data-layer]').forEach(btn=>btn.hidden=!on);
    q('.stock-key').hidden=on;
    paint(position);
  }
  function status(){
    const label=playing?'暂停':position>=100?'重播':seeked?'继续':'播放';
    run.setAttribute('aria-label',label+'场景回放');
    run.querySelector('span').textContent=label;
    run.querySelector('path').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4.8c0-1.3 1.3-1.9 2.4-1.2l11.4 7.1c1 .7 1 1.9 0 2.6L8.4 20.4C7.3 21.1 6 20.5 6 19.2Z');
  }
  function pause(resume=true){
    cancelAnimationFrame(clock);
    playing=false;seeked=resume&&position>0&&position<100;status();
  }
  function tick(now){
    if(!playing)return;
    paint((now-start)/75);
    if(position>=100)pause(false);else clock=requestAnimationFrame(tick);
  }
  function play(fromStart=false){
    cancelAnimationFrame(clock);
    if(fromStart||position>=100||!seeked)paint(0);
    start=performance.now()-position*75;
    playing=true;status();
    clock=requestAnimationFrame(tick);
  }
  run.onclick=()=>playing?pause():play();
  tabs.forEach(button=>button.onclick=()=>{if(playing)pause();mode(button.dataset.config==='explorer')});
  control.oninput=()=>{paint(+control.value);pause()};
  q('.key-frame').onclick=()=>{paint(55);pause()};
  q('.reset-sim').onclick=()=>{paint(0);pause(false)};
  document.querySelector('.quick-play').addEventListener('click',()=>play(true));
  document.querySelectorAll('.to-replay').forEach(a=>a.onclick=()=>{mode(true);paint(55);pause()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
  window.addEventListener('beforeprint',()=>{if(playing)pause()});
  if(!bench&&!photo)stage.classList.add('no-vision');
  lab.querySelectorAll('[data-layer]').forEach(btn=>btn.onclick=()=>{
    const visible=btn.getAttribute('aria-pressed')==='true';
    btn.setAttribute('aria-pressed',String(!visible));
    stage.classList.toggle('hide-'+btn.dataset.layer,visible);
  });
  mode(true);status();
})();

// One coordinate spans the paired opening (-1), each product shot (0…6) and the handoff to WebGL.
// The document keeps its native scroll behaviour. Only the rendered layers are interpolated.
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=(start,end,n)=>{
  const u=clamp((n-start)/(end-start));
  return u*u*(3-2*u);
};
function pose(el,opacity,x=0,y=0,scale=1) {
  el.style.opacity=opacity.toFixed(4);
  el.style.visibility=opacity>0?'visible':'hidden';
  // Independent transforms preserve the centred buttons in portrait and short landscape layouts.
  el.style.translate=x.toFixed(2)+'px '+y.toFixed(2)+'px';
  el.style.scale=scale.toFixed(5);
}
const center=r=>[r.left+r.width/2,r.top+r.height/2];

export function filmMotion({pin,stage,shots,captions,family,foot,reduced,unfold}) {
  const pair=family.querySelector('.duo-visual');
  const title=family.querySelector('h1 img');
  const logo=captions[0].querySelector('.original-name');
  const controls=[...family.querySelectorAll('#duo-open,.duo-choices article,#duo-pause')];
  const children=captions.map(c=>[...c.children]);
  const backdrop=pin.querySelector('.film-images');
  const counter=foot.querySelector('.count-rule');
  const last=shots.length-1;
  // The anchors correspond to the aircraft centre in the two rendered camera shots.
  let w,h,portrait,logoX,logoY,logoScale,panX,panY,zoom,previous=[];
  let value=-1,filtered=-1,goal=-1,frame=0,clock=0,bridge=null;
  let arrival=0,exit=0,stageActive=false;
  let path=-1,changed=0;

  function layout(){
    if(!pin.clientWidth||!pin.clientHeight)return;
    w=pin.clientWidth;h=pin.clientHeight;portrait=w<=h;
    family.style.display=captions[0].style.display='';
    // Read the untransformed landing positions once per resize, never on the scroll path.
    for(const el of [title,pair,shots[0],logo]){
      el.style.translate='none';el.style.scale='none';
    }
    const a=title.getBoundingClientRect(),b=logo.getBoundingClientRect();
    const [x,y]=center(a),[tx,ty]=center(b);
    logoX=tx-x;logoY=ty-y;logoScale=b.width/Math.max(a.width,1);
    const duo=pair.querySelector('video').getBoundingClientRect();
    const solo=shots[0].querySelector('video').getBoundingClientRect();
    const [cx,cy]=center(solo);
    const px=duo.left+duo.width*.232,py=duo.top+duo.height*.69;
    const outer=pin.getBoundingClientRect();
    pair.style.transformOrigin=(px-outer.left)+'px '+(py-outer.top)+'px';
    shots[0].style.transformOrigin=(cx-outer.left)+'px '+(cy-outer.top)+'px';
    panX=cx-px;panY=cy-py;
    zoom=Math.min(2.55,solo.width*.815/Math.max(1,duo.width*.326));
    if(previous.length&&!previous.includes(0))captions[0].style.display='none';
    draw();
  }

  function opening(t,initial=0){
    const soft=reduced();
    const take=smooth(.36,.80,t);
    // Begin with the left aircraft. Its centre travels to the same point as the solo camera.
    const push=soft?0:1-Math.pow(1-t,1.5);
    pose(pair,(1-take)*(soft?1-.4*t:1),panX*push,panY*push,1+(zoom-1)*push);
    if(soft||initial!==0)pose(title,1-smooth(.27,.54,t));
    else pose(title,1,logoX*smooth(0,.83,t),logoY*smooth(.26,.98,t),1+(logoScale-1)*smooth(.13,.99,t));
    for(let i=0;i<controls.length;i++){
      const u=smooth(.12,i===1 ? .51 : .47,t);
      pose(controls[i],1-u,0,soft?0:(i===0?-32:Math.min(90,h*.11))*u);
    }
    // Only the shared wordmark is visible until it reaches its destination.
    const enter=soft?0:push-1;
    pose(shots[initial],take,panX*enter,panY*enter,1+enter*(1-1/zoom));
    children[initial].forEach((el,k)=>{
      const a=k===0?(soft||initial?smooth(.49,.74,t):0):smooth(.44+k*.05,.70+k*.036,t);
      pose(el,a,0,soft?0:(1-a)*42);
    });
    const u=smooth(.46,.80,t);
    pose(foot,u,0,soft?0:(1-u)*55);
    backdrop.style.setProperty('--shade',initial?'1':'0');
    counter.style.setProperty('--position',String(initial/last));
  }

  function shot(i,offset,alpha){
    const soft=reduced();
    const drift=soft?0:offset;
    const dir=portrait ? .46 : 1;
    // Outgoing shots push in, incoming shots settle into the frame. Text follows a beat later.
    const scale=1-drift*(drift<0 ? .33 : .205);
    pose(shots[i],alpha*(soft?1-.58*Math.abs(offset):1),drift*w*.085*dir,drift*h*.088,scale);
    children[i].forEach((el,j)=>{
      const appear=1-smooth(.23-j*.014,.53-j*.023,offset);
      const leave=1-smooth(.2+j*.018,.42+j*.022,-offset);
      const amount=appear*leave;
      const lift=soft?0:drift*24+Math.sign(drift)*(1-amount)*(portrait?26:46);
      pose(el,amount,0,lift);
    });
  }

  function draw(){
    const p=Math.max(-1,Math.min(last+.33,value));
    const entering=bridge?bridge.from===-1||bridge.to===-1:p<0;
    const a=bridge?bridge.from:Math.max(0,Math.min(last,Math.floor(p)));
    const b=bridge?bridge.to:Math.min(last,a+1);
    const f=bridge?clamp((value-bridge.from)/(bridge.to-bridge.from)):p-a;
    const landingShot=bridge?Math.max(a,b):0;
    const visible=entering?[landingShot]:a===b?[a]:[a,b];
    for(const i of previous)if(!visible.includes(i)){
      shots[i].style.visibility='hidden';
      captions[i].style.display='none';
    }
    for(const i of visible)captions[i].style.display='';
    previous=visible;
    family.style.display=entering?'':'none';
    if(entering)opening(bridge?(a===-1?f:1-f):1+p,landingShot);
    else{
      const mix=a===b?0:smooth(.30,.70,f);
      const dir=b<a?-1:1;
      shot(a,-dir*f,1-mix);
      if(b!==a)shot(b,dir*(1-f),mix);
      pose(foot,1);
      backdrop.style.setProperty('--shade',String(a===0?mix:b===0?1-mix:1));
      counter.style.setProperty('--position',String((a+(b-a)*clamp(f))/last));
    }
    if((exit>0&&exit<1)||stageActive)landing();
  }

  function landing(){
    const amount=smooth(0,.67,exit);
    const shift=reduced()?0:.88*h;
    stageActive=exit>0&&exit<1;
    stage.classList.toggle('arriving',stageActive);
    if(!stageActive){
      for(const el of [pin,stage]){el.style.removeProperty('transform');el.style.removeProperty('opacity')}
      stage.style.removeProperty('--tools-in');
      stage.style.removeProperty('--edge');
    }else{
      pin.style.transform='translate3d(0,'+(shift*exit)+'px,0)';
      pin.style.opacity=String(1-smooth(.03,.62,exit));
      stage.style.transform='translate3d(0,'+(-shift*(1-exit))+'px,0)';
      stage.style.opacity=String(amount);
      stage.style.setProperty('--tools-in',String(smooth(.58,.95,exit)));
      stage.style.setProperty('--edge',String(1-smooth(.49,.78,exit)));
    }
    unfold(stageActive&&!reduced()?smooth(.28,1,exit):null);
  }

  // Two short, time-based smoothing stages absorb wheel notches without capturing the wheel.
  function tick(now){
    const dt=clock?Math.min(220,now-clock):16;
    clock=now;
    const k=1-Math.exp(-dt/(reduced()?64:80));
    // Use the continuous path during a gesture. Ease toward a single clear frame at rest.
    const aim=goal+(path-goal)*(1-smooth(20,120,now-changed));
    filtered+=(aim-filtered)*k;
    value+=(filtered-value)*k;
    exit+=(arrival-exit)*k;
    if(aim===goal&&Math.abs(goal-value)+Math.abs(goal-filtered)<.001){value=filtered=goal;bridge=null}
    if(Math.abs(arrival-exit)<.001)exit=arrival;
    draw();
    if(aim!==goal||goal!==value||exit!==arrival)frame=requestAnimationFrame(tick);
    else{clock=0;frame=0}
  }
  function seek(position,fraction,instant=false){
    const anchor=Math.min(last,Math.round(position));
    // Reserve the middle of each interval for the dissolve, so a stopped scroll
    // always settles on a clean, legible shot, including with a notched wheel.
    const next=anchor+(position-anchor)*.46;
    if(instant){
      cancelAnimationFrame(frame);frame=clock=0;bridge=null;
      arrival=exit=fraction;
      goal=value=filtered=path=next;
      draw();
      return;
    }
    if(next===goal&&fraction===arrival)return;
    path=position;
    changed=performance.now();
    if(bridge&&Math.round(next)!==bridge.to)bridge=null;
    if(!bridge&&Math.abs(next-value)>1.35){
      // A fling or a thumbnail jump skips the intervening lenses.
      const from=Math.round(value);
      if(from!==anchor)bridge={from,to:anchor};
    }
    goal=next;arrival=fraction;
    if(!frame)frame=requestAnimationFrame(tick);
  }
  return {layout,seek};
}

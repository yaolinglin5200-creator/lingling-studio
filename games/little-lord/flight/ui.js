'use strict';
(() => {
  const $=id=>document.getElementById(id),canvas=$('sky'),ctx=canvas.getContext('2d');
  if(!ctx){$('description').textContent='這個瀏覽器無法顯示飛行畫面。';$('start').disabled=true;return;}
  const run=LLFlight.create(),keyboard=new Set(),pointers=new Map();let last=0,frame=0,lastHud='',lastNotice=-10,lastRoute='foothills';
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const pickupStatus=$('pickup-status');
  const directionButtons=document.querySelectorAll('[data-key]');
  let pickupTime=-Infinity;
  let pickupCount=0;
  const aliases={a:'ArrowLeft',A:'ArrowLeft',d:'ArrowRight',D:'ArrowRight',w:'ArrowUp',W:'ArrowUp',s:'ArrowDown',S:'ArrowDown'};
  function clear(){keyboard.clear();pointers.clear();}
  function drawLandscape(route){
    const sky={foothills:'#c6deda',forest:'#c0d5cf',summit:'#c7d7e5'};
    ctx.fillStyle=sky[route];ctx.fillRect(0,0,800,480);
    ctx.fillStyle=route==='summit'?'#a2b5be':'#8ca98b';
    ctx.beginPath();ctx.moveTo(0,440);
    for(let x=0;x<=800;x+=20)ctx.lineTo(x,410+Math.sin(x/90)*24);
    ctx.lineTo(800,480);ctx.lineTo(0,480);ctx.fill();
    if(route==='forest'){
      ctx.fillStyle='#739687';
      for(let x=35;x<800;x+=92){
        const y=427+Math.sin(x/90)*15;
        ctx.beginPath();ctx.moveTo(x,y-53);ctx.lineTo(x-24,y);ctx.lineTo(x+24,y);ctx.closePath();ctx.fill();
        ctx.fillRect(x-3,y,6,13);
      }
    }else if(route==='summit'){
      ctx.fillStyle='#94a9bb';
      ctx.beginPath();ctx.moveTo(0,450);ctx.lineTo(110,370);ctx.lineTo(195,427);
      ctx.lineTo(330,352);ctx.lineTo(480,440);ctx.lineTo(620,365);ctx.lineTo(800,450);
      ctx.lineTo(800,480);ctx.lineTo(0,480);ctx.closePath();ctx.fill();
    }
  }
  function draw(){const s=run.snapshot();drawLandscape(s.route.id);
    // Original code-drawn clouds, boxes and plane; no borrowed artwork or flashing.
    for(const o of s.objects){ctx.save();ctx.translate(o.x,o.y);if(o.kind==='cloud'){ctx.fillStyle='#f6f5e8';ctx.beginPath();ctx.ellipse(0,0,35,21,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(-8,-12,20,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#7f9690';ctx.lineWidth=2;ctx.stroke();}else{ctx.fillStyle='#b78b50';ctx.fillRect(-17,-17,34,34);ctx.fillStyle='#f7dba0';ctx.fillRect(-3,-17,6,34);ctx.strokeStyle='#735a38';ctx.strokeRect(-17,-17,34,34);}ctx.restore();}
    ctx.save();ctx.translate(s.x,s.y);ctx.fillStyle='#e4c77d';ctx.beginPath();ctx.moveTo(-8,-33);ctx.lineTo(15,-5);ctx.lineTo(-8,33);ctx.lineTo(-16,30);ctx.lineTo(-8,0);ctx.lineTo(-16,-30);ctx.closePath();ctx.fill();ctx.fillStyle='#315f50';ctx.beginPath();ctx.ellipse(0,0,33,11,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#91c1bd';ctx.fillRect(4,-7,12,8);ctx.fillStyle='#e4c77d';ctx.fillRect(-29,-17,7,34);ctx.restore();
    const age=s.seconds-pickupTime;
    if(s.mode==='playing'&&age<.7){
      const x=Math.max(54,Math.min(s.x,746));
      const lift=reducedMotion.matches?0:18*Math.min(age/.48,1);
      const y=Math.max(26,s.y-49-lift);
      ctx.save();
      ctx.fillStyle='#fff2bb';ctx.strokeStyle='#694d1d';ctx.lineWidth=3;
      ctx.fillRect(x-46,y-20,92,40);ctx.strokeRect(x-46,y-20,92,40);
      ctx.fillStyle='#38290e';ctx.font='bold 30px system-ui';
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(`+${pickupCount}`,x,y);
      ctx.restore();
    }
    const key=[s.mode,s.parcels,Math.ceil(s.remaining),s.route.id].join('|');if(key!==lastHud){$('hud').textContent=`補給箱 ${s.parcels} · 剩餘 ${Math.ceil(s.remaining)} 秒`;$('route-label').textContent=s.route.label;$('route-progress').value=Math.round(s.progress*100);$('route-percent').textContent=`${Math.round(s.progress*100)}%`;lastHud=key;}
  }
  function overlay(){const s=run.snapshot();$('overlay').hidden=s.mode==='playing';$('pause').disabled=s.mode==='ready'||s.mode==='finished';$('pause').textContent=s.mode==='paused'?'繼續':'暫停';
    for(const button of directionButtons)button.disabled=s.mode!=='playing';
    if(s.mode==='paused'){$('title').textContent='飛行已暫停';$('description').textContent=`已收 ${s.parcels} 箱 · 剩餘 ${Math.ceil(s.remaining)} 秒。繼續飛行會保留進度。`;$('start').textContent='繼續飛行';}
    if(s.mode==='finished'){
      $('title').textContent='平安抵達！';
      const {foothills,forest,summit}=s.parcelsByRoute;
      $('description').textContent=`共帶回 ${s.parcels} 箱。山腳田野 ${foothills} 箱、松林山腰 ${forest} 箱、雲頂哨站 ${summit} 箱。碰雲 ${s.bumps} 次，補給全數保留。`;
      $('start').textContent='再飛一趟';
    }
  }
  function pause(){run.pause();clear();if(frame){cancelAnimationFrame(frame);frame=0;}overlay();draw();}
  const embedded=window.parent!==window&&new URLSearchParams(location.search).get('embedded')==='1';
  if(embedded){
    document.body.classList.add('embedded');
    function exit(){pause();window.parent.postMessage({type:'ll-flight-exit'},location.origin);}
    document.querySelector('a[href="../"]').addEventListener('click',e=>{e.preventDefault();exit();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();exit();}});
    window.addEventListener('message',e=>{if(e.source===window.parent&&e.origin===location.origin&&e.data?.type==='ll-flight-pause')pause();});
  }
  function loop(now){frame=0;const keys=new Set([...keyboard,...pointers.values()]),input={x:Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft')),y:Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'))};
    const events=run.step(last?Math.min((now-last)/1000,.1):0,input);last=now;const s=run.snapshot();
    const collected=events.filter(event=>event==='parcel').length;
    if(collected){
      pickupTime=s.seconds;pickupCount=collected;
      pickupStatus.textContent=`已收到第 ${s.parcels} 箱補給。`;
    }
    const changedRoute=s.route.id!==lastRoute;
    const bumped=events.includes('bump');
    if(changedRoute||bumped){
      const routeMessage=changedRoute&&bumped?`進入${s.route.label}。`:changedRoute?`進入${s.route.label}，雲流會快一點。`:'';
      const bumpMessage=bumped?'穿過雲團，補給箱沒有減少。':'';
      $('notice').textContent=routeMessage+bumpMessage;
      lastNotice=s.seconds;
      lastRoute=s.route.id;
    }
    if(s.seconds-lastNotice>2)$('notice').textContent='';draw();
    if(s.mode==='playing')frame=requestAnimationFrame(loop);else{clear();overlay();}
  }
  function start(){const s=run.snapshot();if(s.mode==='paused')run.resume();else{if(s.mode==='finished')run.reset();run.start();}clear();pickupTime=-Infinity;pickupStatus.textContent='';last=0;lastNotice=-10;lastRoute=run.snapshot().route.id;$('notice').textContent='';overlay();draw();if(!frame)frame=requestAnimationFrame(loop);canvas.focus();}
  $('start').addEventListener('click',start);$('pause').addEventListener('click',()=>run.snapshot().mode==='paused'?start():pause());
  directionButtons.forEach(b=>{
    for(const type of ['contextmenu','selectstart'])b.addEventListener(type,e=>e.preventDefault());
    b.addEventListener('pointerdown',e=>{if(run.snapshot().mode!=='playing'||!e.isPrimary&&e.pointerType==='mouse')return;e.preventDefault();pointers.set(e.pointerId,b.dataset.key);b.setPointerCapture(e.pointerId);});
    b.addEventListener('pointermove',e=>{
      if(!pointers.has(e.pointerId))return;
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.controls button[data-key]');
      pointers.set(e.pointerId,target?.dataset.key);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>pointers.delete(e.pointerId));
  });
  document.addEventListener('keydown',e=>{const key=aliases[e.key]||e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key)||run.snapshot().mode!=='playing'||e.target.closest('a,button,input,textarea'))return;e.preventDefault();keyboard.add(key);});
  document.addEventListener('keyup',e=>keyboard.delete(aliases[e.key]||e.key));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);overlay();draw();
})();

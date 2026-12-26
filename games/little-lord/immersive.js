'use strict';
(() => {
  const $=id=>document.getElementById(id),game=$('game');
  document.body.classList.add('immersive');
  const make=(tag,className,text)=>{const e=document.createElement(tag);if(className)e.className=className;if(text)e.textContent=text;return e;};
  function panel(id,title){const d=make('dialog','rpg-panel');d.id=id;const h=make('header','rpg-panel-header');const label=make('h2','',title);label.id=id+'-title';d.setAttribute('aria-labelledby',label.id);const close=make('button','rpg-close','回村莊 ×');close.type='button';close.addEventListener('click',()=>d.close());h.append(label,close);d.append(h);game.append(d);d.addEventListener('close',()=>$('viewport').focus({preventScroll:true}));return d;}
  const journal=document.querySelector('.journal');
  const quest=make('details','rpg-quest'),summary=make('summary','','任務日誌 · 點開查看');quest.append(summary,document.querySelector('.quest'));game.append(quest);
  document.addEventListener('keydown',e=>{if(document.querySelector('dialog[open]:not(#delivery)')&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','W','A','S','D'].includes(e.key))e.stopPropagation();},true);
  const map=panel('rpg-map','村莊地圖 · 選擇目的地');map.append(document.querySelector('.places'));
  const viewControls=document.querySelector('.map-controls');
  viewControls.setAttribute('role','group');viewControls.setAttribute('aria-label','地圖視角調整');
  map.append(make('h3','','地圖視角'),make('p','','調整縮放後按「回村莊」查看；「找到我」會直接回到小領主的位置。'),viewControls);
  $('center').addEventListener('click',()=>map.close());
  map.addEventListener('click',e=>{if(e.target.closest('.place-button'))map.close();});
  const menu=panel('rpg-settings','冒險選單');menu.append(document.querySelector('.journal-foot'));const note=make('p','','V0.9.23 公開試玩／開發中：點地標或角色前往，方向鍵／WASD或左下方向鈕沿道路移動。點右下「互動」會前往最近的地點。名字與部分進度只保存在目前瀏覽器。');menu.append(note);
  const shop=panel('rpg-shop','曜靈的小商店');const shopLayout=make('div','rpg-shop-layout'),portrait=make('aside','rpg-shop-portrait');portrait.innerHTML='<div class="sprite" style="--actor:2" aria-hidden="true"></div><h3>曜靈</h3><p>歡迎光臨！先照清單把物品放進籃子，再一起核對剩下的金幣。</p>';
  const card=document.querySelector('.shop-card:not(.supplies-card)');card.open=true;card.querySelector('summary').hidden=true;shopLayout.append(portrait,card);shop.append(shopLayout);
  const shopReturn=make('button','primary rpg-shop-return','採買先到這裡，回村莊 →');shopReturn.addEventListener('click',()=>shop.close());shop.append(shopReturn);
  const supply=panel('rpg-supplies','大魔王的補給與護送');document.querySelectorAll('.supplies-card').forEach(c=>supply.append(c));
  const arcade=panel('rpg-arcade','休息時間 · 小遊戲');arcade.append(document.querySelector('.play-card'));$('delivery-launch').addEventListener('click',()=>arcade.close());
  const flight=panel('rpg-flight','曜靈飛行補給 · V0.9.3');
  const flightFrame=make('iframe','rpg-flight-frame');flightFrame.title='曜靈飛行補給';flightFrame.setAttribute('referrerpolicy','same-origin');flight.append(flightFrame);
  const bridge=attachLLFlightBridge({host:window,frame:flightFrame,dialog:flight});
  const flightLaunch=make('button','primary','出發飛行補給 →');flightLaunch.id='flight-launch';flightLaunch.type='button';
  flightLaunch.addEventListener('click',()=>{document.dispatchEvent(new Event('ll:stop'));arcade.close();bridge.open();});
  arcade.append(make('h3','','曜靈飛行補給'),make('p','','兩分鐘從山腳飛到雲頂，收箱避雲、碰雲不扣貨，可暫停續玩。'),flightLaunch);
  const trail=panel('rpg-trail','出城巡查 · 混合複習');
  const depart=make('button','primary','出城巡查 →');
  depart.type='button';
  map.append(depart);
  const wall=panel('rpg-wall','城牆工坊 · 三角支架');
  const repair=make('button','primary','城牆角度 →');
  repair.type='button';
  repair.id='wall-launch';
  map.append(repair);
  const braces=[
    [45,65,'東牆支架','工匠要核對東牆的三角支架。'],
    [90,35,'城門支架','城門的支架有一個直角。'],
    [25,40,'西牆支架','西牆需要一個較扁的三角支架。'],
    [50,50,'瞭望台屋頂','瞭望台的屋頂兩側角度相同。'],
    [40,50,'糧倉屋架','村民想確認糧倉三角屋架的頂角。'],
    [35,45,'城牆旗架','工匠要核對旗架的三角形角度。']
  ];
  function drawBrace(leftAngle,rightAngle){
    const diagram=make('canvas','wall-brace');
    diagram.width=640;
    diagram.height=340;
    diagram.setAttribute('aria-hidden','true');
    const pen=diagram.getContext('2d');
    if(!pen)return diagram;
    const left=leftAngle*Math.PI/180;
    const right=rightAngle*Math.PI/180;
    const ratio=Math.sin(right)/Math.sin(left+right);
    const height=ratio*Math.sin(left);
    const base=Math.min(370,184/height);
    const leftX=(640-base)/2;
    const rightX=leftX+base;
    const topX=leftX+base*ratio*Math.cos(left);
    const topY=265-base*height;
    pen.beginPath();
    pen.moveTo(leftX,265);
    pen.lineTo(rightX,265);
    pen.lineTo(topX,topY);
    pen.closePath();
    pen.fillStyle='#dce9dc';
    pen.fill();
    pen.strokeStyle='#385a48';
    pen.lineWidth=5;
    pen.stroke();
    pen.font='bold 40px system-ui';
    pen.textAlign='center';
    pen.fillStyle='#253e31';
    pen.fillText(`${leftAngle}°`,leftX,319);
    pen.fillText(`${rightAngle}°`,rightX,319);
    pen.fillText('？',topX,topY-19);
    return diagram;
  }
  repair.addEventListener('click',()=>{
    const tasks=braces.map(([a,b,name,story])=>[
      name,
      `${story} 已知兩個內角是 ${a}° 和 ${b}°。第三個內角是幾度？`,
      180-a-b,
      `三個內角合起來是 180°。先算 ${a} ＋ ${b}，再用 180 減掉這個和。`,
      drawBrace(a,b),
      `先算兩個已知內角：${a}° ＋ ${b}° ＝ ${a+b}°。再算第三角：180° − ${a+b}° ＝ ${180-a-b}°。`
    ]);
    startRoute(wall,tasks,{
      title:'支架圖紙完成',
      detail:'六張三角形圖紙都核對好了，可以帶回村。',
      back:'帶圖紙回村',
      result:'查看工坊結果'
    });
  });
  const packing=panel('rpg-packing','村莊物資站 · 因數與倍數');
  const packingLaunch=make('button','primary','物資分裝 →');
  packingLaunch.type='button';
  packingLaunch.id='packing-launch';
  map.append(packingLaunch);
  packingLaunch.addEventListener('click',()=>{
    startRoute(packing,[
      ['麵包裝袋','24 個麵包，每袋裝 6 個。全部裝完可以裝滿幾袋？',4,'找一個數，乘以 6 剛好等於 24。能整除 24 的 6 是 24 的因數。'],
      ['分裝補給','有 18 顆蘋果和 24 個麵包，要全部分裝。每袋的蘋果一樣多、麵包也一樣多，每袋都有兩種食物。最多能分成幾袋？',6,bags=>{
        if(bags===0)return '先從 1 袋開始想。袋數要能同時整除 18 和 24。';
        if(bags>18)return '每袋至少要有 1 顆蘋果。只有 18 顆蘋果，可以先把袋數縮小。';
        const apples=18%bags,bread=24%bags;
        if(apples===0&&bread===0)return `分成 ${bags} 袋剛好分完！把 18 和 24 共有的因數列出來，再看看有沒有更大的袋數。`;
        return `試分 ${bags} 袋，蘋果剩 ${apples} 顆，麵包剩 ${bread} 個。要讓兩種都剛好分完，袋數要同時整除 18 和 24。`;
      }],
      ['車隊會合','兩輛車今天一起到站。甲車每 4 天到一次，乙車每 6 天到一次。最快再過幾天會一起到站？',12,'從 4 開始每次加 4，從 6 開始每次加 6，找兩邊第一次相同的正整數。'],
      ['工坊繩索','工坊有 45 條繩索，每捆裝 9 條。全部裝完可以裝滿幾捆？',5,'想一想，9 乘以多少等於 45？',null,'45 ÷ 9 ＝ 5，每捆 9 條，可以裝成 5 捆。'],
      ['巡守工具','有 20 把小鏟和 30 副手套，要全部分成相同的工具組。每組的小鏟數量都一樣，手套數量也都一樣，而且每組都有兩種物品。最多可以分成幾組？',10,'列出 20 和 30 的因數，找兩邊都有的最大數。',null,'20 和 30 的公因數有 1、2、5、10，最大是 10。每組 2 把小鏟和 3 副手套。'],
      ['村口燈籠','村口兩串燈籠今天一起換新。甲串每 6 天換一次，乙串每 8 天換一次。最快再過幾天會同一天換新？',24,'從 6 開始每次加 6，從 8 開始每次加 8，找第一次相同的正整數。',null,'6 的倍數有 6、12、18、24…；8 的倍數有 8、16、24…。最小的公倍數是 24。']
    ],{
      title:'物資準備完成',
      detail:'六站的食物、工具和日期都核對好了。',
      back:'帶物資清單回村',
      result:'查看分裝結果'
    });
  });
  const pick=items=>items[Math.floor(Math.random()*items.length)];
  function startTrail(){
    const order=pick(LLShopMath.orders);
    const mission=pick(LLSupplies.missions);
    const plan=pick(LLSquad.challenges);
    const team=pick(LLSquad.solutions(plan));
    const {total}=LLSupplies.needs(mission);
    const costs=order.items.map(item=>`${item.need} × ${item.price}`).join(' ＋ ');
    const bill=LLShopMath.tally(order,order.items.map(item=>item.need));
    const stops=[
      ['城門採買',`預算 ${order.budget} 枚金幣。買${order.items.map(i=>`${i.need}份${i.name}（每份${i.price}枚）`).join('、')}，還剩幾枚？`,bill.left,`先算總花費：${costs}。再用 ${order.budget} 減掉總花費。`],
      ['溪邊補給',`${mission.swords} 名劍兵每人每天吃 4 份，${mission.bows} 名弓兵每人每天吃 2 份。走 ${mission.days} 天共要幾份？`,total,`先算一天：${mission.swords} × 4 ＋ ${mission.bows} × 2。再把一天的份數乘以 ${mission.days}。`],
      ['山口會合',`護送隊有 ${plan.people} 人，其中 ${team.swords} 人是劍兵，其餘是弓兵。弓兵有幾人？`,team.bows,`用全隊 ${plan.people} 人減掉 ${team.swords} 名劍兵：${plan.people} − ${team.swords}。`]
    ];
    startRoute(trail,stops,{
      title:'巡查完成',
      detail:'三站的物資都清點好了，補給車可以跟你一起回村。',
      back:'帶補給車回村',
      result:'查看巡查結果',
      showHint:true
    });
  }
  function startRoute(dialog,stops,result){
    const stage=make('section','shop-card');
    dialog.querySelector('section')?.remove();
    dialog.append(stage);
    function show(index){
      stage.replaceChildren();
      if(index===stops.length){
        stage.append(make('h3','',result.title),make('p','',result.detail));
        const back=make('button','primary',result.back);
        back.type='button';
        back.onclick=()=>dialog.close();
        stage.append(back);
        back.focus();
        return;
      }
      const [name,question,answer,hint,diagram,explanation]=stops[index];
      const title=make('h3','',`第 ${index+1} 站／${stops.length} · ${name}`);
      title.tabIndex=-1;
      const form=make('form','');
      const label=make('label','',question);
      const input=make('input','');
      input.inputMode='numeric';
      input.autocomplete='off';
      input.enterKeyHint='done';
      label.append(input);
      const check=make('button','primary','核對答案');
      check.type='submit';
      const status=make('p','work-feedback');
      status.setAttribute('role','status');
      form.append(label,check);
      if(result.showHint){
        const hintButton=make('button','rpg-close route-hint','看解題提示');
        hintButton.type='button';
        hintButton.addEventListener('click',()=>{status.textContent=hint;});
        form.append(hintButton);
      }
      form.append(status);
      form.onsubmit=e=>{
        e.preventDefault();
        const value=input.value.trim();
        if(!/^\d+$/.test(value)){
          status.textContent='請在答案欄填入 0 或正整數。';
          input.focus();
          return;
        }
        const submitted=Number(value);
        if(submitted!==answer){
          status.textContent=(typeof hint==='function'?hint(submitted):hint)+' 可以再試一次。';
          return;
        }
        input.disabled=true;
        form.querySelector('.route-hint')?.remove();
        check.type='button';
        check.textContent=index===stops.length-1?result.result:'前往下一站';
        status.textContent=explanation?'算對了！'+explanation:'算對了！';
        check.onclick=()=>show(index+1);
        check.focus();
      };
      stage.append(title);
      if(diagram)stage.append(diagram);
      stage.append(form);
      title.focus();
    }
    map.close();
    dialog.showModal();
    show(0);
  }
  depart.addEventListener('click',startTrail);
  journal.hidden=true;
  const bar=make('nav','rpg-tools');bar.setAttribute('aria-label','遊戲工具');
  for(const [title,d] of [['地圖',map],['補給',supply],['小遊戲',arcade],['選單',menu]]){const b=make('button','',title);b.type='button';b.addEventListener('click',()=>{document.dispatchEvent(new Event('ll:stop'));d.showModal();});bar.append(b);}game.append(bar);
  const pad=make('nav','rpg-pad');pad.setAttribute('aria-label','沿村莊道路移動');
  for(const [symbol,key,label] of [['↑','ArrowUp','向上移動'],['←','ArrowLeft','向左移動'],['↓','ArrowDown','向下移動'],['→','ArrowRight','向右移動']]){const b=make('button','',symbol);b.type='button';b.dataset.direction=key;b.setAttribute('aria-label',label);b.addEventListener('click',()=>b.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true})));pad.append(b);}game.append(pad);
  const interact=make('button','rpg-interact','✦ 互動');interact.id='rpg-interact';interact.addEventListener('click',()=>document.dispatchEvent(new Event('ll:interact')));game.append(interact);
  const rotate=make('div','rpg-rotate','↻ 橫著玩更舒服｜請將手機轉成橫式；也可先直式查看。');game.append(rotate);
  window.LLImmersive={openShop(){shop.showModal();},openSupplies(){supply.showModal();}};
  document.addEventListener('ll:shop-success',()=>{shopReturn.textContent='物資核對完成，回村莊 →';summary.textContent='任務日誌 · 採買完成 ✓';});
  for(const input of shop.querySelectorAll('input'))input.addEventListener('input',()=>{shopReturn.textContent='採買先到這裡，回村莊 →';});
  shop.addEventListener('click',e=>{if(e.target.closest('#shop-next,.shop-controls button'))shopReturn.textContent='採買先到這裡，回村莊 →';});
})();

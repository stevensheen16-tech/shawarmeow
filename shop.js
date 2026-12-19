'use strict';

const rank = id => profile.upgrades[id]||0;
const value = id => upgrades[id].effect(rank(id));
const costOf = id => Math.round(upgrades[id].base*growth**rank(id));
const known = day => level.day>=day || profile.allUnlocked;
const prices = id => value(menu[id].upgrade||id);
const available = id => known(upgrades[id].day);
const effect = {};
function configureGear() {
  for(const [id,u] of Object.entries(upgrades)) if(u.tab==='equipment') effect[id]=value(id);
  Object.assign(equipment.fish,effect.fish);
  Object.assign(equipment.knife,effect.knife);
  Object.assign(equipment.bread,effect.bread);
  for(const id of Object.keys(units)) units[id]=effect[id==='bin'?'fryer':id==='board'?'bread':id][id];
}
function retrofit() {
  const oldCapacity=effect.snack.capacity;
  planDay(state.day);
  const k=state.k;
  for(const stock of Object.values(k.snacks)) {
    if(!stock.end) stock.left+=effect.snack.capacity-oldCapacity;
  }
  for(const [key,size] of Object.entries({boards:units.board,grill:units.grill,fryer:units.fryer,
    drink:units.drink,coffee:units.coffee,warmer:units.warmer})) {
    while(k[key].length<size) k[key].push(null);
  }
  while(state.seats.length<level.seats) state.seats.push(null);
  if(!state.time) state.portions=equipment.fish.capacity;
  stationSetup();
  render();
}
function detail(id) {
  const u=upgrades[id],current=rank(id),n=current+1;
  if(u.slot) return current?'可随时换搭':u.desc;
  if(id==='bag'||id==='snack') {
    const summary=lv=>{
      const v=u.effect(lv);
      const mark=lv>=u.max?u.marks[u.max]:lv>=5?u.marks[5]:'';
      const stats=id==='bag'?'保热 +'+v.hotBonus+'秒':v.capacity+'份 / '+v.refill+'秒';
      return mark?stats+' '+mark:stats;
    };
    return summary(current)+(current>=u.max?'':' → '+summary(n));
  }
  if(current>=u.max && id==='grill') return '自动翻面 · 永不变焦';
  if(current>=u.max && id==='coffee') return '免拉花 · 双杯同时做';
  if(current>=u.max) return id==='knife'?`自动削鱼 · 每 ${value(id).autoInterval} 秒一份`:u.marks?.[u.max]||'已经满级';
  const a=u.effect(current),b=u.effect(n);
  const change=(get,unit='')=>`${get(a)} → ${get(b)}${unit?' '+unit:''}`;
  const percent=x=>Math.round((x-1)*1000)/10+'%';
  const faster=()=>change(v=>Math.round(v.speed*100)+'%','（越短越快）');
  const seconds=key=>change(v=>v[key].toFixed(1),'秒');
  const wait=()=>current?`间隔 ${seconds('wait')}（越短越快）`:`未上岗 → 每 ${b.wait.toFixed(1)} 秒一次`;
  const mark=u.marks?.[n];
  const bonus=mark?' · '+mark:'';
  if(u.tab==='dish') return '售价加成 '+change(percent)+(n>=5?' · '+(mark||u.marks[5]):'');
  switch(id) {
    case 'fish': return `烤好 ${seconds('roast')}（更快）<br>鱼柱 ${change(v=>v.capacity,'份')}`+
      (a.trayCapacity!==b.trayCapacity?`，托盘 ${change(v=>v.trayCapacity,'份')}`:bonus);
    case 'knife':
      if(b.autoInterval) return `手动 → 自动削鱼（每 ${b.autoInterval} 秒一份）`;
      if(n<=6) return '每刀削下一份的 '+change(v=>Math.round(v.normal*100)+'%')+bonus;
      return '划动距离 '+change(v=>Math.round(v.stroke/u.effect(0).stroke*100)+'%')+'（更省力）';
    case 'bread': return '补货 '+seconds('refill')+'（更快）'+bonus;
    case 'fryer': return `油炸用时 ${faster()}<br>薯条格 ${change(v=>v.bin,'份')}${bonus}`;
    case 'grill': return '烤串用时 '+faster()+bonus;
    case 'drink': return '接奶与搅拌 '+faster()+bonus;
    case 'coffee': return '出咖啡 '+change(v=>(menu.latte.time*v.speed).toFixed(1),'秒')+'（更快）'+bonus;
    case 'blender': return b.auto?'手动 → 自动搅拌（不用再按住）':'顺滑容错 '+seconds('window')+'（越长越好做）';
    case 'warmer': return b.duration===Infinity?`保热 ${Math.round(recipes.warm*a.duration)} 秒 → 永久保温`:
      '保热 '+change(v=>Math.round(recipes.warm*v.duration),'秒')+'（更久）'+bonus;
    case 'seats': return '耐心加成 '+change(v=>percent(v.patience))+(n===5?' · 多一个座位':'（等得更久）');
    case 'sign': return '额外来客 '+change(v=>v,'位')+'，超上限每位改加 '+Math.round(orderRates.overflowTip*100)+'% 小费';
    case 'music': return '小费加成 '+change(percent)+'（赚得更多）';
    case 'bell': return '每天连击保护 '+change(v=>v,'次');
    case 'heater': return '羊奶和拿铁额外保热 '+change(v=>v,'秒');
    case 'time': return '每天额外营业 '+change(v=>v,'秒');
    case 'chef': return `每次下厨 ${current?change(v=>v.duration,'秒'):'未上岗 → '+b.duration+' 秒'}`+
      (a.times===b.times?`，每天 ${b.times} 次`:`，每天 ${change(v=>v.times,'次')}`);
    case 'cashier': return wait()+'，每单多收 '+change(v=>v.bonus,'金');
    case 'waiter': return '送餐 · '+wait();
    case 'apprentice': return wait()+'，帮做'+(['薯条','薯条和串'][current]||'全部小吃');
    default: return u.desc;
  }
}
const button=(id,text,cls='',disabled=false)=>`<button type="button" data-testid="${id}" class="${cls}" ${disabled?'disabled':''}>${text}</button>`;
const illustration=(content,box='-70 -70 140 140')=>`<svg viewBox="${box}" color="#fff9df" stroke="#663624" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">${content}</svg>`;
const pager=(page,pages)=>pages>1?`<nav>${button('prev','上一页','light',page===0)}<b>${page+1} / ${pages}</b>${button('next','下一页','light',page+1>=pages)}</nav>`:'';
function openPanel(type,title,html) {
  cafeAudio.stopMusic();
  mode=type;
  scene.classList.add('paused');
  $('panel').hidden=false;
  $('panel').dataset.testid=type;
  $('basic').hidden=true;
  $('window').hidden=false;
  $('window').innerHTML=`<header><h1>${title}</h1>${button('close','关闭','light')}</header>${html}`;
}
let tab='equipment', pageNo=0;
const shopIcons={
  fish:'spindle',knife:'slices',bread:'flatbread',bag:'paperBag',fryer:'fries',grill:'skewer',drink:'milk',coffee:'latte',blender:'shake',snack:'cookies',warmer:'warmerIcon',
  apprentice:'ginger',cashier:'tabbyCat',waiter:'cow',chef:'nuomi',
  seats:'catTree',sign:'litSign',music:'musicBox',bell:'fishChime',heater:'radiator',time:'shopClock',
  cream:'cakeShop',midnight:'nightBowl',sakura:'cherryBlossom',snow:'snowCabin',beach:'beachStand'
};
function shop(category=tab,page=pageNo,feedback='') {
  tab=category;
  pageNo=page;
  const keys=Object.keys(upgrades).filter(available);
  const ids=keys.filter(id=>upgrades[id].tab===tab);
  const score=id=>costOf(id)/(upgrades[id].marks?.[rank(id)+1]?3:upgrades[id].tab==='staff'?2:1);
  const best=keys.filter(id=>rank(id)<upgrades[id].max&&!upgrades[id].slot).sort((a,b)=>score(a)-score(b))[0];
  const cards=ids.slice(page*6,page*6+6).map(id=>{
    const u=upgrades[id],n=rank(id),cost=costOf(id),owned=n>=u.max;
    const on=u.slot&&profile.wear[u.slot]===id;
    const pic=u.slot==='hat'?`<g transform="translate(0 45)">${hats[id]}</g>`:u.slot==='clothes'?`<g transform="translate(0 -49)">${clothes[id]}</g>`:u.food?icon(u.food,0,0,106):use(shopIcons[id],0,id==='fish'?-50:0,id==='fish'?.23:1);
    const label=owned?(u.slot?on?'使用中':'换上':'满级'):cost+' 金';
    return `<div class="product ${owned?'gold':''}">${illustration(pic)}
      <div><b>${id===best?'<span class="recommend">推荐</span>':''}${u.name} ${u.slot?'':n+'/'+u.max}</b><small>${detail(id)}</small></div>
      ${button('shop-upgrade-'+id,label,'buy',owned?!u.slot||on:!canBuy(cost))}</div>`;
  }).join('');
  const preview=tab==='outfit'?`<div class="outfit-preview" data-testid="outfit-preview">
    ${illustration(use('nuomi'),'-98 -96 196 184')}
    <b>帽子：${outfitName('hat')}　衣服：${outfitName('clothes')}</b>
    <span role="status">${feedback}</span></div>`:'';
  openPanel('shop','升级商店',`<div class="summary">${level.rules.name?level.rules.name+' · '+level.rules.note+'　':''}金币 ${profile.coins}　${best?'推荐 · '+upgrades[best].name+'（'+tabs[upgrades[best].tab]+'）':'全部满级'}</div>
    <nav>${Object.entries(tabs).map(([id,name])=>button('shop-tab-'+id,name,id===tab?'':'light')).join('')}</nav>
    ${preview}<div class="grid">${cards||'<p>第 8 天起可以招募帮手。</p>'}</div>${pager(page,Math.ceil(ids.length/6))}
    ${button('next-day',`${state.time?'继续':'开始'}第 ${state.day} 天`)}`);
}
function canBuy(cost) { return profile.cheats.infiniteCoins||profile.coins>=cost; }
function buy(id) {
  const u=upgrades[id];
  if(!u||!available(id)) return;
  if(rank(id)<u.max) {
    const cost=costOf(id);
    if(!canBuy(cost)) return;
    if(!profile.cheats.infiniteCoins) profile.coins-=cost;
    profile.upgrades[id]=rank(id)+1;
  }
  sound('upgrade');
  if(u.slot) profile.wear[u.slot]=id;
  retrofit();
  save();
  shop(tab,pageNo,u.tab==='outfit'?'糯米换上了 '+u.name:'');
}
function home() {
  if(state.result) return showResult();
  cafeAudio.stopMusic();
  mode='ready';
  dress();
  taps=[];
  const {rules}=level;
  const news=level.unlock.filter(id=>menu[id]).map(id=>menu[id].name);
  panel('沙威喵传奇',`第 ${state.day} 天 · ${rules.name?rules.name+' · '+rules.note:state.time?'糯米在等你回来':news.length?'新上架 '+news.join('、'):'拖给顾客，别忘了收钱'}`,state.time?'继续营业':'开始营业',state.time?'resume':'start');
  $('links').innerHTML=button('shop','商店','light')+button('album','图鉴','light')+button('settings','设置','light');
}
function uiAction(id) {
  if(id==='start'||id==='resume'||id==='next-day') return resume();
  if(id==='shop') return shop('equipment',0);
  if(id==='close'||id==='home') return home();
  if(id==='settle-shop') {
    lastPet=0;
    notice=null;
    dress();
    planDay(state.day+1);
    state=newDay();
    stationSetup();
    render();
    save();
    return shop('equipment',0);
  }
  if(mode!=='shop') return extraAction(id);
  if(mode==='shop') {
    if(id.startsWith('shop-tab-')) shop(id.slice(9),0);
    if(id.startsWith('shop-upgrade-')) buy(id.slice(13));
    if(id==='next'||id==='prev') shop(tab,pageNo+(id==='next'?1:-1));
  }
}

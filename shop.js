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
  planDay(state.day);
  const k=state.k;
  for(const [key,size] of Object.entries({boards:units.board,grill:units.grill,fryer:units.fryer,
    drink:units.drink,coffee:units.drink,warmer:units.warmer})) {
    while(k[key].length<size) k[key].push(null);
  }
  while(state.seats.length<level.seats) state.seats.push(null);
  if(!state.time) state.portions=equipment.fish.capacity;
  stationSetup();
  render();
}
function detail(id) {
  const u=upgrades[id],n=rank(id)+1;
  if(n>u.max) return u.slot?'可随时换搭':'已经满级';
  const v=u.effect(n);
  if(u.tab==='dish') return `售价 +${Math.round((v-1)*100)}%${n===5?' · 金边，更受欢迎':''}`;
  const faster=`用时减少 ${Math.round((1-v.speed)*100)}%`;
  const text={
    fish:`${v.capacity} 份，${v.roast?.toFixed(1)} 秒烤好`,
    knife:n<6?`一刀能削下整份鱼肉的 ${Math.round(v.normal*100)}%`:n===6?'轻划一下':`一刀削满一份，比最初少划 ${Math.round(100*(1-v.stroke/upgrades.knife.effect(0).stroke))}%`,
    bread:`${v.refill?.toFixed(1)} 秒补货`,
    fryer:`${faster}，存 ${v.bin} 份`,grill:faster,drink:faster,
    blender:`最佳时段 ${v.window?.toFixed(1)} 秒`,
    snack:`一抓 ${v.batch} 份，余量留在罐口`,
    warmer:`保持热度 ${Math.round(30*v.duration)} 秒`,
    chef:`每次 ${v.duration} 秒，每天 ${v.times} 次`,
    cashier:`每 ${v.wait?.toFixed(1)} 秒收钱，额外 +${n}`,
    waiter:`每 ${v.wait?.toFixed(1)} 秒送一杯`,
    apprentice:`每 ${v.wait?.toFixed(1)} 秒处理${['薯条','薯条和串'][n-1]||'全部小吃'}`
  }[id]||u.desc;
  const mark=u.marks?.[n];
  return mark?(n===10&&id==='warmer'?mark:text+' · '+mark):text;
}
const button=(id,text,cls='',disabled=false)=>`<button type="button" data-testid="${id}" class="${cls}" ${disabled?'disabled':''}>${text}</button>`;
const illustration=(content,box='-70 -70 140 140')=>`<svg viewBox="${box}" stroke="#663624" stroke-linecap="round" stroke-linejoin="round" stroke-width="3">${content}</svg>`;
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
function shop(category=tab,page=pageNo) {
  tab=category;
  pageNo=page;
  const keys=Object.keys(upgrades).filter(available);
  const ids=keys.filter(id=>upgrades[id].tab===tab);
  const score=id=>costOf(id)/(upgrades[id].marks?.[rank(id)+1]?3:upgrades[id].tab==='staff'?2:1);
  const best=keys.filter(id=>rank(id)<upgrades[id].max&&!upgrades[id].slot).sort((a,b)=>score(a)-score(b))[0];
  const cards=ids.slice(page*6,page*6+6).map(id=>{
    const u=upgrades[id],n=rank(id),cost=costOf(id),owned=n>=u.max;
    const on=u.slot&&profile.wear[u.slot]===id;
    const pic=u.slot==='hat'?`<g transform="translate(0 45)">${hats[id]}</g>`:u.slot==='clothes'?`<g transform="translate(0 -49)">${clothes[id]}</g>`:u.food?icon(u.food,0,0,106):use(({fish:'spindle',knife:'slices',bread:'flatbread',fryer:'fries',grill:'skewer',drink:'milk',blender:'shake',snack:'cookies',warmer:'warmerIcon',apprentice:'ginger',cashier:'tabbyCat',waiter:'cow',chef:'nuomi'})[id]||'star',0,id==='fish'?-50:0,id==='fish'?.23:1);
    const label=owned?(u.slot?on?'使用中':'换上':'满级'):cost+' 金';
    return `<div class="product ${owned?'gold':''}">${illustration(pic)}
      <div><b>${id===best?'<span class="recommend">推荐</span>':''}${u.name} ${u.slot?'':n+'/'+u.max}</b><small>${detail(id)}</small></div>
      ${button('shop-upgrade-'+id,label,'buy',owned?!u.slot||on:!canBuy(cost))}</div>`;
  }).join('');
  openPanel('shop','升级商店',`<div class="summary">${level.rules.name?level.rules.name+' · '+level.rules.note+'　':''}金币 ${profile.coins}　${best?'推荐 · '+upgrades[best].name+'（'+tabs[upgrades[best].tab]+'）':'全部满级'}</div>
    <nav>${Object.entries(tabs).map(([id,name])=>button('shop-tab-'+id,name,id===tab?'':'light')).join('')}</nav>
    <div class="grid">${cards||'<p>第 8 天起可以招募帮手。</p>'}</div>${pager(page,Math.ceil(ids.length/6))}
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
  shop();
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

'use strict';

const backupKey='shawarmeow.save.v1.beforeCheats';
const switches={
  infiniteCoins:'无限金币',neverAngry:'顾客永远不生气',pauseTime:'暂停营业时间',noBurn:'小吃永不焦',
  infiniteCook:'糯米无限下厨',tripleTips:'每单三倍小费'
};
const defaults=()=>Object.fromEntries(Object.keys(switches).map(k=>[k,false]));
const cheating=()=>Object.values(profile.cheats).some(Boolean);
function backup() {
  save();
  try {
    if(!localStorage.getItem(backupKey)) localStorage.setItem(backupKey,localStorage.getItem(key));
    return true;
  } catch { $('warning').hidden=false; return false; }
}
function changeDay(day) {
  if(!Number.isSafeInteger(day)||day<1) return false;
  cancelGesture();
  notice=null;
  lastPet=0;
  planDay(day);
  state=newDay();
  stationSetup();
  render();
  home();
  save();
  return true;
}
function restoreBackup(confirmed=false) {
  if(confirmed!==true) { confirmAction('restore');return false; }
  const copy=localStorage.getItem(backupKey);
  if(!copy) return false;
  profile=readProfile(JSON.parse(copy));
  state=profile.day;
  planDay(state.day);
  notice=null;
  stationSetup();
  render();
  if(state.time>=level.duration&&!state.result) {
    mode='closing';
    $('panel').hidden=true;
    settle();
  } else home();
  save();
  return true;
}
function cheat(id,arg) {
  if(!backup()) return false;
  if(Object.hasOwn(switches,id)) profile.cheats[id]=arg==null?!profile.cheats[id]:Boolean(arg);
  else if(id==='addCoins') profile.coins+=10000;
  else if(id==='maxUpgrades') {
    for(const [name,u] of Object.entries(upgrades)) profile.upgrades[name]=u.max;
    retrofit();
  } else if(id==='unlockAll') {
    profile.allUnlocked=true;
    for(const name of Object.keys(helpers)) profile.upgrades[name]=Math.max(1,rank(name));
    retrofit();
  } else if(id==='jumpToDay') return changeDay(Number(arg));
  else if(id==='disableAll') profile.cheats=defaults();
  else return false;
  if(id==='infiniteCook'||id==='disableAll') stationSetup();
  render();
  save();
  return true;
}
function cheatPanel() {
  if(!backup()) return;
  const actions={addCoins:'金币 +10000',maxUpgrades:'所有升级满级',unlockAll:'解锁全部菜品和帮手',disableAll:'关闭全部作弊'};
  openPanel('cheats','糯米的秘密菜单',`<p>第 ${state.day} 天　·　${profile.coins} 金币　·　已备份第一次开挂前的进度</p>
   <div class="toggles">${Object.entries(switches).map(([id,label])=>button('cheat-'+id,label+(profile.cheats[id]?' · 开':' · 关'),profile.cheats[id]?'':'light')).join('')}
   ${Object.entries(actions).map(([id,label])=>button('cheat-'+id,label,'light')).join('')}</div>
   <nav><input aria-label="营业天数" data-testid="cheat-day" id="jump" type="number" min="1" inputmode="numeric" value="${state.day}">
   ${button('cheat-jumpToDay','跳到这一天')}${button('restore','恢复开挂前的存档','light')}</nav>`);
}
function confirmAction(id) {
  const reset=id==='reset';
  openPanel('confirm',reset?'重新开始吗？':'恢复第一次开挂前的进度？',`<p>${reset?'当前存档和作弊备份都会清除。':'将覆盖现在的金币、升级和营业进度。'}</p>
    <nav>${button('cancel-'+id,'取消','light')}${button('confirm-'+id,'确认'+(reset?'重置':'恢复'))}</nav>`);
}
function audioButton(key,paused=false) {
  const name=key==='sound'?'音效':'音乐';
  return button((paused?'pause-':'')+key,name+' · '+(profile[key]?'开':'关'),profile[key]?'':'light');
}
function pauseLinks() {
  $('links').innerHTML=audioButton('music',true)+audioButton('sound',true)+button('home','回主界面','light');
}
function settings() {
  openPanel('settings','设置',`<div class="settings">
    ${audioButton('music')}
    ${audioButton('sound')}
    ${button('pen-mode','手写笔模式 · '+(profile.pen?'开':'关'),profile.pen?'':'light')}
    <p>手写笔模式下，轻轻移动笔尖就能拖起食物。<br>两种模式都支持笔压。</p>
    ${button('reset','重置存档','light')}</div>
    <small class="version" data-testid="settings-version">版本 V${GAME_VERSION}</small>`);
}
const books={customers:'顾客猫',cards:'盲盒猫',foods:'解锁过的菜'};
let book,bookPage;
function album(type='customers',page=0) {
  book=type;
  bookPage=page;
  const foods=type==='foods';
  const ids=Object.keys(foods?menu:customers);
  const list=ids.map(id=>{
    const data=foods?menu[id]:customers[id];
    const found=foods?(openFood(id)||profile.foods.includes(id)):type==='customers'?profile.seen.includes(id):profile.cards.includes(id);
    const pic=found?(foods?icon(id,0,0,110):use(id,0,5,.93)):use('paw');
    const label=foods?(menu[id].kind==='topping'||menu[id].kind==='sauce'?'卷饼配料':'售价')+' · '+Math.round(menu[id].price*prices(id))+' 金':type==='customers'?data.trait:'盲盒收藏';
    return `<div class="product ${found&&(type==='cards'||foods&&rank(data.upgrade||id)>=5)?'gold':''}">${illustration(pic)}
      <div><b>${found?data.name:'尚未收集'}</b><small>${found?label:type==='cards'?'售出盲盒猫饼干试试':Number.isFinite(data.day)?'第 '+data.day+' 天起':'特殊来客'}</small></div></div>`;
  });
  openPanel('album','糯米的图鉴',`<nav>${Object.entries(books).map(([id,name])=>button('album-'+id,name,id===type?'':'light')).join('')}</nav>
   <div class="grid">${list.slice(page*8,page*8+8).join('')}</div>${pager(page,Math.ceil(ids.length/8))}`);
}
function extraAction(id) {
  if(id==='nuomi-home'&&mode==='ready') return pet();
  if(id==='settings') return settings();
  const name=id.replace(/^pause-/,'');
  if(name==='music'||name==='sound'||id==='pen-mode') {
    const key=id==='pen-mode'?'pen':name;
    profile[key]=!profile[key];
    if(key==='sound'&&!profile.sound) cafeAudio.silence();
    save();
    return mode==='paused'?pauseLinks():settings();
  }
  if(id==='reset'||id==='restore') return confirmAction(id);
  if(id==='cancel-reset') return settings();
  if(id==='cancel-restore') return cheatPanel();
  if(id==='confirm-restore') return restoreBackup(true);
  if(id==='confirm-reset') {
    localStorage.removeItem(backupKey);
    localStorage.removeItem(key);
    profile=initialProfile();
    return changeDay(1);
  }
  if(id==='album') return album();
  if(mode==='album') {
    if(id.startsWith('album-')) return album(id.slice(6));
    if(id==='next'||id==='prev') return album(book,bookPage+(id==='next'?1:-1));
  }
  if(mode==='cheats'&&id.startsWith('cheat-')) {
    const action=id.slice(6);
    if(action==='day') return;
    if(action==='jumpToDay') {
      if(!cheat(action,$('jump').value)) $('jump').value=state.day;
      return;
    }
    cheat(action);
    cheatPanel();
  }
}
function freezeCopy(value) {
  function freeze(v) {
    if(v&&typeof v==='object') { Object.values(v).forEach(freeze); Object.freeze(v); }
    return v;
  }
  return freeze(JSON.parse(JSON.stringify(value)));
}
function publicState() {
  const k=state.k;
  const describe=item=>item?{...item,temperature:temperature(item)}:null;
  const slots=(key,show=true)=>show?k[key].map(describe):[];
  const devices={
    fish:{portions:state.portions,shaved:state.shaved,trayCount:trayCount(),trayCapacity:equipment.fish.trayCapacity,roastAt:state.roastAt,capacity:equipment.fish.capacity},
    knife:{...equipment.knife},bread:{remaining:state.bread,refillAt:state.breadAt},boards:k.boards,bag:describe(k.bag),
    bagEffect:{level:rank('bag'),...effect.bag},snackEffect:{...effect.snack},
    fryer:slots('fryer',openFood('fries')),grill:slots('grill',openFood('skewer')),warmer:slots('warmer',openFood('fries')),
    drink:slots('drink',openFood('milk')),blender:describe(k.blender),coffee:slots('coffee',openFood('latte')),
    fridge:describe(k.fridge),fries:k.fries.map(describe),snacks:k.snacks,selected:k.selected,
    powerOff:powerOff(),chefUntil:state.chefUntil,chefUses:state.uses
  };
  return freezeCopy({mode,day:state.day,coins:profile.coins,time:state.time,kitchenTime:state.now,
    duration:level.duration,event:level.event,goals:level.goals,arrivals:level.arrivals,
    upgrades:Object.fromEntries(Object.keys(upgrades).map(id=>[id,rank(id)])),
    customers:state.seats.map((s,i)=>s?.order?{...s,seat:i}:null).filter(Boolean),
    seats:state.seats,devices,cooldowns:cooldowns(),trayCount:trayCount(),friesCount:k.fries.length,counterCoins:state.seats.map(s=>s?.payment||null),
    cheats:profile.cheats,unlocked:Object.keys(menu).filter(openFood),combo:state.combo,served:state.served,
    settings:{music:profile.music,sound:profile.sound,pen:profile.pen},wear:profile.wear,seen:profile.seen,cards:profile.cards,result:state.result});
}
function exposeGame() {
  const debug={restoreBackup, setCheat:(name,on)=>Object.hasOwn(switches,name)&&cheat(name,on)};
  for(const id of ['addCoins','maxUpgrades','unlockAll','jumpToDay','disableAll',...Object.keys(switches)]) debug[id]=arg=>cheat(id,arg);
  debug.setDay=debug.jumpToDay;
  const api={version:GAME_VERSION,debug:Object.freeze(debug),get state(){return publicState();}};
  for(const id of Object.keys(publicState())) Object.defineProperty(api,id,{enumerable:true,get:()=>publicState()[id]});
  Object.defineProperty(window,'__game',{value:Object.freeze(api)});
}

'use strict';
const markings={
  points:'<path d="M-44-22Q0-64 44-22Q48 12 0 27Q-48 12-44-22" fill="#995f45"/><path d="M-34-9h18m32 0h18" stroke="#81ddfc" stroke-width="15"/>',
  moon:'<path d="M6-40A12 12 0 1 0 12-24Q-2-22 6-40" fill="#ffdc7d"/><path d="M-33-9h16m34 0h16" stroke="#ffca62" stroke-width="16"/>',
  wrinkle:'<path d="M-17-32Q0-20 17-32M-13-24Q0-16 13-24M-48-10l9 7m87-7-9 7" fill="none" stroke="#ad5c4f"/>',
  gem:'<path d="M-11 37L0 29L11 37L0 51Z" fill="#59bda8"/>',
  fold:'<path d="M-60-24Q-66-64-41-55L-16-41L-44-15ZM60-24Q66-64 41-55L16-41L44-15Z" fill="#d59972"/>',
  ruff:'<path d="M-56 9L-63 39L-39 35L-33 48L-16 40L0 56L15 40L34 47L39 35L60 40L55 7Q0 40-56 9" fill="#fff1cf"/>',
  flower:'<g fill="#f2929b"><circle cx="-44" cy="-44" r="10"/><circle cx="-31" cy="-40" r="10"/><circle cx="-40" cy="-30" r="10"/><circle cx="-40" cy="-38" r="5" fill="gold"/></g>',
  baby:'<use href="#bow" y="38" color="#ff8689"/>',
  glasses:'<g stroke="#39293f" fill="#effcff55" stroke-width="4"><circle cx="-25" cy="-9" r="18"/><circle cx="25" cy="-9" r="18"/><path d="M-7-9H7M-43-9l-16-6M43-9l16-6"/></g>'
};
function catArt() {
  for(const [id,c] of Object.entries(customers)) {
    if(!c.coat || $(id)) continue;
    const stripe=c.stripe?`<g clip-path="url(#mask)"><use href="#tabby" color="${c.stripe}"/></g>`:'';
    $('art').insertAdjacentHTML('beforeend',`<g id="${id}"><use href="#bib" color="${c.coat}"/>
      <use href="#head" fill="${c.coat}"/>${stripe}${use('ears')}${markings[c.mark]||''}${use('eyes')}${use('face')}</g>`);
  }
}
function staffArt(ids) {
  dress();
  const hired=Object.keys(helpers).filter(id=>rank(id)&&available(id));
  $('employees').innerHTML=hired.filter(id=>id!=='chef').map(id=>`<g data-testid="helper-${id}">${fixtures[id]}</g>`).join('');
  const chef=hired.includes('chef')||profile.cheats.infiniteCook;
  if(chef) ids.push('nuomi-cook');
  $('chefButton').innerHTML=chef?fixtures.chef:'';
  const count=rank('fish')>=5?2:1;
  $('roast').innerHTML=`<g class="turn">${count===1?'<use href="#spindle" transform="scale(1.65 1)"/>':'<use href="#spindle" x="-38"/><use href="#spindle" x="38"/>'}</g>`;
  $('roast').classList.toggle('gilded',rank('fish')===10);
  scene.dataset.theme=profile.wear.theme;
  season();
}
function chefStatus() {
  const infinite=profile.cheats.infiniteCook;
  const unlocked=infinite||!!rank('chef')&&available('chef');
  const remaining=Math.max(0,state.chefUntil-state.now);
  const usesLeft=Math.max(0,value('chef').times-state.uses);
  const active=infinite||(!level.rules.strike&&remaining>0);
  const progress=remaining/(state.chefDuration||value('chef').duration);
  const ready=unlocked&&!active&&!level.rules.strike&&usesLeft>0;
  return {unlocked,active,infinite,remaining,progress,usesLeft,ready,canCook:ready};
}
const staffX={apprentice:834,waiter:925,cashier:1016};
function cooldowns() {
  const result={chef:chefStatus()};
  for(const id of Object.keys(staffX)) {
    const unlocked=!!rank(id)&&available(id);
    const wait=value(id).wait, remaining=Math.max(0,(state.nextHelp[id]||0)-state.now);
    result[id]={unlocked,wait,remaining,ready:unlocked&&!remaining};
  }
  return result;
}
function staffStatusArt() {
  const stats=cooldowns(), chef=stats.chef;
  let art='';
  for(const [id,x] of Object.entries(staffX)) {
    const {unlocked,remaining,wait}=stats[id];
    if(!unlocked) continue;
    const width=Math.round(68*Math.max(0,1-remaining/wait));
    const action=state.helpTips?.[id];
    art+=`<g data-testid="cooldown-${id}" transform="translate(${x} 175)">
      <rect x="-37" y="-7" width="74" height="14" rx="7" fill="#703e2c" stroke="#fff5cc" stroke-width="2"/>
      <rect x="-34" y="-4" width="${width}" height="8" rx="4" fill="${remaining?'#ffbc52':'#90d593'}" stroke="none"/>
      ${action?.until>state.now?tag(0,-26,action.text,'#7b3624',89):''}</g>`;
  }
  $('chefButton').classList.toggle('chefReady',chef.ready);
  if(chef.unlocked) {
    const label=chef.active?'糯米下厨中':chef.ready?'糯米可以下厨了':level.rules.strike?'今天休息':'今日已用完';
    const time=chef.infinite?'无限':(chef.active?Math.ceil(chef.remaining)+'秒 · ':'')+'余'+chef.usesLeft+'次';
    if($('chefTimer').textContent!==time) $('chefTimer').textContent=time;
    art+=tag(1114,96,label,'#883d25',118);
    if(chef.active&&!chef.infinite) art+=`<g data-testid="chef-progress">
      <rect x="1075" y="351" width="78" height="5" rx="2.5" fill="#57241d" stroke="none"/>
      <rect x="1075" y="351" width="${78*chef.progress}" height="5" rx="2.5" fill="#ffdf65" stroke="none"/></g>`;
  }
  return art;
}
function hireChef() {
  if(level.rules.strike) return message('糯米今天罢工');
  const chef=value('chef');
  if(state.chefUntil>state.now) return message('糯米下厨中');
  if(state.uses>=chef.times) return message('今天已经下厨啦');
  state.uses++;
  state.chefDuration=chef.duration;
  state.chefUntil=state.now+chef.duration;
  message('糯米下厨中');
}
// 按剩余耐心比例排，避免总是先照顾左侧或慢性子的客人。
function urgentSeats() {
  const ratio=s=>(s.deadline-state.time)/patienceOf(s.cat);
  return state.seats.map((s,i)=>i).filter(i=>{
    const s=state.seats[i];
    return s?.order&&!s.bill&&!s.leaving&&s.reveal<=state.now;
  }).sort((a,b)=>ratio(state.seats[a])-ratio(state.seats[b]));
}
function helpWanted(food,temp='hot',seats=urgentSeats()) {
  return seats.find(i=>{
    const s=state.seats[i];
    return (customers[s.cat].style!=='hot'||temp==='hot')&&
      s.order.some((o,j)=>!s.done.includes(j)&&match(o)===match(food));
  })??-1;
}
function apprentice() {
  const k=state.k, types=value('apprentice').types;
  const names={fries:'薯条',skewer:'烤串',prawn:'炸虾'};
  // 先处理炉上即将烧焦的食物，再按顾客耐心补货。
  for(const [name,group] of [['grill',k.grill],['fryer',k.fryer]]) {
    for(const [i,item] of group.entries()) {
      if(!item || !types.includes(item.food) || (name==='fryer'&&effect.fryer.auto)) continue;
      const source=(name==='fryer'?'fryer-basket-':'grill-slot-')+i;
      if(gesture?.source===source) continue;
      if(item.phase==='flip') {
        useKitchen({source},source);
        return '小橘翻面';
      }
      if(item.phase!=='ready') continue;
      const fries=item.food==='fries',slot=k.warmer.indexOf(null);
      if(fries?k.fries.length>=units.bin:slot<0) continue;
      useKitchen({source},fries?'topping-fries':'warmer-slot-'+slot);
      return '小橘做好'+names[item.food];
    }
  }
  const demand={};
  for(const i of urgentSeats()) {
    const s=state.seats[i];
    for(const food of types) {
      const count=s.order.filter((v,j)=>!s.done.includes(j)&&clean(v).split(':').includes(food)).length;
      if(!count) continue;
      demand[food]=(demand[food]||0)+count;
      const type=food==='skewer'?'grill':'fryer';
      const slot=k[type].indexOf(null);
      const stock=k[type].filter(it=>it?.food===food&&it.phase!=='burnt')
        .reduce((sum,it)=>sum+(food==='fries'?it.remaining??recipes.batch:1),0)+
        (food==='fries'?k.fries.length:k.warmer.filter(it=>it?.food===food).length);
      if(slot>=0&&demand[food]>stock) {
        cook(type,slot,food);
        return '小橘做'+names[food];
      }
    }
  }
}
function serveSnacks() {
  state.seats.forEach((s,i)=>{
    if(!s?.order||s.leaving||s.bill||state.now<Math.max(s.reveal,s.intro||0)+effect.snack.serveDelay) return;
    s.order.forEach((food,j)=>{
      const item=menu[dishOf(food)];
      if(item.kind!=='snack'||s.done.includes(j)) return;
      const source=item.source||'snack-'+food.replace(':','-');
      if(gesture?.source===source||!itemAt(source)) return;
      if(deliver(i,food,'stable')) consume(source);
    });
  });
}
function serveDrink() {
  const k=state.k;
  const sources=['drink-outlet-0','drink-outlet-1','blender','fridge','coffee-cup-0','coffee-cup-1',...k.warmer.map((_,i)=>'warmer-slot-'+i)];
  const drinks=sources.filter(source=>{
    const item=itemAt(source);
    if((source==='blender'&&isBlender(gesture?.source))||gesture?.source===source||item?.phase!=='ready'||menu[dishOf(item.food)].kind!=='drink') return false;
    return item.food!=='milk'||!(k.blender?.phase==='loaded'||holdingShake());
  });
  if(!drinks.length) return;
  const seats=urgentSeats();
  for(const i of seats) {
    const source=drinks.find(id=>{
      const it=itemAt(id);
      return helpWanted(it.food,temperature(it),seats)===i;
    });
    if(!source) continue;
    const food=itemAt(source).food;
    useKitchen({source},'customer-'+i);
    return '递上'+({milk:'羊奶',latte:'拿铁',shake:'奶昔',orange:'橘子水'}[food]||menu[food].name);
  }
}
function takeCoins() {
  const i=state.seats.findIndex(s=>s?.payment);
  if(i<0) return;
  const payment=state.seats[i].payment;
  payment.tip+=value('cashier').bonus;
  collect(i);
  return '收钱 +'+(payment.price+payment.tip);
}
const staffActions={apprentice,waiter:serveDrink,cashier:takeCoins};
function assist() {
  if(effect.snack.serve) serveSnacks();
  for(const [id,act] of Object.entries(staffActions)) {
    if(!rank(id)||!available(id)||state.nextHelp[id]>state.now) continue;
    const text=act();
    if(!text) continue;
    state.nextHelp[id]=state.now+value(id).wait;
    state.helpTips||={};
    state.helpTips[id]={text,until:state.now+1.6};
  }
  if(profile.cheats.infiniteCook||(!level.rules.strike && state.chefUntil>state.now)) {
    state.seats.forEach((s,i)=>{
      if(!s?.order||s.bill||s.leaving||s.reveal>state.now||s.intro>state.now) return;
      const wrap=s.order.find((o,j)=>!s.done.includes(j)&&dishOf(o)==='wrap');
      if(wrap) deliver(i,clean(wrap));
    });
  }
}
function stopCombo() {
  if(state.combo>0 && state.saves<value('bell')) state.saves++;
  else state.combo=0;
}
function patienceOf(id) { return customers[id].patience*value('seats').patience; }
function powerOff() {return state.time<level.duration*(level.rules.outage||0);}
function extras(food,i) {
  if(food==='mystery') {
    const ids=Object.keys(customers);
    const card=ids[Math.floor(randomFor(profile.seed,state.day*50000+state.next*100+i+profile.draws++)()*ids.length)];
    if(profile.cards.includes(card)) {
      profile.coins+=economy.duplicate;
      message('重复卡片，金币 +'+economy.duplicate);
    } else {
      profile.cards.push(card);
      message('抽到卡片 · '+customers[card].name);
    }
  }
}

function season() {
  const theme=profile.wear.theme;
  const decorations={
    cream:'',
    midnight:'<path d="M0-13A14 14 0 1 0 13 6Q-6 9 0-13" fill="#ffdf8a"/>',
    sakura:'<path d="M0-2Q-20-18-14 3Q-16 17 0 7Q17 17 11 2Q16-18 0-2" fill="#ffe2eb" stroke="#f07983"/><circle r="4" fill="#ffc864"/>',
    snow:'<path d="M-10 0H10M-7-7L7 7M-7 7L7-7M0-10V10" fill="none" stroke="#fff9f4" stroke-width="4"/>',
    beach:'<path d="M-15 0Q0-23 15 0Z" fill="#fa7060"/><path d="M0 0V14" stroke="#885434" stroke-width="3"/>'
  };
  const motif=level.rules.hotDrinks?'<path d="M0-9Q-13 8 0 9Q13 8 0-9Z" fill="#83bfed" stroke="none"/>':decorations[theme];
  $('season').innerHTML=motif?Array.from({length:21},(_,i)=>`<g transform="translate(${i*53+74} ${103+i*39%105}) rotate(${i*7%35-18})" opacity=".76" stroke-width="1.5">${motif}</g>`).join(''):'';
  scene.classList.toggle('night',level.event==='night');
}

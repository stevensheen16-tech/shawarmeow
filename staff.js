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
function hireChef() {
  if(level.rules.strike) return message('糯米今天罢工');
  const chef=value('chef');
  if(state.chefUntil>state.now) return message('正在下厨');
  if(state.uses>=chef.times) return message('今天已经下厨啦');
  state.uses++;
  state.chefUntil=state.now+chef.duration;
  message('糯米来帮忙啦');
}
function helpWanted(food) {
  return state.seats.findIndex(s=>s?.order&&!s.bill&&!s.leaving&&s.reveal<=state.now&&
    s.order.some((o,i)=>!s.done.includes(i)&&match(o)===match(food)));
}
function apprentice() {
  const k=state.k, types=value('apprentice').types;
  for(const [name,group] of [['grill',k.grill],['fryer',k.fryer]]) {
    for(const [i,item] of group.entries()) {
      if(!item || !types.includes(item.food)) continue;
      const source=(name==='fryer'?'fryer-basket-':'grill-slot-')+i;
      if(gesture?.source===source) continue;
      if(item.phase==='flip') return useKitchen({source},source);
      if(item.phase==='ready') {
        if(item.food==='fries' && k.fries.length<units.bin) return useKitchen({source},'topping-fries');
        const slot=k.warmer.indexOf(null);
        if(item.food!=='fries'&&slot>=0) return useKitchen({source},'warmer-slot-'+slot);
      }
    }
  }
  for(const s of state.seats) {
    if(!s?.order||s.leaving||s.bill||s.reveal>state.now) continue;
    for(const food of types) {
      const need=s.order.filter((v,j)=>!s.done.includes(j)&&clean(v).split(':').includes(food)).length;
      const type=food==='skewer'?'grill':'fryer';
      if(type==='fryer'&&k.pending!==null) continue;
      const slot=k[type].indexOf(null);
      const stock=k[type].concat(k.warmer).filter(it=>it?.food===food).length+(food==='fries'?k.fries.length:0);
      if(slot>=0&&need>stock) return cook(type,slot,food);
    }
  }
}
function assist() {
  const k=state.k;
  for(const id of ['apprentice','waiter','cashier']) {
    if(!rank(id)||!available(id)||state.nextHelp[id]>state.now) continue;
    state.nextHelp[id]=state.now+value(id).wait;
    if(id==='apprentice') apprentice();
    if(id==='cashier') {
      const i=state.seats.findIndex(s=>s?.payment);
      if(i>=0) {
        state.seats[i].payment.tip+=value(id).bonus;
        collect(i);
      }
    }
    if(id==='waiter') {
      for(const source of ['drink-outlet-0','drink-outlet-1','blender','fridge','coffee-cup-0','coffee-cup-1',...k.warmer.map((_,i)=>'warmer-slot-'+i)]) {
        const item=itemAt(source);
        if((source==='blender'&&isBlender(gesture?.source))||gesture?.source===source||item?.phase!=='ready'||menu[dishOf(item.food)].kind!=='drink') continue;
        if(item.food==='milk' && (k.blender?.phase==='loaded'||gesture?.hold==='shake')) continue;
        const target=helpWanted(item.food);
        if(target>=0 && !(customers[state.seats[target].cat].style==='hot'&&temperature(item)!=='hot')) {
          useKitchen({source},'customer-'+target);
          break;
        }
      }
    }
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

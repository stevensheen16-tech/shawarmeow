'use strict';

const openFood = id => known(menu[id].day);
const units = { fryer:1, grill:3, warmer:2, coffee:1, drink:1, board:1, bin:recipes.bin };
const snackMap = {}, snackChoices={};
for (const [id,m] of Object.entries(menu)) {
  if(m.source) {
    (snackChoices[m.source] ||= []).push(id);
    snackMap[m.source] ||= id;
  }
  for (const variant in m.variants) snackMap['snack-'+id+'-'+variant] = id+':'+variant;
}
const dishOf = food => food.split(':')[0];
const clean = food => food.split(':').filter(id => !id.startsWith('!')).join(':');
const match = food => clean(food).split(':').sort().join(':');
const ready = (food, at = state.now) => ({food, phase:'ready', at});
const indexOfSlot = id => Number(id.split('-').pop());
const boardIndex = id => id === 'wrap-board-right' ? 1 : 0;
const tempLabel = {hot:'热',warm:'温',cold:'凉',stable:''};

function freshKitchen() {
  const slots = n => Array(n).fill(null);
  return {fryer:slots(units.fryer), grill:slots(units.grill), warmer:slots(units.warmer),
    drink:slots(units.drink), coffee:slots(units.coffee), blender:null, fridge:null,
    snacks:{},choices:{},fries:[], boards:slots(units.board), selected:openFood('prawn')&&profile.fryerChoice==='prawn'?'prawn':'fries', bag:null};
}
function temperature(item) {
  if (!item || item.phase !== 'ready') return null;
  const m = menu[dishOf(item.food)];
  if (m.stable || m.kind === 'snack') return 'stable';
  const bonus=item===state.k.bag?effect.bag.hotBonus:['milk','latte'].includes(item.food)?value('heater'):0;
  const age=(state.now-item.at-bonus)/effect.warmer.duration;
  return age >= recipes.cool ? 'cold' : age >= recipes.warm ? 'warm' : 'hot';
}
function dishBadge(id,size) {
  const n=rank(menu[id]?.upgrade||id);
  if(!n) return '';
  const ring=n>=5?`<circle r="46" fill="none" stroke="#ffb628" stroke-width="${n-1}"/>`:'';
  const badge=n>=8?`<circle r="51" stroke="#ffdc6d" stroke-width="2" fill="none"/>
    <g transform="translate(32 -32)"><circle r="20" fill="#fff6b2" stroke="#ef9a22"/>
    <path d="M-15-8L-6-2L0-13L6-2L15-8L11 9H-11Z" fill="url(#gold)" stroke="#8b471f" stroke-width="2.5"/></g>`
    :use('star',32,-32,.65+n*.13);
  return `<g transform="scale(${(id==='skewer'?Math.min(size,44):size)/100} ${size/100})">${ring}${badge}</g>`;
}
function icon(food, x=0, y=0, size=45) {
  const [id,v] = food.split(':');
  const scale = {skewer:128,shake:88,wrap:90,fries:76,prawn:85,tuna:55,chicken:55,cheese:48,dried:22,powder:36,double:44,gummy:46};
  const art = use(id === 'double' ? 'doubleFish' : menu[id].icon, id==='powder'?11:0, id==='powder'?17:0);
  return `<g transform="translate(${x} ${y})"><g transform="scale(${size/(scale[id]||73)})" color="${id==='milk'?'#fff9df':menu[id]?.variants?.[v]||'#ff779a'}">${art}</g>${dishBadge(id,size)}</g>`;
}
function tag(x,y,text,color='#743721',w=48) {
  return `<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-11" width="${w}" height="22" rx="10" stroke="none" fill="${color}"/><text y="5" style="font-size:14px;fill:white">${text}</text></g>`;
}
function stationSetup() {
  // 兼容旧存档。保留第二个杯位里已经做了一半的咖啡，取走后按新等级开放。
  const k=state.k;
  k.selected=k.selected==='prawn'&&openFood('prawn')?'prawn':'fries';
  if(k.fridge && k.fridge.phase!=='ready') k.fridge=ready('orange');
  if(!k.coffee[1] && units.coffee===1) k.coffee.length=1;
  for(const s of state.seats) if(s?.order) s.order=s.order.map(clean);
  let art = '';
  const ids = ['pause','nuomi','fish-spit','salmon-tray','flatbread','wrap-bag','sauce-tuna','sauce-chicken','snack-fish'];
  for(const [source,choices] of Object.entries(snackChoices)) {
    snackMap[source]=state.k.choices?.[source]||choices.find(openFood);
  }
  staffArt(ids);
  for(const node of $('board').querySelectorAll(':scope > ellipse,:scope > use')) node.style.display=units.board===2?'none':'';
  if (units.board===2) ids.push('wrap-board-left','wrap-board-right');
  else ids.push('wrap-board');
  function add(day,svg,...buttons) {
    art += `<g class="${level.day===day && !state.time?'moveIn':''}">${svg}</g>`;
    ids.push(...buttons);
  }
  for (const key of ['dried','cheese','powder','fries']) {
    if (openFood(key)) add(menu[key].day,fixtures[key],'topping-'+key);
  }
  if (openFood('fries')) {
    add(2,fixtures.trash,'trash');
    let warmer = `<g data-testid="warmer"><rect x="778" y="289" width="${units.warmer*66+4}" height="78" rx="14" fill="url(#cream)"/>`;
    for(let i=0;i<units.warmer;i++) {
      warmer+=`<g transform="translate(${813+66*i} 324)">${fixtures.slot}</g>`;
      ids.push('warmer-slot-'+i);
    }
    add(2,warmer+'</g>');
    let fryer=fixtures.fryer;
    for(let i=0;i<units.fryer;i++) {
      fryer+=`<g transform="translate(${1010+i*66} 415)">${fixtures.basket}</g>`;
      ids.push('fryer-basket-'+i);
    }
    add(2,fryer,'fryer-fries');
    if(openFood('prawn')) add(6,fixtures.prawn,'fryer-prawn');
  }
  if(openFood('skewer')) {
    add(4,fixtures.grill);
    for(let i=0;i<units.grill;i++) ids.push('grill-slot-'+i);
  }
  if(openFood('milk')) {
    add(3,fixtures.milk,'drink-milk','drink-outlet-0');
    if(effect.drink.fill) add(0,fixtures.fill,'drink-fill');
    if(units.drink===2) add(0,fixtures.outlet,'drink-outlet-1');
    if(openFood('shake')) add(7,fixtures.shake,'blender-cup','blender');
  }
  if(openFood('latte')) {
    add(9,fixtures.latte,'coffee-cup-0');
    if(k.coffee.length===2) add(0,fixtures.cup,'coffee-cup-1');
  }
  if(openFood('orange')) add(13,fixtures.orange,'fridge');
  if(openFood('gummy')) add(8,fixtures.gummy,...Object.keys(snackMap).filter(key=>key.startsWith('snack-gummy')));
  if(openFood('mystery')) add(18,fixtures.mystery,'snack-mystery');
  $('stations').innerHTML=art;
  $('visitors').innerHTML=$('payment').innerHTML='';
  for(let i=0;i<level.seats;i++) {
    $('visitors').insertAdjacentHTML('beforeend', `<g id="visitor${i}" transform="translate(${seatX(i)} 0)"></g>`);
    $('payment').insertAdjacentHTML('beforeend', `<g id="plate${i}" transform="translate(${seatX(i)} 0)"></g>`);
    ids.push('customer-'+i,'counter-coins-'+i);
  }
  $('hits').innerHTML=ids.map(id=>{
    const [x,y,w,h]=areas[id];
    return `<rect data-testid="${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>`;
  }).join('');
}

function cook(type,i,food) {
  sound('fry');
  const m=menu[food], grill=type==='grill';
  const duration=m.time*effect[type].speed/(grill?2:1);
  const start=state.now+(m.coat||0);
  state.k[type][i]={food,start,duration,phase:grill?'first':'cooking',end:start+duration,grace:m.grace*effect[type].grace};
}
function flipSkewer(item,start) {
  sound('flip');
  item.phase='cooking';
  item.start=start;
  item.end=start+item.duration;
}
function tickKitchen() {
  const k=state.k, now=state.now;
  for(const item of [...k.fryer,...k.grill]) {
    if(!item || item.phase==='burnt' || now<item.end) continue;
    const grill=item.food==='skewer';
    if(grill && effect.grill.autoFlip && ['first','flip'].includes(item.phase)) {
      flipSkewer(item,item.end);
      if(now<item.end) continue;
    }
    if(!profile.cheats.noBurn && !(grill&&effect.grill.noBurn) && now>=item.end+item.grace) {
      item.phase='burnt';
      lose('焦了，拖到垃圾桶');
    } else if(item.phase==='first') {
      item.phase='flip';
      sound('turn');
    } else if(item.phase==='cooking') {
      Object.assign(item,ready(item.food,item.end));
      sound('ready');
    }
  }
  if(effect.fryer.auto) {
    k.fryer.forEach((item,i)=>{
      if(item?.phase!=='ready'||gesture?.source==='fryer-basket-'+i) return;
      const fries=item.food==='fries', slot=k.warmer.indexOf(null);
      if(fries?k.fries.length>=units.bin:slot<0) {
        if(!item.warned) message(fries?'薯条格满啦':'保温台满了');
        item.warned=true;
        return;
      }
      useKitchen({source:'fryer-basket-'+i},fries?'topping-fries':'warmer-slot-'+slot);
    });
  }
  for(const stock of Object.values(k.snacks)) {
    if(stock.end<=now) {
      stock.left=effect.snack.capacity;
      delete stock.end;
    }
  }
  if(k.blender?.phase==='auto'&&now>=k.blender.end) {
    k.blender=ready('shake');
    sound('ready');
  }
  for(const item of k.coffee) if(item?.phase==='brew' && item.end<=now) {
    if(effect.coffee.auto) Object.assign(item,ready('latte',item.end));
    else item.phase='draw';
    sound('ready');
  }
  for(const item of k.drink) if(item?.phase==='auto' && item.end<=now) {
    Object.assign(item,ready('milk'));
    sound('ready');
  }
}
const isBlender=id=>id==='blender'||id==='blender-cup';
function itemAt(id) {
  const k=state.k, i=indexOfSlot(id);
  if(id==='wrap-bag') return k.bag;
  if(id==='topping-fries') return k.fries[0];
  if(isBlender(id)) return k.blender;
  if(id==='fridge') return k.fridge;
  if(snackMap[id]) return k.snacks[id]?.left===0?null:ready(snackMap[id]);
  return k[id.split('-')[0]]?.[i];
}
function consume(id) {
  const k=state.k;
  if(snackMap[id]) {
    const stock=k.snacks[id] ||= {left:effect.snack.capacity};
    stock.left--;
    // 升级后提前订货，等待补货期间仍能取走最后一份。
    if(stock.left<=(effect.snack.auto?1:0)) stock.end??=state.now+effect.snack.refill;
  } else if(id==='wrap-bag') k.bag=null;
  else if(id==='topping-fries') k.fries.shift();
  else if(isBlender(id)) k.blender=null;
  else if(id==='fridge') k.fridge=null;
  else if(id==='coffee-cup-1'&&units.coffee===1) {
    k.coffee.pop();
    stationSetup();
  } else k[id.split('-')[0]][indexOfSlot(id)]=null;
}
// 按住接奶和搅拌独立计时，避免一键接满占用手指正在接的杯位。
const drinkHolds = new Map();
function holdingDrink(kind,outlet) {
  for(const g of drinkHolds.values()) if(g.hold===kind && g.outlet===outlet) return true;
  return false;
}
const holdingShake = () => holdingDrink('shake');
function freeOutlet(preferred) {
  return state.k.drink.findIndex((cup,i)=>!cup && (preferred==null||preferred===i) &&
    !holdingDrink('milk',i));
}
function pressKitchen(g) {
  const k=state.k, id=g.source, i=indexOfSlot(id);
  if(powerOff()&&/^(drink|coffee|blender)/.test(id)) return message('还没来电');
  if(id==='drink-milk'||(id.startsWith('drink-outlet')&&!k.drink[i])) {
    g.outlet=freeOutlet(id==='drink-milk'?null:i);
    if(g.outlet<0) {
      g.blocked='请先取走接好的羊奶';
      return;
    }
    g.hold='milk';
  }
  if(isBlender(id) && k.blender?.phase==='loaded') g.hold='shake';
  if(g.hold) {
    sound(g.hold==='milk'?'pour':'blend');
    g.since=state.now;
    g.time=menu[g.hold].time*effect.drink.speed;
    g.limit=g.time+(g.hold==='milk'?recipes.milkWindow:effect.blender.window);
  }
  if(id.startsWith('coffee-cup') && k.coffee[i]?.phase==='draw') {
    g.last=g.start;
    g.length=k.coffee[i].length||0;
  }
}
function strokeKitchen(g,p,e) {
  if(!g.last) return false;
  const k=state.k, d=Math.hypot(p.x-g.last.x,p.y-g.last.y);
  const i=indexOfSlot(g.source), item=k.coffee[i];
  if(!item || d<1) return true;
  const x=660+66*i;
  const width=g.pressure===null?4:1+7*e.pressure;
  if(Math.hypot(p.x-x,p.y-730)<30 && Math.hypot(g.last.x-x,g.last.y-730)<34) {
    g.length+=d;
    item.length=g.length;
    item.ink.push([g.last.x,g.last.y,p.x,p.y,width]);
  }
  g.last=p;
  return true;
}
function useKitchen(g,target) {
  const k=state.k,id=g.source,i=indexOfSlot(id), item=itemAt(id), tap=id===target&&!g.moved;
  if(powerOff()&&/^(drink|coffee|blender)/.test(id)) return message('前半场停电');
  if(g.blocked) return message(g.blocked);
  if(tap&&snackChoices[id]?.length>1) {
    const choices=snackChoices[id].filter(openFood);
    const next=choices[(choices.indexOf(snackMap[id])+1)%choices.length];
    k.choices ||= {};
    k.choices[id]=snackMap[id]=next;
    return message(menu[next].name);
  }
  if(tap && id==='nuomi-cook') return profile.cheats.infiniteCook?message('糯米正在自动下厨'):hireChef();
  if(tap && id==='drink-fill') {
    const empty=freeOutlet();
    if(empty>=0) {
      sound('pour');
      k.drink[empty]={food:'milk',phase:'auto',end:state.now+menu.milk.time*effect.drink.speed};
    }
    return;
  }
  if(g.hold) {
    const elapsed=state.now-g.since;
    if(elapsed>g.limit) {
      sound('oops');
      if(g.hold==='shake') k.blender=null;
      return message(g.hold==='milk'?'牛奶溢了，再接一次':'搅拌过头啦，重新加奶');
    }
    if(elapsed<g.time) return message('按住，变成绿色再松开');
    sound('ready');
    if(g.hold==='milk') k.drink[g.outlet]=ready('milk');
    else k.blender=ready('shake');
    return;
  }
  if(target==='trash') {
    if(id.startsWith('wrap-board')) k.boards[boardIndex(id)]=null;
    else if(id==='salmon-tray' && trayCount()) state.shaved--;
    else if(item) consume(id);
    return;
  }
  if(id.startsWith('coffee-cup')&&item?.phase==='draw') {
    if(g.length>=recipes.pawLength) {
      k.coffee[i]=ready('latte');
      sound('ding');
    }
    else if(item.ink.length>250) item.ink=[];
    else message('在杯面画个小爪印');
    return;
  }
  if(tap && (id==='fryer-fries'||id==='fryer-prawn')) {
    k.selected=id.slice(6);
    profile.fryerChoice=k.selected;
    message('点空炸篮，放入'+menu[k.selected].name);
    return;
  }
  if(tap && id.startsWith('fryer-basket') && !item) return cook('fryer',i,k.selected);
  if(tap && id.startsWith('grill-slot')) {
    if(!item) return cook('grill',i,'skewer');
    if(item.phase==='flip') flipSkewer(item,state.now);
    else if(item.phase==='first') message(effect.grill.autoFlip?'稍后自动翻面':'等出现「翻面」再点');
    return;
  }
  if(tap && id.startsWith('coffee-cup')&&!item) {
    sound('pour');
    k.coffee[i]={food:'latte',phase:'brew',end:state.now+menu.latte.time*effect.coffee.speed,ink:[]};
    return;
  }
  if(tap && id==='fridge' && !item) {
    sound('fizz');
    k.fridge=ready('orange');
    return;
  }
  if(isBlender(target) && item?.food==='milk' && item.phase==='auto') return message('先等羊奶接满');
  if(item?.phase!=='ready') return;
  if(id.startsWith('fryer-basket') && item.food==='fries') {
    if(!tap && target!=='topping-fries') return message('轻点炸篮或拖进薯条格');
    const remaining=item.remaining??recipes.batch;
    const count=Math.min(units.bin-k.fries.length,remaining);
    if(count<=0) return message('薯条格满啦');
    sound('place');
    for(let j=0;j<count;j++) k.fries.push(ready('fries',item.at));
    if(count<remaining) {
      // 保留原篮和出锅时间，余下的薯条仍按原来的时间变焦。
      item.remaining=remaining-count;
      return message('薯条格满啦');
    }
  } else if(isBlender(target) && item.food==='milk' && !k.blender) {
    if(effect.blender.auto) sound('blend');
    k.blender={food:'shake',phase:effect.blender.auto?'auto':'loaded',end:state.now+menu.shake.time*effect.drink.speed};
  } else if(target.startsWith('warmer-slot') && !itemAt(target)) {
    k.warmer[indexOfSlot(target)]={food:item.food,at:item.at,phase:'ready'};
  } else if(target.startsWith('customer-')) {
    const dest=indexOfSlot(target);
    const seat=state.seats[dest]?.reserved??dest;
    if(!deliver(seat,item.food,temperature(item))) return;
  } else return;
  consume(id);
}

function drawKitchen() {
  const k=state.k;
  let art='';
  const paint=(item,x,y,size=48)=> {
    art+=icon(item.food,x,y,size);
    if(dishOf(item.food)==='wrap') {
      const parts=item.food.split(':').slice(1);
      art+=parts.map((id,i)=>icon(id,x-18+14*i,y-16,16)).join('');
    }
    const temp=temperature(item);
    if(tempLabel[temp]) art+=tag(x+16,y+17,tempLabel[temp],{hot:'#aa3622',warm:'#865013',cold:'#375575'}[temp],23);
  };
  if(openFood('fries')) {
    if(k.fries.length) art+=fixtures.full;
    art+=tag(402,554,'×'+k.fries.length);
    if(k.fries.length) art+=tag(402,430,tempLabel[temperature(k.fries[0])]);
    k.warmer.forEach((item,i)=>{
      if(item) paint(item,813+66*i,324);
    });
    const choice=areas['fryer-'+k.selected];
    art+=`<rect data-testid="fryer-selected" x="${choice[0]+2}" y="541" width="75" height="52" rx="12" fill="#ffc23d33" stroke="#ffdc55" stroke-width="5"/>
      <circle cx="${choice[0]+12}" cy="551" r="10" fill="#943b19" stroke="white" stroke-width="2"/>
      <path d="M${choice[0]+7} 551l4 4 7-8" stroke="white" fill="none"/>`;
    for(const type of ['fryer','grill']) k[type].forEach((item,i)=>{
      const grill=type==='grill', x=grill?535+i*58:1010+i*66, y=grill?477:456;
      if(grill&&!openFood('skewer')) return;
      if(!item) {
        art+=tag(x,y,'＋','#713e30',36);
        return;
      }
      const phase=item.phase;
      art+=`<g class="${phase}">${icon(item.food,x,y,grill?123:63)}</g>`;
      const left=Math.ceil(item.end-state.now);
      const readyLabel=item.remaining?'剩'+item.remaining+'份':'出锅';
      const text=phase==='burnt'?'焦了':phase==='flip'?'翻面':phase==='ready'?readyLabel:state.now<item.start?'裹粉':left+'秒';
      art+=tag(x,grill?562:512,text,phase==='ready'?'#356238':phase==='flip'?'#b23822':'#613329');
    });
  }
  if(openFood('milk')) {
    k.drink.forEach((item,i)=>{
      const x=844+86*i, full=item?.phase==='ready';
      const pouring=item?.phase==='auto'||holdingDrink('milk',i);
      // 杯底和接奶台共用出奶口的坐标原点，空杯和成品始终在同一位置。
      art+=`<use href="#milk-glass" x="${x}" y="530" color="${full?'#fffbe7':'transparent'}" opacity="${full?1:.66}"/>`;
      if(pouring) art+=`<path d="M${x} 543v30" stroke="#fffbe7" stroke-width="5"/>`;
      if(full) {
        const stars=rank('milk');
        if(stars) art+=use('star',x-23,555,.28+stars*.06);
        const temp=temperature(item);
        art+=tag(x+25,575,tempLabel[temp],{hot:'#aa3622',warm:'#865013',cold:'#375575'}[temp],23);
      } else if(item) art+=tag(x,569,'接奶');
    });
    if(openFood('shake')) {
      const mixing=holdingShake()||k.blender?.phase==='auto';
      const phase=mixing?'mixing':k.blender?.phase||'empty';
      const cup=$('blenderArt');
      if(cup.dataset.phase!==phase) cup.dataset.phase=phase;
      if(phase==='ready') {
        const temp=temperature(k.blender);
        art+=tag(954,444,tempLabel[temp],{hot:'#aa3622',warm:'#865013',cold:'#375575'}[temp],23);
      }
    }
  }
  for(const g of drinkHolds.values()) {
    const t=state.now-g.since;
    const x=g.hold==='milk'?844+86*g.outlet:930;
    const y=g.hold==='milk'?569:479;
    art+=tag(x,y,t>g.limit?'过头':t>=g.time?'松开':Math.round(t/g.time*100)+'%',t>=g.time&&t<=g.limit?'#276538':'#9a381c');
  }
  if(openFood('latte')) k.coffee.forEach((item,i)=>{
    const x=660+i*66;
    if(!item) art+=tag(x,734,'＋','#733922',34);
    else if(item.phase==='brew') art+=tag(x,730,Math.ceil(item.end-state.now)+'秒');
    else if(item.phase==='draw') {
      art+=`<circle cx="${x}" cy="730" r="29" fill="#904b2d" stroke="#fff8e5" stroke-width="4"/>
      <g opacity=".42"><use href="#paw" x="${x}" y="730" color="#fff7d8"/></g>`;
      art+=item.ink.map(([a,b,c,d,w])=>`<path d="M${a} ${b}L${c} ${d}" stroke="#fff9d7" stroke-width="${w}"/>`).join('');
      art+=tag(x,667,'画爪');
    } else paint(item,x,731,60);
  });
  if(k.fridge) art+=tag(817,650,'可取走','#8e3c1c',68);
  if(powerOff()) art+=tag(885,492,'停电中','#712d29',90)+tag(694,710,'停电中','#712d29',90);
  art+=staffStatusArt();
  for(const [key,choices] of Object.entries(snackChoices)) {
    if(choices.filter(openFood).length<2) continue;
    const [x,y,w,h]=areas[key];
    art+=`<circle cx="${x+w/2}" cy="${y+h/2}" r="31" fill="#fff0bd"/>`+
      icon(snackMap[key],x+w/2,y+h/2,48)+tag(x+w/2,y+17,'点切换');
  }
  for(const [key,stock] of Object.entries(k.snacks)) {
    const [x,y,w,h]=areas[key];
    art+=tag(x+w/2,y+h-5,stock.left?'×'+stock.left:'补货');
  }
  draw('cooking',art);
}
function drawBoards() {
  const k=state.k;

  const content=k.boards.map((b,i)=>{
    const split=units.board>1;
    const x=split?(i?58:-58):0;
    let art=split?'<rect x="-51" y="-68" width="102" height="136" rx="14" fill="#ffd08a" stroke="#b56c3d" stroke-width="2" stroke-dasharray="6 5"/><use href="#paw" color="#b16f3e"/>':'';
    if(b?.rolled) art=use('wrap',0,0,1.4)+dishBadge('wrap',88);
    else if(b) {
      art=use('flatbread',0,0,split?1.06:1.32);
      if(b.fish) art+=use('slices',0,0,1.18);
      if(b.sauce) art+=`<path d="M-19-24L22-13L-22 0L21 11L-15 23" fill="none" stroke="${b.sauce==='tuna'?'#ffece3':'#ffe360'}" stroke-width="7"/>`;
    }
    if(b) {
      if(b.sauce) art+=icon(b.sauce,split?34:76,-39,35);
      if(b.fish===2) art+=icon('double',-32,-39,30);
      art+=b.extra.map((id,j)=>icon(id,30*j-30,32,29)).join('');
    }
    return `<g transform="translate(${x} 0)">${art}</g>`;
  }).join('');
  draw('tortilla',content);
  draw('packed',k.bag?use('wrap',0,-4,1.08)+dishBadge('wrap',68)+tag(-14,62,tempLabel[temperature(k.bag)],'#743721',28)+icon(k.bag.food.split(':')[1],14,44,34):'');
}
function kitchenHint(food) {
  const dish=dishOf(food);
  const source=Object.keys(snackMap).find(id=>snackMap[id]===food);
  if(source) return ['拖出'+menu[dish].name+'给客人',source];
  if(menu[dish].source) return ['点罐子换到'+menu[dish].name,menu[dish].source];
  const k=state.k;
  const location=Object.keys(areas).find(id=>hit(id)&&itemAt(id)?.phase==='ready'&&itemAt(id).food===food);
  if(location && !(dish==='fries'&&location.startsWith('fryer'))) return ['把'+menu[dish].name+'拖给顾客',location];
  if(dish==='fries' || dish==='prawn') {
    const i=k.fryer.findIndex(it=>it?.food===dish);
    if(i>=0) return [dish==='fries'?'炸好后点炸篮倒入薯条格':'出锅后拖给客人','fryer-basket-'+i];
    return k.selected===dish?['点空炸篮下锅']:['点炸锅下的'+menu[dish].name,'fryer-'+dish];
  }
  if(dish==='skewer') return [effect.grill.autoFlip?'点烤架放串，自动翻面':'点烤架放串，记得翻面'];
  if(dish==='latte') return [effect.coffee.auto?'点咖啡机，做好直接拖走':'点咖啡机，出杯后画爪印'];
  if(dish==='orange') return ['点小冰箱取橘子水'];
  if(dish==='shake'&&k.blender?.phase==='auto') return ['等奶昔搅好','blender-cup'];
  if(dish==='shake'&&k.blender) return ['按住搅拌，变绿松手','blender'];
  if(dish==='shake'&&k.drink.some(cup=>cup?.phase==='ready')) return ['把羊奶拖进搅拌杯','blender-cup'];
  const outlet=freeOutlet();
  return outlet<0?['等羊奶接满']:['按住出奶口，变绿松开','drink-outlet-'+outlet];
}

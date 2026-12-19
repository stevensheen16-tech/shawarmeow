'use strict';
// 每一天使用独立的随机序列，绘图和动画不消耗点单随机数。
function randomFor(seed,day) {
  let n=(seed^Math.imul(day,2654435761))>>>0;
  return () => ((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
function eventFor(day,seed) {

  const all=Object.keys(events);
  // 每三天一组，从中挑一天。仅依赖组号，跳关和逐日游玩结果一致。
  const block=Math.floor((day-levels.length-1)/endless.frequency);
  const random=randomFor(seed,block+900);
  if((day-levels.length-1)%endless.frequency!==Math.floor(random()*endless.frequency)) return '';
  const shift=Math.floor(randomFor(seed,9000)()*all.length);
  const parity=(block+shift)%2;
  const choices=all.filter((_,i)=>i%2===parity);
  const current=choices[Math.floor(random()*choices.length)];
  const previous=levels.at(-1).event;
  return !block&&current===previous?choices.find(id=>id!==current):current;
}
function planDay(day) {
  const beyond=Math.max(0,day-levels.length);
  const plan=levels[day-1]||levels.at(-1);
  const event=beyond?eventFor(day,profile.seed):plan.event;
  const rules=events[event]||{};
  const demand=plan.total+value('sign');
  const debutExtras=plan.cats.filter(id=>customers[id].day===day&&customers[id].style==='regular').length;
  const total=Math.min(demand,orderRates.maxGuests,rules.maxGuests||Infinity,plan.portions-debutExtras);
  const portions=Math.min(plan.portions,orderRates.maxPortions,Math.floor(total*orderRates.maxAverage));
  level={...plan,day,event,rules,arrivals:[],total,portions,signTip:(demand-total)*orderRates.overflowTip,
    seats:value('seats').seats,duration:plan.duration+value('time')+(rules.extra||0)};
  configureGear();
  const random=randomFor(profile.seed,day);
  const pick=list=>list[Math.floor(random()*list.length)];
  const ids=Object.keys(menu).filter(openFood);
  const dishes=ids.filter(id=>['snack','side','drink'].includes(menu[id].kind));
  const toppings=ids.filter(id=>menu[id].topping);
  const snacks=dishes.filter(id=>menu[id].kind==='snack');
  const sides=dishes.filter(id=>menu[id].kind==='side');
  const drinks=dishes.filter(id=>menu[id].kind==='drink');
  const cats=beyond?Object.keys(customers).filter(id=>customers[id].day<=day):plan.cats;
  const debut=cats.filter(id=>customers[id].day===day);
  const weighted=list=>{
    const weights=list.map(id=>rank(menu[id].upgrade||id)>=5?masteryWeight:1);
    let cursor=random()*weights.reduce((a,b)=>a+b,0);
    return list.find((_,i)=>(cursor-=weights[i])<=0)||list.at(-1);
  };
  if(debut[0]==='kitten') debut.unshift('calico');
  const pickSauce=()=>weighted(['tuna','chicken']);
  function wrap(style) {
    const parts=['wrap',pickSauce()];
    const extras=[...toppings];
    const hard=rules.wraps || style==='picky' || style==='catnip';
    if(extras.length && (hard || random()<Math.min(orderRates.toppingMax,day*orderRates.toppingStep))) {
      const extra=style==='catnip'&&extras.includes('powder')&&random()<orderRates.catnipPowder?'powder':weighted(extras);
      parts.push(extra);
      extras.splice(extras.indexOf(extra),1);
      if((day>=recipes.extraDay||hard)&&extras.length&&(hard||random()<orderRates.secondExtra))
        parts.push(weighted(extras));
    }
    if(day>=recipes.doubleDay && (style==='giant'||style==='hungry'&&random()<orderRates.doubleFish)) parts.push('double');
    return parts.join(':');
  }
  function dish(id) {
    const variants=menu[id].variants;
    return variants?id+':'+pick(Object.keys(variants)):id;
  }
  const roster=cats.filter(id=>!(rules.snacks&&['hot','savory','regular'].includes(customers[id].style))&&!(rules.wraps&&id==='kitten'));
  const fixed=Array.from({length:total},(_,i)=>{
    if(rules.party) return cats[i];
    if(rules.critic&&i===1) return 'critic';
    if(rules.hurry&&i%2===0) return 'siamese';
    return debut[i];
  });
  let repeats=Math.floor(total*orderRates.repeatCap);
  const sizes=orderSizes(fixed,random,repeats);
  for(let i=0;i<total;i++) {
    const wave=rules.wave||1, count=sizes[i];
    let at=Math.round(Math.floor(i/wave)*(level.duration-orderRates.lastCall)/Math.max(1,Math.ceil(total/wave)-1));
    const dark=at<level.duration*(rules.outage||0);
    const canVisit=id=>{
      const style=customers[id].style;
      if(rules.hurry&&id==='siamese') return false;
      if(style==='baby') return count===1&&i>0&&level.arrivals.at(-1).cat!=='kitten';
      if(style==='giant') return count===level.maxItems;
      if(rules.snacks) return true;
      if(style==='regular') return count===2;
      if(style==='savory') return count<=1+sides.length;
      if(style==='rich'&&!rules.wraps) return count<=3;
      if(style==='sweet') return count<=snacks.length+Number(!dark&&ids.includes('shake'))+Number(!!rules.wraps);
      if(style==='thirsty') return dark||count<=Math.min(2,drinks.length+Number(repeats>0))+Number(!!rules.wraps);
      return true;
    };
    const cat=fixed[i]||pick(roster.filter(canVisit));
    if(cat==='kitten') at=level.arrivals.at(-1).at;
    const style=customers[cat].style;
    let pool=dark?dishes.filter(id=>!['milk','latte','shake'].includes(id)):dishes;
    if(style==='savory'||style==='regular') pool=sides;
    if(style==='hot') pool=pool.filter(id=>sides.includes(id)||['milk','latte'].includes(id));
    if(style==='rich') pool=pool.slice().sort((a,b)=>priceOf(b)-priceOf(a)).slice(0,3);
    if(style==='sweet') pool=pool.filter(id=>snacks.includes(id)||id==='shake');
    if(style==='thirsty'&&!dark) pool=drinks;
    if(style==='baby'||rules.snacks) pool=snacks;
    const order=[];
    const preferWrap=['regular','catnip','picky','giant','critic'].includes(style)||rules.wraps;
    const flexible=!['baby','sweet','thirsty','rich'].includes(style);
    if(!rules.snacks && (preferWrap||(!i&&day===1)||flexible&&(count>pool.length||random()<orderRates.wrap*(rank('wrap')>=5?masteryWeight:1))))
      order.push(wrap(style));

    // 先从没点过的菜里选。只有可选种类不够时才补第二份。
    const used=new Set();
    while(order.length<count) {
      let choices=pool.filter(id=>!used.has(id));
      if(!choices.length) {
        choices=pool.filter(id=>order.filter(f=>dishOf(f)===id).length<2 &&
          (menu[id].kind!=='snack'||menu[id].variants));
        repeats--;
      }
      if(!choices.length) break;
      const hot=choices.filter(id=>id==='milk'||id==='latte');
      const food=weighted(rules.hotDrinks&&hot.length&&random()<orderRates.rainDrink?hot:choices);
      if(used.has(food)&&menu[food].variants) {
        const colors=Object.keys(menu[food].variants).filter(v=>!order.includes(food+':'+v));
        order.push(food+':'+pick(colors));
      } else order.push(dish(food));
      used.add(food);
    }
    level.arrivals.push({at,cat,order});
  }
  guaranteeDebuts(day,debut.length,dish,pickSauce);
}

// 先定每单份数，再选能接这份订单的顾客。种子只改变分配，不改变全天工作量。
function orderSizes(fixed,random,repeatBudget) {
  const {day,total,maxItems,portions,rules}=level;
  const sizes=fixed.map(id=>{
    const style=customers[id]?.style;
    return style==='giant'?maxItems:style==='regular'?2:1;
  });
  const ceiling=fixed.map(id=>{
    const style=customers[id]?.style;
    if(style==='baby') return 1;
    if(style==='sweet'&&day<menu.shake.day) return 1;
    if(style==='regular'||style==='thirsty') return 2;
    if(style==='rich') return 3;
    return maxItems;
  });
  const priority=fixed.map((id,i)=>({i,score:random()+(id==='ginger'||id==='cow'?1:0)}))
    .sort((a,b)=>b.score-a.score).map(entry=>entry.i);
  const rate=orderRates;
  const ideal=day<rate.fourStart?0:rate.fourTargets[day-rate.fourStart]??rate.fourTargets.at(-1);
  // 同一存档每天共用取整偏移，让半单在不同种子间均匀分配。
  const quota=Math.floor(ideal+randomFor(Math.imul(profile.seed,2654435761),rate.fourStart)());
  let fours=Math.min(quota,Math.floor(total*rate.fourShare),rules.snacks?repeatBudget:Infinity);
  fours-=sizes.filter(n=>n===4).length;
  let left=portions-sizes.reduce((a,b)=>a+b,0);
  for(const i of priority) {
    if(fours<=0) break;
    if(ceiling[i]===4&&sizes[i]!==4&&left>=4-sizes[i]) {
      left-=4-sizes[i];
      sizes[i]=4;
      fours--;
    }
  }
  // 分散余下份数，保留一部分单品单。
  while(left>0) {
    const choices=priority.filter(i=>sizes[i]<Math.min(3,ceiling[i]));
    if(!choices.length) break;
    const i=choices[Math.floor(random()**1.5*choices.length)];
    sizes[i]++;
    left--;
  }
  return sizes;
}

// 开店前几单就能遇到新品。按顾客计数，同一单点两份只算一位。
function guaranteeDebuts(day,debutCount,dish,pickSauce) {
  const specials=[];
  for(const id of level.unlock) {
    const item=menu[id];
    if(item?.day!==day) continue;
    // 鱼鱼卷由两种首日酱料覆盖。薯条则分别保证单卖和卷内配料。
    if(['side','drink','snack'].includes(item.kind)) {
      specials.push({matches:food=>dishOf(food)===id, make:()=>dish(id)});
    }
    if(item.kind==='sauce'||item.topping) {
      specials.push({
        matches:food=>dishOf(food)==='wrap'&&food.split(':').includes(id),
        make:()=>item.kind==='sauce'?'wrap:'+id:`wrap:${pickSauce()}:${id}`
      });
    }
  }
  if(!specials.length) return;
  const early=level.arrivals.slice(0,Math.max(6,debutCount+2*specials.length));
  const reserved=new Set();
  const missing=[];
  for(const special of specials) {
    const found=early.filter(guest=>guest.order.some(special.matches)).slice(0,2);
    found.forEach(guest=>reserved.add(guest));
    for(let n=found.length;n<2;n++) missing.push(special);
  }
  // 不动新品订单和首次登场的特殊顾客。优先让口味随和的猫尝鲜。
  const flexible=guest=>!customers[guest.cat].style||guest.cat==='ginger';
  for(const special of missing) {
    const guest=early.find(g=>!reserved.has(g)&&flexible(g))||
      early.find((g,i)=>i>=debutCount&&!reserved.has(g));
    if(!guest) break;
    if(!flexible(guest)) guest.cat='calico';
    const food=special.make();
    const index=dishOf(food)==='wrap'?0:guest.order.length-1;
    guest.order[index]=food;
    reserved.add(guest);
  }
}

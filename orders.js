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
  const countBase=beyond?Math.round((plan.total+Math.min(endless.maxExtra,Math.floor(beyond/endless.growthDays)))*(rules.traffic||1)):plan.total;
  level={...plan,day,event,rules,arrivals:[],total:countBase+value('sign'),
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
    const hard=rules.wraps || style==='picky' || style==='secret';
    if(extras.length && (hard || random()<Math.min(orderRates.toppingMax,day*orderRates.toppingStep))) {
      const extra=style==='secret'&&extras.includes('powder')&&random()<orderRates.secretPowder?'powder':weighted(extras);
      parts.push(extra);
      extras.splice(extras.indexOf(extra),1);
      if((day>=recipes.extraDay||hard)&&extras.length&&(hard||random()<orderRates.secondExtra))
        parts.push((style==='secret'||random()<orderRates.exclude?'!':'')+weighted(extras));
    }
    if(day>=recipes.doubleDay && (style==='giant'||style==='hungry'&&random()<orderRates.doubleFish)) parts.push('double');
    return parts.join(':');
  }
  function dish(id) {
    const variants=menu[id].variants;
    return variants?id+':'+pick(Object.keys(variants)):id;
  }
  const roster=cats.filter(id=>!(rules.snacks&&['hot','savory','regular'].includes(customers[id].style))&&!(rules.wraps&&id==='kitten'));
  for(let i=0;i<level.total;i++) {
    const wave=rules.wave||1;
    let at=Math.round(Math.floor(i/wave)*(level.duration-orderRates.lastCall)/Math.max(1,Math.ceil(level.total/wave)-1));
    let cat=debut[i]||pick(roster);
    if(rules.party&&i<cats.length) cat=cats[i];
    if(rules.critic&&i===1) cat='critic';
    if(rules.hurry) cat=i%2===0?'siamese':pick(roster.filter(id=>id!=='siamese'));
    if(cat==='kitten') {
      if(!i||level.arrivals.at(-1).cat==='kitten') cat='calico';
      else at=level.arrivals.at(-1).at;
    }
    const style=customers[cat].style;
    const dark=at<level.duration*(rules.outage||0);
    let pool=dark?dishes.filter(id=>!['milk','latte','shake'].includes(id)):dishes;
    const harder=Math.min(endless.maxComplexity,beyond/endless.complexityDays);
    let count=day<=orderRates.easyDays?1+Number(day>1&&random()<orderRates.easyPair):Math.min(level.maxItems,1+Math.floor(random()*level.maxItems)+Number(day>=orderRates.minPairDay)+Number(random()<harder));
    if(style==='hungry'&&day>1) count=Math.min(level.maxItems,count+1);
    if(style==='giant') count=4;
    const order=[];
    const preferWrap=['regular','secret','picky','giant','critic'].includes(style)||rules.wraps;
    if(style==='savory') pool=sides;
    if(style==='hot') pool=pool.filter(id=>sides.includes(id)||['milk','latte'].includes(id));
    if(style==='rich') pool=pool.slice().sort((a,b)=>priceOf(b)-priceOf(a)).slice(0,3);
    if(style==='sweet') pool=pool.filter(id=>snacks.includes(id)||id==='shake');
    if(style==='baby') { pool=snacks; count=1; }
    if(rules.snacks) pool=snacks;
    else if(preferWrap || (!i&&day===1) || (!['baby','sweet','thirsty','rich'].includes(style)&&random()<orderRates.wrap*(rank('wrap')===5?masteryWeight:1))) order.push(wrap(style));
    if(!rules.snacks && style==='regular') { pool=sides; count=2; }
    if(!rules.snacks && style==='thirsty' && !dark) {
      pool=drinks;
      count=Math.min(level.maxItems,order.length+(random()<orderRates.twoDrinks?2:1));
    }
    while(order.length<count) {
      const hot=rules.hotDrinks&&pool.includes('milk')&&random()<orderRates.rainDrink;
      order.push(dish(hot?pick(['milk','latte']):weighted(pool)));
    }
    level.arrivals.push({at,cat,order});
  }
  guaranteeDebuts(day,debut.length,dish,pickSauce);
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

'use strict';
// 每一天使用独立的随机序列，绘图和动画不消耗点单随机数。
function randomFor(seed,day) {
  let n=(seed^Math.imul(day,2654435761))>>>0;
  return () => ((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
}
function planDay(day) {
  const plan=levels[Math.min(day,levels.length)-1];
  level={...plan,day,arrivals:[]};
  const random=randomFor(profile.seed,day);
  const pick=list=>list[Math.floor(random()*list.length)];
  const ids=Object.keys(menu).filter(openFood);
  const dishes=ids.filter(id=>['snack','side','drink'].includes(menu[id].kind));
  const toppings=ids.filter(id=>menu[id].topping);
  const cats=plan.cats;
  const debut=cats.filter(id=>customers[id].day===day);
  function wrap() {
    const parts=['wrap',pick(['tuna','chicken'])];
    const extras=[...toppings];
    if(extras.length && random() < Math.min(.88,day*.095)) {
      const extra=pick(extras);
      parts.push(extra);
      extras.splice(extras.indexOf(extra),1);
      if(day>=recipes.extraDay && extras.length && random()<.55)
        parts.push((random()<.5?'!':'')+pick(extras));
    }
    return parts.join(':');
  }
  function dish(id) {
    const variants=menu[id].variants;
    return variants?id+':'+pick(Object.keys(variants)):id;
  }
  for(let i=0;i<level.total;i++) {
    const at=Math.round(i*(level.duration-25)/(level.total-1));
    const cat=debut[i]||pick(cats);
    const count=day<=5?1+Number(day>1&&random()<.2):Math.min(level.maxItems,1+Math.floor(random()*level.maxItems)+Number(day>=14));
    const order=[];
    if((!i&&day===1) || random()<.48) order.push(wrap());
    while(order.length<count) order.push(dish(pick(dishes)));
    level.arrivals.push({at,cat,order});
  }
}

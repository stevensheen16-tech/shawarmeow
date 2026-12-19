// node tests/economy.cjs — 按实际菜单、点单和升级表估算普通玩家的购买进度。
const fs=require('node:fs'), vm=require('node:vm');
const files=['data/menu','data/customers','data/economy','data/levels','data/upgrades','data/events','kitchen','shop','orders','extras','game'];
const src=files.map(id=>fs.readFileSync(id+'.js','utf8')).join('\n');
vm.runInNewContext(src+'\n('+simulate+')()',{
  document:{getElementById(){}},window:{addEventListener(){},matchMedia(){return this}},console
});
function simulate() {
  const ids=Object.keys(upgrades).filter(id=>!upgrades[id].slot);
  let total=0;
  for(const id of ids) for(let n=0;n<upgrades[id].max;n++) total+=Math.round(upgrades[id].base*growth**n);
  const runs=100, stats=levels.map(()=>({income:0,buys:0,gear:0,spent:0}));
  for(let seed=1;seed<=runs;seed++) {
    profile=initialProfile();
    profile.seed=seed;
    let spent=0;
    for(const {day,goals} of levels) {
      planDay(day);
      const sales=level.arrivals.flatMap(s=>s.order).reduce((sum,id)=>sum+priceOf(id),0);
      const income=Math.round(sales*.78*1.2);
      profile.coins+=income+economy.starRewards[goals.filter(g=>income>=g).length-1];
      const row=stats[day-1];
      row.income+=income;
      // 优先购买便宜项目，设备、菜品、帮手、店面都投入。
      const options=ids.filter(available);
      while(true) {
        const id=options.filter(id=>rank(id)<upgrades[id].max).sort((a,b)=>costOf(a)-costOf(b))[0];
        if(!id||costOf(id)>profile.coins) break;
        spent+=costOf(id);
        profile.coins-=costOf(id);
        profile.upgrades[id]=rank(id)+1;
        row.buys++;
      }
      row.gear+=ids.filter(id=>upgrades[id].tab==='equipment').reduce((sum,id)=>sum+rank(id),0);
      row.spent+=spent;
    }
  }
  console.log('全部非外观升级总价',total);
  console.log('天数  二星  三星  估算收入  当日购买数  设备总等级  累计消费');
  stats.forEach((row,i)=>console.log(i+1,...levels[i].goals.slice(1),...Object.values(row).map(n=>+(n/runs).toFixed(1))));
}

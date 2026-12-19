// lv 是已经购买的次数。所有设备从基础款（0 级）开始。
const equipment = {
  fish:{capacity:3,roast:6}, knife:{normal:.5,light:.35,maximum:.9,stroke:40}, bread:{capacity:5,refill:4}
};
const growth=1.35, dishGain=.15;
const tabs={equipment:'设备',dish:'菜品',store:'店面',staff:'帮手',outfit:'糯米'};
const upgrades={};
function upgrade(id,name,tab,max,base,day,effect,options={}) {
  upgrades[id]={name,tab,max,base,day,effect,...options};
}
function gear(id,name,base,day,effect,marks={}) {
  upgrade(id,name,'equipment',10,base,day,effect,{marks});
}
gear('fish','烤鱼柱',165,1,n=>({capacity:3+n,trayCapacity:3+Math.floor(n/3),roast:6-.39*n}),{3:'托盘加量',5:'双鱼柱',6:'托盘加量',9:'托盘加量',10:'金色鱼柱'});
gear('knife','削鱼刀',185,1,n=>({normal:Math.min(1,.5+n/12),light:n>=6?1:.35+n*.09,maximum:Math.min(1,.9+.02*n),stroke:40-2*n,autoInterval:n===10?3:0}),{6:'一刀满份',10:'自动削鱼'});
gear('bread','饼皮架',128,1,n=>({refill:4-n*.29,board:n>=5?2:1,auto:n===10}),{5:'双砧板',10:'自动铺饼'});
gear('bag','纸袋',138,1,n=>({
  hotBonus:5*(Math.min(n,4)+Math.max(0,Math.min(n,9)-5)),tap:n>=5,auto:n===10
}),{5:'一点装袋',10:'自动装袋'});
gear('fryer','炸锅',173,2,n=>({speed:1-.054*n,bin:3+n,fryer:1+(n>=4)+(n>=8),grace:n>=5?1.7:1,auto:n===10}),{4:'多一个炸篮',5:'延长可捞时间',8:'第三个炸篮',10:'自动出锅'});
gear('grill','烤架',178,4,n=>({speed:1-.055*n,grill:3+(n>=4)+(n>=8),autoFlip:n>=5,noBurn:n===10,grace:1}),{4:'第四格',5:'自动翻面',8:'第五格',10:'永不变焦'});
gear('drink','饮料机',185,3,n=>({speed:1-.052*n,drink:1+(n>=7),fill:n>=3}),{3:'一键接满',7:'双杯同时做'});
gear('coffee','咖啡机',144,9,n=>({speed:1-.052*n,auto:n>=5,coffee:1+(n>=7)}),{5:'免拉花',7:'双杯同时做'});
gear('blender','搅拌机',164,7,n=>({window:1.1+.32*n,auto:n===10}),{10:'自动搅拌'});
gear('snack','零食罐',135,1,n=>({
  capacity:10+2*Math.min(n,9),refill:(15-Math.min(n,9))/5,auto:n>=5,serve:n===10,serveDelay:1
}),{5:'自动补货',10:'自动上零食'});
gear('warmer','保温台',155,2,n=>({duration:n===10?Infinity:1+n*.18,warmer:2+(n>=3)+(n>=6)}),{3:'第三格',6:'第四格',10:'永久保温'});
for(const [key,m] of Object.entries(menu)) {
  const id=m.upgrade||key;
  if(!upgrades[id]) upgrade(id,id==='sauce'?'猫条酱':m.name,'dish',8,162+6*m.day,m.day,n=>1+n*dishGain,{food:key,marks:{5:'金边，更受欢迎',8:'满级皇冠'}});
}
const decor={
  seats:['猫爬架座位',224,n=>({patience:1+.075*n,seats:3+(n>=5)}),'耐心 +7.5%，5 级加座'],
  sign:['招牌灯',205,n=>n,'每天再多一位客人'],
  music:['音乐盒',228,n=>1+n*.11,'小费再加 11%'],
  bell:['门口小鱼风铃',208,n=>n,'每天多一次连击保护'],
  heater:['暖气片',161,n=>n*8,'热羊奶和拿铁多热 8 秒'],
  time:['营业时长',250,n=>n*10,'延长 10 秒']
};
for(const [id,[name,cost,effect,desc]] of Object.entries(decor)) upgrade(id,name,'store',8,cost,1,effect,{desc});
const helpers={
  apprentice:['小橘学徒',8,320,n=>({wait:7-.8*n,types:['fries','skewer','prawn'].slice(0,n)}),'自动炸薯条，2 级烤串，3 级炸虾'],
  waiter:['奶牛猫服务员',12,375,n=>({wait:6-.8*n}),'更快送出做好的饮品'],
  cashier:['狸花猫收银员',15,420,n=>({wait:5-.72*n,bonus:n}),'收钱更快，每单再加 1 金币'],
  chef:['糯米亲自下厨',18,510,n=>({duration:12+n*6,times:1+(n>=4)}),'多做 6 秒，4 级起每天两次']
};
for(const [id,[name,day,cost,effect,desc]] of Object.entries(helpers)) upgrade(id,name,'staff',6,cost,day,effect,{desc});
const styles={
  theme:{cream:'奶油甜品店',midnight:'深夜食堂',sakura:'樱花祭',snow:'圣诞小屋',beach:'海边小摊'},
  hat:{cap:'厨师帽',santa:'圣诞帽',crown:'小皇冠',berry:'草莓发夹',bunny:'兔耳发箍'},
  clothes:{apron:'围裙',bow:'蝴蝶结',cape:'小斗篷',sweater:'毛衣',kimono:'和服'}
};
for(const [slot,items] of Object.entries(styles)) for(const [id,name] of Object.entries(items))
  upgrade(id,name,slot==='theme'?'store':'outfit',1,slot==='theme'?680:360,1,()=>1,{slot,desc:'永久拥有，随时换搭'});
const masteryWeight=1.28;

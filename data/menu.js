// day 解锁日，time 制作秒数，grace 可捞秒数。source 是拖取的位置。
const menu = {
  wrap: { name:'鱼鱼卷', day:1, icon:'wrap', price:20, time:0, kind:'main' },
  tuna: { name:'金枪鱼味', day:1, icon:'tunaBottle', price:2, time:0, kind:'sauce', upgrade:'sauce' },
  chicken: { name:'鸡肉味', day:1, icon:'chickenBottle', price:2, time:0, kind:'sauce', upgrade:'sauce' },
  cookie: { name:'小鱼饼干', day:1, icon:'cookies', price:10, time:0, kind:'snack', source:'snack-fish' },
  fries: { name:'小鱼干薯条', day:2, icon:'fries', price:15, time:4, grace:11, kind:'side', topping:true },
  milk: { name:'热羊奶', day:3, icon:'milk', price:16, time:1.3, kind:'drink' },
  dried: { name:'冻干碎', day:3, icon:'crumb', price:4, time:0, kind:'topping', topping:true },
  skewer: { name:'鸡肉丸子串', day:4, icon:'skewer', price:21, time:6, grace:10, kind:'side' },
  cheese: { name:'芝士片', day:5, icon:'cheese', price:5, time:0, kind:'topping', topping:true },
  prawn: { name:'虾虾天妇罗', day:6, icon:'prawn', price:24, time:4, coat:.8, grace:6, kind:'side' },
  shake: { name:'草莓奶昔', day:7, icon:'shake', price:26, time:1.6, kind:'drink' },
  gummy: { name:'猫爪软糖', day:8, icon:'gummy', price:17, time:0, kind:'snack', variants:{pink:'#ff779a',yellow:'#eca827',purple:'#ac87ef'} },
  latte: { name:'猫爪拿铁', day:9, icon:'latte', price:32, time:3, kind:'drink' },
  powder: { name:'木天蓼粉', day:11, icon:'leaf', price:8, time:0, kind:'topping', topping:true },
  orange: { name:'气泡橘子水', day:13, icon:'orange', price:29, time:1, kind:'drink', stable:true },
  mystery: { name:'盲盒猫饼干', day:18, icon:'blindBox', price:33, time:0, kind:'snack', source:'snack-mystery' }
};
const recipes = {
  warm:30, cool:60, batch:2, bin:3, milkWindow:1.2, blendWindow:1.1,
  shakes:4, spray:11, stroke:23, pawLength:46, doubleDay:12, extraDay:6, intro:2.6
};

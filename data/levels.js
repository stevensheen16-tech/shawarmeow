// 每行依次是天数、客流、每单上限、二星和三星收入、事件、当日新增帮手。
// 菜单和顾客的首次出现日从各自的表中读取，避免改动时漏掉一处。
function dayPlan(day, total, maxItems, two, three, event = '', helpers = []) {
  return {day, duration:180, seats:3, total, maxItems, goals:[0,two,three], event,
    unlock:Object.keys(menu).filter(id => menu[id].day === day).concat(helpers),
    cats:Object.keys(customers).filter(id => customers[id].day <= day)};
}
const levels = [
  dayPlan(1,13,1,95,190),
  dayPlan(2,12,2,100,205),
  dayPlan(3,12,2,110,220),
  dayPlan(4,13,2,120,245),
  dayPlan(5,13,2,130,265),
  dayPlan(6,14,2,155,300),
  dayPlan(7,14,2,175,330),
  dayPlan(8,15,2,195,360,'',['apprentice']),
  dayPlan(9,15,3,215,390),
  dayPlan(10,16,3,240,430),
  dayPlan(11,16,3,275,480),
  dayPlan(12,17,3,310,550,'',['waiter']),
  dayPlan(13,17,3,340,610),
  dayPlan(14,18,4,370,660),
  dayPlan(15,18,4,405,710,'',['cashier']),
  dayPlan(16,19,4,440,760),
  dayPlan(17,19,4,475,820),
  dayPlan(18,20,4,510,880,'',['chef']),
  dayPlan(19,20,4,550,940),
  dayPlan(20,21,4,590,990),
  dayPlan(21,26,4,610,1020,'tour'),
  dayPlan(22,16,4,590,1040,'rain'),
  dayPlan(23,21,4,650,1100,'critic'),
  dayPlan(24,21,4,610,1050,'outage'),
  dayPlan(25,22,4,700,1210,'fish'),
  dayPlan(26,22,4,670,1170,'siamese'),
  dayPlan(27,26,4,740,1300,'night'),
  dayPlan(28,22,4,690,1220,'strike'),
  dayPlan(29,23,4,770,1350,'combo'),
  dayPlan(30,24,4,850,1500,'party')
];

// 比例 0 到 1。lastCall 为打烊前预留的秒数。
const orderRates={
  lastCall:25, easyDays:5, easyPair:.2, minPairDay:14, wrap:.46,
  toppingMax:.82, toppingStep:.095, secondExtra:.55, exclude:.55,
  secretPowder:.5, doubleFish:.45, twoDrinks:.75, rainDrink:.74
};

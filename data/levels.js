// 每行依次是天数、客流、每单上限、全天份数、二星和三星收入、事件、当日新增帮手。
// 菜单和顾客的首次出现日从各自的表中读取，避免改动时漏掉一处。
function dayPlan(day, total, maxItems, portions, two, three, event = '', helpers = []) {
  return {day, duration:180, seats:3, total, maxItems, portions, goals:[0,two,three], event,
    unlock:Object.keys(menu).filter(id => menu[id].day === day).concat(helpers),
    cats:Object.keys(customers).filter(id => customers[id].day <= day)};
}
const levels = [
  dayPlan(1,15,2,15,125,230),
  dayPlan(2,15,2,16,155,285),
  dayPlan(3,15,2,17,165,300),
  dayPlan(4,15,2,18,180,325),
  dayPlan(5,15,2,19,190,350),
  dayPlan(6,16,2,20,230,415),
  dayPlan(7,16,2,22,270,485),
  dayPlan(8,16,2,24,315,570,'',['apprentice']),
  dayPlan(9,16,3,26,350,640),
  dayPlan(10,17,3,28,390,710),
  dayPlan(11,17,3,30,420,770),
  dayPlan(12,17,3,33,460,850,'',['waiter']),
  dayPlan(13,17,3,35,500,920),
  dayPlan(14,18,3,36,530,980),
  dayPlan(15,18,3,38,570,1050,'',['cashier']),
  dayPlan(16,18,3,39,600,1100),
  dayPlan(17,20,4,41,640,1180),
  dayPlan(18,20,4,42,660,1210,'',['chef']),
  dayPlan(19,20,4,44,720,1320),
  dayPlan(20,20,4,45,760,1390),
  dayPlan(21,20,4,47,605,1100,'tour'),
  dayPlan(22,18,4,48,855,1570,'rain'),
  dayPlan(23,21,4,50,890,1650,'critic'),
  dayPlan(24,21,4,51,845,1560,'outage'),
  dayPlan(25,21,4,53,1090,2000,'fish'),
  dayPlan(26,21,4,54,960,1750,'siamese'),
  dayPlan(27,21,4,56,1030,1890,'night'),
  dayPlan(28,21,4,57,1035,1900,'strike'),
  dayPlan(29,21,4,59,1130,2110,'combo'),
  dayPlan(30,21,4,60,1170,2200,'party')
];

// 比例 0 到 1。lastCall 为打烊前预留的秒数。
const orderRates={
  lastCall:25, wrap:.46, maxGuests:21, maxPortions:60, maxAverage:60/21,
  fourStart:17, fourTargets:[1,1.5,2,2.5,3,3,4,4.5,5,5.5,6,6.6,7.3,8], fourShare:8/21, repeatCap:.15, overflowTip:.04,
  toppingMax:.82, toppingStep:.095, secondExtra:.55,
  catnipPowder:.65, doubleFish:.45, rainDrink:.74
};

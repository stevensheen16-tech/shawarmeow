// 每行依次是天数、客流、每单上限、全天份数、二星和三星收入、事件、当日新增帮手。
// 菜单和顾客的首次出现日从各自的表中读取，避免改动时漏掉一处。
function dayPlan(day, total, maxItems, portions, two, three, event = '', helpers = []) {
  return {day, duration:180, seats:3, total, maxItems, portions, goals:[0,two,three], event,
    unlock:Object.keys(menu).filter(id => menu[id].day === day).concat(helpers),
    cats:Object.keys(customers).filter(id => customers[id].day <= day)};
}
const levels = [
  dayPlan(1,15,2,15,115,210),
  dayPlan(2,15,2,16,125,225),
  dayPlan(3,15,2,17,130,240),
  dayPlan(4,15,2,18,140,250),
  dayPlan(5,15,2,19,155,285),
  dayPlan(6,16,2,20,175,320),
  dayPlan(7,16,2,22,195,350),
  dayPlan(8,16,2,24,210,385,'',['apprentice']),
  dayPlan(9,16,3,26,240,440),
  dayPlan(10,17,3,28,260,475),
  dayPlan(11,17,3,30,280,510),
  dayPlan(12,17,3,33,310,560,'',['waiter']),
  dayPlan(13,17,3,35,345,630),
  dayPlan(14,18,3,36,360,650),
  dayPlan(15,18,3,38,375,685,'',['cashier']),
  dayPlan(16,18,3,39,385,700),
  dayPlan(17,20,4,41,405,740),
  dayPlan(18,20,4,42,415,755,'',['chef']),
  dayPlan(19,20,4,44,435,790),
  dayPlan(20,20,4,45,445,810),
  dayPlan(21,20,4,47,440,800,'tour'),
  dayPlan(22,18,4,48,500,910,'rain'),
  dayPlan(23,21,4,50,520,950,'critic'),
  dayPlan(24,21,4,51,505,920,'outage'),
  dayPlan(25,21,4,53,585,1060,'fish'),
  dayPlan(26,21,4,54,565,1025,'siamese'),
  dayPlan(27,21,4,56,585,1065,'night'),
  dayPlan(28,21,4,57,565,1025,'strike'),
  dayPlan(29,21,4,59,650,1180,'combo'),
  dayPlan(30,21,4,60,695,1260,'party')
];

// 比例 0 到 1。lastCall 为打烊前预留的秒数。
const orderRates={
  lastCall:25, wrap:.46, maxGuests:21, maxPortions:60, maxAverage:60/21,
  fourStart:17, fourTargets:[1,1.5,2,2.5,3,3,4,4.5,5,5.5,6,6.6,7.3,8], fourShare:8/21, repeatCap:.15, overflowTip:.04,
  toppingMax:.82, toppingStep:.095, secondExtra:.55,
  catnipPowder:.65, doubleFish:.45, rainDrink:.74
};

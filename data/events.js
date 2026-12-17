// 特殊日只改变当天的规则。无限营业复用同一张表。
const events = {
  tour:{name:'猫猫旅行团',note:'一大群猫只点零食',snacks:true,wave:8},
  rain:{name:'下雨天',note:'热饮畅销，小费翻倍',hotDrinks:true,tips:2,traffic:.75},
  critic:{name:'美食评论家',note:'完美招待戴眼镜的客人有大奖',critic:true},
  outage:{name:'停电半天',note:'前半场停用饮料机与咖啡机',outage:.5},
  fish:{name:'鱼鱼节',note:'每一单都要定制鱼鱼卷',wraps:true},
  siamese:{name:'暹罗猫开会',note:'一半的客人是急性子',hurry:true},
  night:{name:'夜市营业',note:'多开一分钟，客人分批到来',extra:60,wave:4},
  strike:{name:'糯米罢工',note:'今天要自己卷饼',strike:true},
  combo:{name:'双倍连击日',note:'连击小费最高四倍',limit:4},
  party:{name:'周年庆',note:'熟客们齐聚一堂',party:true}
};
const endless={frequency:3, growthDays:7, maxExtra:10, complexityDays:220, maxComplexity:.86};

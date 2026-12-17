// patience 为秒，tip 为小费倍率。已有整只图案的猫不需要 coat。
const customers = {
  ginger:{name:'橘猫',day:1,patience:68,trait:'胃口大，愿意慢慢等',paws:'#fff1ce',style:'hungry'},
  calico:{name:'三花猫',day:1,patience:55,trait:'什么都爱尝一口',paws:'#fff9eb'},
  blue:{name:'英短蓝猫',day:2,patience:94,tip:.87,trait:'慢悠悠，最有耐心',paws:'#b2b2ca'},
  tabbyCat:{name:'狸花猫',day:3,patience:55,trait:'只要主食和小吃',coat:'#bd8b66',stripe:'#6b4233',style:'savory'},
  cow:{name:'奶牛猫',day:4,patience:54,trait:'爱喝饮料，常点两杯',paws:'#fff9eb',style:'thirsty'},
  ragdoll:{name:'布偶猫',day:5,patience:57,tip:1.55,trait:'爱甜食，小费多',paws:'#56382f',style:'sweet'},
  shorthair:{name:'美短虎斑',day:6,patience:54,trait:'总要一卷配一份小吃',coat:'#cec8c4',stripe:'#736777',style:'regular'},
  siamese:{name:'暹罗猫',day:7,patience:29,tip:2.2,trait:'急性子，做得快有厚礼',coat:'#ffe5c4',style:'hurry',mark:'points'},
  black:{name:'黑猫',day:8,patience:55,trait:'爱木天蓼，注意红斜杠',coat:'#534450',mark:'moon',style:'secret'},
  sphynx:{name:'无毛猫',day:9,patience:58,trait:'怕冷，只接受热食',coat:'#ffb7a5',mark:'wrinkle',style:'hot'},
  golden:{name:'金渐层',day:10,patience:51,trait:'偏爱贵菜，满级有厚礼',coat:'#ffcb6b',stripe:'#ec9449',mark:'gem',style:'rich'},
  fold:{name:'折耳猫',day:12,patience:64,trait:'说话轻，点单要等一等',coat:'#eec1a1',mark:'fold',delay:4},
  maine:{name:'缅因猫',day:14,patience:79,trait:'占两位，一次点四样',coat:'#ac7965',stripe:'#704843',mark:'ruff',slots:2,style:'giant'},
  persian:{name:'波斯猫',day:16,patience:47,tip:2.1,trait:'很挑剔，做对给厚礼',coat:'#fff9eb',mark:'flower',style:'picky'},
  kitten:{name:'小奶猫',day:18,patience:88,trait:'跟大猫一起来，只吃零食',coat:'#ffd392',stripe:'#eb8645',mark:'baby',style:'baby'},
  critic:{name:'美食评论家',day:Infinity,patience:46,trait:'全单完美才给特别奖励',coat:'#b4a9b2',mark:'glasses',style:'critic'}
};

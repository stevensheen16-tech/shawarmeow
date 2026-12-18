# 给《沙威喵传奇》加内容

游戏直接读取 `data` 文件夹里的文字表。改好保存后刷新就能玩。建议用另一个浏览器窗口里的独立测试存档试玩。游戏存档跟浏览器和网址走，换设备不会自动同步。

下面的例子互相独立。添加条目时，在上一条末尾补一个英文逗号。名字左边的英文代号用来认存档，已经发布的代号和顺序尽量保留。正文里的中文可以自由改。

## 多开一天

打开 `data/levels.js`，在最后一个 `];` 前加一行。

```js
  dayPlan(31, 18, 4, 48, 420, 850, 'rain')
```

这是第 31 天，有 18 位客人，每单最多 4 样，全天合计 48 份，净收入达到 420 和 850 金分别得二星和三星。其余情况保底一星。最后的 `rain` 是雨天，不写这个参数就是平常日。天数从 1 起连续排列。缅因猫固定点四样，后期关卡请留足四样。

保存后第 32 天才进入无尽营业。旧玩家若已在无尽营业，下次打开会从新增的第一天开始，保留金币、装扮、图鉴和升级。已经结算完第 30 天的玩家照常点进商店即可。

## 给饼干罐加一种点心

打开 `data/menu.js`，找到 `const menu = {` 这个表，在盲盒饼干那行后面加以下内容。这里的 SVG 就是用线条画出的星星饼干。中心在 (0,0)，一张图宽高约 70。

```js
  starCake: {
    name:'蜂蜜星星饼', day:5, kind:'snack', price:18, time:0,
    source:'snack-fish', icon:'honeyStar',
    art:'<path d="M0-32L10-11L33-8L16 8L20 30L0 19L-20 30L-16 8L-33-8L-10-11Z" fill="#ffc459"/><circle r="8" fill="#fff2af"/>'
  }
```

第 5 天开始，轻点小鱼饼干罐切换品种，看罐子正面的小图，再拖给客人。游戏会把新品加入点单、图鉴和升级商店。这个做法适合共用现有罐子的即食零食。若新品需要一套全新的烹饪动作或独立机器，还要在 `kitchen.js` 里加操作，并在 `stations.js` 留出位置。

## 请新顾客来

打开 `data/customers.js`，在 `customers` 表里加一只花纹猫。

```js
  cocoa: {
    name:'可可猫', day:6, patience:65, tip:1.3,
    trait:'爱吃甜食，很有耐心', style:'sweet',
    coat:'#e7b993', stripe:'#935b48', mark:'flower'
  }
```

这只猫第 6 天出现，愿意等 65 秒，小费是平常的 1.3 倍。`coat` 是毛色，`stripe` 是条纹色，`flower` 会在耳边画一朵花。也可以换成 `gem`（宝石）或 `glasses`（眼镜）。省去 `style` 就是普通顾客。若想完全自己画，可以在 `art.js` 里加一个同名的 `<g id="cocoa">…</g>` 图案，已有图案会优先使用。

## 加一个特别日

打开 `data/events.js`，在 `events` 表里加一条。

```js
  sunshine: {
    name:'暖阳午后', note:'多开半分钟，小费多一半',
    extra:30, tips:1.5
  }
```

这一天会比平常多开 30 秒，小费乘 1.5。保存后它会加入无尽营业的抽选。想指定到某一天，可以把上面的第 31 天示例里的 `'rain'` 换成 `'sunshine'`。还可以用 `wave:4` 让客人四位一批，或用 `snacks:true` 做零食专场。全新玩法需要给相应设备或点单规则增加处理代码。

## 怎样验证

1. 刷新页面，在主界面的糯米身上 3 秒内连点 7 下。第一次打开会自动备份当时的存档。
2. 填入目标天数，点“跳到这一天”，再开始营业。想复现同一批客人和点单，在网址后面加 `?seed=123`，在相同天数和升级条件下重新开当天。
3. 试玩后可以在隐藏菜单点“恢复开挂前的存档”，确认后会覆盖从第一次备份以后取得的进度。关掉作弊开关不会退回金币或升级。

需要自动测试时，可在浏览器控制台读 `window.__game.state`。它是当下状态的一份只读副本，重新读取才会更新。`devices` 里有各格，`temperature` 的 hot、warm、cold、stable 分别指热、温、凉和不受影响。空格是 `null`。`arrivals` 是当天安排，`customers` 是在场顾客，`counterCoins` 按座位列出未收款。订单里的 `wrap:tuna:fries` 是金枪鱼酱鱼鱼卷，只加薯条，未列出的配料都不加。

```js
const d = window.__game.debug
d.jumpToDay(31)
d.addCoins()
d.maxUpgrades()
d.unlockAll()
d.infiniteCoins(true)
d.neverAngry(true)
d.pauseTime(true)
d.noBurn(true)
d.infiniteCook(true)
d.tripleTips(true)
d.disableAll()
d.restoreBackup() // 弹出确认框，自动测试可用 restoreBackup(true) 明确确认
```

开关传 `false` 就能单独关闭。主界面点糯米用 `nuomi-home`，营业台面点它用 `nuomi`。单砧板叫 `wrap-board`，双砧板叫 `wrap-board-left` 和 `wrap-board-right`。

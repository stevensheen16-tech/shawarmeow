// 先在项目根目录用 python3 -m http.server 3000 启动游戏，再用装有 playwright 的 Node 运行。
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

async function test() {
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium'});
  try {
    const page=await browser.newPage({viewport:{width:1180,height:820}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    // 固定帧时钟，保留真实指针事件。
    await page.addInitScript(()=>{
      const request=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=callback=>callback.name==='frame'?0:request(callback);
    });
    await page.goto('http://127.0.0.1:3000/?seed=123');
    const click=id=>page.getByTestId(id).click({timeout:3000});
    const version=await page.evaluate(()=>window.__game.version);
    assert.match(version,/^\d+\.\d+$/);
    const urls=await page.evaluate(()=>[...document.scripts].map(s=>s.src).concat(document.querySelector('link[rel=stylesheet]').href));
    for(const url of urls) assert.equal(new URL(url).search,'?v='+version);
    const label=page.getByTestId('game-version');
    assert.equal(await label.innerText(),'V'+version);
    const box=await label.boundingBox();
    assert.ok(box.x>1000&&box.y>730);
    await click('settings');
    assert.equal(await page.getByTestId('settings-version').innerText(),'版本 V'+version);
    await click('close');
    await click('start');
    await click('pause');
    assert.equal(await label.innerText(),'版本 V'+version);
    await click('home');
    await page.evaluate(()=>{
      profile.upgrades.wrap=5;
      state.k.snacks['snack-fish']={left:4,held:2,end:0};
      profile.upgrades.bag=5;
      profile.coins=20000;
      save();
    });
    await page.reload();
    assert.deepEqual(await page.evaluate(()=>__game.devices.snacks['snack-fish']),{left:6});
    await click('shop');
    await click('shop-tab-dish');
    const wrap=page.getByTestId('shop-upgrade-wrap').locator('..');
    assert.match(await wrap.innerText(),/5\/8/);
    for(let i=0;i<3;i++) await click('shop-upgrade-wrap');
    assert.match(await wrap.innerText(),/满级皇冠/);
    await click('shop-tab-outfit');
    await click('shop-upgrade-bunny');
    await click('shop-upgrade-cap');
    assert.match(await page.getByTestId('outfit-preview').innerText(),/糯米换上了 厨师帽/);
    await click('next-day');
    await page.evaluate(()=>state.k.boards[0]={fish:1,extra:[],sauce:'tuna'});
    await click('wrap-board');
    assert.equal(await page.evaluate(()=>__game.devices.boards[0].rolled),true);
    await click('wrap-board');
    assert.equal(await page.evaluate(()=>__game.devices.bag.food),'wrap:tuna');
    await page.evaluate(()=>{
      const check=(ok,text)=>{if(!ok) throw Error(text);};
      const k=state.k;
      check(__game.devices.bagEffect.hotBonus===20,'纸袋 5 级');
      for(let n=0;n<=10;n++) {
        const v=upgrades.bag.effect(n),snack=upgrades.snack.effect(n);
        check(v.hotBonus===[0,5,10,15,20,20,25,30,35,40,40][n]&&v.tap===(n>=5)&&v.auto===(n>=10),'纸袋等级');
        check(snack.capacity===10+Math.min(n,9)*2&&Math.abs(snack.refill-(3-.2*Math.min(n,9)))<1e-6,'零食等级');
      }
      state.now=49;
      check(temperature(k.bag)==='hot','保热');
      state.now=50;
      check(temperature(k.bag)==='warm','转温');
      k.boards[0]={fish:1,extra:[],sauce:'chicken',rolled:true};
      perform({source:'wrap-board'},'wrap-board');
      check(notice.text==='纸袋满了'&&k.boards[0].rolled,'满袋不丢卷');
      k.bag=null;
      perform({source:'wrap-board',moved:true},'wrap-bag');
      check(k.bag.food==='wrap:chicken','拖动装袋');
      profile.upgrades.bread=10;
      profile.upgrades.bag=10;
      retrofit();
      automateBoards();
      check(k.boards.every(Boolean)&&state.bread===3,'自动铺两张');
      perform({source:'wrap-bag',moved:true},'wrap-board-right');
      automateBoards();
      check(k.boards[1].sauce==='chicken'&&!k.bag,'暂存卷');
      perform({source:'wrap-board-right'},'wrap-board-right');
      check(k.bag.food==='wrap:chicken'&&!k.boards[1],'满级直接装袋');
      state.bread=0;
      state.breadAt=51;
      update(1);
      check(state.bread===4&&k.boards[1],'补货后自动铺');
      check(priceOf('wrap:tuna')===46,'8 级售价');
      const rich={cat:'golden',order:['wrap:tuna'],done:[],deadline:state.time+patienceOf('golden'),reveal:0};
      state.seats[0]=rich;
      deliver(0,'wrap:tuna');
      check(rich.bill.tip===Math.ceil(46*economy.tipRate*economy.maxDishBonus),'满级金渐层厚礼');
      profile.upgrades={fryer:10,apprentice:3,snack:10,chef:4};
      changeDay(20);
      resume();
      const kitchen=state.k;
      cook('fryer',0,'fries');
      cook('fryer',1,'prawn');
      state.now=3;
      tickKitchen();
      apprentice();
      check(kitchen.fries.length===2&&kitchen.warmer.filter(Boolean).length===1&&!kitchen.fryer.some(Boolean),'学徒和自动出锅');
      kitchen.warmer.fill(ready('milk'));
      cook('fryer',0,'prawn');
      state.now=6;
      tickKitchen();
      check(notice.text==='保温台满了'&&kitchen.fryer[0].phase==='ready','虾暂留');
      kitchen.fries=Array(units.bin).fill(ready('fries'));
      cook('fryer',1,'fries');
      state.now=9;
      tickKitchen();
      check(notice.text==='薯条格满啦'&&kitchen.fryer[1].phase==='ready','薯条暂留');
      kitchen.fries.pop();
      tickKitchen();
      check(kitchen.fryer[1].remaining===1,'只倒出一份');
      kitchen.fries.pop();
      tickKitchen();
      check(!kitchen.fryer[1]&&kitchen.fries.length===units.bin,'恢复出锅');
      state.now=19;
      tickKitchen();
      check(kitchen.fryer[0].phase==='burnt','保温台满时变焦');
      const s={order:['cookie','gummy:pink','mystery','milk'],done:[],cat:'calico',reveal:19,intro:21,deadline:80};
      state.seats=[s,null,null];
      state.now=21.99;
      serveSnacks();
      check(!s.done.length,'介绍后等待');
      useKitchen({source:'snack-fish'},'customer-0');
      state.now=22;
      serveSnacks();
      serveSnacks();
      check(s.done.join()==='0,1,2'&&profile.draws===1&&kitchen.snacks['snack-fish'].left===27,'零食送一次，保留饮料');
      for(let n=0;n<26;n++) consume('snack-fish');
      check(kitchen.snacks['snack-fish'].end===23.2,'提前补货');
      state.now=23.2;
      tickKitchen();
      check(kitchen.snacks['snack-fish'].left===28,'满级容量');
      hireChef();
      update(18);
      render();
      check(Math.abs(__game.cooldowns.chef.progress-.5)<1e-6&&document.querySelector('[data-testid=chef-progress]'),'下厨半程');
      const insideButton=()=>{
        const box=$('chefTimer').getBBox();
        return box.x>=-51&&box.x+box.width<=51;
      };
      check(insideButton(),'进度文字边界');
      update(18);
      render();
      check(insideButton(),'可用提示边界');
      check(__game.cooldowns.chef.remaining===0&&__game.cooldowns.chef.canCook&&notice.text==='糯米下厨结束'&&!document.querySelector('[data-testid=chef-progress]'),'下厨结束');
      __game.debug.maxUpgrades();
      changeDay(30);
      for(const day of levels) {
        planDay(day.day);
        for(const {order} of level.arrivals) {
          const snacks=order.filter(v=>menu[dishOf(v)].kind==='snack');
          check(new Set(snacks).size===snacks.length,'重复零食');
        }
      }
    });
    for(const [width,height] of [[1180,820],[1133,744],[1366,1024],[1024,768]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(()=>{
        profile.wear.hat='bunny';
        profile.wear.clothes='cape';
        dress();
        const outfit=document.querySelector('[data-testid="nuomi-outfit"]');
        const bg=outfit.querySelector('rect').getBoundingClientRect();
        const text=outfit.querySelector('text').getBoundingClientRect();
        // 缩放后字体行框的上下边缘允许不足 1px 的取整误差。
        if(outfit.textContent!=='兔耳发箍 · 小斗篷'||scene.getBoundingClientRect().right-bg.right<8||
           text.left<bg.left||text.right>bg.right||text.top<bg.top-1||text.bottom>bg.bottom+1)
          throw Error('装扮标签超出边界 '+innerWidth);
        function check(rects,name) {
          const bounds=scene.getBoundingClientRect(),scale=bounds.width/1180;
          for(const [i,r] of rects.entries()) {
            const a=r.getBoundingClientRect();
            if(Math.min(a.width,a.height)<47.95*scale||a.bottom>bounds.bottom+.1||a.top<bounds.top-.1||a.left<bounds.left-.1||a.right>bounds.right+.1)
              throw Error([name,innerWidth,r.dataset.testid,JSON.stringify(a)]);
            for(const other of rects.slice(i+1)) {
              const b=other.getBoundingClientRect();
              if(Math.max(b.left-a.right,a.left-b.right,b.top-a.bottom,a.top-b.bottom)<9.95*scale)
                throw Error([name,innerWidth,r.dataset.testid,other.dataset.testid]);
            }
          }
        }
        check([...$('hits').children].filter(r=>r.getBoundingClientRect().width),'hits');
        for(const category of Object.keys(tabs)) {
          const count=Object.values(upgrades).filter(u=>u.tab===category).length;
          for(let i=0;i<Math.ceil(count/6);i++) {
            shop(category,i);
            check([...$('window').querySelectorAll('button')],category);
          }
        }
      });
    }
    assert.deepEqual(errors,[]);
    console.log('升级与触控测试通过');
  } finally { await browser.close(); }
}
test().catch(e=>{console.error(e);process.exitCode=1;});

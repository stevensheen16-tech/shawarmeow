'use strict';

const $ = id => document.getElementById(id);
const scene = $('scene');
let level;
const key = 'shawarmeow.save.v1';
const use = (name, x = 0, y = 0, scale = 1) =>
  `<use href="#${name}" transform="translate(${x} ${y}) scale(${scale})"/>`;
const seatX = i => 261 + 147 * i;
const hit = id => $('hits').querySelector(`[data-testid="${id}"]`);
let state, mode = 'loading', notice, gesture, lastTime, savedSecond;
function initialProfile() {
  return {cheats:defaults(),pen:false,music:true,sound:true,foods:[], upgrades:{cream:1,bow:1,cap:1},wear:{theme:'cream',hat:'cap',clothes:'bow'},cards:[],draws:0, seed:Math.floor(Math.random()*4294967296), coins: 0, best: 0, seen: [], day: null };
}
// 旧存档若已关音效，首次升级也保持安静。
function readProfile(saved) {
  for(const stock of Object.values(saved.day?.k?.snacks||{})) {
    // 旧版已抓出的余量归回罐内，清除上一轮补货留下的时间戳。
    if('held' in stock) {
      stock.left+=stock.held;
      delete stock.held;
      if(stock.left) delete stock.end;
    }
  }
  return {...initialProfile(),...saved,music:saved.music??saved.sound??true};
}
let profile=initialProfile();

function newDay() {
  return {
    day: level.day, time: 0, next: 0, seats: Array(level.seats).fill(null),
    nextHelp:{}, chefUntil:0,uses:0,saves:0,k:freshKitchen(), now:0, portions: equipment.fish.capacity, shaved: 0, autoSliceElapsed: 0, roastAt: 0,
    bread: equipment.bread.capacity, breadAt: 0, sales: 0, tips: 0, costs: 0,
    combo: 0, bestCombo: 0, served: 0, errors: 0, missed: 0, result: null
  };
}
function save() {
  try {
    for(const id of Object.keys(menu)) if(openFood(id)&&!profile.foods.includes(id)) profile.foods.push(id);
    savedSecond = Math.floor(state.now);
    localStorage.setItem(key, JSON.stringify({ ...profile, day: state }));
  } catch { $('warning').hidden = false; }
}

function panel(title, text, label, testId) {
  $('window').hidden=true;
  $('basic').hidden=false;
  $('stars').textContent=$('score').textContent=$('links').innerHTML='';
  $('panel').dataset.testid=mode;
  $('version').hidden=mode!=='ready'&&mode!=='paused';
  $('version').textContent=mode==='ready'?'V'+GAME_VERSION:'版本 V'+GAME_VERSION;
  $('heading').textContent = title;
  $('message').textContent = text;
  $('action').textContent = label;
  $('action').dataset.testid = testId;
  $('action').hidden = false;
  $('panel').hidden = false;
  scene.classList.add('paused');
}
function resume() {
  cafeAudio.init();
  taps=[];
  dress();
  if(!state.time&&level.rules.name) message(level.rules.note,5);
  mode = 'playing';
  cafeAudio.startMusic();
  if(!state.now) sound('open');
  $('panel').hidden = true;
  scene.classList.remove('paused');
  lastTime = performance.now();
  arrivals();
  automateBoards();
  render();
  save();
}
function pause() {
  if (mode !== 'playing') return;
  cancelGesture();
  mode = 'paused';
  cafeAudio.silence();
  save();
  panel('休息一下', '顾客会等你回来，营业时间也暂停了。', '继续营业', 'resume');
  pauseLinks();
}
function settle() {
  if (state.result || state.seats.some(s => s?.payment)) return;
  const income = state.sales + state.tips - state.costs;
  const stars = Math.max(1, level.goals.filter(goal => income >= goal).length);
  const reward = economy.starRewards[stars - 1];
  profile.coins += reward;
  profile.best = Math.max(profile.best, income);
  state.result = { stars, reward, income };
  save();
  render();
  showResult();
  sound('star'+stars);
}
function showResult() {
  dress(state.result.stars);
  mode = 'result';
  cafeAudio.stopMusic();
  const { stars, reward, income } = state.result;
  panel(`第 ${state.day} 天打烊啦`,state.day===30?'糯米小吃店营业一个月啦':`最佳净收入 ${profile.best}`,'进入商店','settle-shop');
  $('stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  const rows = [
    ['餐点收入', state.sales], ['小费', state.tips], ['食材损失', state.costs],
    ['最高连击', state.bestCombo], ['满意顾客', state.served],
    ['今日净收入', income], ['星级奖励', '+' + reward], ['金币余额', profile.coins]
  ];
  $('score').innerHTML = rows.map(([k, v]) => `<span>${k}</span><strong>${v}</strong>`).join('');

  $('panel').dataset.testid = 'settlement';
}

function message(text, seconds = 2, title = '糯米的小提示') {
  notice = { text, title, until: state.now + seconds };
}
function arrivals() {
  while (state.next < level.arrivals.length) {
    const item = level.arrivals[state.next];
    if (item.at > state.time) return;
    const cat=customers[item.cat];
    const i=state.seats.findIndex((s,j)=>!s && (cat.slots!==2||state.seats[j+1]===null));
    if(i<0) return;
    const reveal=state.now+(cat.delay||0);
    state.seats[i]={cat:item.cat,order:item.order,done:[],arrived:state.time,reveal,
      deadline:state.time+patienceOf(item.cat),id:state.next++};
    if(cat.slots===2) state.seats[i+1]={reserved:i};
    if(!profile.seen.includes(item.cat)&&!state.seats.some(s=>s?.cat===item.cat&&s.intro)) {
      state.seats[i].intro=reveal+recipes.intro;
    }
  }
}
function animateCoin(i) {
  const x = seatX(i);
  const coin = document.createElementNS(scene.namespaceURI, 'g');
  coin.innerHTML = use('coin');
  $('effects').append(coin);
  const flight = coin.animate([
    { transform: `translate(${x}px,335px)` },
    { transform: `translate(${(x+1052)/2}px,86px) scale(1.3)` },
    { transform: 'translate(1052px,38px) scale(.6)' }
  ], { duration: 540, easing: 'ease-in-out' });
  flight.onfinish = () => {
    coin.remove();
    $('balance').classList.remove('jump');
    requestAnimationFrame(() => $('balance').classList.add('jump'));
  };
}
function collect(i) {
  const payment = state.seats[i]?.payment;
  if (!payment) return;
  profile.coins += payment.price + payment.tip;
  state.sales += payment.price;
  state.tips += payment.tip;
  state.seats[i] = null;
  animateCoin(i);
  sound('coin');
  if (state.time >= level.duration) settle();
}
function priceOf(food) {
  const [id,...parts]=clean(food).split(':');
  return Math.round(menu[id].price*prices(id)+(id==='wrap'?parts.reduce((sum,v)=>sum+(v==='double'?economy.extraFish:menu[v].price*prices(v)),0):0));
}
function lose(text) {
  sound('oops');
  const cost=Math.min(economy.mistakeCost,profile.coins);
  profile.coins-=cost;
  state.costs+=cost;
  state.errors++;
  stopCombo();
  message(text+(cost?' −'+cost:''));
}
function deliver(i,food,temp='hot') {
  const s=state.seats[i];
  if (!s?.order || s.leaving || s.departAt) return false;
  if(s.reveal>state.now) return false;
  if(customers[s.cat].style==='hot'&&temp!=='hot') {
    lose('无毛猫只吃热的');
    return false;
  }
  const n=s.order.findIndex((v,j)=>match(v)===match(food)&&!s.done.includes(j));
  if(n<0) {
    s.wrong=true;
    lose('这份不对，再看看气泡');
    return false;
  }
  if(temp==='cold') s.cold=true;
  if(temp==='warm') s.warm=true;
  if(food.includes(':powder')) { s.roll=true; s.rollAt=state.now; }
  s.done.push(n);
  sound('ding');
  extras(food,i);
  if(s.done.length<s.order.length) return true;
  if(!profile.seen.includes(s.cat)) profile.seen.push(s.cat);
  if(!s.cold) { state.served++; state.combo++; }
  else state.combo=0;
  state.bestCombo=Math.max(state.bestCombo,state.combo);
  const price=s.order.reduce((sum,v)=>sum+priceOf(v),0);
  const patience=Math.min(1,(s.deadline-state.time)/patienceOf(s.cat));
  const bonus=Math.min(level.rules.limit||economy.comboLimit,1+Math.max(0,state.combo-economy.comboFrom+1)*economy.comboStep);
  const cat=customers[s.cat];
  const luxury=cat.style==='rich'&&s.order.some(v=>rank(dishOf(v))>=5);
  const factor=(s.roll?economy.powderBonus:1)*(s.warm?economy.warmFactor:1)*(cat.tip||1)
    *(luxury?economy.maxDishBonus:1)*(level.rules.tips||1)*(value('music')+level.signTip);
  s.bill={price, tip:!s.cold && patience>=.5?Math.ceil(price*patience*economy.tipRate*bonus*factor):0};
  if(profile.cheats.tripleTips) s.bill.tip=Math.ceil(price*economy.tipRate*economy.triple);
  if(cat.style==='critic'&&!s.cold&&!s.warm&&!s.wrong&&patience>=.5) s.bill.tip+=economy.criticReward;
  s.departAt=state.now+(s.roll?1.5:.75);
  if(food!=='mystery') message(s.cold?'菜凉了，客人不太满意':state.combo>=economy.comboFrom?`${state.combo} 连击！点金币收钱`:'做好啦！记得点金币',1.5);
  return true;
}

function update(seconds) {
  state.now+=seconds;
  tickKitchen();
  if(!profile.cheats.pauseTime) state.time = Math.min(level.duration, state.time + seconds);
  const now = state.time;
  const closing = now >= level.duration;
  const interval=equipment.knife.autoInterval;
  if (!state.portions && state.now >= state.roastAt) state.portions = equipment.fish.capacity;
  if (!closing && interval && state.portions && trayCount()<equipment.fish.trayCapacity) {
    // 烤制和盘满期间不累计自动削鱼时间。
    state.autoSliceElapsed=(state.autoSliceElapsed||0)+Math.min(seconds,state.now-state.roastAt);
    if(state.autoSliceElapsed>=interval) slice();
  } else state.autoSliceElapsed=0;
  if (!state.bread && state.now >= state.breadAt) state.bread = equipment.bread.capacity;
  state.seats.forEach((s, i) => {
    if (!s || s.payment || s.reserved!=null) return;
    if(s.intro&&state.now>=s.intro&&!profile.seen.includes(s.cat)) profile.seen.push(s.cat);
    if(profile.cheats.neverAngry && !profile.cheats.pauseTime) s.deadline+=seconds;
    if (s.bill) {
      if (closing || state.now >= s.departAt) {
        if(customers[s.cat].slots===2) state.seats[i+1]=null;
        state.seats[i] = { payment:s.bill };
      }
    } else if (closing || (s.leaving && now >= s.leaving)) {
      if(customers[s.cat].slots===2) state.seats[i+1]=null;
      state.seats[i] = null;
    } else if (now >= s.deadline && !profile.cheats.neverAngry && !s.leaving) {
      s.leaving = now + .7;
      stopCombo();
      state.missed++;
    }
  });
  if(!closing) {
    automateBoards();
    assist();
    if(state.chefUntil && state.now>=state.chefUntil) {
      state.chefUntil=0;
      message('糯米下厨结束');
    }
  }
  else if(rank('cashier')&&available('cashier')) state.seats.forEach((s,i)=>{
    if(s?.payment) { s.payment.tip+=value('cashier').bonus; collect(i); }
  });
  if (closing) {
    if (mode === 'playing') {
      cancelGesture();
      mode = 'closing';
      cafeAudio.stopMusic();
      save();
    }
    settle();
  } else {
    arrivals();
  }
}
function frame(now) {
  if (mode === 'playing' && now - lastTime >= 50) {
    update((now - lastTime) / 1000);
    lastTime = now;
    render();
    if (Math.floor(state.now) !== savedSecond) save();
  }
  requestAnimationFrame(frame);
}
// 沿用旧存档的 shaved，整数是盘中整份数，小数是下一份的削鱼进度。
const trayCount=()=>Math.floor(state.shaved);
function slice(pressure) {
  const count=trayCount();
  if(count>=equipment.fish.trayCapacity) return message('盘子满了');
  if(!state.portions) return message('等鱼烤好再削');
  const k = equipment.knife;
  const amount = pressure == null ? k.normal : k.light + Math.max(0, Math.min(1, pressure)) * (k.maximum - k.light);
  sound('chop');
  state.autoSliceElapsed=0;
  state.shaved=Math.min(count+1,state.shaved+amount);
  if(trayCount()>count && --state.portions===0) state.roastAt=state.now+equipment.fish.roast;
}
function layBread(index) {
  state.k.boards[index]={fish:0,extra:[]};
  if(!--state.bread) state.breadAt=state.now+equipment.bread.refill;
}
function packBoard(index) {
  const k=state.k, roll=k.boards[index];
  if(!roll?.rolled) return message('先点饼皮卷起');
  if(k.bag) return message('纸袋满了');
  sound('wrap');
  k.bag=ready(['wrap',roll.sauce,...roll.extra,...(roll.fish===2?['double']:[])].join(':'),roll.at);
  k.boards[index]=null;
}
function automateBoards() {
  const k=state.k;
  k.boards.forEach((board,i)=>{
    if(effect.bag.auto && board?.rolled && !k.bag) packBoard(i);
    if(effect.bread.auto && !k.boards[i] && state.bread) layBread(i);
  });
}
function perform(g,target) {
  const {source,moved}=g;
  const k=state.k, onBoard=target.startsWith('wrap-board');
  const index=boardIndex(target), b=k.boards[index];
  if(source==='pause'&&target===source) return pause();
  if(source==='nuomi'&&target===source) return pet();
  if(source==='flatbread' && onBoard && !b && state.bread) {
    sound('place');
    layBread(index);
  } else if(source==='salmon-tray'&&onBoard&&b&&!b.rolled&&b.fish<(level.day>=recipes.doubleDay?2:1)&&state.shaved>=1) {
    sound('place');
    b.fish++;
    state.shaved--;
  } else if(source.startsWith('sauce-')&&onBoard&&b?.fish&&!b.rolled) {
    sound('sauce');
    b.sauce=source.slice(6);
  } else if(source.startsWith('topping-')&&onBoard&&b?.fish&&!b.rolled) {
    const id=source.slice(8);
    if(b.extra.includes(id)) b.extra.splice(b.extra.indexOf(id),1);
    else {
      if(id==='fries'&&!k.fries.shift()) return message('先炸一篮薯条');
      sound('place');
      b.extra.push(id);
    }
  } else if(source===target&&onBoard&&!moved&&b?.sauce) {
    if(b.rolled && effect.bag.tap) return packBoard(index);
    b.rolled=!b.rolled;
    if(b.rolled && effect.bag.auto && !k.bag) return packBoard(index);
    sound('wrap');
  } else if(source.startsWith('wrap-board')&&target==='wrap-bag') {
    packBoard(boardIndex(source));
  } else if(source==='wrap-bag'&&k.bag&&onBoard&&(!b||effect.bread.auto&&!b.fish)) {
    // 自动铺的空饼皮退回架上，已有配料的砧板不能覆盖。
    if(b) state.bread=Math.min(equipment.bread.capacity,state.bread+1);
    const [,sauce,...extra]=k.bag.food.split(':');
    k.boards[index]={at:k.bag.at,fish:extra.includes('double')?2:1,sauce,extra:extra.filter(x=>x!=='double')};
    k.bag=null;
  } else useKitchen(g,target);
}

// 每种图案只量一次。用实际轮廓居中，给杯把、竹签和描边留出空间。
const orderBounds = new Map();
function orderSymbol(food,x,size) {
  const [id,variant]=food.split(':');
  const symbol=id==='double'?'doubleFish':menu[id].icon;
  if(!orderBounds.has(symbol)) {
    const sample=document.createElementNS(scene.namespaceURI,'g');
    sample.innerHTML=use(symbol);
    $('effects').append(sample);
    const box=sample.getBBox();
    sample.remove();
    orderBounds.set(symbol,box);
  }
  const box=orderBounds.get(symbol);
  const scale=size/(Math.max(box.width,box.height)+5);
  const color=menu[id]?.variants?.[variant]||'#fff5de';
  return `<g data-food="${food}" transform="translate(${x} 0)" color="${color}">
    <g transform="scale(${scale}) translate(${-box.x-box.width/2} ${-box.y-box.height/2})">${use(symbol)}</g>${dishBadge(id,size)}</g>`;
}
function orderIcons(s) {
  const wrapIndex=s.order.findIndex(food=>dishOf(food)==='wrap');
  const others=s.order.length-Number(wrapIndex>=0);
  const tick='<path d="M-10 0L-3 7L11-8" stroke="white" stroke-width="9" fill="none"/><path d="M-10 0L-3 7L11-8" stroke="#31723f" stroke-width="5" fill="none"/>';
  return s.order.map((food,i)=>{
    let x=0,y=-5,contents;
    if(i===wrapIndex) {
      const parts=clean(food).split(':');
      const step=Math.min(120/parts.length,others?39:49);
      const h=others?37:55;
      if(others) y=-22;
      contents=`<rect class="wrap-pill" x="-64" y="${-h/2}" width="128" height="${h}" rx="${h/2}" fill="#ffdfa3" stroke="#b75a25" stroke-width="2"/>`+
        parts.map((part,j)=>orderSymbol(part,(j-(parts.length-1)/2)*step,Math.min(h-6,step-3))).join('');
    } else {
      // 有卷时其余菜独占第二行，没有卷时每行最多两样。
      const row=wrapIndex>=0?1:Math.floor(i/2);
      const count=wrapIndex>=0?others:Math.min(2,others-2*row);
      const col=wrapIndex>=0?i-Number(i>wrapIndex):i%2;
      const tall=wrapIndex<0&&others<=2;
      x=(col-(count-1)/2)*Math.min(60,126/count);
      if(!tall) y=row?16:-22;
      contents=orderSymbol(food,0,tall?52:32);
    }
    const done=s.done.includes(i);
    return `<g transform="translate(${x} ${y})"><g opacity="${done ? .3 : 1}">${contents}</g>${done?tick:''}</g>`;
  }).join('');
}
function introCard(id) {
  const cat = customers[id];
  return `<g data-testid="intro-${id}"><text y="-15">${cat.name}</text>
    <text y="7" style="font-size:12px" textLength="115" lengthAdjust="spacingAndGlyphs">${cat.trait}</text></g>`;
}
const portrait=window.matchMedia("(orientation:portrait)");
function renderSeats() {
  // 竖屏时整张台面隐藏，浏览器量不到图标尺寸。转回横屏再画。
  if(portrait.matches) return;
  state.seats.forEach((s, i) => {
    const visitor = $('visitor' + i);
    const wide=s?.cat&&customers[s.cat].slots===2;
    const hidden=s?.reveal>state.now;
    const center=seatX(i)+(wide?73:0);
    if(visitor.getAttribute('transform')!==`translate(${center} 0)`) {
      visitor.setAttribute('transform',`translate(${center} 0)`);
      $('plate'+i).setAttribute('transform',`translate(${center} 0)`);
    }
    const plate = $('plate' + i);
    const signature = JSON.stringify([s?.id, s?.reserved, s?.order, hidden, s?.intro > state.now, s?.done, s?.leaving, s?.payment]);
    if (visitor.dataset.signature !== signature) {
      const animate = s?.id != null && visitor.dataset.customer !== String(s.id);
      visitor.dataset.signature = signature;
      visitor.dataset.customer = s?.id ?? '';
      visitor.innerHTML = '';
      plate.innerHTML = use('coinPlate', 0, 335);
      if(s?.reserved!=null) plate.innerHTML='';
      hit('customer-' + i).style.display = (s?.order||s?.reserved!=null) && !s.leaving ? '' : 'none';
      hit('counter-coins-' + i).style.display = s?.payment ? '' : 'none';
      if (s?.payment) {
        plate.innerHTML += use('payout', 0, 335);
      } else if (s?.order) {
        visitor.innerHTML = `<g class="${s.leaving ? 'angry' : animate ? 'enter' : ''}">
          <g class="${s.roll?'rolling':''}">${use(s.cat,0,s.cat==='kitten'?250:233,wide?1.18:s.cat==='kitten'?.74:1)}</g>
          ${s.leaving ? '<path d="M-34 210l18 9m32 0 18-9" stroke="#b43225" stroke-width="5"/>' : ''}
        </g>
        <g opacity="${hidden||s.leaving?0:1}" transform="translate(0 118)" data-testid="order-${i}">
          <rect x="-69" y="-45" width="138" height="90" rx="21" fill="#fffcf1"/>
          ${s.intro > state.now ? introCard(s.cat) : orderIcons(s)}
          <rect x="-42.5" y="35" width="85" height="6" rx="3" stroke="none" fill="#efdcc1"/>
          <rect id="patience${i}" x="-42.5" y="35" height="6" rx="3" stroke="none"/>
        </g>`;
        plate.innerHTML += `<use href="#feet" y="236" color="${customers[s.cat].paws||customers[s.cat].coat}"/>`;
      }
    }
    if (s?.order) {
      const t = Math.min(1, Math.max(0, (s.deadline - state.time) / patienceOf(s.cat)));
      $('patience' + i).setAttribute('width', t * 85);
      $('patience' + i).setAttribute('fill', t > .5 ? '#76c572' : t > .2 ? '#ff9d39' : '#d94237');
    }
  });
}

function guide() {
  const waiting = state.seats.findIndex(s => s?.payment);
  if (waiting >= 0) return ['点柜台上的金币收钱', 'counter-coins-' + waiting];
  const i = state.seats.findIndex(s => s?.order && !s.bill && !s.leaving);
  if (i < 0) return ['准备好啦，等下一位客人'];
  const s = state.seats[i];
  if(s.reveal>state.now) return ['等客人开口'];
  const food = s.order.find((_, n) => !s.done.includes(n));
  if(dishOf(food)!=='wrap') return kitchenHint(food);
  const k=state.k;
  const waitingWrap=k.warmer.findIndex(item=>item&&match(item.food)===match(food));
  if(waitingWrap>=0) return ['把保温台的卷拖给'+customers[s.cat].name,'warmer-slot-'+waitingWrap];
  if(k.bag) return [match(k.bag.food)===match(food)?'把纸袋拖给'+customers[s.cat].name:'拖回砧板修改或暂存保温台','wrap-bag'];
  const [,sauce,...parts]=clean(food).split(':');
  const board=k.boards.find(b=>b?.rolled)||k.boards.find(b=>b?.fish)||k.boards.find(Boolean);
  const boardId=units.board===1?'wrap-board':board===k.boards[0]?'wrap-board-left':'wrap-board-right';
  if(!board) return state.bread?['把饼皮拖到砧板上','flatbread']:['饼皮补货中…'];
  if(board.rolled) return effect.bag.tap?['再点一下卷饼装袋',boardId]:['把卷好的饼拖进纸袋','wrap-bag'];
  if(!board.fish || (parts.includes('double')&&board.fish<2)) {
    if(state.shaved>=1) return ['把盘里的鱼肉拖到饼皮上','salmon-tray'];
    if(state.portions && equipment.knife.autoInterval) return ['自动削鱼中，也可以手动划','fish-spit'];
    return [state.portions?state.shaved?'再往下划，削满一份':'在左边鱼柱上往下划':'等鱼烤好再削','fish-spit'];
  }
  if(board.sauce!==sauce) return ['把'+menu[sauce].name+'的酱拖到饼上','sauce-'+sauce];
  const missing=parts.find(p=>p!=='double'&&!board.extra.includes(p));
  if(missing==='fries'&&!k.fries.length) return kitchenHint('fries');
  if(missing) return ['把'+menu[missing].name+'拖到饼上','topping-'+missing];
  return ['点一下饼，把它卷起来',boardId];
}
function draw(id, html) {
  const node = $(id);
  if (node.dataset.draw !== html) {
    node.innerHTML = html;
    node.dataset.draw = html;
  }
}
function render() {
  idleCat();
  $('cheatPaw').style.display=cheating()?'':'none';
  $('balance').style.fontSize=Math.min(23,152/profile.coins.toLocaleString('en-US').length)+'px';
  $('dayLabel').style.fontSize=Math.min(18,80/(String(state.day).length+2))+'px';
  $('dayLabel').textContent=`第 ${state.day} 天`;
  const left = Math.ceil(level.duration - state.time);
  $('clock').textContent = [Math.floor(left / 60), left % 60].map(v => String(v).padStart(2, '0')).join(':');
  $('balance').textContent = profile.coins.toLocaleString('en-US');
  $('progress').textContent = `已招待 ${state.served} 位　·　${state.combo} 连击`;
  renderSeats();
  const [instruction, focus] = guide();
  const flash = notice && notice.until > state.now && mode === 'playing';
  $('hint').textContent = flash ? notice.text : instruction;
  $('hint').style.fontSize = Math.min(16, 218 / $('hint').textContent.length) + 'px';
  const previous = $('hits').querySelector('.next');
  if (previous?.dataset.testid !== focus) {
    previous?.classList.remove('next');
    if (focus) hit(focus)?.classList.add('next');
  }
  $('roast').style.opacity = state.portions ? 1 : .23;
  const count=trayCount(), limit=equipment.fish.trayCapacity;
  const progress=state.shaved-count;
  const status=equipment.knife.autoInterval?'自动削鱼':progress?`已削 ${Math.floor(progress*100)}%`:'烤鱼柱';
  $('stock').textContent = state.portions ? `${status} · 余${state.portions}份` :
    `烤制中 ${Math.ceil(state.roastAt - state.now)} 秒`;
  draw('supply', Array.from({ length: state.bread }, (_, n) =>
    `<use href="#flatbread" transform="translate(0 ${-12 - n * 12}) scale(.92 .56)"/>`).join(''));
  const slices=Array.from({length:count},(_,i)=>use('slices',(i-(count-1)/2)*Math.min(30,80/count),484,.84)).join('');
  draw('tray',slices+tag(0,517,`已存 ${count}/${limit} 份`,count===limit?'#98451e':'#743622',100));
  drawBoards();
  drawKitchen();
}

// 所有手指和笔的坐标都换算回 1180 × 820 的店面。
function point(event) {
  const p = scene.createSVGPoint();
  p.x = event.clientX;
  p.y = event.clientY;
  return p.matrixTransform(scene.getScreenCTM().inverse());
}
const targetAt = e => document.elementFromPoint(e.clientX, e.clientY)?.dataset.testid || '';
const activePens = new Set();
// 交餐只在拖动时扩大判定，不用透明大按钮盖住金币。缅因猫的两个位置都参与比较。
function dropTarget(p) {
  if(p.y>=60 && p.y<=365 && p.x>=175 && p.x<=777) {
    let best=-1, distance=Infinity;
    state.seats.forEach((seat,i)=>{
      const index=seat?.reserved??i, guest=state.seats[index];
      if(!guest?.order||guest.leaving||guest.bill||guest.reveal>state.now) return;
      const d=Math.abs(p.x-seatX(i));
      if(d<distance) {best=index;distance=d;}
    });
    if(best>=0) return 'customer-'+best;
  }
  const screen=p.matrixTransform(scene.getScreenCTM());
  return targetAt({clientX:screen.x,clientY:screen.y});
}
function cancelGesture() {
  drinkHolds.clear();
  clearDrag();
}
function clearDrag() {
  gesture = null;
  $('drag').replaceChildren();
  $('hits').querySelector('.drop')?.classList.remove('drop');
}
function dragIcon(source) {
  if (source === 'salmon-tray') return state.shaved >= 1 ? 'slices' : null;
  if(source.startsWith('wrap-board')) return state.k.boards[boardIndex(source)]?.rolled?'wrap':null;
  if(source==='flatbread') return state.bread?'flatbread':null;
  if(source.startsWith('sauce-')) return menu[source.slice(6)].icon;
  if(source.startsWith('topping-')&&source!=='topping-fries') return menu[source.slice(8)].icon;
  const item=itemAt(source);
  if(item && ['ready','burnt'].includes(item.phase)) return menu[dishOf(item.food)].icon;
}
function down(e) {
  if (e.button !== 0 || e.target.closest('input,button:disabled')) return;
  if (e.pointerType === 'pen') {
    activePens.add(e.pointerId);
    cancelGesture();
  } else if (activePens.size || gesture) return;
  const source = targetAt(e);
  if (!source) return;
  // 多指仅用于饮料机。按住一个键时，还可以接奶、搅拌或拖走另一杯。
  if (drinkHolds.size && !isBlender(source) && !source.startsWith('drink-')) return;
  if (isBlender(source) && holdingShake()) return;
  if (!e.target.closest('button') && !(mode==='ready'&&source==='nuomi-home')) {
    if (mode !== 'playing' && !(mode === 'closing' && source.startsWith('counter-coins-'))) return;
    if (!hit(source)) return;
  }
  if(mode==='ready'&&source!=='nuomi-home') taps=[];
  lastPet=state.now;
  e.preventDefault();
  e.target.setPointerCapture(e.pointerId);
  gesture = { source, id: e.pointerId, start: point(e), moved: false,
    pressure: e.pointerType === 'pen' ? e.pressure : null };
  if(mode==='playing') {
    pressKitchen(gesture);
    if(gesture.hold) {
      drinkHolds.set(e.pointerId,gesture);
      gesture=null;
    }
  }
}
function move(e) {
  const g = gesture;
  if (!g || g.id !== e.pointerId) return;
  const p = point(e);
  const dx = p.x - g.start.x, dy = p.y - g.start.y;
  if (g.pressure != null) g.pressure = Math.max(g.pressure, e.pressure);
  if (Math.hypot(dx, dy) > (g.pressure!==null?10:14)) g.moved = true;
  if (g.source === 'fish-spit') {
    if (!g.cut && dy >= equipment.knife.stroke && dy > Math.abs(dx) && p.x < 164) {
      g.cut = true;
      notice = null;
      slice(g.pressure);
      render();
      save();
    }
    return;
  }
  if (strokeKitchen(g,p,e) || !g.moved) return;
  const icon = dragIcon(g.source);
  if (!icon) return;
  // 图标中心贴近指尖，高亮和松手共用这一个落点。
  p.y-=(g.pressure!==null||profile.pen)?2:6;
  if (!$('drag').firstChild) $('drag').innerHTML = `<g color="${icon==='milk'?'#fff9df':menu.gummy.variants[snackMap[g.source]?.split(':')[1]]||'#ff779a'}">${use(icon,0,0,1.18)}</g>`;
  $('drag').setAttribute('transform', `translate(${p.x} ${p.y})`);
  const dest=g.drop=dropTarget(p);
  $('hits').querySelector('.drop')?.classList.remove('drop');
  if (dest !== g.source && (isBlender(dest) && icon==='milk' || dest.startsWith('wrap-board') || dest.startsWith('warmer-slot') || dest==='trash' || dest === 'wrap-bag' || dest.startsWith('customer-')))
    hit(dest)?.classList.add('drop');
}

function up(e) {
  activePens.delete(e.pointerId);
  const g = drinkHolds.get(e.pointerId) || gesture;
  if (!g || g.id !== e.pointerId) return;
  if(g.hold) drinkHolds.delete(e.pointerId);
  else move(e);
  const target = g.drop??targetAt(e);
  if(!g.hold) clearDrag();
  if (!$('panel').hidden) {
    if(g.source===target && !g.moved) uiAction(target);
    return;
  }
  if(g.cut) return;
  notice = null;
  if (target.startsWith('counter-coins-') && target === g.source) collect(Number(target.slice(14)));
  else if (mode === 'playing') {
    perform(g,target);
    if(mode==='playing') automateBoards();
  }
  render();
  save();
}
function suspend() {
  if(mode!=='playing') cafeAudio.silence();
  activePens.clear();
  cancelGesture();
  pause();
}
function listen() {
  document.addEventListener('pointerdown', down);
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerup', up);
  document.addEventListener('pointercancel', e => {
    activePens.delete(e.pointerId);
    drinkHolds.delete(e.pointerId);
    if (gesture?.id === e.pointerId) clearDrag();
  });
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  window.addEventListener('pagehide', suspend);
  window.addEventListener('blur', suspend);
  window.addEventListener('resize', () => {
    cancelGesture();
    if (innerHeight > innerWidth) suspend();
  });
}
async function init() {
  try {
    const previous=JSON.parse(localStorage.getItem(key));
    if(previous?.day?.day) profile=readProfile(previous);
  } catch { $('warning').hidden=false; }
  const seed=new URLSearchParams(location.search).get('seed');
  if(seed!==null) profile.seed=Number(seed);
  catArt();
  for(const m of Object.values(menu)) if(m.art&&!$(m.icon)) {
    $('art').insertAdjacentHTML('beforeend',`<g id="${m.icon}">${m.art}</g>`);
  }
  if(profile.day && profile.fixedCount<levels.length && profile.day.day>profile.fixedCount)
    profile.day={day:profile.fixedCount+1};
  profile.fixedCount=levels.length;
  planDay(profile.day?.day||1);
  state={...newDay(),...profile.day};
  if(profile.day && !profile.day.k) {
    state.now=state.time;
    if(state.board) state.k.boards[0]={...state.board,fish:Number(state.board.fish),extra:[]};
    if(state.bag) state.k.bag=ready(state.bag);
    delete state.board;
    delete state.bag;
  }
  stationSetup();
  render();
  if (state.result) showResult();
  else if (state.time >= level.duration) {
    mode = 'closing';
    $('panel').hidden = true;
    settle();
  } else home();
  exposeGame();
  listen();
  requestAnimationFrame(frame);
}
window.addEventListener('DOMContentLoaded',()=>init().catch(error => {
  console.error(error);
  $('message').textContent = '店面加载失败，请确认游戏文件完整。';
}));

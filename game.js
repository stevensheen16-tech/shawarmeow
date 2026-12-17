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
let profile = { seed:Math.floor(Math.random()*4294967296), coins: 0, best: 0, seen: [], day: null };

function newDay() {
  return {
    day: level.day, time: 0, next: 0, seats: Array(level.seats).fill(null),
    k:freshKitchen(), now:0, portions: equipment.fish.capacity, shaved: 0, roastAt: 0,
    bread: equipment.bread.capacity, breadAt: 0, sales: 0, tips: 0, costs: 0,
    combo: 0, bestCombo: 0, served: 0, errors: 0, missed: 0, result: null
  };
}
function save() {
  try {
    savedSecond = Math.floor(state.time);
    localStorage.setItem(key, JSON.stringify({ ...profile, day: state }));
  } catch { $('warning').hidden = false; }
}

function panel(title, text, label, testId) {
  $('heading').textContent = title;
  $('message').textContent = text;
  $('action').textContent = label;
  $('action').dataset.testid = testId;
  $('action').hidden = false;
  $('panel').hidden = false;
  scene.classList.add('paused');
}
function resume() {
  if (mode === 'result') {
    planDay(state.day+1);
    state = newDay();
    stationSetup();
    notice = null;
    $('stars').textContent = $('score').textContent = '';
  }
  mode = 'playing';
  $('panel').hidden = true;
  scene.classList.remove('paused');
  lastTime = performance.now();
  arrivals();
  render();
  save();
}
function pause() {
  if (mode !== 'playing') return;
  cancelGesture();
  mode = 'paused';
  save();
  panel('休息一下', '顾客会等你回来，营业时间也暂停了。', '继续营业', 'resume');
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
}
function showResult() {
  mode = 'result';
  const { stars, reward, income } = state.result;
  $('stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  const rows = [
    ['餐点收入', state.sales], ['小费', state.tips], ['食材损失', state.costs],
    ['最高连击', state.bestCombo], ['满意顾客', state.served],
    ['今日净收入', income], ['星级奖励', '+' + reward], ['金币余额', profile.coins]
  ];
  $('score').innerHTML = rows.map(([k, v]) => `<span>${k}</span><strong>${v}</strong>`).join('');
  panel(`第 ${state.day} 天打烊啦`, `最佳净收入 ${profile.best}`, '下一天', 'next-day');
  $('panel').dataset.testid = 'settlement';
}

function message(text, seconds = 2, title = '糯米的小提示') {
  notice = { text, title, until: state.now + seconds };
}
function arrivals() {
  while (state.next < level.arrivals.length) {
    const item = level.arrivals[state.next];
    if (item.at > state.time) return;
    const i = state.seats.indexOf(null);
    if (i < 0) return;
    const cat = customers[item.cat];
    state.seats[i] = {
      cat: item.cat, order: item.order, done: [], arrived: state.time,
      deadline: state.time + cat.patience, id: state.next++
    };
    if (!profile.seen.includes(item.cat)) {
      profile.seen.push(item.cat);
      state.seats[i].intro = state.now + recipes.intro;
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
  if (state.time >= level.duration) settle();
}
function priceOf(food) {
  const [id,...parts]=clean(food).split(':');
  return menu[id].price+(id==='wrap'?parts.reduce((sum,v)=>sum+(v==='double'?economy.extraFish:menu[v].price),0):0);
}
function lose(text) {
  const cost=Math.min(economy.mistakeCost,profile.coins);
  profile.coins-=cost;
  state.costs+=cost;
  state.errors++;
  state.combo=0;
  message(text+(cost?' −'+cost:''));
}
function deliver(i,food,temp='hot') {
  const s=state.seats[i];
  if (!s?.order || s.leaving || s.departAt) return false;
  const n=s.order.findIndex((v,j)=>match(v)===match(food)&&!s.done.includes(j));
  if(n<0) {
    s.wrong=true;
    lose('这份不对，再看看气泡');
    return false;
  }
  if(temp==='cold') s.cold=true;
  if(temp==='warm') s.warm=true;
  if(food.includes(':powder')) s.roll=true;
  s.done.push(n);
  if(s.done.length<s.order.length) return true;
  if(!s.cold) { state.served++; state.combo++; }
  else state.combo=0;
  state.bestCombo=Math.max(state.bestCombo,state.combo);
  const price=s.order.reduce((sum,v)=>sum+priceOf(v),0);
  const patience=(s.deadline-state.time)/customers[s.cat].patience;
  const bonus=Math.min(economy.comboLimit,1+Math.max(0,state.combo-economy.comboFrom+1)*economy.comboStep);
  const factor=(s.roll?2:1)*(s.warm?.5:1);
  s.bill={price, tip:!s.cold && patience>=.5?Math.ceil(price*patience*economy.tipRate*bonus*factor):0};
  s.departAt=state.now+(s.roll?1.5:.75);
  message(s.cold?'菜凉了，客人不太满意':state.combo>=economy.comboFrom?`${state.combo} 连击！点金币收钱`:'做好啦！记得点金币',1.5);
  return true;
}

function update(seconds) {
  state.now+=seconds;
  tickKitchen();
  state.time = Math.min(level.duration, state.time + seconds);
  const now = state.time;
  const closing = now >= level.duration;
  if (!state.portions && state.now >= state.roastAt) state.portions = equipment.fish.capacity;
  if (!state.bread && state.now >= state.breadAt) state.bread = equipment.bread.capacity;
  state.seats.forEach((s, i) => {
    if (!s || s.payment) return;
    if (s.bill) {
      if (closing || state.now >= s.departAt) state.seats[i] = { payment: s.bill };
    } else if (closing || (s.leaving && now >= s.leaving)) {
      state.seats[i] = null;
    } else if (now >= s.deadline && !s.leaving) {
      s.leaving = now + .7;
      state.combo = 0;
      state.missed++;
    }
  });
  if (closing) {
    if (mode === 'playing') {
      cancelGesture();
      mode = 'closing';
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
    if (Math.floor(state.time) !== savedSecond) save();
  }
  requestAnimationFrame(frame);
}
function slice(pressure) {
  if (!state.portions || state.shaved >= 1) return;
  const k = equipment.knife;
  const amount = pressure == null ? k.normal : k.light + Math.max(0, Math.min(1, pressure)) * (k.maximum - k.light);
  state.shaved = Math.min(1, state.shaved + amount);
  if (state.shaved >= 1 && --state.portions === 0) state.roastAt = state.now + equipment.fish.roast;
}
function perform(g,target) {
  const {source,moved}=g;
  const k=state.k, onBoard=target.startsWith('wrap-board');
  const index=boardIndex(target), b=k.boards[index];
  if(source==='pause'&&target===source) return pause();
  if(source==='nuomi'&&target===source) return message('喵～ 今天也辛苦啦！');
  if(source==='flatbread' && onBoard && !b && state.bread) {
    k.boards[index]={fish:0,extra:[]};
    if(!--state.bread) state.breadAt=state.now+equipment.bread.refill;
  } else if(source==='salmon-tray'&&onBoard&&b&&!b.rolled&&b.fish<(level.day>=recipes.doubleDay?2:1)&&state.shaved>=1) {
    b.fish++;
    state.shaved=0;
  } else if(source.startsWith('sauce-')&&onBoard&&b?.fish&&!b.rolled) {
    b.sauce=source.slice(6);
  } else if(source.startsWith('topping-')&&onBoard&&b?.fish&&!b.rolled) {
    const id=source.slice(8);
    if(b.extra.includes(id)) b.extra.splice(b.extra.indexOf(id),1);
    else {
      if(id==='fries'&&!k.fries.shift()) return message('先炸一篮薯条');
      b.extra.push(id);
    }
  } else if(source===target&&onBoard&&!moved&&b?.sauce) b.rolled=!b.rolled;
  else if(source.startsWith('wrap-board')&&target==='wrap-bag'&&!k.bag) {
    const roll=k.boards[boardIndex(source)];
    if(!roll?.rolled) return message('先点饼皮卷起');
    k.bag=ready(['wrap',roll.sauce,...roll.extra,...(roll.fish===2?['double']:[])].join(':'));
    k.boards[boardIndex(source)]=null;
  } else if(source==='wrap-bag'&&k.bag&&onBoard&&!b) {
    const [,sauce,...extra]=k.bag.food.split(':');
    k.boards[index]={fish:extra.includes('double')?2:1,sauce,extra:extra.filter(x=>x!=='double')};
    k.bag=null;
  } else useKitchen(g,target);
}

function orderIcons(s) {
  const hasWrap=dishOf(s.order[0])==='wrap';
  return s.order.map((food,i)=>{
    const main=i===0&&hasWrap;
    const row=hasWrap?Number(i>0):Math.floor(i/2);
    const count=main?1:hasWrap?s.order.length-1:Math.min(2,s.order.length-2*row);
    const col=hasWrap?Math.max(0,i-1):i%2;
    const x=(col-(count-1)/2)*Math.min(55,124/count);
    const tall=s.order.length<=(hasWrap?1:2);
    const y=tall?-5:row?12:-22;
    const parts=main?food.split(':'):[food];
    const w=Math.min(125/parts.length,tall?49:34);
    const contents=parts.map((id,j)=>{
      const dx=(j-(parts.length-1)/2)*w;
      return icon(id.replace('!',''),dx,0,w)+(id.startsWith('!')?`<path d="M${dx-12} 13l24-26" stroke="#da1928" stroke-width="5"/>`:'');
    }).join('');
    return `<g transform="translate(${x} ${y})">${contents}${s.done.includes(i)?'<path d="M-12 0L-3 9L14-10" stroke="white" stroke-width="10" fill="none"/><path d="M-12 0L-3 9L14-10" stroke="#327b38" stroke-width="6" fill="none"/>':''}</g>`;
  }).join('');
}
function introCard(id) {
  const cat = customers[id];
  return `<g data-testid="intro-${id}"><text y="-15">${cat.name}</text>
    <text y="7" style="font-size:12px" textLength="115" lengthAdjust="spacingAndGlyphs">${cat.trait}</text></g>`;
}
function renderSeats() {
  state.seats.forEach((s, i) => {
    const visitor = $('visitor' + i);
    const plate = $('plate' + i);
    const signature = JSON.stringify([s?.id, s?.intro > state.now, s?.done, s?.leaving, s?.payment]);
    if (visitor.dataset.signature !== signature) {
      const animate = s?.id != null && visitor.dataset.customer !== String(s.id);
      visitor.dataset.signature = signature;
      visitor.dataset.customer = s?.id ?? '';
      visitor.innerHTML = '';
      plate.innerHTML = use('coinPlate', 0, 335);
      hit('customer-' + i).style.display = s?.order && !s.leaving ? '' : 'none';
      hit('counter-coins-' + i).style.display = s?.payment ? '' : 'none';
      if (s?.payment) {
        plate.innerHTML += use('payout', 0, 335);
      } else if (s) {
        visitor.innerHTML = `<g class="${s.leaving ? 'angry' : animate ? 'enter' : ''}">
          <g transform="translate(0 119)" data-testid="order-${i}">
            <rect x="-68" y="-43" width="136" height="86" rx="21" fill="#fffcf1"/>${s.intro > state.now ? introCard(s.cat) : orderIcons(s)}
            <rect id="patience${i}" x="-38" y="32" height="6" rx="3" stroke="none"/>
          </g><g class="${s.roll?'rolling':''}">${use(s.cat,0,233)}</g>
          ${s.leaving ? '<path d="M-34 210l18 9m32 0 18-9" stroke="#b43225" stroke-width="5"/>' : ''}
        </g>`;
        plate.innerHTML += `<use href="#feet" y="236" color="${customers[s.cat].paws}"/>`;
      }
    }
    if (s?.order) {
      const t = Math.max(0, (s.deadline - state.time) / customers[s.cat].patience);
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
  const food = s.order.find((_, n) => !s.done.includes(n));
  if(dishOf(food)!=='wrap') return kitchenHint(food);
  const k=state.k;
  if(k.bag) return [match(k.bag.food)===match(food)?'把纸袋拖给'+customers[s.cat].name:'拖回砧板修改或暂存保温台','wrap-bag'];
  const [,sauce,...parts]=clean(food).split(':');
  const board=k.boards[0];
  if(!board) return state.bread?['把饼皮拖到砧板上','flatbread']:['饼皮补货中…'];
  if(board.rolled) return ['把卷好的饼拖进纸袋','wrap-bag'];
  if(!board.fish || (parts.includes('double')&&board.fish<2)) {
    if(state.shaved>=1) return ['把盘里的鱼肉拖到饼皮上','salmon-tray'];
    return [state.portions?state.shaved?'再往下划，削满一份':'在左边鱼柱上往下划':'等鱼烤好再削','fish-spit'];
  }
  if(board.sauce!==sauce) return ['把'+menu[sauce].name+'的酱拖到饼上','sauce-'+sauce];
  const missing=parts.find(p=>p!=='double'&&!board.extra.includes(p));
  if(missing==='fries'&&!k.fries.length) return kitchenHint('fries');
  if(missing) return ['把'+menu[missing].name+'拖到饼上','topping-'+missing];
  return ['点一下饼，把它卷起来',units.board===2?'wrap-board-left':'wrap-board'];
}
function draw(id, html) {
  const node = $(id);
  if (node.dataset.draw !== html) {
    node.innerHTML = html;
    node.dataset.draw = html;
  }
}
function render() {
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
  $('stock').textContent = state.portions ? `已削 ${Math.round(state.shaved * 100)}% · 余${state.portions}份` :
    `烤制中 ${Math.ceil(state.roastAt - state.now)} 秒`;
  draw('supply', Array.from({ length: state.bread }, (_, n) =>
    `<use href="#flatbread" transform="translate(0 ${-12 - n * 12}) scale(.92 .56)"/>`).join(''));
  draw('tray', state.shaved ? use('slices', 0, 488, .65 + state.shaved * .5) : '');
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
function cancelGesture() {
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
  if (e.button !== 0) return;
  if (e.pointerType === 'pen') {
    activePens.add(e.pointerId);
    cancelGesture();
  } else if (activePens.size || gesture) return;
  const source = targetAt(e);
  if (!source) return;
  if (e.target !== $('action')) {
    if (mode !== 'playing' && !(mode === 'closing' && source.startsWith('counter-coins-'))) return;
    if (!hit(source)) return;
  }
  e.preventDefault();
  e.target.setPointerCapture(e.pointerId);
  gesture = { source, id: e.pointerId, start: point(e), moved: false,
    pressure: e.pointerType === 'pen' ? e.pressure : null };
  if(mode==='playing') pressKitchen(gesture);
}
function move(e) {
  const g = gesture;
  if (!g || g.id !== e.pointerId) return;
  const p = point(e);
  const dx = p.x - g.start.x, dy = p.y - g.start.y;
  if (g.pressure != null) g.pressure = Math.max(g.pressure, e.pressure);
  if (Math.hypot(dx, dy) > 9) g.moved = true;
  if (g.source === 'fish-spit') {
    if (!g.cut && dy >= equipment.knife.stroke && dy > Math.abs(dx) && p.x < 164) {
      g.cut = true;
      slice(g.pressure);
      notice = null;
      render();
      save();
    }
    return;
  }
  if (strokeKitchen(g,p,e) || !g.moved) return;
  const icon = dragIcon(g.source);
  if (!icon) return;
  if (!$('drag').firstChild) $('drag').innerHTML = `<g color="${menu.gummy.variants[snackMap[g.source]?.split(':')[1]]||'#ff779a'}">${use(icon,0,-34,1.18)}</g>`;
  $('drag').setAttribute('transform', `translate(${p.x} ${p.y})`);
  const dest = targetAt(e);
  $('hits').querySelector('.drop')?.classList.remove('drop');
  if (dest !== g.source && (dest.startsWith('wrap-board') || dest.startsWith('warmer-slot') || dest==='trash' || dest === 'wrap-bag' || dest.startsWith('customer-')))
    hit(dest)?.classList.add('drop');
}

function up(e) {
  activePens.delete(e.pointerId);
  const g = gesture;
  if (!g || g.id !== e.pointerId) return;
  move(e);
  const target = targetAt(e);
  cancelGesture();
  if (!$('panel').hidden) {
    if (g.source === $('action').dataset.testid && g.source === target) {
      $('panel').removeAttribute('data-testid');
      resume();
    }
    return;
  }
  notice = null;
  if (target.startsWith('counter-coins-') && target === g.source) collect(Number(target.slice(14)));
  else if (mode === 'playing') perform(g,target);
  render();
  save();
}
function suspend() {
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
    if (gesture?.id === e.pointerId) cancelGesture();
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
    if(previous?.day?.day) Object.assign(profile,previous);
  } catch { $('warning').hidden=false; }
  const seed=new URLSearchParams(location.search).get('seed');
  if(seed!==null) profile.seed=Number(seed);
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
  } else {
    mode = 'ready';
    if (profile.day) panel('欢迎回来', '进度已保存，糯米在等你。', '继续营业', 'resume');
    else panel('沙威喵传奇', '第 1 天 · 把食物拖给点单的猫咪，别忘了点金币。', '开始营业', 'start');
  }
  listen();
  requestAnimationFrame(frame);
}
init().catch(error => {
  console.error(error);
  $('message').textContent = '店面加载失败，请确认游戏文件完整。';
});

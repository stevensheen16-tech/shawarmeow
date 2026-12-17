'use strict';

const $ = id => document.getElementById(id);
const scene = $('scene');
const level = levels[0];
const key = 'shawarmeow.save.v1';
const use = (name, x = 0, y = 0, scale = 1) =>
  `<use href="#${name}" transform="translate(${x} ${y}) scale(${scale})"/>`;
const seatX = i => 261 + 147 * i;
const hit = id => $('hits').querySelector(`[data-testid="${id}"]`);
let state, mode = 'loading', notice, gesture, lastTime, savedSecond;
let profile = { coins: 0, best: 0, seen: [], day: null };

function newDay() {
  return {
    day: level.day, time: 0, next: 0, seats: Array(level.seats).fill(null),
    board: null, bag: null, portions: equipment.fish.capacity, shaved: 0, roastAt: 0,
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
    state = newDay();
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
  panel('第 1 天打烊啦', `最佳净收入 ${profile.best} · 再玩一次会保留金币`, '再玩第 1 天', 'replay');
  $('panel').dataset.testid = 'settlement';
}

function message(text, seconds = 2, title = '糯米的小提示') {
  notice = { text, title, until: state.time + seconds };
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
      message(cat.trait, 2.4, '新朋友 · ' + cat.name);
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
function priceOf(order) {
  return order.split(':').reduce((sum, ingredient) => sum + menu[ingredient].price, 0);
}
function deliver(i, food) {
  const s = state.seats[i];
  if (!s || s.payment || s.leaving || s.departAt) return;
  const n = s.order.findIndex((item, index) => item === food && !s.done.includes(index));
  if (n < 0) {
    const cost = Math.min(economy.mistakeCost, profile.coins);
    profile.coins -= cost;
    state.costs += cost;
    state.errors++;
    state.combo = 0;
    message(`这份不对，再看看气泡${cost ? '  −' + cost : ''}`);
    return;
  }
  if (food.startsWith('wrap')) state.bag = null;
  s.done.push(n);
  if (s.done.length < s.order.length) return;
  state.served++;
  state.combo++;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  const price = s.order.reduce((sum, item) => sum + priceOf(item), 0);
  const patience = (s.deadline - state.time) / customers[s.cat].patience;
  const bonus = Math.min(economy.comboLimit, 1 + Math.max(0, state.combo - economy.comboFrom + 1) * economy.comboStep);
  s.bill = { price, tip: patience >= .5 ? Math.ceil(price * patience * economy.tipRate * bonus) : 0 };
  s.departAt = state.time + .65;
  message(state.combo >= economy.comboFrom ? `${state.combo} 连击！点金币收钱` : '做好啦！记得点金币', 1.5);
}

function update(seconds) {
  state.time = Math.min(level.duration, state.time + seconds);
  const now = state.time;
  const closing = now >= level.duration;
  if (!state.portions && now >= state.roastAt) state.portions = equipment.fish.capacity;
  if (!state.bread && now >= state.breadAt) state.bread = equipment.bread.capacity;
  state.seats.forEach((s, i) => {
    if (!s || s.payment) return;
    if (s.bill) {
      if (closing || now >= s.departAt) state.seats[i] = { payment: s.bill };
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
  const amount = pressure == null ? k.normal : k.light + pressure * (k.maximum - k.light);
  state.shaved = Math.min(1, state.shaved + amount);
  if (state.shaved >= 1 && --state.portions === 0) state.roastAt = state.time + equipment.fish.roast;
}
function perform(source, target, moved) {
  const board = state.board;
  const onBoard = target === 'wrap-board';
  if (source === 'pause' && target === source) return pause();
  if (source === 'nuomi' && target === source) return message('喵～ 今天也辛苦啦！');
  if (source === 'flatbread' && onBoard && state.bag) {
    message('先交出纸袋里的卷，或拖回砧板');
  } else if (source === 'flatbread' && onBoard && !board && state.bread) {
    state.board = { fish: false, sauce: null, rolled: false };
    if (!--state.bread) state.breadAt = state.time + equipment.bread.refill;
  } else if (source === 'salmon-tray' && onBoard && board && !board.fish && state.shaved >= 1) {
    board.fish = true;
    state.shaved = 0;
  } else if (source.startsWith('sauce-') && onBoard && board?.fish && !board.rolled) {
    board.sauce = source.slice(6);
  } else if (source === 'wrap-board' && onBoard && !moved && board?.sauce) {
    board.rolled = !board.rolled;
  } else if (source === 'wrap-board' && target === 'wrap-bag' && board?.rolled && !state.bag) {
    state.bag = 'wrap:' + board.sauce;
    state.board = null;
  } else if (source === 'wrap-bag' && state.bag && onBoard && !board) {
    state.board = { fish: true, sauce: state.bag.split(':')[1], rolled: false };
    state.bag = null;
  } else if (target.startsWith('customer-')) {
    const food = source === 'snack-fish' ? 'cookie' : source === 'wrap-bag' ? state.bag : null;
    if (food) deliver(Number(target.slice(9)), food);
    else if (source === 'wrap-board') message('先把鱼鱼卷拖进纸袋');
  }
}

// 图标顺序与 order 一致，交付完成后短暂保留对勾。
function orderIcons(s) {
  return s.order.map((food, i) => {
    const [dish, sauce] = food.split(':');
    const x = (i - (s.order.length - 1) / 2) * 57;
    const scale = s.order.length === 1 ? 1 : .62;
    return `<g transform="translate(${x} -10) scale(${scale})">
      ${use(menu[dish].icon, sauce ? -21 : 0, 1, sauce ? .57 : .75)}
      ${sauce ? use(menu[sauce].icon, 22, 0, .77) : ''}
      ${s.done.includes(i) ? '<path d="M-17 0L-4 14L21-16" stroke="white" stroke-width="13" fill="none"/><path d="M-17 0L-4 14L21-16" stroke="#44803e" stroke-width="8" fill="none"/>' : ''}
    </g>`;
  }).join('');
}
function renderSeats() {
  state.seats.forEach((s, i) => {
    const visitor = $('visitor' + i);
    const plate = $('plate' + i);
    const signature = JSON.stringify([s?.id, s?.done, s?.leaving, s?.payment]);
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
            ${use('order')}${orderIcons(s)}
            <rect id="patience${i}" x="-38" y="20" height="6" rx="3" stroke="none"/>
          </g>${use(s.cat, 0, 233)}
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
  if (food === 'cookie') return ['把小鱼饼干拖给' + customers[s.cat].name, 'snack-fish'];
  if (state.bag) {
    const j = state.seats.findIndex(v => v?.order?.includes(state.bag) && !v.bill && !v.leaving);
    return [j < 0 ? '拖回砧板，重新选酱' : '把打包好的卷拖给' + customers[state.seats[j].cat].name, 'wrap-bag'];
  }
  const sauce = food.split(':')[1];
  if (!state.board) return state.bread ? ['把饼皮拖到砧板上', 'flatbread'] : ['饼皮补货中…'];
  if (!state.board.fish) {
    if (state.shaved >= 1) return ['把盘里的鱼肉拖到饼皮上', 'salmon-tray'];
    if (!state.portions) return ['等鱼烤好再削'];
    return [state.shaved ? '再往下划，削满一份' : '在左边鱼柱上往下划', 'fish-spit'];
  }
  if (state.board.rolled) return ['把卷好的饼拖进纸袋', 'wrap-bag'];
  if (state.board.sauce !== sauce) return ['把' + menu[sauce].name + '的酱拖到饼上', 'sauce-' + sauce];
  return ['点一下饼，把它卷起来', 'wrap-board'];
}
function draw(id, html) {
  const node = $(id);
  if (node.dataset.draw !== html) {
    node.innerHTML = html;
    node.dataset.draw = html;
  }
}
function render() {
  const left = Math.ceil(level.duration - state.time);
  $('clock').textContent = [Math.floor(left / 60), left % 60].map(v => String(v).padStart(2, '0')).join(':');
  $('balance').textContent = profile.coins.toLocaleString('en-US');
  $('progress').textContent = `已招待 ${state.served} 位　·　${state.combo} 连击`;
  renderSeats();
  const [instruction, focus] = guide();
  const flash = notice && notice.until > state.time && mode === 'playing';
  $('guideTitle').textContent = flash ? notice.title : mode === 'closing' ? '打烊前收钱' : '糯米的小提示';
  $('hint').textContent = flash ? notice.text : instruction;
  const previous = $('hits').querySelector('.next');
  if (previous?.dataset.testid !== focus) {
    previous?.classList.remove('next');
    if (focus) hit(focus).classList.add('next');
  }
  $('roast').style.opacity = state.portions ? 1 : .23;
  $('stock').textContent = state.portions ? `已削 ${Math.round(state.shaved * 100)}% · 余${state.portions}份` :
    `烤制中 ${Math.ceil(state.roastAt - state.time)} 秒`;
  draw('supply', Array.from({ length: state.bread }, (_, n) =>
    `<use href="#flatbread" transform="translate(0 ${-12 - n * 12}) scale(.92 .56)"/>`).join(''));
  draw('tray', state.shaved ? use('slices', 0, 488, .65 + state.shaved * .5) : '');
  const b = state.board;
  let tortilla = '';
  if (b?.rolled) tortilla = use('wrap', 0, 0, 1.5);
  else if (b) {
    tortilla = use('flatbread', 0, 0, 1.32);
    if (b.fish) tortilla += use('slices', 0, 0, 1.35);
    if (b.sauce) tortilla += `<path d="M-19-24L22-13L-22 0L21 11L-15 23" fill="none" stroke="${b.sauce === 'tuna' ? '#ffece3' : '#ffe360'}" stroke-width="7"/>`;
  }
  if (b?.sauce) tortilla += use(menu[b.sauce].icon, 79, -38, .85);
  draw('tortilla', tortilla);
  draw('packed', state.bag ? use('wrap', 0, -4, 1.08) + use(menu[state.bag.split(':')[1]].icon, 14, 44, .72) : '');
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
  if (source === 'wrap-board') return state.board?.rolled ? 'wrap' : null;
  if (source === 'wrap-bag') return state.bag ? 'wrap' : null;
  if (source === 'flatbread') return state.bread ? 'flatbread' : null;
  if (source.startsWith('sauce-')) return menu[source.slice(6)].icon;
  if (source === 'snack-fish') return menu.cookie.icon;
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
  if (!g.moved) return;
  const icon = dragIcon(g.source);
  if (!icon) return;
  if (!$('drag').firstChild) $('drag').innerHTML = use(icon, 0, -34, 1.18);
  $('drag').setAttribute('transform', `translate(${p.x} ${p.y})`);
  const dest = targetAt(e);
  $('hits').querySelector('.drop')?.classList.remove('drop');
  if (dest !== g.source && (dest === 'wrap-board' || dest === 'wrap-bag' || dest.startsWith('customer-')))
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
  else if (mode === 'playing') perform(g.source, target, g.moved);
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
async function loadArt() {
  // 只复用预览里的手绘矢量图形，不导入满级台面和触摸区域。
  if ($('art').childElementCount) return;
  const response = await fetch('./layout-preview.html');
  if (!response.ok) throw Error('无法读取店面图案');
  const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
  for (const defs of doc.querySelectorAll('svg > defs')) $('art').append(...defs.children);
  if (!$('nuomi')) throw Error('未找到糯米');
}
async function init() {
  await loadArt();
  for (let i = 0; i < level.seats; i++) {
    $('visitors').insertAdjacentHTML('beforeend', `<g id="visitor${i}" transform="translate(${seatX(i)} 0)"></g>`);
    $('payment').insertAdjacentHTML('beforeend', `<g id="plate${i}" transform="translate(${seatX(i)} 0)"></g>`);
    $('hits').insertAdjacentHTML('beforeend', `<rect data-testid="customer-${i}" x="${seatX(i)-66}" y="166" width="132" height="128" rx="16"/>
      <rect data-testid="counter-coins-${i}" x="${seatX(i)-53}" y="304" width="106" height="60" rx="26"/>`);
  }
  try {
    const previous = JSON.parse(localStorage.getItem(key));
    if (previous?.day?.day === level.day) profile = previous;
  } catch { $('warning').hidden = false; }
  state = profile.day || newDay();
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
  $('message').textContent = '店面加载失败，请通过网页地址打开游戏并刷新。';
});

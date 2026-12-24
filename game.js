'use strict';
const SAVE_KEY = 'baeckerei_deluxe_v4_save';
const MAX_LEVEL = 100;
const WEDDING_DRIVE_URL = 'https://drive.google.com/drive/folders/1sBnSbnDsFojpoHkpXoC7l0jFgcgY5xMI?usp=sharing';
const WAGES = {
  baker: 8, host: 10,
  drinkStaff: 6, meatStaff: 8, wurstStaff: 8, meatPrep: 7,
  toppingStaff: 6, cakeIngStaff: 7, cakeSeller: 8, runner: 7, manager: 15
};
const PATIENCE = 45, CARD_CHANCE = 0.25;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const rnd = list => list[Math.floor(Math.random() * list.length)];
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bare = s => s.replace(/^(der|die|das)\s+/i, '');

/* ---------- LƯU / TẢI ---------- */
const baseCustomers = fame => 10 + Math.floor(Math.random() * 5) + Math.min(10, Math.floor((fame || 0) / 15));
const newDay = (fame = 0) => ({ total: baseCustomers(fame), done: 0, perfect: 0, food: 0, drink: 0, tip: 0, restock: 0, waste: 0, order: null, patience: PATIENCE, hostHelped: false });

function loadState() {
  const def = {
    shopName: '', onboardingStep: 'name', money: 90, revenue: 0, level: 1, xp: 0, served: 0, rating: 5, combo: 0, fame: 0,
    ovenLevel: 1, tipLevel: 0, storageLevel: 0,
    autoBaker: false, hostStaff: false,
    staffDrink: false, staffMeat: false, staffWurst: false, staffMeatPrep: false,
    staffTopping: false, staffCakeIng: false, staffCakeSell: false, staffRunner: false, staffManager: false,
    decorPlant: false, decorStandee: false, decorLights: false, theme: 'classic', hideVi: false, sound: true,
    branchCity: '', lv80Choice: '', cars: [], houses: [],
    reviews: [], stock: {}, cards: {}, phase: 'prep', dayNo: 1, day: null, history: [], summary: null,
    lv80Shown: false, weddingShown: false
  };
  let saved = null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { try { saved = JSON.parse(raw); } catch (e) {} }
  } catch (e) {}
  const s = Object.assign({}, def, saved && typeof saved === 'object' ? saved : {});
  for (const k of Object.keys(def)) if (typeof def[k] === 'number' && !Number.isFinite(s[k])) s[k] = def[k];
  s.stock = Object.assign({}, s.stock);
  ALL_STOCK.forEach(x => { if (!Number.isFinite(s.stock[x.id])) s.stock[x.id] = 8; });
  s.cards = Object.assign({}, s.cards);
  s.cars = Array.isArray(s.cars) ? s.cars : [];
  s.houses = Array.isArray(s.houses) ? s.houses : [];
  s.history = Array.isArray(s.history) ? s.history : [];
  s.reviews = (Array.isArray(s.reviews) ? s.reviews : []).map(r => typeof r === 'string' ? { legacy: r } : r);
  s.day = Object.assign(newDay(s.fame), s.day || {});
  if (s.phase === 'closed' && !s.summary) s.phase = 'prep';
  return s;
}
let state = loadState();
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {} }

let view = 'play', currentTab = 'brot', albumSet = 'all', paused = false, ovenTimer = null;
const emptyPlate = () => ({ item: null, bake: 0, bakeState: 'raw', handBaked: false, fillings: [], drink: null, tops: [] });
let plate = emptyPlate();
const modalOpen = () => !!document.querySelector('.modal:not(.hidden)');
const sideways = () => matchMedia('(orientation: landscape) and (max-height: 500px) and (pointer: coarse)').matches;
const running = () => !sideways() && state.phase === 'open' && view === 'play' && !paused && !modalOpen() && !document.hidden;
const xpNeeded = lv => 220 + lv; // XP cần để lên cấp: đổi số 220 (tăng = chậm hơn, giảm = nhanh hơn)
const cap = () => 20 + state.storageLevel * 10;
const unlocked = list => list.filter(x => x.unlockLv <= state.level);
const inStock = list => unlocked(list).filter(x => state.stock[x.id] > 0);
const totalWages = () =>
  (state.autoBaker ? WAGES.baker : 0) + (state.hostStaff ? WAGES.host : 0) +
  (state.staffDrink ? WAGES.drinkStaff : 0) + (state.staffMeat ? WAGES.meatStaff : 0) +
  (state.staffWurst ? WAGES.wurstStaff : 0) + (state.staffMeatPrep ? WAGES.meatPrep : 0) +
  (state.staffTopping ? WAGES.toppingStaff : 0) + (state.staffCakeIng ? WAGES.cakeIngStaff : 0) +
  (state.staffCakeSell ? WAGES.cakeSeller : 0) + (state.staffRunner ? WAGES.runner : 0) +
  (state.staffManager ? WAGES.manager : 0);

/* ---------- ÂM THANH & PHÁT ÂM ---------- */
let audio = null;
const TONES = { tap:[[520,.06]], oven:[[880,.12],[1175,.2]], good:[[523,.1],[659,.1],[784,.18]], bad:[[220,.15],[175,.22]], level:[[523,.1],[659,.1],[784,.1],[1047,.25]], card:[[784,.09],[988,.09],[1175,.09],[1568,.3]] };
function sfx(name) {
  if (!state.sound) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = audio || new AC();
    if (audio.state === 'suspended') audio.resume();
    let t = audio.currentTime;
    for (const [freq, len] of TONES[name]) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
      t += len * 0.75;
    }
  } catch (e) {}
}
let lastUtterance = null; // giữ tham chiếu để Chrome không ngắt giữa chừng
function speak(text) {
  if (!('speechSynthesis' in window)) { toast('Trình duyệt này không hỗ trợ đọc tiếng. Hãy mở bằng Chrome hoặc Safari.'); return; }
  const u = lastUtterance = new SpeechSynthesisUtterance(text);
  u.lang = 'de-DE'; u.rate = 0.88;
  const v = speechSynthesis.getVoices().find(v => /^de[-_]/i.test(v.lang));
  if (v) u.voice = v;
  u.onerror = e => { if (!['interrupted', 'canceled'].includes(e.error)) toast('Chưa phát được tiếng. Chạm 🔊 để nghe lại.'); };
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
  speechSynthesis.resume(); speechSynthesis.speak(u);
}
// Điện thoại chỉ cho phát tiếng sau một lần chạm: mở khóa ở lần chạm đầu tiên
document.addEventListener('click', () => {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u);
}, { once: true, capture: true });
function speakOrder() {
  const o = state.day.order;
  if (state.sound && state.phase === 'open' && o) speak(`${o.sDe} ${orderSentence(o)}`);
}
const sayBtn = text => `<button class="say" data-say="${esc(text)}" aria-label="Nghe phát âm">🔊</button>`;
document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) speak(b.dataset.say); });

function toast(msg) {
  const t = $('toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._timer); t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

/* ---------- ONBOARDING ---------- */
function confirmShopName() {
  state.shopName = $('shopNameInput').value.trim() || 'Deutsche Bäckerei';
  state.onboardingStep = 'guide'; save(); applyVisuals();
  $('nameModal').classList.add('hidden'); $('guideModal').classList.remove('hidden');
}
function goToInitialRestock() {
  state.onboardingStep = 'done'; save();
  $('guideModal').classList.add('hidden'); switchView('restock');
}

/* ---------- HUD & GIAO DIỆN ---------- */
function applyVisuals() {
  $('shopTitle').textContent = state.shopName || 'Deutsche Bäckerei';
  document.body.className = ['cozy','royal'].includes(state.theme) ? 'theme-' + state.theme : '';
  $('lights').classList.toggle('on', !!state.decorLights);
  const plant = svg('0 0 30 36', P('M8 22H22L20 36H10Z','#E05A2B') + E(15,14,5,11,'#2E8B57') + E(8,17,4,9,'#43A047','transform="rotate(-40 8 17)"') + E(22,17,4,9,'#43A047','transform="rotate(40 22 17)"'));
  const sign = svg('0 0 30 36', S('M8 36L12 6M22 36L18 6','#8a7a5c',2) + `<rect x="3" y="5" width="24" height="20" rx="2" fill="#103B66"/>` + S('M8 12H22M8 18H18','#FFF8EE',2));
  const decor = [state.decorPlant && plant, state.decorStandee && sign].filter(Boolean).map(s => `<div style="width:20px">${s}</div>`).join('');
  $('decorStrip').innerHTML = decor; $('decorPrep').innerHTML = decor;
}
function updateHUD() {
  const max = state.level >= MAX_LEVEL;
  $('level').textContent = state.level;
  $('xpText').textContent = max ? 'MAX 100' : `${state.xp}/${xpNeeded(state.level)} XP`;
  $('xpFill').style.width = (max ? 100 : Math.min(100, state.xp / xpNeeded(state.level) * 100)) + '%';
  $('money').textContent = state.money;
  $('revenue').textContent = state.revenue;
  $('rating').textContent = state.rating.toFixed(1);
  $('fame').textContent = state.fame;
  $('combo').textContent = state.combo;
  $('dayLabel').textContent = `Tag ${state.dayNo} · ${state.phase === 'open' ? 'Geöffnet' : state.phase === 'closed' ? 'Feierabend' : 'Vorbereitung'}`;
  $('btnVi').classList.toggle('off', state.hideVi);
  $('btnSound').classList.toggle('off', !state.sound);
  $('btnPause').classList.toggle('active', paused);
  $('btnPause').textContent = paused ? '▶' : '❚❚';
  $('pauseBanner').classList.toggle('hidden', !paused);
  $('navShop').classList.toggle('dot', state.reviews.some(r => r.de && r.picked == null));
}
function toggleSound() { state.sound = !state.sound; save(); updateHUD(); sfx('tap'); }
function toggleStudyMode() { state.hideVi = !state.hideVi; save(); renderView(); }
function togglePause() { paused = !paused; updateHUD(); if (!paused && view === 'play') speakOrder(); }

const MESSAGES = {
  5:'Mở Trà & Cà phê!', 10:'Mở Trà sữa & Topping!', 20:'Mở thuê Thợ nướng!',
  30:'Mở Trang trí quán & Tiếp khách!', 50:'Mở quầy Thịt Đức (Fleischerei)!',
  60:'Mở đội ngũ Nhân viên & Quản lý Entspannt!', 70:'Mở Chi nhánh 2 tại Đức!',
  80:'Mở sự kiện Tranh cử / Từ thiện!', 90:'Mở Porsche & Bất động sản!',
  100:'MAX LEVEL!'
};
function addXP(amount) {
  if (state.level >= MAX_LEVEL) return;
  state.xp += amount;
  let news = [];
  while (state.level < MAX_LEVEL && state.xp >= xpNeeded(state.level)) {
    state.xp -= xpNeeded(state.level); state.level++;
    if (MESSAGES[state.level]) news.push(MESSAGES[state.level]);
  }
  if (news.length) { sfx('level'); setTimeout(() => toast(`Level ${state.level}! ${news.join(' ')}`), 900); }
  if (state.level >= 80 && !state.lv80Shown) { state.lv80Shown = true; save(); setTimeout(showLv80Modal, 600); }
  if (state.level >= 100 && !state.weddingShown) { state.weddingShown = true; save(); setTimeout(showWeddingModal, 800); }
}

/* ---------- BÁO CÁO QUẢN LÝ (Entspannt - Lv 60) ---------- */
function checkManagerReport() {
  // Mỗi ngày (theo lịch thật) chỉ nhận báo cáo 1 lần
  const today = new Date().toDateString();
  if (!state.staffManager || state.phase !== 'prep' || state.lastReport === today) return;
  state.lastReport = today;
  const wages = totalWages();
  const branchBonus = state.branchCity ? 120 + Math.floor(state.fame * 2) : 0;
  const gross = 180 + state.fame * 3 + (state.staffMeat ? 60 : 0) + (state.staffWurst ? 50 : 0) + (state.staffCakeSell ? 50 : 0) + (state.staffDrink ? 40 : 0);
  const net = Math.max(45, gross - wages) + branchBonus;
  state.money += net; state.revenue += net; addXP(35);
  state.history = [...state.history, { day: state.dayNo, profit: net }].slice(-7);
  state.dayNo++; save();
  $('managerBody').innerHTML = `<p class="eyebrow">Entspannt · Báo cáo Quản lý</p>
    <h2>Guten Tag, Chef!</h2>
    <p class="muted">Đội ngũ nhân viên đã tự bán bánh, thịt, xúc xích và đồ uống giúp bạn!</p>
    <table class="ledger">
      <tr><td>Doanh thu tự động</td><td class="pos">+${gross} €</td></tr>
      ${branchBonus ? `<tr><td>Chi nhánh 2 (${esc(state.branchCity)})</td><td class="pos">+${branchBonus} €</td></tr>` : ''}
      <tr><td>Lương nhân viên</td><td class="neg">−${wages} €</td></tr>
    </table>
    <div class="result pos">Lợi nhuận ròng: +${net} €</div>
    <button class="btn primary wide" onclick="$('managerModal').classList.add('hidden'); updateHUD(); renderView();">Nhận tiền &amp; Thư giãn</button>`;
  $('managerModal').classList.remove('hidden');
}

/* ---------- CHU KỲ NGÀY ---------- */
function emergencyStock() {
  if (!inStock(ITEMS).length && state.money < 1) { state.stock.broetchen = 5; toast('Nhà cung cấp cho nợ 5 Brötchen để bạn bán tiếp.'); }
}
function openShop() {
  if (state.phase !== 'prep') { switchView('play'); return; }
  emergencyStock();
  if (!inStock(ITEMS).length) { toast('Kho hết bánh. Hãy nhập hàng trước.'); switchView('restock'); return; }
  state.phase = 'open'; paused = false; newOrder(); switchView('play'); save();
}
function closeEarly() {
  if (confirm('Đóng cửa sớm và tổng kết ngày hôm nay?')) { discardPlate(); closeDay(); }
}
function closeDay() {
  if (state.phase !== 'open') return;
  stopOven(); paused = false;
  const d = state.day;
  const wages = totalWages();
  const branchIncome = state.branchCity ? 100 + Math.floor(state.fame * 1.5) : 0;
  const income = d.food + d.drink + d.tip + branchIncome, costs = d.restock + wages + d.waste;
  const profit = income - costs;
  const xp = d.done ? d.perfect * 2 + (profit > 0 ? 10 : 4) : 0;
  state.money = Math.max(0, state.money + branchIncome - wages);
  state.summary = { day: state.dayNo, food: d.food, drink: d.drink, tip: d.tip, branchIncome, restock: d.restock, waste: d.waste, wages, income, costs, profit, xp, done: d.done, perfect: d.perfect };
  state.history = [...state.history, { day: state.dayNo, profit }].slice(-7);
  state.phase = 'closed'; d.order = null; plate = emptyPlate();
  addXP(xp); save(); switchView('play'); showSummary();
}
function showSummary() {
  const s = state.summary, row = (de, vi, v) => `<tr><td><span class="de">${de}</span><span class="vi">${vi}</span></td><td>${v} €</td></tr>`;
  $('summaryBody').innerHTML = `<p class="eyebrow">Feierabend · Tag ${s.day}</p><h2>Tagesbilanz</h2>
    <p class="muted">Đã tiếp ${s.done} khách, ${s.perfect} đơn hoàn hảo.</p>
    <table class="ledger">
      <tr class="head"><td>Umsatz · Doanh thu</td><td>${s.income} €</td></tr>
      ${row('Gebäck & Fleisch','Tiền bán bánh & thịt',s.food)}${row('Getränke','Tiền đồ uống',s.drink)}${row('Trinkgeld','Tiền tip và thưởng combo',s.tip)}
      ${s.branchIncome ? row(`Filiale ${esc(state.branchCity)}`,'Thu nhập chi nhánh 2',s.branchIncome) : ''}
      <tr class="head"><td>Ausgaben · Chi phí</td><td>${s.costs} €</td></tr>
      ${row('Einkauf','Nhập nguyên liệu',s.restock)}${row('Löhne','Lương toàn bộ nhân viên',s.wages)}${row('Abfall','Phí bỏ bánh hỏng',s.waste)}
    </table>
    <div class="result ${s.profit >= 0 ? 'pos' : 'neg'}">${s.profit >= 0 ? 'Gewinn · Lãi +' : 'Verlust · Lỗ '}${s.profit} €</div>
    <p class="muted" style="margin-top:8px">Thưởng cuối ngày: +${s.xp} XP.</p>
    <button class="btn primary wide" onclick="nextDay()">Nächster Tag · Ngày tiếp theo</button>`;
  $('summaryModal').classList.remove('hidden');
}
function nextDay() {
  if (state.phase !== 'closed') return;
  state.phase = 'prep'; state.dayNo++; state.day = newDay(state.fame); state.summary = null;
  $('summaryModal').classList.add('hidden'); save(); switchView('play');
}

/* ---------- NHÂN VIÊN PHỤ ---------- */
const RUNNER_BONUS_TIME = 8, CAKE_SELL_BONUS = 3, MEAT_PREP_DISCOUNT = 0.25;
const MEAT_CATS = ['fleisch','wurst','aufschnitt','imbiss'];
const maxPatience = () => PATIENCE + (state.staffRunner ? RUNNER_BONUS_TIME : 0);
const stockCost = x => state.staffMeatPrep && MEAT_CATS.includes(x.cat) ? Math.ceil(x.cost * (1 - MEAT_PREP_DISCOUNT)) : x.cost;
// Nhân viên tự làm phần việc của mình trên đĩa, chỉ khi còn hàng
function assist() {
  const o = state.day.order; if (!o) return;
  const has = id => state.stock[id] > 0, helped = [];
  const cat = BY_ID[o.item].cat;
  const meatHelper = (state.staffMeat && ['fleisch','aufschnitt'].includes(cat)) || (state.staffWurst && ['wurst','imbiss'].includes(cat));
  if (meatHelper && !plate.item && has(o.item)) {
    Object.assign(plate, { item: o.item, bake: 68, bakeState: 'ok', handBaked: false });
    helped.push('lấy thịt');
  }
  // Các việc còn lại chỉ bắt đầu sau khi đã đặt đúng món lên đĩa
  if (plate.item === o.item) {
    if (state.staffCakeIng && BY_ID[o.item].isBroetchen) {
      const add = o.fillings.filter(id => !plate.fillings.includes(id) && has(id));
      if (add.length) { plate.fillings.push(...add); helped.push('kẹp nhân'); }
    }
    if (state.staffDrink && o.drink && !plate.drink && has(o.drink)) {
      plate.drink = o.drink; plate.autoDrink = true; helped.push('rót nước');
    }
  }
  if (state.staffTopping && o.drink && plate.drink === o.drink) {
    const add = o.tops.filter(id => !plate.tops.includes(id) && has(id));
    if (add.length) { plate.tops.push(...add); helped.push('bỏ topping'); }
  }
  if (helped.length) toast(`Nhân viên đã ${helped.join(', ')}.`);
}

/* ---------- ĐƠN HÀNG ---------- */
const SELLER_LINES = [
  ['Guten Tag! Was darf es für Sie sein?', 'Xin chào! Quý khách muốn dùng gì ạ?'],
  ['Herzlich willkommen! Was möchten Sie bestellen?', 'Chào mừng! Quý khách muốn gọi món gì?'],
  ['Hallo! Wie kann ich Ihnen helfen?', 'Chào bạn! Tôi có thể giúp gì cho bạn?']
];
function newOrder() {
  emergencyStock();
  const d = state.day;
  const items = inStock(ITEMS);
  const bro = items.find(x => x.isBroetchen);
  const item = bro && Math.random() < 0.35 ? bro : items.length ? rnd(items) : BY_ID.broetchen;
  const fills = item.isBroetchen ? shuffle(inStock(FILLINGS)).slice(0, 1 + Math.floor(Math.random() * 3)) : [];
  let drink = null, tops = [];
  const teas = state.level >= 10 ? inStock(MILKTEAS) : [], drinks = state.level >= 5 ? inStock(DRINKS) : [];
  if (teas.length && Math.random() < 0.35) {
    drink = rnd(teas);
    tops = shuffle(inStock(TOPPINGS)).slice(0, 1 + Math.floor(Math.random() * 2));
  } else if (drinks.length && Math.random() < 0.6) drink = rnd(drinks);
  const [sDe, sVi] = rnd(SELLER_LINES);
  d.order = { cust: rnd(CUSTOMERS).id, item: item.id, fillings: fills.map(x => x.id), drink: drink && drink.id, tops: tops.map(x => x.id), sDe, sVi };
  d.patience = maxPatience(); d.hostHelped = false;
  stopOven(); plate = emptyPlate(); currentTab = item.cat;
  assist();
  const spoken = `${sDe} ${orderSentence(d.order)}`;
  if (state.sound) setTimeout(() => speak(spoken), 200);
}

function akk(x) {
  if (x.plural) return bare(x.de);
  const [art, ...rest] = x.de.split(' ');
  let name = rest.join(' ');
  if (art === 'der') name = name.replace(/^schwarze /, 'schwarzen ');
  if (x.id === 'heisseschokolade') return 'eine heiße Schokolade';
  return `${art === 'der' ? 'einen' : art === 'die' ? 'eine' : 'ein'} ${name}`;
}
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' und ' + a[a.length - 1];
function orderSentence(o) {
  const item = BY_ID[o.item];
  let t = akk(item);
  if (item.isBroetchen && o.fillings.length) t = `ein belegtes Brötchen mit ${list(o.fillings.map(id => bare(BY_ID[id].de)))}`;
  if (o.drink) {
    t += ` und ${akk(BY_ID[o.drink])}`;
    if (o.tops.length) t += ` mit ${list(o.tops.map(id => bare(BY_ID[id].de)))}`;
  }
  return `Ich hätte gern ${t}, bitte.`;
}
function orderVi(o) {
  const v = id => BY_ID[id].vi.toLowerCase();
  return `Cho tôi ${v(o.item)}${o.fillings.length ? ' kẹp ' + o.fillings.map(v).join(', ') : ''}${o.drink ? ' và ' + v(o.drink) : ''}${o.tops.length ? ' thêm ' + o.tops.map(v).join(', ') : ''}, làm ơn.`;
}
const customer = id => CUSTOMERS.find(c => c.id === id) || CUSTOMERS[0];

function renderOrder() {
  const o = state.day.order; if (!o) return;
  const c = customer(o.cust);
  $('dayProgress').textContent = `Kunde ${state.day.done + 1} / ${state.day.total}`;
  $('custAvatar').innerHTML = avatarSVG(c); $('custName').textContent = c.name;
  $('sellerSpeech').innerHTML = `<div><span class="de">Verkäufer: „${o.sDe}“</span>${state.hideVi ? '' : `<span class="vi">${o.sVi}</span>`}</div>${sayBtn(o.sDe)}`;
  const de = orderSentence(o);
  $('custSpeech').innerHTML = `<div><span class="de">${c.name}: „${de}“</span>${state.hideVi ? '' : `<span class="vi">${orderVi(o)}</span>`}</div>${sayBtn(de)}`;
  const line = (id, on, pre = '') => { const x = BY_ID[id]; return `<div class="line ${on ? 'on' : ''}"><span class="art">${artFor(id)}</span><span class="txt"><span class="de">${pre}${x.de}</span>${state.hideVi ? '' : `<span class="vi">${x.vi}</span>`}</span>${sayBtn(x.de)}</div>`; };
  $('orderTicket').innerHTML = `<p class="eyebrow">Bestellung · Phiếu gọi món</p><div class="lines">` +
    line(o.item, plate.item === o.item) + o.fillings.map(id => line(id, plate.fillings.includes(id))).join('') +
    (o.drink ? line(o.drink, plate.drink === o.drink) : '') + o.tops.map(id => line(id, plate.tops.includes(id), '+ ')).join('') + '</div>';
  updatePatience();
}
function updatePatience() {
  const p = state.day.patience, pct = Math.max(0, Math.min(100, p / maxPatience() * 100));
  $('patienceText').textContent = Math.max(0, p);
  $('patienceBar').style.width = pct + '%';
  $('patienceBar').style.background = pct > 50 ? '#2E8B57' : pct > 25 ? '#F4B400' : '#E05A2B';
  $('staffNotice').innerHTML = state.day.hostHelped ? '<span class="badge">Tiếp khách đã mời nước (+5 s)</span>' : '';
}
function tick() {
  if (!running() || !state.day.order) return;
  const d = state.day;
  d.patience--;
  if (state.hostStaff && !d.hostHelped && d.patience <= 12 && d.patience > 0) {
    d.hostHelped = true; d.patience += 5; toast('Nhân viên mời nước: khách chờ thêm 5 giây.');
  }
  updatePatience();
  if (d.patience <= 0) {
    discardPlate(); state.combo = 0;
    addReview(d.order.cust, 1, ['Ich habe viel zu lange gewartet und bin gegangen.'], ['Tôi chờ quá lâu nên đã bỏ đi.']);
    sfx('bad'); toast('Khách chờ lâu quá nên đã bỏ đi.');
    finishCustomer();
  } else save();
}
function finishCustomer() {
  state.day.done++;
  if (state.day.done >= state.day.total) { closeDay(); return; }
  newOrder(); save(); renderView();
}

/* ---------- BẾP ---------- */
function canCook() {
  if (paused) { toast('Đang tạm dừng. Bấm ▶ để làm tiếp.'); return false; }
  return state.phase === 'open';
}
function stopOven() { clearInterval(ovenTimer); ovenTimer = null; }
function discardPlate(onlyBaked = false) {
  const ids = [];
  if (plate.item && plate.handBaked) ids.push(plate.item, ...plate.fillings);
  if (!onlyBaked && plate.drink && !plate.autoDrink) ids.push(plate.drink, ...plate.tops);
  if (ids.length) {
    let fee = 0;
    ids.forEach(id => { state.stock[id] = Math.max(0, state.stock[id] - 1); fee += BY_ID[id].cost; });
    fee = Math.min(fee, state.money);
    state.money -= fee; state.day.waste += fee;
    toast(`Đã bỏ vào sọt rác (−${fee} €).`);
  }
  stopOven();
  if (!onlyBaked) plate = emptyPlate();
}
function trashPlate() { if (!canCook()) return; discardPlate(); save(); renderView(); }

function selectItem(id) {
  if (!canCook()) return;
  if (plate.item === id) return;
  if (state.stock[id] <= 0) { toast('Hết món này. Vào Einkauf để nhập nhé.'); return; }
  if (plate.item && plate.handBaked) discardPlate(true);
  stopOven();
  const isMeat = ['fleisch','wurst','aufschnitt','imbiss'].includes(BY_ID[id].cat);
  Object.assign(plate, { item: id, bake: (state.autoBaker || isMeat) ? 68 : 0, bakeState: (state.autoBaker || isMeat) ? 'ok' : 'raw', handBaked: false });
  if (!BY_ID[id].isBroetchen) plate.fillings = [];
  assist(); sfx('tap'); save(); renderPlay();
}
function toggleFilling(id) {
  if (!canCook()) return;
  if (!plate.item || !BY_ID[plate.item].isBroetchen) { toast('Nhân chỉ kẹp vào das Brötchen. Chọn Brötchen trước.'); return; }
  if (plate.fillings.includes(id)) plate.fillings = plate.fillings.filter(x => x !== id);
  else {
    if (state.stock[id] <= 0) { toast('Hết nhân này.'); return; }
    plate.fillings.push(id);
  }
  sfx('tap'); renderPlay();
}
function selectDrink(id) {
  if (!canCook()) return;
  if (plate.drink !== id && state.stock[id] <= 0) { toast('Hết đồ uống này.'); return; }
  plate.drink = plate.drink === id ? null : id;
  if (!plate.drink || BY_ID[plate.drink].cat !== 'milktea') plate.tops = [];
  plate.autoDrink = false;
  if (plate.drink) assist();
  sfx('tap'); renderPlay();
}
function toggleTopping(id) {
  if (!canCook()) return;
  if (!plate.drink || BY_ID[plate.drink].cat !== 'milktea') { toast('Hãy chọn ly trà sữa trước khi thêm topping.'); return; }
  if (plate.tops.includes(id)) plate.tops = plate.tops.filter(x => x !== id);
  else {
    if (state.stock[id] <= 0) { toast('Hết topping này.'); return; }
    plate.tops.push(id);
  }
  sfx('tap'); renderPlay();
}
function toggleOven() {
  if (!canCook()) return;
  if (!plate.item) { toast('Hãy chọn bánh trước khi chạm lò nướng.'); return; }
  if (state.autoBaker) return;
  if (ovenTimer) { finishBake(); return; }
  Object.assign(plate, { bake: 0, bakeState: 'baking', handBaked: true });
  ovenTimer = setInterval(() => {
    if (!running()) return;
    plate.bake += 1.8 + (state.ovenLevel - 1) * 0.35;
    $('ovenBar').style.width = Math.min(100, plate.bake) + '%';
    if (plate.bake >= 100) finishBake();
  }, 70);
  renderPlay();
}
function finishBake() {
  stopOven();
  plate.bakeState = plate.bake < 55 ? 'under' : plate.bake <= 80 ? 'ok' : 'burnt';
  sfx(plate.bakeState === 'ok' ? 'oven' : 'bad'); renderPlay();
}

function renderPlate() {
  const item = plate.item && BY_ID[plate.item], food = $('visualPlate');
  food.className = 'food ' + (plate.bakeState === 'burnt' ? 'burnt' : plate.bakeState === 'ok' ? '' : 'raw');
  food.innerHTML = !item ? '<span class="empty">Chưa có món</span>' : item.isBroetchen && plate.fillings.length ? sandwichSVG(plate.fillings) : artFor(item.id);
  $('visualDrink').innerHTML = plate.drink ? cupSVG(BY_ID[plate.drink], plate.tops) : '<span class="empty">Chưa có<br>đồ uống</span>';
  $('itemCount').textContent = `${(item ? 1 : 0) + plate.fillings.length + (plate.drink ? 1 : 0) + plate.tops.length} thành phần`;
  $('ovenVisual').innerHTML = ovenSVG(!!ovenTimer);
  const badge = $('bakeStatus');
  const [cls, text] = { ok:['ok','knusprig ✓'], under:['bad','zu weich'], burnt:['bad','verbrannt'], baking:['','Dừng lò!'], raw:['','Bấm lò'] }[plate.bakeState];
  badge.className = 'bake-badge-mini ' + cls; badge.textContent = text;
  $('ovenBar').style.width = Math.min(100, plate.bake) + '%';
  const box = $('btnOvenBox');
  box.classList.toggle('baking', !!ovenTimer);
  box.disabled = state.autoBaker;
}
const TABS = [
  ['brot','Brot'], ['broetchen','Brötchen'], ['kuchen','Kuchen'], ['plaetzchen','Plätzchen'],
  ['belag','Belag'], ['drinks','Getränke',5], ['milktea','Milchtee',10],
  ['fleisch','Thịt tươi',50], ['wurst','Wurst',50], ['aufschnitt','Thịt nguội',50], ['imbiss','Đồ nóng',50]
];
function selectKitchenTab(tab) { currentTab = tab; renderGrid(); $('kitchenGrid').scrollTop = 0; }
function renderGrid() {
  const tabX = $('kitchenTabs').scrollLeft;
  $('kitchenTabs').innerHTML = TABS.map(([id, label, lv]) => `<button class="${id === currentTab ? 'active' : ''}" onclick="selectKitchenTab('${id}')">${label}${lv && state.level < lv ? ' · Lv ' + lv : ''}</button>`).join('');
  $('kitchenTabs').scrollLeft = tabX;
  const items = currentTab === 'belag' ? FILLINGS : currentTab === 'drinks' ? DRINKS : currentTab === 'milktea' ? [...MILKTEAS, ...TOPPINGS] : ITEMS.filter(x => x.cat === currentTab);
  $('kitchenGrid').innerHTML = items.map(x => {
    if (x.unlockLv > state.level) return `<button class="ing" disabled><span style="font-size:18px">🔒</span><span class="name">Mở ở Lv ${x.unlockLv}</span></button>`;
    const qty = state.stock[x.id];
    const sel = plate.item === x.id || plate.drink === x.id || plate.fillings.includes(x.id) || plate.tops.includes(x.id);
    const fn = x.cat === 'belag' ? 'toggleFilling' : x.cat === 'topping' ? 'toggleTopping' : x.cat === 'drinks' || x.cat === 'milktea' ? 'selectDrink' : 'selectItem';
    return `<button class="ing ${sel ? 'selected' : ''} ${qty <= 0 ? 'out' : ''}" aria-pressed="${sel}" onclick="${fn}('${x.id}')">
      <span class="qty ${qty <= 2 ? 'low' : ''}">×${qty}</span><span class="art">${artFor(x.id)}</span>
      <span class="name" lang="de">${x.de}</span>${state.hideVi ? '' : `<span class="vi">${x.vi}</span>`}</button>`;
  }).join('');
}
function renderPlay() { renderOrder(); renderPlate(); renderGrid(); }

/* ---------- GIAO MÓN ---------- */
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
function serveOrder() {
  if (!canCook()) return;
  const d = state.day, o = d.order;
  if (!o) return;
  if (ovenTimer) finishBake();
  if (!plate.item) { toast('Hãy chọn món trước khi giao.'); return; }
  [plate.item, ...plate.fillings, plate.drink, ...plate.tops].filter(Boolean).forEach(id => state.stock[id] = Math.max(0, state.stock[id] - 1));

  let stars = 5;
  const errors = [], de = [], vi = [];
  const fail = (cost, label, textDe, textVi) => { stars -= cost; errors.push(label); de.push(textDe); vi.push(textVi); };
  if (plate.item !== o.item) fail(2, 'sai món', 'Das war leider das falsche Produkt.', 'Tiếc là giao sai món.');
  if (plate.bakeState !== 'ok') {
    if (plate.bakeState === 'burnt') fail(1.2, 'bánh cháy', 'Es war verbrannt.', 'Bánh bị cháy.');
    else fail(1.2, 'chưa nướng đạt', 'Es war noch zu weich.', 'Bánh còn mềm quá.');
  }
  const missing = o.fillings.filter(id => !plate.fillings.includes(id)), extra = plate.fillings.filter(id => !o.fillings.includes(id));
  if (missing.length || extra.length) {
    fail(1.2, 'sai nhân', 'Die Füllung hat nicht gestimmt.', 'Nhân bánh chưa đúng.');
  }
  if (plate.drink !== o.drink) fail(1, 'sai đồ uống', 'Das Getränk war falsch.', 'Đồ uống bị sai.');
  if (!sameSet(plate.tops, o.tops)) fail(0.8, 'sai topping', 'Die Toppings haben nicht gestimmt.', 'Topping không đúng.');

  const perfect = !errors.length, waited = maxPatience() - d.patience;
  if (perfect) {
    const [t, v] = waited <= 22 ? ['Sehr frisch und lecker. Danke!', 'Rất tươi và ngon. Cảm ơn!'] : ['Alles richtig, sehr gut!', 'Đúng hết, rất tốt!'];
    de.push(t); vi.push(v);
    if (waited > 33) stars = 4;
  }
  stars = Math.max(1, stars);
  state.combo = perfect ? state.combo + 1 : 0;

  const item = BY_ID[o.item];
  let food = 12 + item.cost * 3 + o.fillings.length * 3, drink = (o.drink ? 6 : 0) + o.tops.length * 2;
  let tip = state.tipLevel * 3 + Math.min(12, state.combo * 2);
  if (state.staffCakeSell && !MEAT_CATS.includes(item.cat)) food += CAKE_SELL_BONUS;
  if (stars < 4) { food = Math.floor(food * 0.45); drink = Math.floor(drink * 0.45); tip = 0; }
  const earned = food + drink + tip;
  d.food += food; d.drink += drink; d.tip += tip;
  state.money += earned; state.revenue += earned; state.served++;
  if (perfect) d.perfect++;
  addXP(perfect ? 18 : 7);
  addReview(o.cust, stars, de, vi);
  sfx(perfect ? 'good' : 'bad');
  toast(perfect ? `Ausgezeichnet! +${earned} € (Combo ×${state.combo})` : `Chưa đúng: ${errors.join(', ')} (+${earned} €)`);
  stopOven(); plate = emptyPlate();
  const card = perfect && Math.random() < CARD_CHANCE ? drawCard() : null;
  if (card) showCard(card);
  finishCustomer();
  updateHUD();
}

/* ---------- ĐÁNH GIÁ ---------- */
const REPLIES = {
  good: ['Vielen Dank! Bis bald!', 'Cảm ơn nhiều! Hẹn gặp lại!'],
  mid: ['Danke für Ihr Feedback! Wir werden noch besser.', 'Cảm ơn góp ý! Tiệm sẽ làm tốt hơn nữa.'],
  bad: ['Tut uns leid! Beim nächsten Mal machen wir es besser.', 'Xin lỗi quý khách! Lần sau tiệm sẽ làm tốt hơn.']
};
const toneOf = s => s >= 4.5 ? 'good' : s >= 3.5 ? 'mid' : 'bad';
function addReview(cust, stars, de, vi) {
  state.rating = Math.min(5, (state.rating * 9 + stars) / 10);
  state.reviews.unshift({ id: Date.now() + Math.random().toString(36).slice(2, 6), cust, stars, de: de.join(' '), vi: vi.join(' '), day: state.dayNo, order: shuffle(Object.keys(REPLIES)), picked: null });
  state.reviews = state.reviews.slice(0, 20);
}
function replyReview(id, choice) {
  const r = state.reviews.find(x => x.id === id);
  if (!r || r.picked != null) return;
  r.picked = choice;
  if (choice === toneOf(r.stars)) { state.rating = Math.min(5, state.rating + 0.1); addXP(4); sfx('good'); toast('Richtig! +★ và +4 XP'); }
  else { sfx('bad'); toast('Chưa hợp lắm.'); }
  save(); updateHUD(); renderReviews();
}
const starRow = n => `<span class="stars">${'★'.repeat(Math.round(n))}${'☆'.repeat(5 - Math.round(n))}</span>`;
function renderReviews() {
  const vi = t => state.hideVi ? '' : `<span class="vi">${t}</span>`;
  $('reviewSummary').innerHTML = `<div class="score"><b>${state.rating.toFixed(1)}</b><div>${starRow(state.rating)}<span class="vi">${state.reviews.length} đánh giá</span></div></div>`;
  $('reviewList').innerHTML = !state.reviews.length ? '<p class="muted">Chưa có đánh giá nào.</p>' : state.reviews.slice(0, 6).map(r => {
    if (r.legacy) return `<div class="review">${esc(r.legacy)}</div>`;
    const c = customer(r.cust), right = toneOf(r.stars);
    const reply = r.picked == null
      ? `<div class="replies">${r.order.map(k => `<button onclick="replyReview('${r.id}','${k}')"><span class="de">${REPLIES[k][0]}</span>${vi(REPLIES[k][1])}</button>`).join('')}</div>`
      : `<div class="answer"><span class="de">${REPLIES[r.picked][0]}</span>${r.picked === right ? ' <span class="pos">✓</span>' : ` <span class="neg">Gợi ý: ${REPLIES[right][0]}</span>`}</div>`;
    return `<div class="review"><div class="review-head"><span class="avatar">${avatarSVG(c)}</span><div><b>${c.name}</b><br>${starRow(r.stars)} <span class="muted">Tag ${r.day}</span></div></div>
      <div><span class="de">${esc(r.de)}</span>${vi(esc(r.vi))}</div>${reply}</div>`;
  }).join('');
}

/* ---------- THẺ SƯU TẦM ---------- */
function drawCard() {
  let n = Math.random() * 100, rarity = 'common';
  for (const [k, v] of Object.entries(RARITY)) { if (n < v[2]) { rarity = k; break; } n -= v[2]; }
  const pool = CARD_LIST.filter(c => c.rarity === rarity);
  const card = rnd(pool.length ? pool : CARD_LIST);
  state.cards[card.id] = (state.cards[card.id] || 0) + 1; save(); return card;
}
function cardHTML(c, count) {
  return `<div class="tcard ${c.rarity}">${count > 1 ? `<span class="n">×${count}</span>` : ''}${cardArt(c.id)}<b>${c.de}</b>${state.hideVi ? '' : `<span class="vi">${c.vi}</span>`}<span class="vi">${RARITY[c.rarity][0]}</span></div>`;
}
function showCard(c) {
  $('cardBody').innerHTML = `<p class="eyebrow">Glückwunsch!</p><h2>Khách tặng bạn một thẻ</h2>${cardHTML(c, state.cards[c.id])}${sayBtn(c.de)}<button class="btn primary wide" onclick="$('cardModal').classList.add('hidden')">Ins Album</button>`;
  $('cardModal').classList.remove('hidden'); sfx('card');
}
function selectAlbumSet(setId) { albumSet = setId; renderAlbum(); }
function renderAlbum() {
  const have = CARD_LIST.filter(c => state.cards[c.id]).length;
  $('albumCount').textContent = `${have} / ${CARD_LIST.length} thẻ · Giao đơn hoàn hảo có ${Math.round(CARD_CHANCE * 100)}% nhận thẻ.`;
  $('albumTabs').innerHTML = CARD_SETS.map(([id, label]) => `<button class="${id === albumSet ? 'active' : ''}" onclick="selectAlbumSet('${id}')">${label}</button>`).join('');
  const listCards = albumSet === 'all' ? CARD_LIST : CARD_LIST.filter(c => c.set === albumSet);
  $('albumGrid').innerHTML = listCards.map(c => state.cards[c.id] ? cardHTML(c, state.cards[c.id]) : `<div class="tcard unknown"><div class="mystery">?</div><b>???</b></div>`).join('');
}

/* ---------- NHẬP HÀNG ---------- */
const needRestock = () => unlocked(ALL_STOCK).filter(x => state.stock[x.id] < cap());
function buy(items) {
  const cost = items.reduce((s, x) => s + stockCost(x), 0);
  if (!items.length) { toast('Kho đã đầy.'); return; }
  if (state.money < cost) { toast('Chưa đủ Euro.'); return; }
  state.money -= cost; state.day.restock += cost;
  items.forEach(x => state.stock[x.id] = Math.min(cap(), state.stock[x.id] + 5));
  sfx('tap'); save(); updateHUD(); renderRestock();
}
function restockOne(id) { buy(state.stock[id] < cap() ? [BY_ID[id]] : []); }
function restockAll() { buy(needRestock()); }
function leaveRestock() { state.phase === 'prep' ? openShop() : switchView('play'); }
function renderRestock() {
  const need = needRestock(), total = need.reduce((s, x) => s + stockCost(x), 0);
  $('restockInfo').textContent = `Mỗi lần nhập +5, sức chứa ${cap()} mỗi loại. Kasse: ${state.money} €.`;
  $('btnRestockAll').textContent = need.length ? `+5 tất cả (${total} €)` : 'Kho đã đầy';
  $('btnRestockAll').disabled = !need.length;
  $('btnRestockGo').textContent = state.phase === 'prep' ? 'Laden öffnen · Mở cửa' : 'Zurück · Quay lại quầy';
  $('restockList').innerHTML = ALL_STOCK.map(x => {
    const q = state.stock[x.id], locked = x.unlockLv > state.level;
    return `<div class="row ${locked ? 'locked' : ''}"><span class="art">${artFor(x.id)}</span>
      <span class="txt"><span class="de">${x.de}</span><span class="vi ${!locked && q <= 2 ? 'neg' : ''}">${locked ? 'Mở ở Lv ' + x.unlockLv : 'Tồn: ' + q}</span></span>
      <button class="btn small" ${locked || q >= cap() ? 'disabled' : ''} onclick="restockOne('${x.id}')">+5 · ${stockCost(x)} €</button></div>`;
  }).join('');
}

/* ---------- SỰ KIỆN LV 80 & LỄ CƯỚI LV 100 ---------- */
function showLv80Modal() {
  $('lv80Body').innerHTML = `<p class="eyebrow">Level 80 · Bước ngoặt danh vọng</p>
    <h2>Bạn có muốn tranh cử làm Chủ tịch thành phố (Bürgermeister/in)?</h2>
    <p class="muted">Dù chọn con đường nào, độ nổi tiếng của quán cũng sẽ tăng vọt và đông khách hơn!</p>
    <button class="btn primary wide" onclick="chooseLv80('mayor')">Có! Tranh cử Chủ tịch (+40 Danh vọng)</button>
    <button class="btn ghost wide" onclick="chooseLv80('charity')">Không, đi làm từ thiện (Homeless +40 Danh vọng)</button>`;
  $('lv80Modal').classList.remove('hidden');
}
function chooseLv80(choice) {
  state.lv80Choice = choice; state.fame += 40;
  $('lv80Modal').classList.add('hidden');
  done(choice === 'mayor' ? 'Đã đăng ký tranh cử Chủ tịch thành phố (+40 Danh vọng)!' : 'Đã quyên góp từ thiện cho người vô gia cư (+40 Danh vọng)!');
}
function showWeddingModal() {
  $('weddingBody').innerHTML = `<div class="center"><h2>Eine Überraschung!</h2><p class="muted">Có một món quà đang chờ bạn…</p>
    <button class="gift" onclick="revealWedding()" aria-label="Mở quà">🎁</button><p class="muted">Chạm vào hộp quà để mở</p></div>`;
  $('weddingModal').classList.remove('hidden'); sfx('card');
}
function revealWedding() {
  $('weddingBody').innerHTML = `<p class="eyebrow">Level 100 · MAX LEVEL</p>
    <h2>💍 Lễ cưới Thế kỷ trên Siêu xe Porsche! 🏎️</h2>
    <div class="wedding-box reveal">
      <div class="scene">${luxArt('castle')}${luxArt('p911')}</div>
      <p style="font-size:32px;margin:4px 0">👰🏻‍♀️ 💕 👰🏻‍♀️</p>
      <p style="font-size:16px;margin:4px 0"><b>lwddan ❤️ uynizs (Uyển Nhi)</b></p>
      <p class="muted" style="margin:4px 0">Từ tiệm bánh nhỏ ở Đức đến lâu đài cổ và đoàn siêu xe Porsche đón dâu!</p>
    </div>
    <a class="btn primary wide" style="display:block;text-decoration:none;margin-bottom:8px" href="${WEDDING_DRIVE_URL}" target="_blank" rel="noopener">Mở Album Lễ Cưới trên Google Drive</a>
    <button class="btn ghost wide" onclick="$('weddingModal').classList.add('hidden')">Đóng</button>`;
  $('weddingModal').classList.remove('hidden'); sfx('level');
}

/* ---------- CỬA HÀNG ---------- */
function renderShop() {
  $('statLevel').textContent = `${state.level}/${MAX_LEVEL}`;
  $('statServed').textContent = state.served;
  $('statRevenue').textContent = `${state.revenue} €`;
  const max = Math.max(1, ...state.history.map(h => Math.abs(h.profit)));
  $('history').innerHTML = !state.history.length ? '<p class="muted">Đóng cửa ngày đầu tiên để thấy biểu đồ.</p>' : `<div class="chart">${state.history.map(h => {
    const px = Math.round(Math.abs(h.profit) / max * 50);
    return `<div class="col"><b class="${h.profit >= 0 ? 'pos' : 'neg'}">${h.profit > 0 ? '+' : ''}${h.profit}€</b><div class="up">${h.profit >= 0 ? `<i style="height:${px}px"></i>` : ''}</div><div class="down">${h.profit < 0 ? `<i style="height:${px}px"></i>` : ''}</div>Tag ${h.day}</div>`;
  }).join('')}</div>`;

  const row = (title, desc, right) => `<div class="row"><span class="txt"><b>${title}</b><span class="vi">${desc}</span></span>${right}</div>`;
  const btn = (label, call, off) => `<button class="btn small" ${off ? 'disabled' : ''} onclick="${call}">${label}</button>`;
  const hire = (key, title, desc, lv, cost, wage) =>
    row(title, `${desc} · Lương ${wage} €/ngày`, state[key] ? '<b class="pos">Đã thuê ✓</b>' : btn(state.level < lv ? 'Lv ' + lv : cost + ' €', `hireKey('${key}',${cost})`, state.level < lv));

  const ovenCost = state.ovenLevel * 35, tipCost = (state.tipLevel + 1) * 50, storeCost = (state.storageLevel + 1) * 40;
  $('upgradeList').innerHTML =
    row(`Schnellofen (Lv ${state.ovenLevel})`, 'Lò nướng nhanh hơn', state.ovenLevel >= 6 ? '<b>MAX</b>' : btn(ovenCost + ' €', `buyUpgrade('oven',${ovenCost})`)) +
    row(`Trinkgeld-Kasse (Lv ${state.tipLevel})`, '+3 € tip mỗi đơn', btn(tipCost + ' €', `buyUpgrade('tip',${tipCost})`)) +
    row(`Lager (Lv ${state.storageLevel})`, '+10 sức chứa kho', btn(storeCost + ' €', `buyUpgrade('storage',${storeCost})`)) +
    hire('autoBaker','Thợ nướng (Bäcker)','Tự nướng knusprig',20,120,WAGES.baker) +
    hire('hostStaff','Tiếp khách (Servicekraft)','Khách chờ thêm 5 s',30,180,WAGES.host) +
    hire('staffDrink','NV phụ bán nước','Tự rót đồ uống đúng đơn',60,150,WAGES.drinkStaff) +
    hire('staffMeat','NV bán quầy thịt','Tự lấy thịt tươi và thịt nguội',60,200,WAGES.meatStaff) +
    hire('staffWurst','NV bán quầy Wurst','Tự lấy Wurst và đồ nóng',60,200,WAGES.wurstStaff) +
    hire('staffMeatPrep','NV Fleischer chuẩn bị thịt','Nhập hàng quầy thịt rẻ hơn khoảng 25%',60,180,WAGES.meatPrep) +
    hire('staffTopping','NV bỏ topping trà sữa','Tự bỏ topping đúng đơn',60,140,WAGES.toppingStaff) +
    hire('staffCakeIng','NV bỏ nguyên liệu bánh','Tự kẹp nhân Brötchen đúng đơn',60,160,WAGES.cakeIngStaff) +
    hire('staffCakeSell','NV bán bánh','+3 € mỗi đơn bánh giao đạt',60,180,WAGES.cakeSeller) +
    hire('staffRunner','NV ra món','Khách chờ thêm 8 s',60,160,WAGES.runner) +
    hire('staffManager','Quản lý bán bánh (Manager)','Chế độ Entspannt: tự báo cáo & nhận lãi',60,500,WAGES.manager);

  const lock30 = state.level < 30;
  const deco = (flag, kind, cost) => flag ? '<b class="pos">Đã bật ✓</b>' : btn(lock30 ? 'Lv 30' : cost + ' €', `buyDecor('${kind}',${cost})`, lock30);
  $('decorShop').innerHTML = row('Cây cảnh','die Pflanze',deco(state.decorPlant,'plant',60)) +
    row('Standee','der Aufsteller',deco(state.decorStandee,'standee',60)) +
    row('Đèn lấp lánh','die Lichterkette',deco(state.decorLights,'lights',80)) +
    `<p class="muted" style="margin-top:8px">Giao diện:</p><div style="display:flex;gap:6px;flex-wrap:wrap">${[['classic','Klassisch'],['cozy','Gemütlich'],['royal','Elegant']].map(([k,l])=>btn(l+(state.theme===k?' ✓':''),`setTheme('${k}')`,lock30)).join('')}</div>`;

  const lock70 = state.level < 70;
  $('branchShop').innerHTML = state.branchCity
    ? `<p class="pos"><b>Đã mở chi nhánh 2 tại ${esc(state.branchCity)}!</b> Nguồn thu thụ động đổ về mỗi ngày.</p>`
    : `<p class="muted">Chọn 1 thành phố ở Đức để mở chi nhánh 2 (phí 800 €):</p><div style="display:flex;gap:6px;flex-wrap:wrap">${GERMAN_CITIES.map(c=>btn(lock70?'Lv 70':c,`openBranch('${c}')`,lock70)).join('')}</div>`;

  $('eventShop').innerHTML = state.level < 80 ? '<p class="muted">Mở khóa ở Cấp 80.</p>'
    : state.lv80Choice ? `<p class="pos"><b>Đã chọn:</b> ${state.lv80Choice === 'mayor' ? 'Ứng cử viên Chủ tịch thành phố' : 'Nhà thiện nguyện giúp người vô gia cư'} (+40 Danh vọng).</p>`
    : btn('Mở lựa chọn Tranh cử / Từ thiện', 'showLv80Modal()');

  const lock90 = state.level < 90;
  $('luxuryShop').innerHTML = '<p class="eyebrow">Siêu xe Porsche</p>' +
    PORSCHE_CARS.map(c => row(`<span class="art lux">${luxArt(c.id)}</span>${c.name}`, `+${c.fame} Danh vọng`, state.cars.includes(c.id) ? '<b class="pos">Đã sở hữu ✓</b>' : btn(lock90?'Lv 90':c.price+' €',`buyLuxury('cars','${c.id}',${c.price},${c.fame})`,lock90))).join('') +
    '<p class="eyebrow" style="margin-top:10px">Bất động sản</p>' +
    HOUSES.map(h => row(`<span class="art lux">${luxArt(h.id)}</span>${h.name}`, `+${h.fame} Danh vọng`, state.houses.includes(h.id) ? '<b class="pos">Đã sở hữu ✓</b>' : btn(lock90?'Lv 90':h.price+' €',`buyLuxury('houses','${h.id}',${h.price},${h.fame})`,lock90))).join('');

  $('weddingCard').classList.toggle('hidden', state.level < 100);
  $('weddingShop').innerHTML = state.level < 100 ? '<p class="muted">Đạt Cấp 100 để mở màn hình Lễ cưới trên siêu xe của lwddan & uynizs.</p>'
    : btn('Xem lại Lễ cưới của lwddan & uynizs 💍', 'showWeddingModal()');

  renderReviews();
}
function pay(cost) { if (state.money < cost) { toast('Chưa đủ Euro.'); return false; } state.money -= cost; return true; }
function done(msg) { toast(msg); sfx('good'); save(); applyVisuals(); updateHUD(); renderShop(); }
function buyUpgrade(type, cost) { if (!pay(cost)) return; state[{ oven:'ovenLevel', tip:'tipLevel', storage:'storageLevel' }[type]]++; done('Nâng cấp thành công!'); }
function hireKey(key, cost) {
  if (state[key] || !pay(cost)) return;
  state[key] = true;
  if (key === 'autoBaker' && plate.item) { stopOven(); Object.assign(plate, { bake: 68, bakeState: 'ok' }); }
  done('Đã thuê nhân viên!');
}
function buyDecor(kind, cost) {
  const key = { plant:'decorPlant', standee:'decorStandee', lights:'decorLights' }[kind];
  if (state[key] || !pay(cost)) return;
  state[key] = true; done('Đã trang hoàng quán!');
}
function setTheme(t) { state.theme = t; done('Đã đổi giao diện.'); }
function openBranch(city) {
  if (state.branchCity || !pay(800)) return;
  state.branchCity = city; state.fame += 25; done(`Chúc mừng khai trương chi nhánh 2 tại ${city}!`);
}
function buyLuxury(type, id, price, fame) {
  if (state[type].includes(id) || !pay(price)) return;
  state[type].push(id); state.fame += fame; done('Chúc mừng bạn đã sở hữu thêm tài sản siêu sang!');
}
function resetAllData() {
  if (!confirm('Xóa toàn bộ tiến trình và chơi lại từ đầu?')) return;
  clearInterval(clock);
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  location.reload();
}

/* ---------- TỪ ĐIỂN & CHUYỂN TAB ---------- */
function renderDict() {
  $('dictGrid').innerHTML = [...ALL_STOCK, ...CARD_LIST.filter(c => state.cards[c.id])].map(x => `<div class="row">
    <span class="art">${BY_ID[x.id] ? artFor(x.id) : cardArt(x.id)}</span>
    <span class="txt"><span class="de">${x.de}</span><span class="vi">${state.hideVi ? '' : x.vi}${x.unlockLv ? (state.hideVi ? '' : ' · ') + 'Lv ' + x.unlockLv : ''}</span></span>${sayBtn(x.de)}</div>`).join('');
}
function renderView() {
  const open = state.phase === 'open';
  $('prepPanel').classList.toggle('hidden', open);
  $('openPanel').classList.toggle('hidden', !open);
  $('actionRow').classList.toggle('hidden', !(open && view === 'play'));
  if (view === 'play') {
    if (open) renderPlay();
    else {
      const low = unlocked(ALL_STOCK).filter(x => state.stock[x.id] <= 2);
      $('prepTitle').textContent = `Guten Morgen! Tag ${state.dayNo}`;
      $('prepInfo').innerHTML = low.length ? `<b class="neg">Sắp hết:</b> ${low.map(x => x.de).join(', ')}` : '<b class="pos">Kho ổn.</b> Sẵn sàng mở cửa.';
    }
  }
  if (view === 'restock') renderRestock();
  if (view === 'shop') renderShop();
  if (view === 'album') renderAlbum();
  if (view === 'dict') renderDict();
  updateHUD();
}
function switchView(v) {
  view = v;
  ['play', 'restock', 'shop', 'album', 'dict'].forEach(k => {
    $('view-' + k).classList.toggle('hidden', v !== k);
    $('nav' + k[0].toUpperCase() + k.slice(1)).classList.toggle('active', v === k);
  });
  document.querySelector('main').scrollTop = 0;
  renderView();
}

/* ---------- KHỞI ĐỘNG ---------- */
let clock = null;
function init() {
  applyVisuals();
  if (state.phase === 'open') {
    if (!state.day.order || !BY_ID[state.day.order.item]) newOrder();
    paused = true;
    currentTab = BY_ID[state.day.order.item].cat;
    assist();
  }
  switchView('play');
  if (state.onboardingStep === 'name') $('nameModal').classList.remove('hidden');
  else if (state.onboardingStep === 'guide') $('guideModal').classList.remove('hidden');
  else if (state.phase === 'closed') showSummary();
  else if (state.staffManager) checkManagerReport();
  clock = setInterval(tick, 1000);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();

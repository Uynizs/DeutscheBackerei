'use strict';

/* ---------- SVG HELPERS ---------- */
const svg = (vb, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const P = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const S = (d, stroke, w = 2) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>`;

/* ---------- DỮ LIỆU MÓN ĂN & NGUYÊN LIỆU ---------- */
const ITEMS = [
  // Brot
  { id: 'bauernbrot', de: 'das Bauernbrot', vi: 'Bánh mì nông dân', cat: 'brot', cost: 4, unlockLv: 1 },
  { id: 'brezel', de: 'die Brezel', vi: 'Bánh quy xoắn', cat: 'brot', cost: 3, unlockLv: 1 },
  // Brötchen
  { id: 'broetchen', de: 'das Brötchen', vi: 'Bánh mì ổ nhỏ', cat: 'broetchen', cost: 2, unlockLv: 1, isBroetchen: true },
  { id: 'mohnbroetchen', de: 'das Mohnbrötchen', vi: 'Bánh mì hạt anh túc', cat: 'broetchen', cost: 3, unlockLv: 2, isBroetchen: true },
  // Kuchen
  { id: 'apfelstrudel', de: 'der Apfelstrudel', vi: 'Bánh cuộn táo', cat: 'kuchen', cost: 5, unlockLv: 1 },
  { id: 'schwarzwaelder', de: 'die Schwarzwälder Kirschtorte', vi: 'Bánh kem anh đào rừng Đen', cat: 'kuchen', cost: 7, unlockLv: 3 },
  // Plätzchen
  { id: 'lebkuchen', de: 'der Lebkuchen', vi: 'Bánh gừng', cat: 'plaetzchen', cost: 3, unlockLv: 1 },
  // Fleisch / Wurst / Aufschnitt / Imbiss (Lv 50)
  { id: 'rindfleisch', de: 'das Rindfleisch', vi: 'Thịt bò tươi', cat: 'fleisch', cost: 8, unlockLv: 50 },
  { id: 'schweinefleisch', de: 'das Schweinefleisch', vi: 'Thịt heo tươi', cat: 'fleisch', cost: 7, unlockLv: 50 },
  { id: 'bratwurst', de: 'die Bratwurst', vi: 'Xúc xích nướng', cat: 'wurst', cost: 6, unlockLv: 50 },
  { id: 'curry_wurst', de: 'die Currywurst', vi: 'Xúc xích sốt cà ri', cat: 'imbiss', cost: 7, unlockLv: 50 },
  { id: 'salami_cut', de: 'die Salami-Platte', vi: 'Đĩa thịt nguội Salami', cat: 'aufschnitt', cost: 6, unlockLv: 50 }
];

const FILLINGS = [
  { id: 'kaese', de: 'der Käse', vi: 'Phô mai', cat: 'belag', cost: 2, unlockLv: 1 },
  { id: 'schinken', de: 'der Schinken', vi: 'Giăm bông', cat: 'belag', cost: 2, unlockLv: 1 },
  { id: 'salami', de: 'die Salami', vi: 'Xúc xích khô', cat: 'belag', cost: 2, unlockLv: 1 },
  { id: 'salat', de: 'der Salat', vi: 'Rau xà lách', cat: 'belag', cost: 1, unlockLv: 1 }
];

const DRINKS = [
  { id: 'kaffee', de: 'der Kaffee', vi: 'Cà phê', cat: 'drinks', cost: 2, unlockLv: 5 },
  { id: 'schwarzer_tee', de: 'der schwarze Tee', vi: 'Trà đen', cat: 'drinks', cost: 2, unlockLv: 5 },
  { id: 'heisseschokolade', de: 'die heiße Schokolade', vi: 'Sô-cô-la nóng', cat: 'drinks', cost: 3, unlockLv: 5 }
];

const MILKTEAS = [
  { id: 'milchtee_klassik', de: 'der Milchtee', vi: 'Trà sữa truyền thống', cat: 'milktea', cost: 3, unlockLv: 10 },
  { id: 'matcha_milchtee', de: 'der Matcha-Milchtee', vi: 'Trà sữa Matcha', cat: 'milktea', cost: 4, unlockLv: 10 }
];

const TOPPINGS = [
  { id: 'boba', de: 'die Tapiokaperlen', vi: 'Trân châu', cat: 'topping', cost: 1, unlockLv: 10, plural: true },
  { id: 'pudding', de: 'der Pudding', vi: 'Pudding trứng', cat: 'topping', cost: 1, unlockLv: 10 }
];

const ALL_STOCK = [...ITEMS, ...FILLINGS, ...DRINKS, ...MILKTEAS, ...TOPPINGS];
const BY_ID = Object.fromEntries(ALL_STOCK.map(x => [x.id, x]));

const CUSTOMERS = [
  { id: 'anna', name: 'Anna', skin: '#f5cfa0', hair: '#5a3a22', shirt: '#3b82f6' },
  { id: 'lukas', name: 'Lukas', skin: '#f2c6a0', hair: '#2c221e', shirt: '#2e8b57' },
  { id: 'mia', name: 'Mia', skin: '#f7d8b8', hair: '#c68642', shirt: '#c86d51' },
  { id: 'jonas', name: 'Jonas', skin: '#e8bc94', hair: '#3b2f2f', shirt: '#6366f1' }
];

const RARITY = {
  common: ['Thường', '#94a3b8', 60],
  rare: ['Hiếm', '#3b82f6', 25],
  epic: ['Sử thi', '#a855f7', 11],
  legendary: ['Huyền thoại', '#d99a1b', 4]
};

const CARD_SETS = [['all', 'Tất cả'], ['bakery', 'Bánh'], ['drink', 'Đồ uống'], ['life', 'Nước Đức']];
const CARD_LIST = [
  { id: 'c_brezel', set: 'bakery', rarity: 'common', de: 'die Brezel', vi: 'Bánh quy xoắn', emoji: '🥨' },
  { id: 'c_broetchen', set: 'bakery', rarity: 'common', de: 'das Brötchen', vi: 'Bánh mì ổ nhỏ', emoji: '🥖' },
  { id: 'c_kaffee', set: 'drink', rarity: 'rare', de: 'der Kaffee', vi: 'Cà phê', emoji: '☕' },
  { id: 'c_torte', set: 'bakery', rarity: 'epic', de: 'die Torte', vi: 'Bánh kem', emoji: '🎂' },
  { id: 'c_boba', set: 'drink', rarity: 'rare', de: 'der Milchtee', vi: 'Trà sữa', emoji: '🧋' },
  { id: 'c_porsche', set: 'life', rarity: 'legendary', de: 'der Porsche', vi: 'Siêu xe Porsche', emoji: '🏎️' }
];

const GERMAN_CITIES = ['Dortmund', 'Düsseldorf', 'Köln', 'Berlin', 'München', 'Hamburg'];
const PORSCHE_CARS = [
  { id: 'p911', name: 'Porsche 911 Carrera', emoji: '🏎️', price: 1200, fame: 30 },
  { id: 'ptaycan', name: 'Porsche Taycan Turbo', emoji: '⚡', price: 1600, fame: 45 }
];
const HOUSES = [
  { id: 'villa', name: 'Villa am Rhein', emoji: '🏡', price: 2500, fame: 60 },
  { id: 'castle', name: 'Schloss in Bayern', emoji: '🏰', price: 5000, fame: 100 }
];

/* ---------- HÌNH MINH HỌA SVG ---------- */
const ASSETS = { avatars: {}, items: {} };
const dots = (pts, rx, ry, f) => pts.map(([x, y], i) => E(x, y, rx, ry, f, `transform="rotate(${i * 47 % 180} ${x} ${y})"`)).join('');
const scatter = [[30,34],[42,27],[55,32],[68,26],[78,36],[36,45],[50,42],[64,44],[24,45],[72,48],[47,52],[60,22]];
const oval = (c, hi) => E(50,44,42,27,c) + E(46,37,32,15,hi,'opacity=".55"');
const boxLoaf = (c, hi) => P('M13 68V36Q11 18 30 20Q40 10 52 17Q66 10 75 21Q91 20 87 38V68Z', c) + P('M20 33Q50 18 80 33Q50 28 20 33Z', hi);
const wedge = body => P('M10 68L18 30L76 16L90 56Z', body[0]) + body[1];

const BAKE = {
  roggenbrot: oval('#7d4a27','#a96f42') + S('M30 30L40 50M46 27L57 52M64 29L72 48','#d8bd94',3),
  vollkornbrot: boxLoaf('#8a552c','#b17a48') + dots(scatter.slice(0,9).map(([x,y])=>[x,y+2]),3.2,1.8,'#e2c99c'),
  mehrkornbrot: oval('#a0662f','#c38a4f') + dots(scatter.filter((_,i)=>i%2==0),2.6,1.6,'#efdcae') + dots(scatter.filter((_,i)=>i%2),2.2,1.8,'#4a3320'),
  sonnenblumenkernbrot: boxLoaf('#9b6431','#bd8549') + dots(scatter,4,2,'#8f9483') + dots(scatter.map(([x,y])=>[x+1,y]),2.4,1,'#c8cbb9'),
  dinkelbrot: E(50,42,36,30,'#c08c4c') + E(46,34,25,15,'#d9ab68') + S('M32 40L68 42M50 24L49 62','#f0d9ac',5),
  kartoffelbrot: E(50,44,38,27,'#d2a25f') + E(46,36,27,13,'#e4bd7d') + S('M30 36L40 42L36 52M55 28L58 40L70 45M44 56L56 50','#f3e2bb',3),
  pumpernickel: P('M14 30L54 22L58 62L18 70Z','#3b2418') + P('M32 27L74 20L80 60L38 68Z','#4d2f1f') + P('M50 25L86 20L92 57L56 66Z','#5c3a27') + dots([[62,32],[74,42],[66,52],[80,30]],2,1.4,'#8a654a'),
  broetchen: E(50,46,36,26,'#c78a43') + E(48,38,27,14,'#dfaa62') + S('M27 41Q50 30 73 41','#f4dcae',5),
  brezel: S('M50 62C20 70 8 48 14 32C22 12 46 22 50 40C54 22 78 12 86 32C92 48 80 70 50 62M50 40Q44 54 32 62M50 40Q56 54 68 62','#8f4d20',10) + dots([[18,38],[30,23],[70,23],[82,38],[50,62],[26,61],[74,61]],1.8,1.8,'#fbf3e2'),
  hefezopf: [18,34,50,66,82].map((x,i)=>E(x,44+(i%2?-3:3),15,i==0||i==4?15:21,i%2?'#d59a4c':'#c4873c',`transform="rotate(${i%2?-35:35} ${x} 44)"`)).join('') + dots(scatter.slice(0,6),1.6,1.6,'#fbf3e2'),
  berliner: E(50,42,37,28,'#b9742f') + S('M16 45Q50 56 84 45','#ecce98',6) + E(48,30,27,11,'#f4eee0') + E(84,44,5,4,'#a2362f'),
  quarkbaellchen: [[30,50],[68,50],[49,30]].map(([x,y])=>E(x,y,20,19,'#c3812f')+E(x-4,y-7,11,7,'#dca453')+dots([[x-8,y-2],[x+3,y-10],[x+7,y+3],[x-2,y+8]],1.2,1.2,'#fbf3e2')).join(''),
  streuselkuchen: P('M12 66V44L88 36V58Z','#d8a55c') + P('M12 44L40 26L98 22L88 36Z','#b87c36') + [[25,39],[35,33],[46,37],[55,29],[66,34],[76,27],[86,26],[63,26],[44,28],[34,41],[72,37]].map(([x,y],i)=>E(x,y,5+i%3,4,i%2?'#dcae66':'#c58d44')).join(''),
  schwarzwaelder: wedge(['#f6efe3', P('M12 58L87 46L90 56L10 68Z','#46271c') + P('M15 44L82 31L85 39L13 52Z','#46271c') + P('M18 30L76 16L79 23L17 37Z','#a32f3a') + E(44,18,9,9,'#8e1f2d') + S('M44 11Q48 3 56 4','#4f6f52',2) + dots([[62,22],[30,28],[70,19]],4,1.5,'#46271c')]),
  prinzregententorte: wedge(['#e5c27e', [28,35,42,49,56].map(y=>S(`M${18-(y-28)/5} ${y+4}L${77+(y-28)/4} ${y-10}`,'#4c2a1c',3.5)).join('') + P('M18 30L76 16L79 26L17 40Z','#3c2016')]),
  baumkuchen: E(50,44,39,31,'#8a5328') + [[33,26],[27,21],[21,16]].map(([a,b],i)=>E(50,44,a,b,['#e3bd76','#a96d33','#e8c886'][i])).join('') + E(50,44,13,10,'#F6F3EC') + S('M17 34Q28 14 50 15','#f6e3b4',3),
  lebkuchen: E(50,44,38,29,'#8a4a26') + S('M20 40Q36 22 50 38Q64 54 80 40','#f3e8d2',3) + [[50,24,0],[32,54,50],[68,54,-50]].map(([x,y,r])=>E(x,y,5,8,'#efd8a8',`transform="rotate(${r} ${x} ${y})"`)).join(''),
  nussecke: P('M50 10L92 68H8Z','#c58a3f') + dots([[50,30],[40,44],[58,42],[48,54],[64,55],[36,57],[52,42]],5,4,'#9a6128') + P('M8 68L22 49L40 68ZM92 68L78 49L60 68Z','#3f2317'),
  pfeffernuesse: [[24,52],[50,56],[76,52],[37,34],[63,34]].map(([x,y])=>E(x,y,15,13,'#a7733f')+E(x,y-3,12,9,'#f1ebdd')).join(''),
  magenbrot: [[30,36,12],[62,30,-15],[44,58,-8],[74,56,18]].map(([x,y,r])=>`<g transform="rotate(${r} ${x} ${y})"><rect x="${x-15}" y="${y-11}" width="30" height="22" rx="6" fill="#5c321f"/><path d="M${x-10} ${y-5}H${x+9}" stroke="#b08566" stroke-width="3" stroke-linecap="round"/></g>`).join(''),
  mandelhoernchen: S('M20 62C20 20 80 20 80 62','#cf9a52',20) + S('M20 62L21 54M80 62L79 54','#3f2317',21) + dots([[28,35],[37,28],[46,25],[55,27],[64,31],[72,40],[50,31],[34,37]],4.5,2,'#f2dcae')
};

/* ---------- Nhân ---------- */
const LAYER = {
  kaese: y => P(`M22 ${y}H138L134 ${y+7}H112L104 ${y+17}L96 ${y+7}H26Z`,'#e7c15a'),
  salami: y => [45,80,115].map(x=>E(x,y+4,21,6,'#963d33')+dots([[x-9,y+3],[x+2,y+5],[x+10,y+3]],2,1.3,'#e9cbbd')).join(''),
  schinken: y => P(`M20 ${y+5}Q38 ${y-6} 56 ${y+3}T94 ${y+2}T140 ${y+4}Q118 ${y+13} 94 ${y+8}T56 ${y+10}T20 ${y+5}Z`,'#d9928c') + S(`M34 ${y+3}Q60 ${y+9} 84 ${y+3}`,'#efc2bb',2),
  salat: y => P(`M16 ${y+3}Q24 ${y-5} 34 ${y+1}T54 ${y}T76 ${y+1}T98 ${y}T120 ${y+1}T144 ${y+3}Q136 ${y+15} 122 ${y+8}T96 ${y+10}T70 ${y+9}T44 ${y+10}T16 ${y+3}Z`,'#7c9a55'),
  gurke: y => [38,66,94,122].map(x=>E(x,y+4,17,5.5,'#55794a')+E(x,y+3.5,13,3.5,'#cfdcae')).join(''),
  tomate: y => [44,80,116].map(x=>E(x,y+4,20,6.5,'#b4483a')+E(x,y+3,13,3.2,'#dc8a72')).join('')
};
function sandwichSVG(fillings) {
  const n = fillings.length, top = 96 - n * 9;
  let out = P('M22 98H138Q142 116 118 118H42Q18 116 22 98Z','#c58b45') + E(80,99,57,4,'#ecd3a4');
  fillings.forEach((id, i) => { out += `<g class="${i === n-1 ? 'drop' : ''}">${LAYER[id](89 - i*9)}</g>`; });
  out += P(`M20 ${top}Q22 ${top-40} 80 ${top-42}Q138 ${top-40} 140 ${top}Q80 ${top+9} 20 ${top}Z`,'#c9893f') +
         E(74,top-27,38,9,'#dfaa62') + S(`M50 ${top-24}Q80 ${top-36} 110 ${top-24}`,'#f4dcae',5);
  return svg(`0 ${Math.min(0, top-46)} 160 ${122 - Math.min(0, top-46)}`, out);
}

function cupSVG(d, tops = []) {
  if (d.cat === 'milktea') {
    let inner = '';
    if (tops.includes('pudding')) inner += P('M24 98L28 80H62L66 98Z','#e8c568') + E(45,80,17,3,'#8c5426');
    if (tops.includes('gelee')) inner += [[27,66,'#8fae6a'],[43,70,'#c96f5c'],[57,63,'#d9a441'],[36,54,'#d9a441'],[52,50,'#8fae6a']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="10" height="10" rx="2" fill="${c}" opacity=".92"/>`).join('');
    if (tops.includes('boba')) inner += [[28,100],[38,102],[48,101],[58,102],[64,95],[33,93],[43,94],[53,92],[26,90]].map(([x,y])=>E(x,y,5,5,'#2e1f1a')+E(x-1.5,y-1.5,1.4,1.4,'#8d7568')).join('');
    return svg('0 0 90 114', S('M58 4L46 70','#103B66',6) + P('M14 22H76L68 108H22Z','#fff') + P('M16.5 34H73.5L67 105H23Z', d.color) + inner +
      P('M14 22H76L68 108H22Z','none','stroke="#103B66" stroke-width="1.5"') + `<rect x="10" y="16" width="70" height="7" rx="3" fill="#103B66"/>`);
  }
  return svg('0 0 90 114', S('M34 30q-8-9 0-18M50 30q-8-9 0-18','#b9ad97',2) + S('M68 58q18 0 14 17q-4 13-18 11','#d3c6ab',7) +
    P('M14 46H70L66 92Q62 102 42 102T18 92Z','#fff','stroke="#103B66" stroke-width="1.5"') + E(42,47,28,8,'#e8dec8') + E(42,48,24,6, d.color) +
    (d.foam ? E(42,47,18,4.5,'#f3e6d0') : '') + E(42,106,38,5,'#d3c6ab'));
}
const TOPPING_ICON = {
  boba: [[30,50],[52,56],[70,44],[45,35],[62,28]].map(([x,y])=>E(x,y,12,12,'#2e1f1a')+E(x-4,y-4,3,3,'#8d7568')).join(''),
  pudding: P('M20 66L30 28H70L80 66Z','#e8c568') + E(50,28,20,6,'#8c5426'),
  gelee: `<rect x="18" y="36" width="30" height="30" rx="5" fill="#8fae6a"/><rect x="52" y="30" width="30" height="30" rx="5" fill="#c96f5c"/><rect x="36" y="14" width="26" height="26" rx="5" fill="#d9a441"/>`
};
const FILL_ICON = {
  kaese: P('M12 56L78 22L90 40V62H12Z','#e7c15a') + P('M12 56L78 22L90 40Z','#f0d47e') + dots([[35,58],[60,48],[78,56]],5,3.5,'#c49a35'),
  salami: [[38,46],[62,36]].map(([x,y])=>E(x,y,24,22,'#963d33')+dots([[x-8,y-6],[x+9,y],[x-3,y+9],[x+3,y-12]],3,2.4,'#e9cbbd')).join(''),
  schinken: P('M14 46Q20 16 56 20Q90 24 86 48Q80 70 46 66Q16 64 14 46Z','#d9928c') + S('M26 46Q40 30 58 40T78 44','#efc2bb',5),
  salat: P('M50 70Q14 66 14 44Q12 32 26 32Q24 16 40 20Q48 6 60 20Q78 14 76 32Q92 36 84 50Q84 68 50 70Z','#7c9a55') + S('M50 68V30M50 52L34 40M50 46L66 36','#c2d29c',3),
  gurke: [[36,48],[64,38]].map(([x,y])=>E(x,y,23,21,'#55794a')+E(x,y,18,16,'#cfdcae')+dots([[x-5,y],[x+5,y],[x,y-6],[x,y+6]],1.8,3,'#90a870')).join(''),
  tomate: E(50,45,32,28,'#b4483a') + E(40,35,10,6,'#d9806a') + P('M50 20L40 13L50 16L54 7L56 17L68 15L56 22Z','#4f6f52')
};
function avatarSVG(c) {
  if (ASSETS.avatars[c.id]) return `<img src="${ASSETS.avatars[c.id]}" alt="">`;
  const back = { long: P('M24 46Q22 13 50 13T76 46L80 82Q65 88 62 70H38Q35 88 20 82Z', c.hair),
    bob: P('M26 44Q24 14 50 14T74 44L76 66Q66 70 63 60H37Q34 70 24 66Z', c.hair), bun: E(50,15,12,10,c.hair) }[c.style] || '';
  const front = c.style === 'crop' ? P('M31 37Q30 19 50 19T69 37Q62 27 50 28T31 37Z', c.hair)
    : c.style === 'short' ? P('M30 43Q26 17 52 18Q73 19 70 43L66 32Q52 35 40 27Q34 32 33 43Z', c.hair)
    : P('M31 45Q28 19 50 19T69 45Q66 31 57 27Q46 37 31 45Z', c.hair);
  return svg('0 0 100 100',
    back + P('M10 100Q14 73 40 70H60Q86 73 90 100Z', c.top) + P('M40 70L50 86L60 70Z','#fff8ee') +
    P('M43 58H57V72Q50 78 43 72Z', c.skin) + P('M43 62Q50 68 57 62V66Q50 72 43 66Z','#8a5538','opacity=".18"') +
    E(31.5,44,3,5,c.skin) + E(68.5,44,3,5,c.skin) + P('M32 40Q32 22 50 22T68 40Q68 55 60 63Q50 71 40 63Q32 55 32 40Z', c.skin) +
    (c.beard ? P('M33 48Q36 66 50 68Q64 66 67 48Q62 60 57 56Q50 53 43 56Q38 60 33 48Z', c.hair,'opacity=".85"') : '') + front +
    S('M38 38Q42 36 45 38M55 38Q58 36 62 38', c.hair, 1.6) + E(42,43,2,1.6,'#33261f') + E(58,43,2,1.6,'#33261f') +
    S('M50 44L48.5 51Q50 52.5 52 51.5','#a8724f',1) + S('M44.5 57Q50 60.5 55.5 57','#9b4f45',1.8) +
    (c.glasses ? `<g fill="none" stroke="#103B66" stroke-width="1"><rect x="35.5" y="39" width="12.5" height="9" rx="4"/><rect x="52" y="39" width="12.5" height="9" rx="4"/><path d="M48 42H52"/></g>` : ''));
}


/* ---------- Hình cho id của bản mới (cùng nét vẽ bản cũ) ---------- */
const meat = (c, hi) => P('M16 48Q14 18 48 18Q88 16 86 44Q84 68 52 64Q20 70 16 48Z', c) + S('M30 44Q46 28 60 40T76 36', hi, 4);
const link = c => S('M20 54Q48 68 80 30', c, 18) + S('M34 52l6 8M50 46l6 8M64 36l7 7', '#5c2d16', 3);
Object.assign(BAKE, {
  bauernbrot: oval('#8a552c','#b17a48') + S('M30 30L40 50M46 27L57 52M64 29L72 48','#e8d2a8',3),
  mohnbroetchen: E(50,46,36,26,'#c78a43') + E(48,38,27,14,'#dfaa62') + dots(scatter,1.8,1.8,'#2e2622'),
  apfelstrudel: P('M10 56Q12 26 42 24L82 22Q94 34 90 52L50 66Q16 70 10 56Z','#c9893f') + S('M34 28L26 62M52 25L44 64M70 23L62 60','#f0d9ac',3) + E(84,39,7,14,'#e8c568'),
  rindfleisch: meat('#9d3b32','#e9cbbd'), schweinefleisch: meat('#d98b85','#f7ded9'),
  bratwurst: link('#a5582c'),
  curry_wurst: E(50,56,42,14,'#f4eee0') + link('#b5522f') + S('M28 52Q50 60 74 34','#d8442f',5),
  salami_cut: E(50,54,44,18,'#d3c6ab') + [[32,48],[52,54],[70,46]].map(([x,y])=>E(x,y,16,12,'#963d33')+dots([[x-5,y-3],[x+5,y+2]],2,1.6,'#e9cbbd')).join('')
});
const DRINK_COLOR = { kaffee:'#4a2c1d', schwarzer_tee:'#9a4e22', heisseschokolade:'#6b3b2a', milchtee_klassik:'#c9a07a', matcha_milchtee:'#a8bc82' };
[...DRINKS, ...MILKTEAS].forEach(x => { x.color = DRINK_COLOR[x.id]; x.foam = x.id === 'heisseschokolade'; });
const LOOK = { anna:{style:'long'}, lukas:{style:'crop'}, mia:{style:'bob'}, jonas:{style:'short',glasses:true} };
CUSTOMERS.forEach(c => Object.assign(c, { top: c.shirt }, LOOK[c.id]));
function artFor(id) {
  if (ASSETS.items[id]) return `<img src="${ASSETS.items[id]}" alt="">`;
  const shape = BAKE[id] || FILL_ICON[id] || TOPPING_ICON[id];
  return shape ? svg('0 0 100 76', shape) : cupSVG(BY_ID[id]);
}
const eyes = (y = 50, dx = 11, r = 3.2) => E(50-dx,y,r,r,'#1d1a18') + E(50+dx,y,r,r,'#1d1a18') + E(51-dx,y-1,1,1,'#fff') + E(51+dx,y-1,1,1,'#fff');
const nose = (y = 62, c = '#2b201b') => E(50,y,5,3.5,c) + S(`M50 ${y+3}v4M44 ${y+9}q6 4 12 0`, c, 1.6);
const pointEars = (c, inner) => P('M24 46L22 10L46 30ZM76 46L78 10L54 30Z', c) + P('M28 36L27 20L39 30ZM72 36L73 20L61 30Z', inner);
const roundEars = (c, inner, r = 11) => E(28,28,r,r,c) + E(72,28,r,r,c) + E(28,28,r/2,r/2,inner) + E(72,28,r/2,r/2,inner);
const head = (c, rx = 28, ry = 26) => E(50,53,rx,ry,c);
const muzzle = c => E(50,65,15,12,c);
const badgeSVG = (bg, txt, fg = '#fff') => `<rect width="100" height="100" fill="${bg}"/>` +
  `<circle cx="50" cy="48" r="34" fill="rgba(255,255,255,.18)" stroke="rgba(255,255,255,.55)" stroke-width="2"/>` +
  `<text x="50" y="60" font-size="38" text-anchor="middle" fill="${fg}">${txt}</text>`;

const OLD_SETS = [
  ['all', 'Tất cả'],
  ['tiere', 'Động vật'],
  ['kueche', 'Nhà bếp'],
  ['geschichte', 'Lịch sử Đức'],
  ['mythos', 'Huyền thoại'],
  ['weihnachten', 'Giáng sinh'],
  ['halloween', 'Halloween'],
  ['tet', 'Tết']
];

const SET_BG = {
  tiere: '#F7E7CE',
  kueche: '#E8F3FF',
  geschichte: '#EFE6D5',
  mythos: '#E9E0F7',
  weihnachten: '#E1F2E6',
  halloween: '#2B2038',
  tet: '#FFE4DF'
};

const ART = {
  // Động vật (cũ)
  fuchs: pointEars('#d96b27','#3a2419') + head('#e67e22') + P('M23 56Q40 58 50 72Q60 58 77 56Q70 80 50 80T23 56Z','#fff6e6') + eyes() + nose(66),
  igel: E(50,50,36,33,'#6e533c') + S('M17 45l-7-5M22 30l-6-8M35 20l-3-9M50 17v-10M65 20l3-9M78 30l6-8M83 45l7-5M16 60l-8 1M84 60l8 1','#6e533c',4) + E(50,60,22,21,'#e6cfaa') + eyes(56,9) + nose(66),
  eule: pointEars('#7a5b40','#a9845d') + head('#8b6a4a',30,30) + E(38,47,13,13,'#efe2c6') + E(62,47,13,13,'#efe2c6') + eyes(47,12,5) + P('M45 57L55 57L50 67Z','#f4b400') + S('M36 72l5 4 5-4 5 4 5-4 5 4 5-4','#efe2c6',2),
  hase: E(38,25,8,23,'#b59a7d') + E(62,25,8,23,'#b59a7d') + E(38,25,3.5,17,'#f2b3a4') + E(62,25,3.5,17,'#f2b3a4') + head('#c0a689',24,23) + muzzle('#fff6e8') + eyes(49) + nose(61,'#b84f48'),
  frosch: head('#4caf50',32,23) + E(33,32,12,12,'#4caf50') + E(67,32,12,12,'#4caf50') + E(33,31,7,7,'#fff') + E(67,31,7,7,'#fff') + eyes(31,17,3.6) + S('M30 58Q50 74 70 58','#1b5e20',2.5),
  katze: pointEars('#8d8a86','#f2a9a0') + head('#9b9894') + muzzle('#eee9e2') + eyes() + nose(61,'#c4605a') + S('M34 62L14 58M34 66L15 69M66 62L86 58M66 66L85 69','#4c4845',1),
  hund: head('#d9a468') + E(23,52,10,21,'#7c5434','transform="rotate(14 23 52)"') + E(77,52,10,21,'#7c5434','transform="rotate(-14 77 52)"') + muzzle('#fff2d2') + eyes() + nose(61),
  dachs: roundEars('#2f2c2a','#e8e4dd',9) + head('#eeeae3') + P('M31 30Q42 32 43 58L33 66Q24 46 31 30ZM69 30Q58 32 57 58L67 66Q76 46 69 30Z','#2f2c2a') + eyes(49,13) + nose(66),
  biber: roundEars('#6f4a30','#4a3020',8) + head('#8a5f3d') + muzzle('#c9a37a') + eyes(47) + nose(60) + P('M45 70h10v11H45z','#fff6e2') + S('M50 71v9','#c9bfae',1),
  schwein: pointEars('#f29a93','#d47d77') + head('#f8b0a8') + E(50,62,13,10,'#e68d86') + E(45,62,2.5,4,'#8d4f48') + E(55,62,2.5,4,'#8d4f48') + eyes(47),
  reh: E(20,38,8,17,'#a97648','transform="rotate(-55 20 38)"') + E(80,38,8,17,'#a97648','transform="rotate(55 80 38)"') + head('#c9854f',22,29) + muzzle('#fff0d4') + eyes(48,10,3.8) + nose(64) + dots([[42,32],[50,28],[58,32]],2,2,'#fff3d6'),
  eichhoernchen: E(78,52,15,34,'#c95f28','transform="rotate(16 78 52)"') + pointEars('#d9682d','#e6c29c') + head('#e6763a',25,24) + muzzle('#fff0d4') + eyes() + nose(62),
  schwan: E(52,73,32,17,'#ffffff') + S('M38 70C20 50 62 46 56 28C52 16 34 18 34 32','#ffffff',13) + P('M30 29L17 41L34 37Z','#e67e22') + eyes(29,0,2.4).replace(/cx="50"/g,'cx="37"') + S('M48 72Q64 62 78 70','#d3c9b8',2),
  storch: P('M30 100Q32 60 50 55Q68 60 70 100Z','#2f2c2a') + E(50,66,15,22,'#fff') + E(50,36,19,19,'#fff') + P('M46 40L54 40L52 86Z','#d9483a') + eyes(34,9,2.8),
  baer: roundEars('#6d4a31','#a8805c') + head('#7f583a',30,28) + muzzle('#c9a57d') + eyes(48) + nose(61),
  wolf: pointEars('#6d7075','#3c3e42') + head('#83868b') + P('M22 54Q40 56 50 46Q60 56 78 54L64 78Q50 84 36 78Z','#e2e0da') + eyes(49,12) + nose(66),
  luchs: pointEars('#c59a57','#f9e2ad') + S('M22 12L18 2M78 12L82 2','#2b201b',4) + P('M22 56L12 76L34 70ZM78 56L88 76L66 70Z','#d9bd92') + head('#d4aa66') + muzzle('#fff5e0') + eyes() + nose(62,'#8d4f48') + dots([[36,38],[64,38],[50,33],[30,50],[70,50]],2,2,'#6f5033'),
  adler: E(50,55,29,31,'#5f432d') + E(50,42,24,23,'#fff') + P('M42 49Q50 44 58 49Q61 68 50 76Q54 62 42 58Z','#f4b400') + eyes(40,11,3.4) + S('M32 32L45 36M68 32L55 36','#5f432d',2.5),
  einhorn: P('M50 2L44 30H56Z','#f4b400') + pointEars('#fff','#f2b7d6') + P('M30 28Q12 50 24 82Q34 66 30 54Q42 34 52 30Z','#a982e8') + head('#fff',23,28) + muzzle('#f3e8ee') + eyes(50,10) + E(45,67,2,2.5,'#8d6f6a') + E(55,67,2,2.5,'#8d6f6a'),
  drache: P('M26 40L12 12L40 30ZM74 40L88 12L60 30Z','#f4b400') + P('M22 52L4 42L14 66L26 66ZM78 52L96 42L86 66L74 66Z','#2E8B57') + head('#3cb371',27,27) + muzzle('#98e6b4') + eyes(46,12,4) + E(44,63,2,3,'#1b4332') + E(56,63,2,3,'#1b4332') + P('M40 72l4 7 4-6ZM60 72l-4 7-4-6Z','#fff6e2') + P('M45 27l5-12 5 12Z','#f4b400'),

  // Đồ vật nhà bếp
  kochtopf: badgeSVG('#3B82F6', '🍲'),
  pfanne: badgeSVG('#2563EB', '🍳'),
  messer: badgeSVG('#1D4ED8', '🔪'),
  schneidebrett: badgeSVG('#60A5FA', '🪵'),
  schneebesen: badgeSVG('#0EA5E9', '🥄'),
  nudelhoelz: badgeSVG('#0284C7', '🥖'),

  // Nhân vật lịch sử Đức
  goethe: badgeSVG('#8B5E34', '✒️'),
  beethoven: badgeSVG('#6D28D9', '🎵'),
  einstein: badgeSVG('#4F46E5', '⚛️'),
  gutenberg: badgeSVG('#92400E', '📜'),
  bismarck: badgeSVG('#334155', '🏛️'),

  // Động vật huyền thoại
  phoenix: badgeSVG('#EA580C', '🔥'),
  greif: badgeSVG('#B45309', '🦅'),
  pegasus: badgeSVG('#7C3AED', '🪽'),
  meerjungfrau: badgeSVG('#0891B2', '🧜'),
  wolpertinger: badgeSVG('#65A30D', '🦌'),

  // Giáng sinh
  weihnachtsbaum: badgeSVG('#15803D', '🎄'),
  weihnachtsmann: badgeSVG('#B91C1C', '🎅'),
  schneemann: badgeSVG('#0EA5E9', '⛄'),
  rentier: badgeSVG('#9A3412', '🦌'),

  // Halloween
  kuerbis: badgeSVG('#EA580C', '🎃'),
  gespenst: badgeSVG('#4C1D95', '👻'),
  fledermaus: badgeSVG('#1F2937', '🦇'),
  hexe: badgeSVG('#6B21A8', '🧙‍♀️'),

  // Tết
  aprikosenbluete: badgeSVG('#DC2626', '🌼'),
  banhchung: badgeSVG('#16A34A', '🟩'),
  gluecksumschlag: badgeSVG('#B91C1C', '🧧'),
  laterne: badgeSVG('#D97706', '🏮')
};

const OLD_CARDS = [
  // Động vật (20)
  ['fuchs','der Fuchs','Cáo','common','tiere'], ['igel','der Igel','Nhím','common','tiere'],
  ['hase','der Hase','Thỏ rừng','common','tiere'], ['frosch','der Frosch','Ếch','common','tiere'],
  ['katze','die Katze','Mèo','common','tiere'], ['hund','der Hund','Chó','common','tiere'],
  ['schwein','das Schwein','Heo','common','tiere'], ['dachs','der Dachs','Lửng','common','tiere'],
  ['biber','der Biber','Hải ly','common','tiere'], ['eichhoernchen','das Eichhörnchen','Sóc','common','tiere'],
  ['eule','die Eule','Cú mèo','rare','tiere'], ['reh','das Reh','Hoẵng','rare','tiere'],
  ['schwan','der Schwan','Thiên nga','rare','tiere'], ['storch','der Storch','Cò','rare','tiere'],
  ['baer','der Bär','Gấu','rare','tiere'], ['wolf','der Wolf','Sói','rare','tiere'],
  ['luchs','der Luchs','Linh miêu','rare','tiere'], ['adler','der Adler','Đại bàng','holo','tiere'],
  ['einhorn','das Einhorn','Kỳ lân','holo','tiere'], ['drache','der Drache','Rồng','holo','tiere'],

  // Đồ vật nhà bếp (6)
  ['kochtopf','der Kochtopf','Cái nồi','common','kueche'],
  ['pfanne','die Pfanne','Cái chảo','common','kueche'],
  ['messer','das Messer','Con dao','common','kueche'],
  ['schneidebrett','das Schneidebrett','Cái thớt','common','kueche'],
  ['schneebesen','der Schneebesen','Phới lồng','rare','kueche'],
  ['nudelhoelz','das Nudelholz','Cây cán bột','rare','kueche'],

  // Nhân vật lịch sử Đức (5)
  ['goethe','Johann Wolfgang von Goethe','Đại văn hào Đức','rare','geschichte'],
  ['beethoven','Ludwig van Beethoven','Nhà soạn nhạc','rare','geschichte'],
  ['einstein','Albert Einstein','Nhà vật lý','holo','geschichte'],
  ['gutenberg','Johannes Gutenberg','Ông tổ ngành in','rare','geschichte'],
  ['bismarck','Otto von Bismarck','Thủ tướng sắt','common','geschichte'],

  // Động vật huyền thoại (5)
  ['phoenix','der Phönix','Phượng hoàng','holo','mythos'],
  ['greif','der Greif','Điểu sư (Griffin)','holo','mythos'],
  ['pegasus','der Pegasus','Ngựa có cánh','rare','mythos'],
  ['meerjungfrau','die Meerjungfrau','Nàng tiên cá','rare','mythos'],
  ['wolpertinger','der Wolpertinger','Thú truyền thuyết Bavaria','common','mythos'],

  // Giáng sinh (4)
  ['weihnachtsbaum','der Weihnachtsbaum','Cây thông Noel','common','weihnachten'],
  ['weihnachtsmann','der Weihnachtsmann','Ông già Noel','rare','weihnachten'],
  ['schneemann','der Schneemann','Người tuyết','common','weihnachten'],
  ['rentier','das Rentier','Tuần lộc','rare','weihnachten'],

  // Halloween (4)
  ['kuerbis','der Kürbis','Bí ngô Halloween','common','halloween'],
  ['gespenst','das Gespenst','Con ma','common','halloween'],
  ['fledermaus','die Fledermaus','Con dơi','rare','halloween'],
  ['hexe','die Hexe','Phù thủy','rare','halloween'],

  // Tết (4)
  ['aprikosenbluete','die Aprikosenblüte','Hoa mai vàng','rare','tet'],
  ['banhchung','der Banh Chung','Bánh chưng','common','tet'],
  ['gluecksumschlag','der Glücksumschlag','Bao lì xì','holo','tet'],
  ['laterne','die Laterne','Đèn lồng Tết','common','tet']
].map(([id, de, vi, rarity, set]) => ({ id, de, vi, rarity, set }));


/* Gộp bộ thẻ cũ vào hệ độ hiếm của bản mới */
const EPIC = ['adler','einstein','phoenix','greif'];
CARD_SETS.push(...OLD_SETS.slice(1));
CARD_LIST.push(...OLD_CARDS.map(c => ({ ...c, rarity: c.rarity !== 'holo' ? c.rarity : EPIC.includes(c.id) ? 'epic' : 'legendary' })));

/* ---------- Xe & nhà ---------- */
const box = (x,y,wd,h,f,rx=1) => `<rect x="${x}" y="${y}" width="${wd}" height="${h}" rx="${rx}" fill="${f}"/>`;
const wheel = x => E(x,55,11,11,'#17202b') + E(x,55,7,7,'#c9d2dc') + S(`M${x} 49V61M${x-6} 55H${x+6}M${x-4} 51L${x+4} 59M${x+4} 51L${x-4} 59`,'#6b7786',1.2) + E(x,55,2,2,'#17202b');
const road = E(60,65,54,4,'#000','opacity=".14"');
const win = (x,y) => box(x,y,7,10,'#FFE7A3',3) + S(`M${x+3.5} ${y}V${y+10}`,'#8a6a3a',1);
const LUX = {
  p911: road + P('M7 54Q6 43 20 40L38 36Q52 19 70 20Q86 22 100 36Q114 39 114 50L111 55H9Z','#c0262d') + P('M43 36Q54 24 65 24V36ZM69 24Q82 25 91 36H69Z','#cfe8fa') + S('M13 45Q55 39 108 43','#f08a86',1.6) + S('M67 38V52','#8d171d',1) + E(13,45,4,3,'#fff3b0') + box(107,43,7,3,'#ff6b5e') + wheel(30) + wheel(91),
  ptaycan: road + P('M5 53Q7 44 24 41L42 35Q56 23 76 24Q94 26 108 39Q116 42 115 51L111 55H9Z','#1e5f99') + P('M47 35Q58 27 70 27V35ZM74 27Q88 28 98 37L74 36Z','#d8efff') + S('M10 47Q55 40 110 45','#8cc7f0',1.6) + S('M72 38V52','#123c63',1) + box(8,45,9,2.5,'#fff') + box(101,42,14,2.5,'#ff5a5a') + wheel(30) + wheel(91),
  villa: E(60,64,56,6,'#8fbf7a') + box(22,32,56,32,'#f6e7cc') + box(78,42,26,22,'#ead6b3') + P('M17 34L50 12L83 34Z','#b4483a') + P('M75 43L92 30L108 43Z','#9c3b30') + box(64,15,7,12,'#8a5a44') + box(44,46,12,18,'#7a4a2c',5) + win(29,39) + win(64,39) + win(29,52) + win(64,52) + win(87,47) + E(12,54,8,11,'#3f7f4c') + E(112,55,7,10,'#4f9460'),
  castle: E(60,65,58,7,'#8fbf7a') + box(30,34,60,30,'#e9e2d3') + [30,42,54,66,78].map(x=>box(x,29,8,7,'#e9e2d3')).join('') + box(12,26,20,38,'#d9d0bd') + box(88,26,20,38,'#d9d0bd') + box(50,14,20,26,'#f3eee2') + P('M9 27L22 6L35 27ZM85 27L98 6L111 27ZM47 15L60 0L73 15Z','#2f5f8f') + S('M22 6V1M98 6V1','#5a4030',1) + P('M22 1L31 3L22 5ZM98 1L107 3L98 5Z','#c0262d') + P('M51 64V52Q60 40 69 52V64Z','#6b4128') + win(18,36) + win(95,36) + win(56.5,22) + win(38,42) + win(75,42)
};
const luxArt = id => svg('0 0 120 72', LUX[id]);

/* ---------- Hình riêng cho từng thẻ ---------- */
const C = (x,y,r,f) => E(x,y,r,r,f);
const bust = (coat, hair, style, extra='') => P('M18 100Q20 70 50 68Q80 70 82 100Z',coat) + P('M42 70L50 86L58 70Z','#fff') +
  (style==='wild' ? [[28,34],[34,22],[48,17],[63,20],[72,33],[75,45],[25,46]].map(([x,y])=>C(x,y,10,hair)).join('') : E(50,40,25,25,hair)) +
  E(50,47,18,22,'#efc9a8') + P('M31 40Q34 20 52 23Q68 25 69 40Q55 29 31 40Z',style==='bald'?'#efc9a8':hair) + C(43,45,2,'#33261f') + C(57,45,2,'#33261f') + S('M44 60Q50 63 56 60','#9b4f45',2) + extra;
const flower = (x,y,r,f) => [0,72,144,216,288].map(a=>E(x,y-r,r*.7,r,f,`transform="rotate(${a} ${x} ${y})"`)).join('') + C(x,y,r*.55,'#c0262d');
const wings = (f) => P('M42 52Q12 14 6 26Q10 34 16 36Q8 40 14 48Q20 48 24 50Q20 58 42 62Z',f) + P('M58 52Q88 14 94 26Q90 34 84 36Q92 40 86 48Q80 48 76 50Q80 58 58 62Z',f);
Object.assign(ART, {
  kochtopf: box(22,42,56,38,'#8c99a8',8) + box(18,36,64,9,'#5d6b7a',4) + box(44,28,12,8,'#2f3a46',3) + box(10,50,14,7,'#2f3a46',3) + box(76,50,14,7,'#2f3a46',3) + S('M38 24q-6-7 0-14M62 24q6-7 0-14','#9aa9b8',3),
  pfanne: E(40,56,32,27,'#2f3a46') + E(40,54,25,20,'#56657a') + P('M66 44L94 24L98 32L71 53Z','#7a4a2c') + E(36,54,13,10,'#fff') + C(37,53,5,'#f4b400'),
  messer: P('M14 72L68 14Q82 22 72 42L32 80Z','#cfd8e2') + S('M24 70L68 24','#fff',3) + P('M14 72L32 80L20 94Q10 92 6 84Z','#6b3f25') + C(17,82,2,'#e7c15a'),
  schneidebrett: box(14,24,62,58,'#c99355',9) + box(74,44,18,18,'#c99355',7) + C(84,53,4,'#fff4e0') + S('M24 38H64M22 52H56M28 66H66','#a8743c',2) + C(40,58,9,'#c0392b') + S('M40 49l3-6','#2E8B57',3),
  schneebesen: S('M62 38Q20 34 14 86Q66 80 62 38M62 38Q34 48 14 86M62 38Q52 68 14 86','#7d8b9a',3) + S('M62 38L86 14','#c0262d',11),
  nudelhoelz: `<g transform="rotate(-25 50 50)">${box(2,44,96,12,'#8a5a32',6)}${box(20,34,60,32,'#dca96a',10)}${S('M28 43H70M32 57H66','#b9844a',2)}</g>`,
  goethe: bust('#4a5d4a','#8d7f72','short',C(30,56,6,'#8d7f72')+C(70,56,6,'#8d7f72')+S('M72 96L92 62','#fff',5)),
  beethoven: bust('#2f2a3a','#6d625c','wild',P('M40 68L50 78L60 68L56 90H44Z','#c0262d')),
  einstein: bust('#6b5a48','#e9e9ee','wild',P('M39 57Q50 50 61 57Q50 62 39 57Z','#d5d5dc')),
  gutenberg: bust('#6b3b2a','#5a4a3a','short',P('M27 34Q30 10 56 14Q76 18 73 34Z','#3b2a20')+P('M36 56Q40 82 45 70Q50 84 55 70Q60 82 64 56Q50 68 36 56Z','#8a7a68')),
  bismarck: bust('#1f2d44','#cfcfd4','bald',P('M35 58Q50 48 65 58Q50 60 35 58Z','#e4e4e8')+S('M22 84L34 78M78 84L66 78','#e7c15a',5)),
  phoenix: wings('#f4a020') + P('M50 96Q28 80 40 66L50 76L60 66Q72 80 50 96Z','#e8452c') + E(50,54,13,18,'#e8452c') + C(50,32,11,'#f4a020') + P('M50 22Q42 8 52 4Q50 12 60 8Q58 18 50 22Z','#e8452c') + P('M57 32L68 36L57 40Z','#ffd34d') + C(53,30,2,'#33140a'),
  greif: wings('#8a6238') + E(50,70,19,20,'#d9a441') + S('M68 80Q92 82 86 60','#d9a441',5) + C(50,38,16,'#fff4e0') + P('M36 28L32 12L46 24ZM64 28L68 12L54 24Z','#8a6238') + eyes(36,7,3) + P('M42 43Q50 38 58 43Q58 56 48 58Q52 50 42 43Z','#f4a020') + S('M40 88v8M60 88v8','#8a6238',7),
  pegasus: wings('#c9b6f2') + E(46,70,22,14,'#fff') + S('M34 78v18M58 78v18','#fff',7) + S('M62 68L72 40','#fff',15) + E(78,36,13,9,'#fff','transform="rotate(25 78 36)"') + P('M68 30L68 16L77 29Z','#fff') + S('M64 34Q54 46 56 62M24 68Q10 74 14 92','#8b6fd6',7) + C(77,34,2,'#2b201b'),
  meerjungfrau: P('M40 56Q30 82 56 86Q70 86 78 74L94 84Q92 70 96 60L78 68Q66 76 56 68Q56 62 60 56Z','#1f9e8f') + P('M28 34Q28 8 50 8T72 34L78 62H22Z','#c0562d') + P('M40 40H60L60 58H40Z','#efc9a8') + E(50,30,13,15,'#efc9a8') + P('M37 28Q42 12 63 26Q48 22 37 28Z','#c0562d') + C(45,31,1.8,'#33261f') + C(55,31,1.8,'#33261f') + S('M46 38q4 3 8 0','#9b4f45',1.5) + C(45,51,6,'#8b6fd6') + C(55,51,6,'#8b6fd6'),
  wolpertinger: wings('#b8865a') + E(50,70,20,21,'#a97648') + E(40,24,6,18,'#a97648') + E(60,24,6,18,'#a97648') + C(50,48,19,'#c9955f') + S('M42 32L30 14M34 22L24 22M58 32L70 14M66 22L76 22','#6b4a2a',3) + eyes(46,8) + nose(54) + box(46,64,8,8,'#fff'),
  weihnachtsbaum: box(44,78,12,16,'#7a4a2c') + P('M50 34L84 80H16ZM50 22L76 58H24ZM50 12L68 40H32Z','#1f7a45') + P('M50 2L53 10L61 10L55 15L57 23L50 18L43 23L45 15L39 10L47 10Z','#f4b400') + [[40,42,'#c0262d'],[60,54,'#f4b400'],[36,68,'#3b82f6'],[65,72,'#c0262d'],[50,64,'#fff']].map(([x,y,f])=>C(x,y,4,f)).join(''),
  weihnachtsmann: E(50,54,24,24,'#f2c6a0') + P('M24 56Q22 94 50 98Q78 94 76 56Q62 72 50 62Q38 72 24 56Z','#fff') + P('M24 40Q34 2 66 14Q84 22 84 46L74 40Z','#c0262d') + box(22,34,56,11,'#fff',5) + C(84,48,7,'#fff') + eyes(52,9) + C(50,60,5,'#e58a7a'),
  schneemann: C(50,74,24,'#fff') + C(50,38,17,'#fff') + box(34,8,32,18,'#2f3a46',2) + box(27,23,46,5,'#2f3a46',2) + P('M34 50H66L64 58H36ZM60 56L68 76L60 78L54 58Z','#c0262d') + eyes(34,6) + P('M50 40L70 44L50 46Z','#f4811f') + C(50,66,3,'#2f3a46') + C(50,80,3,'#2f3a46') + S('M28 68L8 52M72 68L92 52','#7a4a2c',3),
  rentier: S('M36 34L22 8M29 21L12 20M64 34L78 8M71 21L88 20','#6b4a2a',5) + E(24,44,11,7,'#a97648') + E(76,44,11,7,'#a97648') + E(50,56,23,29,'#a97648') + E(50,72,16,13,'#e6c9a0') + eyes(48,10) + C(50,70,7,'#d92c2c'),
  kuerbis: E(50,60,38,30,'#e8761c') + E(50,60,22,31,'#f28c28') + S('M50 30Q48 16 60 12','#3f7f4c',7) + P('M28 50L42 52L35 40ZM72 50L58 52L65 40Z','#3a1d08') + P('M26 66L38 70L44 66L50 72L56 66L62 70L74 66Q64 86 50 84Q36 86 26 66Z','#3a1d08'),
  gespenst: P('M22 90V44Q22 10 50 10T78 44V90L69 82L60 90L50 82L40 90L31 82Z','#f4f2fb') + E(40,42,5,8,'#2b2038') + E(60,42,5,8,'#2b2038') + E(50,60,6,8,'#2b2038'),
  fledermaus: C(78,20,11,'#f8e08e') + P('M44 46Q24 20 4 34Q12 40 10 56Q20 48 26 60Q32 52 44 66ZM56 46Q76 20 96 34Q88 40 90 56Q80 48 74 60Q68 52 56 66Z','#8b6fd6') + E(50,56,11,17,'#b39ae8') + P('M41 40L40 22L49 34ZM59 40L60 22L51 34Z','#b39ae8') + eyes(49,5,2.5),
  hexe: E(50,58,19,21,'#9ccc6a') + P('M31 48Q18 70 24 88L36 70ZM69 48Q82 70 76 88L64 70Z','#e8761c') + P('M30 40L52 2L60 18L70 40Z','#4a2a6b') + E(50,40,38,7,'#6b3f99') + box(36,31,28,6,'#f4b400') + eyes(53,8) + S('M50 56q6 8-1 10M42 72q8 6 16 0','#3f5f2a',2),
  aprikosenbluete: S('M8 90Q40 72 52 48Q62 30 90 16M46 58Q66 60 82 74','#7a4a2c',5) + flower(36,50,11,'#ffd21f') + flower(68,30,10,'#ffd21f') + flower(72,68,12,'#ffd21f') + C(50,26,5,'#ffd21f') + C(20,76,5,'#ffd21f'),
  banhchung: P('M14 34L50 18L86 34L50 50Z','#5a9e45') + P('M14 34L50 50V86L14 68Z','#3f7f35') + P('M86 34L50 50V86L86 68Z','#2f6a2a') + S('M32 26L68 42V78M68 26L32 42V78M14 51L50 68L86 51','#e8d9a0',3),
  gluecksumschlag: `<g transform="rotate(-8 50 50)">${box(27,10,46,80,'#c0262d',5)}${P('M27 12H73L50 36Z','#e0434a')}${C(50,54,15,'#f4c542')}${S('M50 45V63M42 50H58M43 59H57','#a3161c',3)}</g>`,
  laterne: S('M50 2V16','#7a4a2c',3) + box(34,14,32,9,'#f4b400',3) + E(50,48,31,27,'#d92c2c') + S('M50 22V74M36 25Q22 48 36 71M64 25Q78 48 64 71','#f4b400',2.5) + box(34,72,32,9,'#f4b400',3) + S('M42 82v14M50 82v16M58 82v14','#f4b400',3)
});

function cardArt(id) {
  if (id === 'c_kaffee') return cupSVG(BY_ID.kaffee);
  if (id === 'c_boba') return cupSVG(BY_ID.milchtee_klassik, ['boba']);
  const card = CARD_LIST.find(x => x.id === id);
  if (ART[id]) return svg('0 0 100 100', `<rect width="100" height="100" fill="${SET_BG[card.set]}"/>${ART[id]}`);
  const shape = { c_brezel:BAKE.brezel, c_broetchen:BAKE.broetchen, c_torte:BAKE.schwarzwaelder, c_porsche:'<g transform="scale(.82)">' + LUX.p911 + '</g>' }[id] || '';
  return svg('0 0 100 100', '<rect width="100" height="100" fill="#F7E7CE"/><g transform="translate(0 12)">' + shape + '</g>');
}
function ovenSVG(baking) {
  return svg('0 0 80 48', `<rect x="6" y="2" width="68" height="44" rx="7" fill="#103B66"/><rect x="14" y="14" width="52" height="25" rx="4" fill="${baking ? '#F4B400' : '#FCEFD8'}"/>` + E(20,8,2,2,'#FFF8EE') + E(28,8,2,2,'#FFF8EE'));
}

// 冬季員工旅遊：北海道 7 日遊。日期判斷、北海道限定飲料、伴手禮、行程資料與像素圖
'use strict';
// 冬季第 1 天公告、第 5 天（週五）早上報名、第 8–14 天（週一到週日）是旅遊週；隔天（春季第 1 天）回來上班
const TRIP_SD = 8, TRIP_SIGN = 5, TRIP_PAY = 60, STAY_PAY = 30, TRIP_BONUS = 200;   // TRIP_BONUS：報名參加時發的旅遊津貼
const seasonIdx = n => Math.floor((n - 1) / SEASON_LEN) % SEASONS.length;   // 0 春 1 夏 2 秋 3 冬
const tripCycle = n => Math.floor((n - 1) / (SEASON_LEN * SEASONS.length));   // 第幾年（每 56 天一輪，每年冬天辦一次）
const tripWeek = n => seasonIdx(n) === 3 && seasonDay(n) >= TRIP_SD;
const tripDecided = n => !!(run.trip && run.trip.c === tripCycle(n));       // 今年報名過了沒（參加或不參加都算）
const joined = n => tripDecided(n) && run.trip.join;
const tripDay = n => tripWeek(n) && joined(n) ? seasonDay(n) - TRIP_SD : -1;   // 旅遊第幾天（0–6），沒去就是 -1
const stayWeek = n => tripWeek(n) && !joined(n);                              // 沒報名：留守週（經理也去了）
const signupDay = n => seasonIdx(n) === 3 && seasonDay(n) === TRIP_SIGN;
const tripNotice = n => seasonIdx(n) === 3 && seasonDay(n) < TRIP_SIGN && !tripDecided(n);
// 旅遊週隔天（春季第 1 天）：有去的收假症候群，沒去的收到同事的伴手禮
const backDay = n => n > 1 && seasonIdx(n) === 0 && seasonDay(n) === 1 && !!run.trip && run.trip.c === tripCycle(n - 1);

// 北海道天氣：取代冬季的天氣表
const HK_WX = { sun:30, snow:50, bliz:20 };
function rollHK() { let r = Math.random() * 100; for (const k in HK_WX) if ((r -= HK_WX[k]) < 0) return k; return 'snow'; }
WX.snow = ['..www....','.wwwww...','wwwwwwww.','wwwwwwwww','.wwwwwww.','.........','.w..w..w.','...w..w..','w.....w..'];
WX.bliz = ['ggggggggg','gggggggg.','.........','w.w.w.w.w','.w.w.w.w.','w.w.w.w.w','.w.w.w.w.','w.w.w.w.w','.w.w.w.w.'];
WN.snow = '下雪'; WN.bliz = '暴風雪';

const PT = { ...PM, w:C.r, b:C.w, n:C.nv };   // 旅遊穿搭：紅色羽絨外套、白圍巾

// 北海道限定飲料（不算在 23 種裡，不影響結局）：id, 名稱, 價格, 療癒, 杯型, 液體色, 點綴色, 配料, 在哪裡喝得到, 說明
const HK = [
  ['hk1', '北海道鮮乳', 60, 15, 'bottle', C.w, C.lb, '', '札幌（雪祭、拉麵）・小樽甜點坊', '牧場直送的鮮乳，濃到杯壁掛著一層奶。'],
  ['hk2', '夕張哈密瓜蘇打', 90, 20, 'glass', C.lg, C.r, 'cream', '札幌狸小路・小樽甜點坊', '翠綠的哈密瓜汽水，上面浮著一球香草冰淇淋。'],
  ['hk3', '瓜拿納汽水', 0, 10, 'can', C.o, C.w, '', '出發日的飛機上', '北海道人從小喝到大的在地汽水，像可樂又不太像。'],
  ['hk4', '小樽玻璃杯熱可可', 80, 25, 'paper', '#6b4a3a', '', '', '小樽玻璃館', '裝在手工玻璃杯裡的熱可可，捧著手就暖了。'],
  ['hk5', '企鵝藍氣泡飲', 0, 20, 'glass', C.lb, '', '', '旭川・企鵝散步', '動物園限定的藍色汽水，杯子上印著排隊散步的企鵝。'],
  ['hk6', '雪地熱奶茶', 0, 20, 'paper', '#c08a5e', '', '', '二世谷（滑雪、打桌球）', '滑雪滑到全身凍僵之後的那一杯。'],
  ['hk7', '溫泉咖啡牛奶', 0, 25, 'bottle', '#c8a27a', C.br, '', '登別溫泉', '泡完溫泉手叉腰，一口氣喝完是規矩。'],
  ['hk8', '哈斯卡普果汁', 90, 20, 'bottle', C.pu, C.pa, '', '回程的新千歲機場', '北海道才有的紫色莓果，酸酸甜甜。'],
].map(([id, n, p, h, cup, liq, acc, top, where, d]) => ({ id, n, p, h, cup, liq, acc, top, where, d }));
// 伴手禮：回程在機場買，或沒參加時同事回來送一份。每種收藏一次
const SOUV = [
  ['sv1', '白巧克力夾心餅', 150, 'box', C.w, C.lb, '雪白的鐵盒裡，是夾著白巧克力的薄餅乾。'],
  ['sv2', '奶油葡萄夾心餅', 180, 'box', C.r, C.w, '蘭姆葡萄和奶油夾在兩片餅乾中間。'],
  ['sv3', '北海道薯條餅乾', 120, 'bag', C.y, C.r, '三根一小包，酥脆到停不下來。'],
  ['sv4', '哈密瓜果凍', 100, 'jelly', C.lg, C.o, '整顆哈密瓜形狀的果凍，切開是橘色的果肉。'],
  ['sv6', '木雕鮭魚熊', 350, 'bear', C.br, C.pa, '叼著鮭魚的木雕熊，放在辦公桌上鎮宅。'],
].map(([id, n, p, kind, c1, c2, d]) => ({ id, n, p, kind, c1, c2, d }));
// 音樂盒：小樽運河自由行時在音樂盒堂買（機場不賣、同事不送），和伴手禮一樣記在 save.sv；tune 是試聽的旋律
const MBOX = [
  ['mb1', '木紋音樂盒', 400, 'music', C.br, C.y, '老師傅手工雕的木盒，旋律溫柔又緩慢。', [1047, 1319, 1568, 1319, 1175, 1568, 2093]],
  ['mb2', '玻璃旋轉木馬', 500, 'carousel', C.lb, C.w, '小木馬繞著圈轉，燈光映在玻璃上閃閃發亮。', [1568, 1319, 1047, 1319, 1568, 1568, 1568]],
  ['mb3', '雪花水晶球', 300, 'globe', C.r, C.w, '搖一搖，雪花落在小小的運河街景上。', [1319, 1175, 1047, 1175, 1319, 1319, 1319, 1175, 1175, 1319, 1047]],
].map(([id, n, p, kind, c1, c2, d, tune]) => ({ id, n, p, kind, c1, c2, d, tune }));
const playTune = m => m.tune.forEach((f, i) => tone(f, .25, 'triangle', .3, i * .18));   // 音樂盒試聽
const SV_ALL = [...SOUV, ...MBOX];   // 圖鑑北海道分頁的下排：伴手禮＋音樂盒
const SV_MAX = 2;   // 機場伴手禮店一次最多買幾個
const HK_TOTAL = HK.length + SV_ALL.length;
const hkCount = () => HK.filter(d => save.hk[d.id]).length + SV_ALL.filter(s => save.sv[s.id]).length;
const hkOf = id => HK.find(d => d.id === id), svOf = id => SV_ALL.find(s => s.id === (id === 'sv5' ? 'mb1' : id));   // sv5：舊存檔的小樽音樂盒

// 伴手禮像素圖：12 × 16（和飲料同大小），sil 為真時畫成剪影
function drawSouv(s, x, y, k = 1, sil = false) { icon(s, x, y, k, sil, P => paintSouv(s, P)); }
function paintSouv(s, P) {
  const a = s.c1, b = s.c2;
  if (s.kind === 'box') { P(1, 5, 10, 10, a); P(1, 5, 10, 2, b); P(3, 9, 6, 3, b); P(4, 10, 4, 1, a); P(1, 14, 10, 1, C.gy); P(5, 3, 2, 2, C.r); P(4, 2, 1, 1, C.r); P(7, 2, 1, 1, C.r); }
  if (s.kind === 'bag') { P(2, 2, 8, 13, a); P(2, 2, 8, 1, C.w); P(2, 14, 8, 1, C.w); P(3, 7, 6, 4, b); for (const c of [4, 6, 8]) P(c - 1, 4, 1, 4, '#ffe2a0'); }
  if (s.kind === 'jelly') { P(5, 3, 2, 2, C.gr); P(3, 5, 6, 1, a); P(2, 6, 8, 7, a); P(3, 13, 6, 1, a); for (const [c, r] of [[3, 8], [6, 7], [8, 10], [4, 11], [6, 12]]) P(c, r, 1, 1, C.gr); P(3, 6, 1, 3, 'rgba(255,255,255,.4)'); P(1, 14, 10, 1, b); }
  if (s.kind === 'music') { P(1, 4, 10, 2, a); P(1, 9, 10, 6, a); P(2, 10, 8, 2, b); P(2, 6, 1, 3, a); P(9, 6, 1, 3, a); P(5, 12, 2, 2, C.y); P(9, 0, 1, 3, C.w); P(8, 2, 1, 1, C.w); P(3, 1, 1, 2, C.w); }
  if (s.kind === 'carousel') { P(5, 0, 2, 1, C.y); P(3, 1, 6, 1, a); P(2, 2, 8, 1, a); P(1, 3, 10, 2, a); P(3, 3, 2, 2, b); P(7, 3, 2, 2, b); P(2, 5, 1, 6, C.y); P(9, 5, 1, 6, C.y); P(4, 7, 4, 3, C.w); P(7, 6, 2, 2, C.w); P(8, 6, 1, 1, C.k); P(4, 10, 1, 1, C.w); P(7, 10, 1, 1, C.w); P(5, 5, 1, 2, C.y); P(1, 11, 10, 2, a); P(0, 13, 12, 2, C.br); }
  if (s.kind === 'globe') { P(3, 1, 6, 1, C.lb); P(2, 2, 8, 1, C.lb); P(1, 3, 10, 7, C.lb); P(2, 10, 8, 1, C.lb); P(5, 7, 3, 3, b); P(5, 6, 3, 1, C.r); P(2, 9, 8, 1, C.w); for (const [c, r] of [[3, 4], [7, 3], [9, 5], [2, 6], [6, 5]]) P(c, r, 1, 1, C.w); P(2, 3, 1, 2, 'rgba(255,255,255,.6)'); P(2, 11, 8, 3, a); P(3, 12, 6, 1, C.y); P(1, 14, 10, 1, C.br); }
  if (s.kind === 'bear') { P(3, 3, 6, 5, a); P(3, 2, 1, 1, a); P(8, 2, 1, 1, a); P(2, 7, 8, 8, a); P(4, 5, 1, 1, C.k); P(7, 5, 1, 1, C.k); P(5, 6, 2, 1, C.k); P(0, 8, 6, 2, b); P(0, 7, 1, 1, b); P(1, 8, 1, 1, C.k); P(2, 14, 8, 1, '#4a2e1a'); }
}

// 行程：每天選一個（團體行程只有一個）。steps 依序進行：
// view 看一段動畫（heal 減壓、lg 結算明細）｜drink 喝一杯北海道限定飲料（費用含在行程裡）｜otaru 小樽集合｜ski 滑雪｜party 宴會｜shop 機場伴手禮店
const TRIP_DAYS = [
  { loc:'出發日', line:'經理：「護照都帶了吧？」' },
  { loc:'札幌', line:'飯店早餐的鮭魚卵可以吃到飽！' },
  { loc:'小樽', line:'經理：「兩點半前回遊覽車集合喔！」' },
  { loc:'旭川', line:'零下十度，鼻子快凍掉了。' },
  { loc:'二世谷', line:'聽說今天的雪是粉雪！' },
  { loc:'登別溫泉', line:'晚上有公司宴會…經理要致詞。' },
  { loc:'回程', line:'行李箱快塞不下伴手禮了。' },
];
const REST = { id:'rest', n:'在旅館休息', cost:0, pv:'rest', info:'壓力 -10・有驚喜？', desc:'窩在暖桌裡吃橘子，也許會發生什麼事？', steps:[{ k:'view', vis:'rest', heal:10, lg:'在旅館耍廢', cap:'在旅館耍廢中…' }] };
// 在旅館休息的隨機驚喜（見 trip.js 的 restSurprise）：w 抽中權重，bliz 只在暴風雪天出現，heal 額外減壓（負的是加壓）
const REST_EV = [
  { id:'gift', w:20, cap:'同事：「看你沒來，幫你帶了一杯！」' },
  { id:'vend', w:20, cap:'走廊的販賣機多掉了一瓶出來！' },
  { id:'nap', w:20, heal:15, lg:'暖桌午睡做了好夢', cap:'在暖桌裡睡著了…做了個好夢' },
  { id:'boss', w:15, heal:-5, lg:'在旅館撞見經理', cap:'經理也在旅館偷懶…兩個人都很尷尬', cap2:'經理：「我、我只是在等電話。」' },
  { id:'gacha', w:15, cap:'' },
  { id:'none', w:10, cap:'在旅館耍廢中…' },
  { id:'dark', w:25, bliz:true, heal:10, lg:'停電點蠟燭夜聊', cap:'暴風雪停電！大家擠在大廳點蠟燭' },
];
const REST_GIFT = { 1:'hk2', 3:'hk5', 4:'hk6' };   // 同事帶回來的：當天錯過的行程飲料（札幌狸小路、旭川企鵝、二世谷）
const GACHA_COST = 20, GACHA = [0, 0, 10, 20, 30, 50, 80];   // 扭蛋機：轉一次的錢、各獎項（等機率）
const GOSSIP = ['同事：「聽說經理年輕時是滑雪校隊…」', '同事：「明年員工旅遊好像要去沖繩！」', '同事：「會計部的小林在跟業務部的誰交往喔。」', '同事：「經理昨晚唱卡拉 OK 唱到破音。」'];
function rollRest() {
  const list = REST_EV.filter(e => (!e.bliz || day.weather === 'bliz') && (e.id !== 'gacha' || run.money >= GACHA_COST));
  let r = Math.random() * list.reduce((s, e) => s + e.w, 0);
  const ev = { ...(list.find(e => (r -= e.w) < 0) || list[list.length - 1]) };
  if (ev.id === 'gift') { ev.d = REST_GIFT[day.trip] || 'hk1'; ev.cap2 = `收到「${hkOf(ev.d).n}」`; }
  if (ev.id === 'vend') { ev.d = pick(['hk1', 'hk3']); ev.cap2 = `掉出來的是「${hkOf(ev.d).n}」`; }
  if (ev.id === 'gacha') { ev.win = pick(GACHA); ev.cap = `大廳的扭蛋機，花 ${money(GACHA_COST)} 轉一次…`; ev.cap2 = ev.win ? `轉出 ${money(ev.win)}！` : '銘謝惠顧…'; }
  if (ev.id === 'dark') ev.cap2 = pick(GOSSIP);
  return ev;
}
function tripActs(i) {
  const bliz = day.weather === 'bliz';
  return [
    [{ id:'fly', n:'搭機前往北海道', cost:0, pv:'fly', group:true, desc:'機票公司出，機上招待在地汽水', steps:[{ k:'view', vis:'fly', heal:0, cap:'飛往北海道！' }, { k:'drink', d:'hk3' }] }],
    [{ id:'tanuki', n:'狸小路逛街', cost:150, pv:'arcade', desc:'有屋頂的商店街，邊逛邊喝哈密瓜蘇打', steps:[{ k:'view', vis:'arcade', heal:20, lg:'逛街好開心', cap:'狸小路逛街中…' }, { k:'drink', d:'hk2' }] },
     { id:'fest', n:'看雪祭雪雕', cost:60, pv:'fest', desc:'大通公園的巨大雪雕，晚上還會點燈', steps:[{ k:'view', vis:'fest', heal:15, lg:'雪雕好壯觀', cap:'雪祭會場' }, { k:'drink', d:'hk1' }] },
     { id:'ramen', n:'拉麵橫丁', cost:120, pv:'ramen', desc:'一碗熱騰騰的味噌拉麵，再來一瓶鮮乳', steps:[{ k:'view', vis:'ramen', heal:25, lg:'味噌拉麵暖胃', cap:'吸——呼嚕呼嚕' }, { k:'drink', d:'hk1' }] }, REST],
    [{ id:'otaru', n:'小樽運河自由行', cost:0, pv:'canal', group:true, desc:'團體行程・自由逛街，兩點半前回遊覽車集合', steps:[{ k:'otaru' }] }],
    [{ id:'zoo', n:'旭山動物園', cost:100, pv:'penguin', desc:'冬天限定的企鵝散步，一隻一隻排隊走', steps:[{ k:'view', vis:'penguin', heal:25, lg:'企鵝好可愛', cap:'企鵝散步中～' }, { k:'drink', d:'hk5' }] }, REST],
    [bliz ? { id:'pong', n:'旅館打桌球', cost:70, pv:'pong', desc:'暴風雪！滑雪場關閉，改在旅館打桌球', steps:[{ k:'view', vis:'pong', heal:15, lg:'溫泉桌球', cap:'乒、乓、乒、乓…' }, { k:'drink', d:'hk6' }] }
          : { id:'ski', n:'二世谷滑雪', cost:150, pv:'ski', info:'壓力 -30～-70', desc:'租雪具滑粉雪，閃開樹和石頭、穿過旗門', steps:[{ k:'ski' }, { k:'drink', d:'hk6' }] }, REST],
    [{ id:'onsen', n:'宴會＋泡溫泉', cost:0, pv:'onsen', group:true, info:'看宴會表現', desc:'團體行程・宴會要跟經理乾杯，之後泡溫泉', steps:[{ k:'party' }, { k:'view', vis:'onsen', heal:30, lg:'泡溫泉好放鬆', cap:'露天溫泉，雪一直下…' }, { k:'drink', d:'hk7' }] }],
    [{ id:'home', n:'逛機場伴手禮店', cost:0, pv:'home', group:true, info:'買伴手禮', desc:'買伴手禮和機場限定果汁，然後搭機回家', steps:[{ k:'shop' }, { k:'view', vis:'home', heal:0, cap:'回家囉！' }] }],
  ][i];
}
// 結算與選單用：這個行程大約降多少壓力
const actHeal = a => a.steps.reduce((s, st) => s + (st.k === 'view' ? st.heal : st.k === 'drink' ? hkOf(st.d).h : 0), 0);

// 留守週的早晨（經理和同事都去北海道了）
// 留守驚喜：留守週的平日早上抽一個（同一週不重複，none 例外），早晨畫面跳卡片（SC.intro）。heal 減壓（負的是加壓）
const STAY_EV = [
  { id:'pack', w:15, t:'北海道寄來的包裹', line:'同事從北海道寄了一箱飲料回來！' },
  { id:'boss', w:15, heal:-5, t:'經理視訊點名', line:'經理從北海道打視訊來開早會…', lg:'經理視訊點名' },
  { id:'snack', w:15, heal:5, t:'茶水間的零食', line:'同事留下的零食，沒人跟你搶！', lg:'零食全歸我' },
  { id:'cart', w:15, t:'攤車老闆來擺攤', line:'「經理不在？那我今天一定來！」', eff:'三點神秘攤車一定出現' },
  { id:'phone', w:15, t:'代接全公司電話', line:'整層樓只剩你，電話全部轉過來了', eff:'今天上班收入 ×1.5・工作壓力 +5' },
  { id:'live', w:10, heal:8, t:'群組直播', line:'經理滑雪摔個四腳朝天，笑到不行', lg:'看經理滑雪摔倒' },
  { id:'none', w:15 },
];
const stayOf = id => STAY_EV.find(e => e.id === id);
function rollStay() {
  const c = tripCycle(run.day);
  if (!run.stay || run.stay.c !== c) run.stay = { c, used: [] };
  const list = STAY_EV.filter(e => e.id === 'none' || (!run.stay.used.includes(e.id) && (e.id !== 'cart' || !day.cart)));   // 攤車今天本來就會來（週三、隨機）就不抽攤車
  let r = Math.random() * list.reduce((s, e) => s + e.w, 0);
  const e = list.find(x => (r -= x.w) < 0) || list[list.length - 1];
  if (e.id !== 'none') run.stay = { c, used: [...run.stay.used, e.id] };
  return e;
}
// 留守驚喜卡片的插圖：以 64 × 40 為基準，k 倍放大畫在 (x, y)；d 是包裹裡的北海道飲料
function drawStayView(id, x, y, k, t, d) {
  g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.rect(0, 0, 64, 40); g.clip();
  const blink = Math.floor(t * 3) % 2;
  if (id === 'pack') {   // 打開的紙箱，飲料冒出來
    R(0, 0, 64, 40, C.pa); R(0, 32, 64, 8, C.st);
    const cols = [C.lb, d ? d.liq : C.lg, C.o];
    cols.forEach((c, i) => { const by = 9 - Math.round(Math.abs(Math.sin(t * 3 + i)) * 2); R(22 + i * 7, by, 5, 12, c); R(22 + i * 7, by, 5, 2, C.w); });
    R(18, 18, 28, 16, '#c08a5e'); R(14, 15, 10, 4, '#d9a676'); R(40, 15, 10, 4, '#d9a676'); R(18, 18, 28, 2, '#e8c898');
    R(24, 23, 16, 8, C.w); R(31, 24, 2, 6, C.lb); R(28, 26, 8, 2, C.lb); R(29, 25, 1, 1, C.lb); R(34, 25, 1, 1, C.lb); R(29, 28, 1, 1, C.lb); R(34, 28, 1, 1, C.lb);   // 雪花貼紙
    for (let i = 0; i < 4; i++) if ((Math.floor(t * 4) + i) % 3 === 0) R([10, 52, 8, 56][i], [8, 6, 26, 22][i], 1, 1, C.y);
  } else if (id === 'boss') {   // 筆電視訊：螢幕裡的經理在雪地裡
    R(0, 0, 64, 40, C.sl); R(0, 34, 64, 6, C.br);
    R(14, 3, 36, 28, C.k); R(16, 5, 32, 24, '#8fb8de'); R(16, 23, 32, 6, C.w);
    for (let i = 0; i < 8; i++) R(16 + (i * 11 + t * 4) % 32, 5 + (i * 7 + t * 9) % 24, 1, 1, C.w);
    R(26, 9, 12, 3, C.gy); R(27, 11, 10, 9, SKIN); R(29, 14, 1, 1, C.k); R(34, 14, 1, 1, C.k); R(31, 17, 2, blink + 1, C.k);
    R(24, 20, 16, 9, C.sl); R(31, 20, 2, 8, C.r);
    if (blink) R(43, 7, 2, 2, C.r);   // 錄影中
    R(10, 31, 44, 3, C.gy); R(10, 31, 44, 1, C.w);
    R(52, 22, 1, 2, C.lb);   // 冷汗（畫面外的你）
  } else if (id === 'snack') {   // 茶水間的零食櫃
    R(0, 0, 64, 40, C.pa); R(0, 34, 64, 6, C.st);
    R(6, 4, 52, 30, C.br); R(8, 6, 48, 12, '#4a2e1a'); R(8, 20, 48, 12, '#4a2e1a');
    const items = [[10, 9, 6, 9, C.r], [18, 11, 8, 7, C.y], [28, 8, 5, 10, C.lg], [35, 10, 8, 8, C.o], [45, 9, 9, 9, C.pu], [10, 23, 9, 9, C.lb], [21, 24, 6, 8, C.y], [29, 22, 9, 10, C.r], [40, 25, 6, 7, C.w], [48, 23, 6, 9, C.o]];
    for (const [ix, iy, w, h, c] of items) { R(ix, iy, w, h, c); R(ix, iy, w, 1, C.w); }
    R(48, 1, 10, 7, C.y); R(50, 3, 6, 1, C.br); R(50, 5, 4, 1, C.br);   // 便利貼：自由取用
    for (let i = 0; i < 3; i++) if ((Math.floor(t * 4) + i) % 3 === 0) R([4, 60, 30][i], [10, 20, 2][i], 1, 1, C.y);
  } else if (id === 'cart') {   // 神秘攤車和老闆
    R(0, 0, 64, 40, C.lb); R(0, 26, 64, 14, C.dg); R(0, 26, 64, 1, C.gy);
    R(8, 6, 30, 5, C.pu); for (let i = 0; i < 30; i += 4) R(8 + i, 6, 2, 5, C.y);
    R(10, 11, 2, 9, C.gy); R(34, 11, 2, 9, C.gy); R(9, 20, 28, 12, C.pu); R(9, 20, 28, 2, C.y);
    R(21, 23, 4, 1, C.y); R(24, 24, 1, 2, C.y); R(22, 26, 2, 1, C.y); R(22, 28, 2, 1, C.y);   // ?
    R(12, 31, 5, 5, C.k); R(29, 31, 5, 5, C.k);
    person(stand(44, 17, 'left'), CM);
    if (blink) { R(6, 16, 1, 1, C.w); R(40, 22, 1, 1, C.w); } else { R(38, 12, 1, 1, C.w); R(5, 26, 1, 1, C.w); }
  } else if (id === 'phone') {   // 桌上三台電話一起響
    R(0, 0, 64, 40, C.pa); R(0, 26, 64, 14, C.br); R(0, 26, 64, 2, '#4a2e1a');
    for (let i = 0; i < 3; i++) {
      const px = 6 + i * 20, ring = (Math.floor(t * 6) + i) % 3 !== 0, sh = ring ? (Math.floor(t * 20) % 2 ? 1 : -1) : 0;
      R(px, 20, 12, 7, C.k); R(px + 2, 22, 8, 3, C.dg);
      R(px - 1 + sh, 16, 14, 3, C.sl); R(px - 1 + sh, 15, 3, 2, C.sl); R(px + 10 + sh, 15, 3, 2, C.sl);
      if (ring) { R(px + 5, 6, 2, 5, C.r); R(px + 5, 12, 2, 1, C.r); }
    }
  } else if (id === 'live') {   // 手機群組直播：經理滾下雪坡
    R(0, 0, 64, 40, C.sl);
    R(18, 1, 28, 38, C.k); R(20, 4, 24, 32, '#8fb8de');
    for (let r = 0; r < 18; r++) R(20, 18 + r, Math.min(24, r * 2 + 4), 1, C.w);
    const ph = (t * .5) % 1, bx = 38 - ph * 16, by = 16 + ph * 14;
    R(bx, by, 6, 6, C.r); R(bx + 1, by, 4, 2, C.gy); R(bx + 2, by + 2, 2, 2, SKIN);   // 紅色羽絨外套滾成一團
    const sp = Math.floor(t * 8) % 2; R(bx - 2, by + (sp ? -1 : 6), 10, 1, C.y);   // 滑雪板跟著翻
    R(22, 6, 9, 4, C.r); R(23, 7, 1, 2, C.w); R(25, 7, 1, 2, C.w); R(27, 7, 3, 2, C.w);   // LIVE
    for (let i = 0; i < 5; i++) { const ry = 34 - ((t * 10 + i * 7) % 30); R(50 + (i % 2) * 5, ry, 3, 3, [C.y, C.r, C.y, C.o, C.y][i]); R(8 + (i % 2) * 4, 34 - ((t * 8 + i * 9) % 30), 2, 2, C.y); }   // 大家狂按笑臉
  }
  g.restore();
}
const LINES_STAY = ['整層樓只剩我跟飲水機。', '電話響了三聲，沒有人接…只好我接。', '群組裡都是北海道的雪景照。', '經理不在，空氣都變新鮮了。', '同事傳來一張拉麵照，好餓。', '今天的會議全部取消！'];

// 旅遊動畫畫面：以 94 × 64 為基準，k 倍放大畫在 (x, y)。給行程選單預覽（k=1）和全螢幕動畫（k=2）用
// ev：在旅館休息時抽到的驚喜（rollRest），有值就在暖桌場景上加畫對應的小物件；et 是驚喜出現後經過的秒數
function drawTripView(vis, x, y, k, t, ev = null, et = 0) {
  g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.rect(0, 0, 94, 64); g.clip();
  const snowing = !['fly', 'home', 'ramen', 'pong', 'rest'].includes(vis);
  const hills = (sky, gy = 44) => {
    R(0, 0, 94, 64, sky);
    for (let i = 0; i < 4; i++) { const mx = i * 30 - 6; for (let j = 0; j < 14; j++) R(mx + j, gy - 14 + Math.abs(7 - j) * 2, 30 - j * 2, 1, C.gy); R(mx + 9, gy - 14, 12, 3, C.w); }
    R(0, gy, 94, 64 - gy, C.w); R(0, gy, 94, 1, C.pa);
  };
  if (vis === 'fly' || vis === 'home') {
    const home = vis === 'home', d = home ? -1 : 1;   // 回程機頭朝左：雲和海浪改往右捲，飛機才不會像在倒退
    R(0, 0, 94, 64, home ? C.pu : C.lb); R(0, 40, 94, 24, home ? '#7a2f5c' : C.bl);
    for (let i = 0; i < 6; i++) { const cx = ((i * 29 - d * t * 20 * (i % 2 + 1)) % 120 + 120) % 120; R(cx - 16, 8 + (i * 13) % 26, 16, 4, C.w); R(cx - 12, 6 + (i * 13) % 26, 8, 2, C.w); }
    for (let i = 0; i < 8; i++) R(((i * 23 - d * t * 30) % 100 + 100) % 100 - 4, 46 + (i * 5) % 16, 6, 1, home ? C.o : C.lb);   // 海浪
    if (!home && t > 1.8) { const ix = 94 - (t - 1.8) * 24; R(ix, 38, 60, 6, C.w); R(ix + 6, 34, 30, 4, C.w); R(ix + 10, 31, 6, 3, C.pa); }   // 白雪覆蓋的北海道
    const px = 34, py = 20 + Math.sin(t * 2) * 2, f = home;
    const Pl = (a, b, w, h, c) => R(f ? px + 28 - a - w : px + a, py + b, w, h, c);
    Pl(0, 6, 28, 6, C.w); Pl(26, 7, 3, 4, C.w); Pl(0, 2, 4, 5, C.r); Pl(10, 11, 10, 2, C.pa); Pl(8, 5, 8, 1, C.pa);
    for (let i = 0; i < 5; i++) Pl(6 + i * 4, 8, 2, 2, C.lb);
  } else if (vis === 'arcade') {   // 狸小路：有屋頂的商店街
    R(0, 0, 94, 64, '#4a3a5c'); R(0, 0, 94, 8, C.sl); for (let i = 0; i < 94; i += 6) R(i, 8, 3, 2, C.y);
    for (let i = 0; i < 5; i++) { const sx = i * 20 - 4; R(sx, 12, 18, 32, [C.r, C.te, C.br, C.bl, C.pu][i]); R(sx + 2, 14, 14, 6, C.k); R(sx + 4, 16, 10, 2, [C.y, C.w, C.o, C.cy, C.y][i]); R(sx + 3, 26, 12, 18, C.y); }
    R(0, 44, 94, 20, C.gy); for (let i = 0; i < 94; i += 12) R(i, 44, 1, 20, C.st);
    for (let i = 0; i < 4; i++) { const cx = ((i * 27 + t * (i % 2 ? 14 : -10)) % 110 + 110) % 110 - 10; person(stand(cx, 38, i % 2 ? 'right' : 'left'), [CM, GM, BM, CM][i]); }
    person({ x:42, y:42, dir:'down', mv:true, anim:t }, PT);
  } else if (vis === 'fest') {   // 雪祭：夜裡點燈的巨大雪雕城堡
    R(0, 0, 94, 64, C.nv); for (let i = 0; i < 12; i++) R((i * 31) % 94, (i * 7) % 24, 1, 1, C.w);
    R(22, 18, 50, 28, C.pa); R(18, 26, 10, 20, C.pa); R(66, 26, 10, 20, C.pa); R(40, 6, 14, 12, C.pa); R(44, 2, 6, 4, C.w);
    for (const cx of [18, 66]) R(cx + 2, 22, 6, 4, C.w);
    R(42, 32, 10, 14, C.dg); for (let i = 0; i < 6; i++) R(26 + i * 8, 22, 3, 4, C.lb);
    const glow = (t * 2) % 2 < 1 ? C.cy : C.lb; R(22, 18, 50, 1, glow); R(40, 6, 14, 1, glow);
    R(0, 46, 94, 18, C.w);
    for (let i = 0; i < 4; i++) person(stand(8 + i * 22, 44, 'up'), i === 1 ? PT : [CM, GM, BM, CM][i]);
  } else if (vis === 'ramen') {   // 拉麵：吧檯上一大碗味噌拉麵
    R(0, 0, 94, 64, C.br); R(0, 0, 94, 10, '#4a2e1a'); for (let i = 0; i < 4; i++) { R(8 + i * 22, 2, 14, 6, C.w); R(12 + i * 22, 3, 6, 4, C.r); }
    R(0, 40, 94, 24, '#8b5a3c'); R(0, 40, 94, 2, '#5e3a26');
    R(26, 30, 42, 4, C.y); R(24, 34, 46, 6, C.r); R(28, 40, 38, 4, C.r); R(32, 44, 30, 2, '#8a2f42');
    R(30, 31, 10, 3, '#f2b48b'); R(52, 31, 8, 3, C.w); R(56, 31, 3, 3, C.y); R(42, 31, 8, 2, C.gr);   // 叉燒、溏心蛋、蔥
    for (let i = 0; i < 4; i++) R(34 + i * 8, 26 - ((t * 14 + i * 5) % 14), 2, 3, 'rgba(244,244,244,.7)');   // 熱氣
    R(70, 20, 3, 22, C.y); R(74, 20, 3, 22, C.y);   // 筷子
  } else if (vis === 'penguin') {   // 企鵝散步
    hills(C.lb, 34);
    for (let i = 0; i < 2; i++) R(0, 46 + i * 12, 94, 1, C.pa);
    for (let i = 0; i < 5; i++) {
      const px = ((i * 16 + t * 10) % 110) - 12, bob = Math.round(Math.abs(Math.sin(t * 6 + i)) * 1.5), py = 40 - bob;
      R(px, py, 8, 12, C.k); R(px + 2, py + 3, 5, 8, C.w); R(px + 2, py + 1, 1, 1, C.w); R(px + 8, py + 2, 2, 1, C.o);
      R(px + 1, py + 12, 2, 1, C.o); R(px + 5, py + 12, 2, 1, C.o); if (i === 2) R(px, py + 5, 8, 1, C.y);
    }
    for (let i = 0; i < 4; i++) person(stand(6 + i * 24, 50, 'up'), i === 2 ? PT : [CM, GM, BM, CM][i]);
  } else if (vis === 'ski') {
    hills('#8fb8de', 30);
    for (let i = 0; i < 4; i++) { const tx = (i * 31) % 90 + 2, ty = 34 + (i * 9) % 20; R(tx + 3, ty + 8, 2, 3, C.br); for (let j = 0; j < 4; j++) R(tx + 3 - j, ty + j * 2, 2 + j * 2, 2, C.te); }
    const sx = 40 + Math.sin(t * 2) * 20, sy = 38;
    R(sx - 2, sy + 15, 16, 1, C.r); person(stand(sx, sy, 'down'), PT);
    for (let i = 0; i < 6; i++) R(sx + 4 - Math.sin(t * 2 - i * .2) * 6, sy + 16 + i * 2, 1, 1, C.pa);
  } else if (vis === 'pong') {   // 旅館的桌球台
    R(0, 0, 94, 64, '#c9b27a'); for (let i = 0; i < 94; i += 16) R(i, 0, 1, 40, '#a38a55'); R(0, 40, 94, 24, '#8a7a4a');
    R(14, 34, 66, 12, C.gr); R(14, 34, 66, 1, C.w); R(46, 30, 2, 16, C.w); R(18, 46, 2, 10, C.k); R(74, 46, 2, 10, C.k);
    const ph = (t * 1.4) % 2, bx = 20 + (ph < 1 ? ph : 2 - ph) * 54, by = 26 - Math.abs(Math.sin(ph * Math.PI * 2)) * 10;
    R(bx, by, 2, 2, C.w);
    person(stand(2, 24, 'right'), PT); person(stand(82, 24, 'left'), BM);
  } else if (vis === 'onsen') {   // 露天溫泉
    R(0, 0, 94, 64, C.nv); hills(C.nv, 26);
    R(6, 34, 82, 24, C.sl); R(10, 36, 74, 18, C.te); R(10, 36, 74, 2, C.lb);
    for (let i = 0; i < 8; i++) R(6 + i * 11, 32 + (i % 2) * 2, 9, 5, C.dg);
    R(40, 40, 8, 6, SKIN); R(40, 38, 8, 3, C.k); R(41, 36, 6, 2, C.w); R(42, 43, 1, 1, C.k); R(45, 43, 1, 1, C.k);   // 頭上頂著毛巾
    for (let i = 0; i < 6; i++) R(14 + i * 12 + Math.sin(t * 2 + i) * 2, 34 - ((t * 8 + i * 6) % 18), 3, 2, 'rgba(244,244,244,.5)');   // 熱氣
    R(80, 20, 4, 14, C.br); R(78, 16, 8, 6, C.y);   // 燈籠
  } else if (vis === 'rest') {   // 旅館：暖桌與橘子
    R(0, 0, 94, 64, '#c9b27a'); R(0, 40, 94, 24, '#b8a066'); for (let i = 0; i < 94; i += 18) R(i, 40, 1, 24, '#a38a55');
    R(58, 8, 30, 24, C.w); R(60, 10, 26, 20, C.lb); R(72, 10, 2, 20, C.w);
    for (let i = 0; i < 6; i++) R(61 + (i * 7) % 24, 11 + ((i * 5 + t * 8) % 18), 1, 1, C.w);
    R(14, 36, 40, 4, '#8b5a3c'); R(10, 40, 48, 14, C.r); R(10, 40, 48, 2, '#8a2f42');
    R(26, 32, 4, 4, C.o); R(32, 33, 4, 3, C.o); R(28, 31, 1, 1, C.gr);
    R(22, 28, 10, 8, SKIN); R(22, 26, 10, 3, C.k); R(24, 31, 2, 1, C.k); R(28, 31, 2, 1, C.k);
    if (!ev || (ev.id !== 'nap' && ev.id !== 'dark')) for (let i = 0; i < 3; i++) R(36 + i * 4, 20 - ((t * 6 + i * 3) % 10), 2, 2, C.cy);
    if (ev) drawRestEv(ev, et, t);
  } else if (vis === 'canal') {   // 小樽運河：倉庫、煤氣燈、運河
    R(0, 0, 94, 64, '#8fb8de');
    for (let i = 0; i < 4; i++) { const wx = i * 24; R(wx, 10, 22, 22, '#8a5a44'); R(wx, 8, 22, 3, C.w); for (let j = 0; j < 2; j++) R(wx + 4 + j * 10, 16, 4, 6, C.k); }
    R(0, 32, 94, 4, C.w); R(0, 36, 94, 16, C.bl); for (let i = 0; i < 6; i++) R(((i * 19 + t * 8) % 100) - 4, 40 + (i * 3) % 10, 8, 1, C.lb);
    R(0, 52, 94, 12, C.w); for (const lx of [16, 50, 84]) { R(lx, 22, 2, 12, C.k); R(lx - 2, 20, 6, 3, C.y); }
  }
  if (snowing) { const n = day.weather === 'bliz' ? 40 : day.weather === 'sun' ? 0 : 18; for (let i = 0; i < n; i++) R((i * 37 + t * (day.weather === 'bliz' ? 40 : 6)) % 94, (i * 23 + t * 14 * (i % 3 + 1)) % 64, 1, 1, C.w); }
  g.restore();
}
// 旅館休息的驚喜小物件（畫在 drawTripView 的 94 × 64 暖桌場景上）。主角的頭在 (22–32, 26–36)，暖桌在 (10–58, 36–54)，右邊是窗戶
function drawRestEv(ev, et, t) {
  const slide = Math.max(0, 1 - et * 2) * 30;   // 人從右邊走進來
  const bubble = (bx, by, w) => { R(bx, by, w, 6, C.w); R(bx + 2, by + 6, 2, 1, C.w); };
  if (ev.id === 'gift') {   // 同事敲門送飲料
    const px = 68 + slide;
    person({ x:px, y:25, dir:'left', mv:slide > 0, anim:t }, CM, 1, hkOf(ev.d));
    if (!slide) { bubble(26, 17, 5); R(28, 18, 1, 3, C.r); R(28, 22, 1, 1, C.r); }   // 主角頭上的「!」
  } else if (ev.id === 'vend') {   // 走廊的販賣機
    R(66, 8, 18, 32, C.r); R(66, 8, 18, 1, '#8a2f42'); R(68, 10, 14, 16, C.lb);
    const cols = [C.w, C.o, C.lg, C.pu];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) R(69 + c * 3, 11 + r * 5, 2, 4, cols[(r + c) % 4]);
    R(70, 28, 3, 2, C.y); R(76, 28, 4, 2, C.k);   // 按鈕、投幣口
    R(68, 33, 14, 5, C.k);
    const b = et < 1 ? Math.abs(Math.sin(et * 10)) * 3 * (1 - et) : 0;
    R(73, 33 - b, 3, 5, hkOf(ev.d).liq); R(73, 33 - b, 3, 1, C.w);   // 多掉出來的那一瓶
  } else if (ev.id === 'nap') {   // 午睡：飄起來的 Z 和夢泡泡
    for (let i = 0; i < 3; i++) {
      const ph = (t * .7 + i / 3) % 1, zx = 33 + ph * 8, zy = 24 - ph * 14;
      R(zx, zy, 3, 1, C.w); R(zx + 1, zy + 1, 1, 1, C.w); R(zx, zy + 2, 3, 1, C.w);
    }
    R(36, 22, 1, 1, C.w); R(38, 18, 2, 2, C.w);
    R(40, 3, 16, 13, C.w); R(41, 2, 14, 1, C.w); R(41, 16, 14, 1, C.w);
    R(45, 6, 6, 8, C.lg); R(45, 5, 6, 1, C.w); R(46, 9, 4, 1, C.y);   // 夢到一杯飲料
  } else if (ev.id === 'boss') {   // 經理也在旅館
    const px = 68 + slide;
    person({ x:px, y:25, dir: slide ? 'left' : 'down', mv:slide > 0, anim:t }, BM);
    if (!slide) {
      R(33, 27, 1, 2, C.lb); R(px + 10, 26, 1, 2, C.lb);   // 冷汗
      bubble(px, 16, 10); for (let i = 0; i < 3; i++) R(px + 2 + i * 3, 18, 1, 1, C.k);   // 「…」
    }
  } else if (ev.id === 'gacha') {   // 大廳的扭蛋機
    R(71, 10, 12, 1, C.w); R(70, 11, 14, 13, C.w); R(71, 12, 12, 12, C.pa); R(72, 13, 2, 4, C.w);   // 透明的扭蛋球罩
    for (let i = 0; i < 7; i++) R(71 + (i * 5) % 11, 15 + (i * 3) % 8, 2, 2, [C.r, C.y, C.lg, C.o, C.pu][i % 5]);
    R(69, 24, 16, 16, C.r); R(71, 27, 6, 6, C.w);
    const sp = et < .8 ? Math.floor(t * 10) % 2 : 0; R(73, 28 + sp * 2, 2, 2 + (1 - sp) * 2, C.k);   // 轉把手
    R(78, 33, 5, 4, C.k);
    if (et > .8) {   // 扭蛋滾出來
      const cx = 79 - Math.min(et - .8, .6) / .6 * 16;
      R(cx, 37, 4, 2, C.w); R(cx, 39, 4, 2, ev.win ? C.y : C.gy);
      if (ev.win && et > 1.4) for (let i = 0; i < 4; i++) { const an = i * Math.PI / 2 + t * 3; R(cx + 1.5 + Math.cos(an) * 5, 38.5 + Math.sin(an) * 4, 1, 1, C.y); }
    }
  } else if (ev.id === 'dark') {   // 暴風雪停電：熄燈、點蠟燭，同事擠過來
    person(stand(62, 25, 'left'), CM); person(stand(76, 25, 'left'), GM);
    R(0, 0, 94, 64, `rgba(26,28,44,${Math.min(.7, et * 1.4)})`);
    if (et > .5) {
      const gl = 'rgba(255,205,117,.14)', fl = Math.floor(t * 8) % 2;   // 燭光：一圈一圈疊上去，邊緣跟著火焰閃
      for (const r of [16 + fl, 11, 6]) { R(45 - r, 32 - r * .6, r * 2, r * 1.2, gl); R(45 - r * .7, 32 - r * .85, r * 1.4, r * 1.7, gl); }
      R(44, 30, 2, 6, C.w); R(44, 27 + (Math.floor(t * 8) % 2), 2, 3, C.y); R(44, 29, 1, 1, C.o);
    }
  }
}

// 存檔、遊戲進度、場景切換
'use strict';
const KEY = 'drink-collector-v1';
let save = { owned:{}, run:null, best:0, cleared:false, watch:{}, seen:{}, hk:{}, sv:{} };   // watch：收藏的手錶；seen：看過的電影；hk：北海道飲料；sv：伴手禮（和圖鑑一樣，重新開始也保留）
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.owned) save = Object.assign(save, s); } catch (e) {}
if (save.sv.sv5) { save.sv.mb1 = save.sv.mb1 || save.sv.sv5; delete save.sv.sv5; }   // 舊存檔：伴手禮「小樽音樂盒」改成音樂盒堂的「木紋音樂盒」
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const ownedCount = () => DR.filter(d => save.owned[d.id]).length;
let run = null, day = null;
// 一天進行中也存檔（run.today），重新整理網頁不能重抽或重玩這一天
// phase：morning 早晨｜work 上班中｜pm 下午三點｜street 街上｜ot 加班中｜otdone 加班結束｜weekend 假日行程中｜trip 員工旅遊行程中
function saveDay(phase) { run.today = { ...day, drink: day.drink ? day.drink.id : null, phase }; save.run = { ...run }; persist(); }
function loadDay(t) { day = { ...t, log: (t.log || []).map(l => [...l]), ev: { car:0, boss:0, ...t.ev }, drink: t.drink ? DR.find(d => d.id === t.drink) || null : null }; delete day.phase; }   // 複製明細與事件，不和存檔共用同一份
const avail = d => !d.cond || (d.cond === 'fri' ? day.wd === 4 : d.cond === 'cart' ? day.cart : d.cond === 'mate' ? !!day.mate : d.cond === 'stress' ? day.ws >= 70 : d.cond === day.weather);
const cost = d => d.p * (day.mate ? 2 : 1);   // 揪同事：兩杯一起付
const heal = d => d.h + (day.mate ? 5 : 0);   // 跟同事一起喝：減壓 +5
const addStress = n => { run.stress = clamp(run.stress + n, 0, 100); };   // 壓力永遠在 0–100 之間
// 上班小遊戲用抽籤袋輪流：每種都抽過一次才重新洗牌，不會好幾週都碰不到同一種
// key：存在 run 上的袋子（taskBag 上班、otBag 加班，兩袋各自輪）；avoid：這次不能抽到的那種（上班避開前一天，加班避開今天上班的），留在袋子裡下次再抽
function drawTask(key, avoid) {
  let bag = (run[key] || []).filter(k => TASKS[k]);   // 濾掉已移除的小遊戲（舊存檔）
  // 袋子空了，或只剩要避開的那種：在後面接一袋新的。剩下的那種留在最前面，下次先抽，這一輪才不會少一種
  if (!bag.some(k => k !== avoid)) bag = [...bag, ...shuf(Object.keys(TASKS))];
  const i = bag.findIndex(k => k !== avoid), t = bag[i];
  run[key] = bag.filter((_, j) => j !== i);   // 換新陣列，不改到存檔裡那一份
  return t;
}

// 場景：每個場景有 enter / update / draw；go(名稱, 參數, keep) 切換，keep 為真時不重新 enter（例如從圖鑑返回）

const SC = {};
let scene = 'title';
function go(n, arg, keep) { scene = n; if (!keep) SC[n].enter(arg); }
function newRun() { run = { day:1, money:150, stress:30 }; save.run = { ...run }; persist(); go('intro'); }

// 存檔、遊戲進度、場景切換
'use strict';
const KEY = 'drink-collector-v1';
let save = { owned:{}, run:null, best:0, cleared:false };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.owned) save = Object.assign(save, s); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
const ownedCount = () => DR.filter(d => save.owned[d.id]).length;
let run = null, day = null;
// 一天進行中也存檔（run.today），重新整理網頁不能重抽或重玩這一天
// phase：morning 早晨｜work 上班中｜pm 下午三點｜street 街上｜ot 加班中｜otdone 加班結束
function saveDay(phase) { run.today = { ...day, drink: day.drink ? day.drink.id : null, phase }; save.run = { ...run }; persist(); }
function loadDay(t) { day = { ...t, log: (t.log || []).map(l => [...l]), ev: { car:0, boss:0, ...t.ev }, drink: t.drink ? DR.find(d => d.id === t.drink) || null : null }; delete day.phase; }   // 複製明細與事件，不和存檔共用同一份
const avail = d => !d.cond || (d.cond === 'fri' ? day.wd === 4 : d.cond === 'cart' ? day.cart : d.cond === 'mate' ? !!day.mate : d.cond === 'stress' ? day.ws >= 70 : d.cond === day.weather);
const cost = d => d.p * (day.mate ? 2 : 1);   // 揪同事：兩杯一起付
const heal = d => d.h + (day.mate ? 5 : 0);   // 跟同事一起喝：減壓 +5
const addStress = n => { run.stress = clamp(run.stress + n, 0, 100); };   // 壓力永遠在 0–100 之間

// 場景：每個場景有 enter / update / draw；go(名稱, 參數, keep) 切換，keep 為真時不重新 enter（例如從圖鑑返回）

const SC = {};
let scene = 'title';
function go(n, arg, keep) { scene = n; if (!keep) SC[n].enter(arg); }
function newRun() { run = { day:1, money:150, stress:30 }; save.run = { ...run }; persist(); go('intro'); }

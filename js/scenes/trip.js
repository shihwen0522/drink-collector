// 冬季員工旅遊：每天早上選行程，依行程的 steps 依序播動畫、喝飲料、玩小遊戲（見 hokkaido.js 的 tripActs）
// 小樽集合、滑雪、宴會是另外的場景（tripgames.js），玩完用 go('trip', 'next') 回來接下一步
'use strict';
const VIEW_LEN = 4;   // 行程動畫長度（秒）

// 小遊戲的開場橫幅（滑雪、宴會、小樽），和上班小遊戲的橫幅同一個樣式
function tripBanner(title, scene, how, t) {
  R(0, 17, W, H - 17, 'rgba(26,28,44,.6)');
  R(0, 34, W, 126, C.k); R(0, 34, W, 2, C.cy); R(0, 158, W, 2, C.cy);
  T('北海道員工旅遊', 128, 40, { align:'center', size:6, color:C.cy });
  T(title, 128, 49, { align:'center', size:12, color:C.y });
  T(scene, 128, 66, { align:'center', max:240 });
  const n = how.length, y0 = 80 + (3 - n) * 6.5;
  R(12, y0, 232, n * 13 + 5, C.sl);
  how.forEach((s, i) => { R(19, y0 + 7 + i * 13, 3, 3, C.o); T(K(s), 26, y0 + 4 + i * 13, { max:214 }); });
  if (t % 1 < .65) T(`${KA()} 開始`, 128, 143, { align:'center', color:C.lg });
}
// 喝一杯北海道限定飲料：記進收藏、減壓、寫結算明細；price 有值時表示另外付錢買的（機場、小樽）
// 回傳喝飲料動畫的資料，動畫沿用街上的 SC.street.drawAnim
function hkDrink(d, price = 0) {
  const isNew = !save.hk[d.id]; save.hk[d.id] = (save.hk[d.id] || 0) + 1;
  const before = run.stress; addStress(-d.h);
  day.hkd = d.id; day.hkNew = isNew;
  day.log.push([d.n, price ? `-${money(price)}` : '', price ? C.y : C.cy]);
  if (before > run.stress) day.log.push(['療癒效果', `-${before - run.stress}`, C.gr]);
  saveDay('trip');
  return { d, isNew, heal: before - run.stress, t:0, tick:-1, fan:false };
}
// 喝飲料動畫的時間軸（咕嚕聲、喝完的音效），回傳 true 表示播完了
function hkAnimStep(a, dt) {
  a.t += dt;
  if (a.t > ANIM.lift && a.t < ANIM.sip) { const n = Math.floor(a.t * 5); if (n !== a.tick) { a.tick = n; tone(380 + Math.random() * 120, .05, 'triangle', .35); } }
  if (a.t >= ANIM.sip && !a.fan) { a.fan = true; sfx.fan(); }
  return a.t >= ANIM.end || (a.t > ANIM.sip + .4 && hit('a'));
}
// 在旅館休息：抽一個驚喜（hokkaido.js 的 rollRest），先把減壓、扭蛋的錢算進去、寫結算明細；送飲料的等動畫播完才喝
const REST_EV_T = 1.4;   // 暖桌動畫播多久之後驚喜才出現（秒）
function restSurprise() {
  const ev = rollRest();
  if (ev.heal) {
    const b = run.stress; addStress(-ev.heal); const d = b - run.stress;
    if (d) day.log.push([ev.lg, d > 0 ? `-${d}` : `+${-d}`, d > 0 ? C.gr : C.r]);
  }
  if (ev.id === 'gacha') {
    run.money += ev.win - GACHA_COST;
    day.log.push(['大廳扭蛋機', `-${money(GACHA_COST)}`, C.y]);
    if (ev.win) day.log.push(['扭蛋中獎', `+${money(ev.win)}`, C.lg]);
  }
  // 送的飲料現在就收進圖鑑（中途重新整理會直接跳到結算，不能等動畫播完才算），喝的動畫留到暖桌動畫後面播
  if (ev.d) ev.anim = hkDrink(hkOf(ev.d));
  return ev;
}
const drawHkAnim = a => SC.street.drawAnim.call({ anim:a, outfit:PT });
// 北海道的雪景背景：天空、雪山、雪地、飄雪
function snowBg(t) {
  R(0, 14, W, H - 14, day.weather === 'bliz' ? C.gy : day.weather === 'sun' ? C.lb : '#8fb8de');
  for (let i = 0; i < 6; i++) { const mx = i * 50 - 20; for (let j = 0; j < 24; j++) R(mx + j, 70 + Math.abs(12 - j) * 3, 50 - j * 2, 1, j < 6 || j > 18 ? C.pa : C.gy); }
  R(0, 120, W, H - 120, C.w); R(0, 120, W, 1, C.pa);
  const n = day.weather === 'bliz' ? 80 : day.weather === 'sun' ? 0 : 36;
  for (let i = 0; i < n; i++) R((i * 53 + t * (day.weather === 'bliz' ? 70 : 10) * (i % 2 + 1)) % W, 14 + (i * 31 + t * 22 * (i % 3 + 1)) % (H - 14), 1, 1, C.w);
}

SC.trip = {
  enter(arg) {
    music('trip');
    if (arg === 'next') { this.step++; this.run(); return; }   // 小遊戲玩完回來：接下一步
    this.t = 0; this.mode = 'menu'; this.i = 0; this.msg = ''; this.mt = 0; this.anim = null; this.view = null; this.buy = null; this.act = null;
    this.acts = tripActs(day.trip);
    saveDay('trip');
  },
  say(s) { this.msg = s; this.mt = 1.8; },
  start(a) {
    if (run.money < a.cost) { sfx.bad(); this.say(`錢不夠…還差 ${money(a.cost - run.money)}`); return; }
    run.money -= a.cost; day.act = a.id;
    day.log.push([a.n, a.cost ? `-${money(a.cost)}` : '', C.y]);
    saveDay('trip'); sfx.ok();
    this.act = a; this.step = 0; this.run();
  },
  // 進行目前這一步；步驟都做完就結束這一天
  run() {
    const s = this.act.steps[this.step];
    if (!s) { go('dayend', 'trip'); return; }
    if (s.k === 'view') {
      const before = run.stress; addStress(-s.heal);
      if (before > run.stress) day.log.push([s.lg, `-${before - run.stress}`, C.gr]);
      const ev = s.vis === 'rest' ? restSurprise() : null, big = ev && ev.id !== 'none';
      const dh = ev && ev.anim ? ev.anim.heal : 0;   // 送的飲料的療癒，等喝飲料動畫再顯示，這裡不重複算
      saveDay('trip'); this.mode = 'view'; this.view = { s, t:0, heal: before - run.stress - dh, ev,len: VIEW_LEN + (big ? 1.6 : 0), skip: big ? REST_EV_T + .8 : 1 };
      if (s.vis === 'fly' || s.vis === 'home') tone(220, .8, 'sawtooth', .12, 0, 440);   // 起飛
    } else if (s.k === 'drink') { this.mode = 'drink'; this.anim = hkDrink(hkOf(s.d)); sfx.coin(); }
    else if (s.k === 'shop') { this.mode = 'shop'; this.i = 0; this.say('回程前最後的購物時間！'); }
    else go(s.k);   // otaru／ski／party
  },
  next() { this.step++; this.run(); },
  restSfx(ev) {   // 驚喜出現的音效
    if (ev.id === 'gift') { tone(180, .06, 'square', .3); tone(180, .06, 'square', .3, .15); }   // 叩叩
    else if (ev.id === 'vend') tone(300, .08, 'square', .3, 0, 150);
    else if (ev.id === 'boss' || ev.id === 'dark') sfx.bad();
    else if (ev.id === 'gacha') { tone(500, .05, 'square', .25); tone(500, .05, 'square', .25, .12); }
    else if (ev.id === 'nap') sfx.ok();
  },
  svLeft() { return SV_MAX - (day.sv || []).length; },   // 這趟還能買幾個伴手禮
  shopItems() { return [{ t:'drink', d:hkOf('hk8') }, ...SOUV.map(s => ({ t:'sv', s })), { t:'leave' }]; },
  update(dt) {
    this.t += dt;
    if ((this.mt -= dt) <= 0) this.msg = '';
    if (this.mode === 'view') {
      const v = this.view, was = v.t; v.t += dt;
      if (v.ev && was < REST_EV_T && v.t >= REST_EV_T) this.restSfx(v.ev);
      if (v.t >= v.len + .6 || (v.t > v.skip && hit('a'))) {
        if (v.ev && v.ev.anim) { this.mode = 'drink'; this.anim = v.ev.anim; sfx.coin(); v.ev = null; return; }   // 同事送的、販賣機掉的：播喝的動畫（已在 restSurprise 收進圖鑑）再結束這天
        this.next();
      }
      return;
    }
    if (this.mode === 'drink') { if (hkAnimStep(this.anim, dt)) { this.anim = null; this.next(); } return; }
    if (this.mode === 'shop') { this.shopUpdate(dt); return; }
    this.i = nav(this.i, this.acts.length);
    if (hit('a')) this.start(this.acts[this.i]);
  },
  shopUpdate(dt) {
    if (this.anim) { if (hkAnimStep(this.anim, dt)) this.anim = null; return; }
    if (this.buy) { this.buy.t += dt; if (this.buy.t > 2.4 || (this.buy.t > .6 && hit('a'))) this.buy = null; return; }
    const items = this.shopItems();
    this.i = nav(this.i, items.length);
    if (hit('b')) { sfx.sel(); this.i = items.length - 1; return; }   // 返回：游標跳到「登機回家」
    if (!hit('a')) return;
    const it = items[this.i];
    if (it.t === 'leave') { sfx.ok(); this.next(); return; }
    const p = it.t === 'drink' ? it.d.p : it.s.p;
    if (it.t === 'drink' && day.hkd) { sfx.bad(); this.say('今天已經喝過了'); return; }
    if (it.t === 'sv' && save.sv[it.s.id]) { sfx.bad(); this.say('這個已經收藏了'); return; }
    if (it.t === 'sv' && this.svLeft() <= 0) { sfx.bad(); this.say(`伴手禮一次只能買 ${SV_MAX} 個`); return; }
    if (run.money < p) { sfx.bad(); this.say(`錢不夠…還差 ${money(p - run.money)}`); return; }
    run.money -= p;
    if (it.t === 'drink') { sfx.coin(); this.anim = hkDrink(it.d, p); return; }
    save.sv[it.s.id] = 1; day.sv = [...(day.sv || []), it.s.id];
    day.log.push([`伴手禮：${it.s.n}`, `-${money(p)}`, C.y]);
    saveDay('trip'); sfx.fan(); this.buy = { s:it.s, t:0 };
  },
  draw() {
    if (this.mode === 'view') { this.drawView(); return; }
    snowBg(this.t);
    if (this.mode === 'shop') this.drawShop();
    else if (this.mode === 'menu') this.drawMenu();
    else drawTripView(this.act.pv, 34, 20, 2, this.t);
    hud(this.mode === 'menu' ? '09:00' : this.mode === 'shop' ? '11:00' : '16:00');
    if (this.anim) { layer(); drawHkAnim(this.anim); }
    if (this.buy) { layer(); this.drawBuy(); }
  },
  drawMenu() {
    const td = TRIP_DAYS[day.trip], a = this.acts[this.i];
    panel(22, 156, C.cy, C.k, `北海道・${td.loc}（第 ${day.trip + 1}/7 天）`);
    this.acts.forEach((x, i) => {
      const y = 44 + i * 16;
      rowSel(y, i === this.i);
      T(x.n, 26, y + 0.5, { color: run.money < x.cost ? C.gy : C.w, max:84 });
      T(x.cost ? money(x.cost) : '免費', 140, y + 0.5, { align:'right', color: run.money < x.cost ? C.r : x.cost ? C.y : C.lg });
    });
    R(150, 42, 94, 64, C.sl);
    drawTripView(a.pv, 150, 42, 1, this.t);
    T(a.n, 197, 110, { align:'center', max:90 });
    T(`${a.cost ? money(a.cost) : '免費'}・${a.info || `壓力 -${actHeal(a)}`}`, 197, 122, { align:'center', size:6, color:C.y, max:92 });
    wrap(a.desc, 14).slice(0, 3).forEach((l, i) => T(l, 197, 132 + i * 9, { align:'center', size:6, color:C.gy }));
    T(`北海道收藏 ${hkCount()}/${HK_TOTAL}`, 14, 134, { size:6, color:C.gy });
    T(a.group ? '今天是團體行程' : '一天選一個行程', 14, 146, { size:6, color:C.gy });
    panelFoot(167, this.msg, `${KA()} 出發`, C.o);
  },
  drawView() {
    const v = this.view, end = v.t >= v.len, ev = v.ev && v.t >= REST_EV_T ? v.ev : null;
    R(0, 0, W, H, C.k);
    R(32, 18, 192, 132, C.w);
    drawTripView(v.s.vis, 34, 20, 2, v.t, ev, ev ? v.t - REST_EV_T : 0);
    layer();
    T(ev && ev.cap ? ev.cap : v.s.cap, 128, 152, { align:'center', size:8, color:C.y, max:240 });
    if (ev && ev.cap2 && v.t - REST_EV_T > (ev.id === 'gacha' ? 1.4 : .5)) T(ev.cap2, 128, 163, { align:'center', size:6, color: ev.id === 'gacha' && ev.win ? C.lg : C.w, max:240 });
    if (v.heal && v.t > (v.ev ? REST_EV_T + .5 : 1)) T(`壓力 ${v.heal > 0 ? '-' : '+'}${Math.abs(v.heal)}`, 128, 172, { align:'center', size:8, color: v.heal > 0 ? C.lg : C.r });
    if (v.t > v.skip && !end) T(`${KA()} 快轉`, 250, 182, { align:'right', size:6, color:C.dg });
  },
  drawShop() {
    const items = this.shopItems(), it = items[this.i];
    panel(16, 172, C.y, C.k, '新千歲機場・伴手禮店');
    items.forEach((x, i) => {
      const y = 36 + i * 15.5;
      rowSel(y, i === this.i);
      if (x.t === 'leave') { T('登機回家', 26, y + 0.5, { color:C.lg }); return; }
      const o = x.t === 'drink' ? x.d : x.s, have = x.t === 'drink' ? !!day.hkd : !!save.sv[x.s.id];
      if (!have && !(x.t === 'drink' ? save.hk : save.sv)[o.id]) spr(STAR, { y:C.y }, 18, y + 2.5);
      const full = x.t === 'sv' && !have && this.svLeft() <= 0;   // 買滿了：還沒收藏的也反灰
      T(o.n, 26, y + 0.5, { color: have || full ? C.gy : C.w, max:84 });
      T(have ? (x.t === 'drink' ? '喝過了' : '已收藏') : money(o.p), 140, y + 0.5, { align:'right', color: have ? C.lg : full ? C.gy : run.money < o.p ? C.r : C.y });
    });
    R(150, 36, 94, 64, C.sl);
    if (it.t === 'leave') {
      drawTripView('home', 150, 36, 1, this.t);
      T('搭機回家', 197, 104, { align:'center' });
      T('明天週一，要回去上班了…', 197, 116, { align:'center', size:6, color:C.gy, max:92 });
    } else {
      const o = it.t === 'drink' ? it.d : it.s;
      if (it.t === 'drink') drawDrink(o, 179, 44, 3); else drawSouv(o, 179, 44, 3);
      T(o.n, 197, 104, { align:'center', max:90 });
      T(it.t === 'drink' ? `${money(o.p)}・壓力 -${o.h}` : `${money(o.p)}・還能買 ${Math.max(0, this.svLeft())} 個`, 197, 116, { align:'center', size:6, color:C.y });
      wrap(o.d, 14).slice(0, 3).forEach((l, i) => T(l, 197, 128 + i * 9, { align:'center', size:6, color:C.gy }));
    }
    panelFoot(170, this.msg, `${KA()} 購買　${KB()} 到「登機回家」`, C.o);
  },
  drawBuy() {
    const b = this.buy, t = b.t;
    R(0, 0, W, H, 'rgba(26,28,44,.72)');
    box(56, 30, 144, 132, C.pu);
    for (let i = 0; i < 12; i++) {
      const an = i / 12 * Math.PI * 2 + t * 1.5, rr = 40 + Math.sin(t * 6 + i) * 4;
      R(128 + Math.cos(an) * rr, 92 + Math.sin(an) * rr * .9, 2, 2, [C.y, C.w, C.cy, C.lg][i % 4]);
    }
    drawSouv(b.s, 104, 60 - Math.round(Math.abs(Math.sin(t * 4)) * 3), 4);
    T(`${b.s.n} 入手！`, 128, 38, { align:'center', size:12, color:C.y, max:136 });
    if (t % .5 < .32) T('NEW!', 128, 138, { align:'center', size:8, color:C.o });
    T(`北海道收藏 ${hkCount()}/${HK_TOTAL}`, 128, 150, { align:'center', size:6, color:C.gy });
  },
};

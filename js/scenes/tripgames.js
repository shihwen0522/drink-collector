// 旅遊行程裡的小遊戲：小樽集合（SC.otaru）、二世谷滑雪（SC.ski）、登別宴會（SC.party）
// 玩完都用 go('trip', 'next') 回到行程，接下一步
'use strict';

// ---- 小樽：結冰的街道會滑，兩點半前回遊覽車集合 ----
// 上排三家店，中間是運河（只有橋能過），下方是遊覽車和拿著旗子的經理
const OT_BUS = { x:104, y:144, w:72, h:26 };
const OT_ZONES = [
  { t:'shop', b:0, list:['hk4'], x:28, y:56, w:20, h:8 },
  { t:'box', b:1, x:118, y:56, w:20, h:8 },
  { t:'shop', b:2, list:['hk1', 'hk2'], x:208, y:56, w:20, h:8 },
  { t:'bus', x:88, y:150, w:16, h:16 },
];
const OT_BLD = [
  { n:'小樽玻璃館', wall:'#8a5a44', a1:C.lb, a2:C.w },
  { n:'音樂盒堂', wall:C.br, a1:C.y, a2:C.r },
  { n:'小樽甜點坊', wall:C.pa, a1:C.lg, a2:C.w },
];
const OT_LATE = 15;   // 集合遲到的壓力
const BRIDGE = [114, 142];   // 橋的左右（腳的範圍要整個在橋上）
const otBlocked = (x, y) => {
  const f = { x:x + 1, y:y + 10, w:8, h:4 };
  return f.y < 58 || f.y + 4 > 192 || f.x < 0 || f.x + 8 > W || ov(f, OT_BUS) || (f.y + 4 > 82 && f.y < 102 && !(f.x >= BRIDGE[0] && f.x + 8 <= BRIDGE[1]));
};
SC.otaru = {
  enter() {
    music('trip');
    this.t = 0; this.min = 0; this.over = 0; this.shop = null; this.anim = null; this.msg = null; this.zone = null; this.box = false; this.intro = true; this.it = 0;
    this.p = { x:74, y:150, dir:'up', mv:false, anim:0, vx:0, vy:0, inv:1 };
    this.npc = [[30, 120], [200, 126], [60, 62], [190, 64]].map(([x, y], i) => ({ x, y, dir:'left', mv:true, anim:0, map:[CM, GM, CM, GM][i], tm:0 }));
    this.flakes = Array.from({ length: day.weather === 'bliz' ? 90 : day.weather === 'sun' ? 0 : 40 }, () => ({ x:Math.random() * W, y:Math.random() * H }));
    saveDay('trip');
  },
  say(text, t = 2) { this.msg = { text, t }; },
  finish(late) {
    if (late) { addStress(OT_LATE); day.log.push(['集合遲到被經理念', `+${OT_LATE}`, C.r]); sfx.bad(); this.say('經理：「全車都在等你一個！」', 3); }
    else { sfx.ok(); this.say(!day.hkd ? '上車了…今天沒喝到小樽的飲料' : this.min < 20 ? '經理：「很好很好，最早到的！」' : '經理：「好，人都到齊了，出發！」', 2.5); }
    saveDay('trip'); this.over = 2.2;
  },
  update(dt) {
    const p = this.p; this.t += dt;
    const bl = day.weather === 'bliz';
    for (const f of this.flakes) { f.y += (bl ? 90 : 30) * dt; f.x += (bl ? -60 : -6) * dt; if (f.y > H) { f.y = 14; f.x = Math.random() * (W + 60); } if (f.x < 0) f.x += W; }
    if (this.intro) { this.it += dt; if (this.it > .4 && hit('a')) { this.intro = false; sfx.ok(); } return; }
    if (this.over > 0) { if ((this.over -= dt) <= 0) go('trip', 'next'); return; }
    if (this.anim) { if (hkAnimStep(this.anim, dt)) { this.anim = null; this.say('喝飽了，記得兩點半前回遊覽車！', 2.5); } return; }
    if (this.shop) { this.shopUpdate(dt); return; }
    if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
    this.min += dt / 1.2;
    if (this.min >= 30) { this.min = 30; this.finish(true); return; }
    // 冰面：速度慢慢跟上方向鍵，放開也會滑一段
    let ix = 0, iy = 0; if (held.left) ix--; if (held.right) ix++; if (held.up) iy--; if (held.down) iy++;
    const sp = bl ? 44 : 52, a = Math.min(1, (bl ? 1.8 : 2.8) * dt), d = ix && iy ? .707 : 1;
    p.vx += (ix * sp * d - p.vx) * a; p.vy += (iy * sp * d - p.vy) * a;
    p.mv = !!(ix || iy); if (p.mv) { p.dir = ix ? (ix < 0 ? 'left' : 'right') : (iy < 0 ? 'up' : 'down'); p.anim += dt; }
    const nx = p.x + p.vx * dt; if (!otBlocked(nx, p.y)) p.x = nx; else p.vx = 0;
    const ny = p.y + p.vy * dt; if (!otBlocked(p.x, ny)) p.y = ny; else p.vy = 0;
    p.inv = Math.max(0, p.inv - dt);
    // 其他觀光客：慢慢亂走，撞到會被彈開
    for (const n of this.npc) {
      if ((n.tm -= dt) <= 0) { n.dir = pick(DIRS); n.tm = rnd(1, 3); }
      const [vx, vy] = { up:[0, -1], down:[0, 1], left:[-1, 0], right:[1, 0] }[n.dir];
      const mx = n.x + vx * 16 * dt, my = n.y + vy * 16 * dt;
      if (otBlocked(mx, my)) n.tm = 0; else { n.x = mx; n.y = my; }
      n.anim += dt;
      if (p.inv <= 0 && ov({ x:p.x + 1, y:p.y + 4, w:8, h:10 }, { x:n.x + 1, y:n.y + 4, w:8, h:10 })) {
        sfx.hit(); addStress(2); day.ev.tour = (day.ev.tour || 0) + 1; this.min += 1; saveDay('trip');
        p.vx = Math.sign(p.x - n.x || 1) * 70; p.vy = Math.sign(p.y - n.y || 1) * 40; p.inv = 1.2;
        this.say('滑倒撞到別團的觀光客了！', 1.5);
      }
    }
    const feet = { x:p.x + 1, y:p.y + 10, w:8, h:4 };
    this.zone = OT_ZONES.find(z => ov(feet, z)) || null;
    if (hit('a') && this.zone) this.act(this.zone);
  },
  act(z) {
    if (z.t === 'bus') { this.finish(false); return; }
    if (z.t === 'box') {   // 音樂盒堂：進店先聽一段，第一次進來減壓（一天一次）
      const sh = this.shop = { z, i:0, list:MBOX, msg:'', mt:0, box:true };
      playTune(MBOX[0]);
      if (this.box) return;
      this.box = true;
      const before = run.stress; addStress(-10);
      if (before > run.stress) { day.log.push(['音樂盒堂聽音樂', `-${before - run.stress}`, C.gr]); sh.msg = `叮叮咚咚～好療癒（壓力 -${before - run.stress}）`; sh.mt = 2.2; }
      saveDay('trip');
      return;
    }
    if (day.hkd) { sfx.sel(); this.say('今天已經喝過一杯了，快回遊覽車！', 2); return; }
    sfx.ok(); this.shop = { z, i:0, list:z.list.map(hkOf), msg:'', mt:0 };
  },
  shopUpdate(dt) {
    const sh = this.shop;
    if ((sh.mt -= dt) <= 0) sh.msg = '';
    const i0 = sh.i; sh.i = nav(sh.i, sh.list.length);
    if (sh.box && sh.i !== i0) playTune(sh.list[sh.i]);   // 音樂盒堂：選到哪個就試聽哪個
    if (hit('b')) { sfx.sel(); this.shop = null; return; }
    if (!hit('a')) return;
    const d = sh.list[sh.i];
    if (sh.box) {   // 音樂盒堂：買音樂盒，收進圖鑑北海道分頁
      if (save.sv[d.id]) { sfx.bad(); sh.msg = '這個已經收藏了'; sh.mt = 1.5; return; }
      if (run.money < d.p) { sfx.bad(); sh.msg = `錢不夠…還差 ${money(d.p - run.money)}`; sh.mt = 1.5; return; }
      run.money -= d.p; save.sv[d.id] = 1; day.sv = [...(day.sv || []), d.id];
      day.log.push([`音樂盒：${d.n}`, `-${money(d.p)}`, C.y]);
      saveDay('trip'); sfx.fan(); sh.msg = `${d.n} 入手！`; sh.mt = 2;
      return;
    }
    if (run.money < d.p) { sfx.bad(); sh.msg = '錢不夠…'; sh.mt = 1.5; return; }
    run.money -= d.p; this.shop = null; sfx.coin();
    this.anim = hkDrink(d, d.p);
  },
  draw() {
    const p = this.p;
    R(0, 14, W, 44, '#8fb8de');
    OT_BLD.forEach((b, i) => { bld(6 + i * 90, 14, 64, 44, b); R(6 + i * 90, 14, 64, 3, C.w); });
    R(0, 58, W, 24, C.w); for (let x = 4; x < W; x += 14) R(x, 68 + (x % 3) * 3, 3, 2, C.pa);   // 上排人行道的雪與腳印
    R(0, 82, W, 18, C.bl); R(0, 82, W, 1, C.dg);   // 運河
    for (let i = 0; i < 10; i++) R(((i * 29 + this.t * 6) % (W + 20)) - 10, 85 + (i * 7) % 13, 10, 1, C.lb);
    R(BRIDGE[0], 80, BRIDGE[1] - BRIDGE[0], 22, C.pa); R(BRIDGE[0], 80, 2, 22, C.br); R(BRIDGE[1] - 2, 80, 2, 22, C.br);   // 橋
    R(0, 100, W, 92, C.w); for (let x = 8; x < W; x += 18) R(x, 118 + (x % 5) * 6, 3, 2, C.pa);
    for (const lx of [24, 70, 186, 232]) { R(lx, 72, 2, 10, C.k); R(lx - 2, 68, 6, 4, C.y); R(lx, 100, 2, 10, C.k); R(lx - 2, 96, 6, 4, C.y); }   // 運河兩邊的煤氣燈
    // 遊覽車
    const b = OT_BUS; R(b.x, b.y, b.w, b.h - 4, C.lb); R(b.x, b.y, b.w, 3, C.w); R(b.x, b.y + 19, b.w, 3, C.bl);
    for (let i = 0; i < 6; i++) R(b.x + 18 + i * 9, b.y + 5, 7, 6, C.cy);
    R(b.x + 3, b.y + 5, 10, 15, C.k); R(b.x + 4, b.y + 6, 8, 13, C.cy);   // 車門
    R(b.x + 10, b.y + b.h - 6, 8, 6, C.k); R(b.x + 54, b.y + b.h - 6, 8, 6, C.k);
    T('辛苦商事', b.x + 44, b.y + 12, { align:'center', size:6, color:C.w, shadow:false });
    const ents = this.npc.map(n => [n.y + 14, () => person(n, n.map)]);
    ents.push([166, () => { person(stand(180, 152, 'left'), BM); R(178, 142, 1, 12, C.dg); R(172, 142, 6, 4, C.r); }]);   // 經理拿著導遊旗
    if (!(p.inv > 0 && (this.t * 10 | 0) % 2)) ents.push([p.y + 14, () => person(p, PT)]);
    ents.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
    for (const f of this.flakes) R(f.x, f.y, 1, 1, C.w);
    if (day.weather === 'bliz') R(0, 14, W, H, 'rgba(244,244,244,.18)');
    hud(`14:${pad(Math.floor(this.min))}`);
    layer();
    if (this.zone && !this.shop && !this.over) { const ka = KA(), bw = ka.length * 6 + 4; box(p.x + 5.5 - bw / 2, p.y - 11, bw, 9, C.w); T(ka, p.x + 5.5, p.y - 10, { align:'center', size:6, color:C.k, shadow:false }); }
    const z = this.zone, label = !z ? '' : z.t === 'bus' ? `${KA()} 上遊覽車` : `${KA()} 進入 ${OT_BLD[z.b].n}`;
    const text = this.msg ? this.msg.text : label;
    if (text) { R(0, 178, W, 14, 'rgba(26,28,44,.85)'); T(text, 128, 180, { align:'center', size:8, color: this.msg ? C.w : C.y }); }
    if (this.intro) { tripBanner('小樽運河自由行', '路面結冰了！兩點半前要回遊覽車', ['方向鍵走路，冰上會滑，提早放開', '店裡買一杯小樽的飲料', '到遊覽車門口按{A}上車，遲到壓力 +15'], this.it); return; }
    if (this.shop) { layer(); this.drawShop(); }
    if (this.anim) { layer(); drawHkAnim(this.anim); }
  },
  drawShop() {
    const sh = this.shop, B = OT_BLD[sh.z.b], d = sh.list[sh.i];
    R(0, 0, W, H, 'rgba(26,28,44,.6)');
    panel(16, 172, B.a1, C.k, B.n);
    if (sh.box) {   // 音樂盒堂：陳列的音樂盒，選到就試聽，可以買回去收藏
      sh.list.forEach((x, i) => {
        const y = 38 + i * 16, have = !!save.sv[x.id];
        rowSel(y, i === sh.i);
        if (!have) spr(STAR, { y:C.y }, 18, y + 2.5);
        T(x.n, 26, y + 0.5, { color: have ? C.gy : C.w, max:84 });
        T(have ? '已收藏' : money(x.p), 140, y + 0.5, { align:'right', color: have ? C.lg : run.money < x.p ? C.r : C.y });
      });
      spr(STAR, { y:C.y }, 14, 142); T('＝還沒收藏', 21, 140.5, { size:6, color:C.gy });
      R(150, 36, 94, 64, C.sl);
      drawSouv(d, 179, 44, 3);
      T(d.n, 197, 104, { align:'center', max:90 });
      T(`${money(d.p)}・收藏用`, 197, 116, { align:'center', size:6, color:C.y });
      wrap(d.d, 14).slice(0, 3).forEach((l, i) => T(l, 197, 128 + i * 9, { align:'center', size:6, color:C.gy }));
      panelFoot(170, sh.msg, `${KA()} 購買　${KB()} 離開`, sh.msg.includes('入手') || sh.msg.includes('療癒') ? C.lg : C.r);
      return;
    }
    sh.list.forEach((x, i) => {
      const y = 38 + i * 16;
      rowSel(y, i === sh.i);
      if (!save.hk[x.id]) spr(STAR, { y:C.y }, 18, y + 2.5);
      T(x.n, 26, y + 0.5, { color: run.money < x.p ? C.gy : C.w, max:84 });
      T(money(x.p), 140, y + 0.5, { align:'right', color: run.money < x.p ? C.r : C.y });
    });
    spr(STAR, { y:C.y }, 14, 142); T('＝還沒喝過', 21, 140.5, { size:6, color:C.gy });
    R(150, 36, 94, 64, C.sl);
    drawDrink(d, 179, 44, 3);
    T(d.n, 197, 104, { align:'center', max:90 });
    T(`${money(d.p)}・壓力 -${d.h}`, 197, 116, { align:'center', size:6, color:C.y });
    wrap(d.d, 14).slice(0, 3).forEach((l, i) => T(l, 197, 128 + i * 9, { align:'center', size:6, color:C.gy }));
    panelFoot(170, sh.msg, `${KA()} 購買　${KB()} 離開`, C.r);
  },
};

// ---- 二世谷滑雪：左右閃開樹和石頭、穿過旗門 ----
const SKI_Y = 36;   // 主角固定在畫面上方，雪道往上捲
SC.ski = {
  enter() {
    music('trip');
    Object.assign(this, { intro:true, it:0, t:-.8, dur:15, x:123, vx:0, obs:[], spT:.3, gT:1, gates:0, crash:0, frz:0, inv:0, end:false, et:0, msg:'', mt:0, mc:C.lg, trail:[] });
    saveDay('trip');
  },
  say(m, c, t = .8) { this.msg = m; this.mc = c; this.mt = t; },
  update(dt) {
    if (this.intro) { this.it += dt; if (this.it > .4 && hit('a')) { this.intro = false; sfx.ok(); } return; }
    if (this.end) { this.et += dt; if (this.et > .8 && hit('a')) { sfx.ok(); go('trip', 'next'); } return; }
    this.t += dt; this.mt -= dt;
    if (this.t < 0) return;
    if (this.t >= this.dur) { this.finish(); return; }
    const sp = 70 + this.t * 3;
    let ax = 0;
    if (this.frz > 0) this.frz -= dt; else { if (held.left) ax--; if (held.right) ax++; }
    this.vx += (ax * 90 - this.vx) * Math.min(1, 4 * dt);
    this.x = clamp(this.x + this.vx * dt, 6, 240);
    this.inv = Math.max(0, this.inv - dt);
    this.trail.push({ x:this.x + 5, y:SKI_Y + 14 }); for (const p of this.trail) p.y -= sp * dt; this.trail = this.trail.filter(p => p.y > 14);
    // 出現障礙物；旗門附近不放樹
    const gateNear = x => this.obs.some(o => o.t === 'gate' && o.y > H - 24 && x > o.x - 12 && x < o.x + o.w + 4);
    if ((this.spT -= dt) <= 0) { const x = rnd(4, 240); if (!gateNear(x)) this.obs.push({ t: Math.random() < .7 ? 'tree' : 'rock', x, y:H + 4 }); this.spT = Math.max(.2, .5 - this.t * .015); }
    if ((this.gT -= dt) <= 0) { this.obs.push({ t:'gate', x:rnd(24, 190), w:40, y:H + 4, c:pick([C.r, C.bl]) }); this.gT = 1.8; }
    const P = { x:this.x + 2, y:SKI_Y + 8, w:6, h:6 };
    for (const o of this.obs) {
      o.y -= sp * dt;
      if (o.t === 'gate') {
        if (!o.done && o.y < SKI_Y + 10) {
          o.done = true;
          if (this.x + 5 > o.x && this.x + 5 < o.x + o.w) { this.gates++; sfx.coin(); this.say(`過旗門！×${this.gates}`, C.lg); } else this.say('漏掉旗門…', C.gy);
        }
      } else if (this.inv <= 0 && ov(P, o.t === 'tree' ? { x:o.x + 3, y:o.y + 8, w:6, h:6 } : { x:o.x, y:o.y + 1, w:10, h:4 })) {
        sfx.hit(); addStress(3); this.crash++; this.frz = .6; this.inv = 1.4; this.vx = 0; saveDay('trip');
        this.say('跌倒了！壓力 +3', C.r, 1);
      }
    }
    this.obs = this.obs.filter(o => o.y > 0);
  },
  finish() {
    this.end = true; this.et = 0; sfx.fan();
    const heal = clamp(10 + this.gates * 5, 10, 50), before = run.stress; addStress(-heal);
    this.heal = before - run.stress;
    day.log.push([`滑雪：過旗門 ${this.gates} 個`, this.heal ? `-${this.heal}` : '', C.gr]);
    if (this.crash) day.log.push([`跌倒 ×${this.crash}`, `+${this.crash * 3}`, C.r]);
    saveDay('trip');
  },
  draw() {
    R(0, 14, W, H - 14, C.w);
    for (let i = 0; i < 30; i++) R((i * 47) % W, ((i * 29 - (this.t > 0 ? this.t : 0) * 80) % (H - 14) + H - 14) % (H - 14) + 14, 3, 1, C.pa);   // 雪面的紋路
    for (const p of this.trail) { R(p.x - 3, p.y, 1, 2, C.pa); R(p.x + 2, p.y, 1, 2, C.pa); }
    for (const o of this.obs) {
      const x = Math.round(o.x), y = Math.round(o.y);
      if (o.t === 'tree') { R(x + 5, y + 12, 2, 3, C.br); for (let j = 0; j < 6; j++) R(x + 5 - j, y + j * 2, 2 + j * 2, 2, j % 2 ? C.te : C.gr); R(x + 4, y, 4, 1, C.w); }
      else if (o.t === 'rock') { R(x, y + 1, 10, 4, C.dg); R(x + 2, y, 6, 2, C.gy); R(x + 1, y, 3, 1, C.w); }
      else { for (const fx of [x, x + o.w]) { R(fx, y, 1, 12, C.dg); R(fx + 1, y, 6, 5, o.done ? C.gy : o.c); } for (let i = 4; i < o.w; i += 6) R(x + i, y + 11, 3, 1, o.c); }
    }
    if (!(this.inv > 0 && (this.t * 10 | 0) % 2 && this.frz <= 0)) {
      const x = Math.round(this.x), tilt = this.vx > 20 ? 1 : this.vx < -20 ? -1 : 0;
      R(x - 1 + tilt, SKI_Y + 14, 2, 2, C.r); R(x + 9 + tilt, SKI_Y + 14, 2, 2, C.r);   // 雪板尖
      R(x, SKI_Y + 12, 2, 4, C.r); R(x + 8, SKI_Y + 12, 2, 4, C.r);
      if (this.frz > 0) { R(x - 2, SKI_Y + 6, 14, 8, PT.w); R(x + 8, SKI_Y + 4, 5, 5, SKIN); R(x + 8, SKI_Y + 3, 5, 2, C.k); }   // 跌倒：趴在雪上
      else person(stand(x, SKI_Y, 'down'), PT);
    }
    const f = clamp(this.t / this.dur, 0, 1);
    hud(`10:${pad(Math.floor(f * 59))}`);
    R(0, 14, W, 3, C.sl); R(0, 14, Math.round(W * f), 3, C.cy);
    if (this.mt > 0 && !this.end) T(this.msg, 128, 22, { align:'center', size:8, color:this.mc });
    if (this.intro) { tripBanner('二世谷滑雪', '粉雪好滑！一路滑到山腳下', ['←→ 左右移動，閃開樹和石頭', '穿過兩支旗子中間，越多越療癒', '撞到會跌倒，壓力 +3'], this.it); return; }
    if (this.t < 0) { box(88, 70, 80, 30); T('出發！', 128, 79, { align:'center', size:12, color:C.y }); }
    if (this.end) {
      R(0, 64, W, 64, C.k); R(0, 64, W, 2, C.cy); R(0, 126, W, 2, C.cy);
      T('滑到山腳了！', 128, 72, { align:'center', size:12, color:C.y });
      T(`過旗門 ${this.gates} 個　跌倒 ${this.crash} 次`, 128, 90, { align:'center', size:8 });
      if (this.heal) T(`滑得好過癮！壓力 -${this.heal}`, 128, 102, { align:'center', size:6, color:C.lg });
      if (this.et > .8 && this.et % 1 < .6) T(`${KA()} 去喝熱奶茶`, 128, 114, { align:'center', size:8, color:C.lg });
    }
  },
};

// ---- 登別宴會：經理喊「乾杯！」時舉杯，小心假動作 ----
const PARTY_TALK = ['今年大家都辛苦了…', '明年營收要翻倍！', '想當年我剛進公司…', '這次旅遊的預算啊…', '還有一點要補充…', '感謝董事長的支持…', '大家要團結一心…'];
const PARTY_FAKE = ['乾…乾燥的天氣真舒服', '乾…咳咳咳', '乾…乾脆我再講一段'];
const PARTY_BASE = 5;   // 宴會應酬的基本壓力（每次失誤再 +3）
SC.party = {
  enter() {
    music(null);
    Object.assign(this, { intro:true, it:0, t:-.8, dur:15, st:'talk', pt:1, line:pick(PARTY_TALK), ok:false, done:0, miss:0, end:false, et:0, msg:'', mt:0, mc:C.r, shake:0 });
    saveDay('trip');
  },
  say(m, c = C.r, t = 1) { this.msg = m; this.mc = c; this.mt = t; },
  oops(m) { this.miss++; this.shake = .25; sfx.bad(); this.say(m); },
  update(dt) {
    if (this.intro) { this.it += dt; if (this.it > .4 && hit('a')) { this.intro = false; sfx.ok(); } return; }
    if (this.end) { this.et += dt; if (this.et > .8 && hit('a')) { sfx.ok(); go('trip', 'next'); } return; }
    this.t += dt; this.mt -= dt; this.shake = Math.max(0, this.shake - dt);
    if (this.t < 0) return;
    if (this.t >= this.dur) { this.finish(); return; }
    if ((this.pt -= dt) <= 0) {
      if (this.st === 'talk') {
        if (this.done > 0 && Math.random() < .3) { this.st = 'fake'; this.pt = .8; this.line = pick(PARTY_FAKE); }
        else { this.st = 'cheer'; this.ok = false; this.pt = Math.max(.5, .9 - this.done * .04); tone(784, .1, 'square', .25); }
      } else {
        if (this.st === 'cheer' && !this.ok) this.oops('沒跟上乾杯！');
        this.st = 'talk'; this.pt = rnd(.6, 1.3); this.line = pick(PARTY_TALK);
      }
    }
    if (hit('a')) {
      if (this.st === 'cheer' && !this.ok) { this.ok = true; this.done++; sfx.coin(); this.say('乾杯～！', C.lg, .6); this.pt = Math.min(this.pt, .3); }
      else if (this.st !== 'cheer') this.oops(this.st === 'fake' ? '是假動作啦！' : '經理還在講話…');
    }
  },
  finish() {
    this.end = true; this.et = 0; sfx.fan();
    this.ws = PARTY_BASE + this.miss * 3; addStress(this.ws);
    day.log.push([`宴會乾杯 ${this.done} 次`, '', C.gy], ['宴會應酬', `+${PARTY_BASE}`, C.r]);
    if (this.miss) day.log.push([`乾杯失誤 ×${this.miss}`, `+${this.miss * 3}`, C.r]);
    saveDay('trip');
  },
  draw() {
    const sx = this.shake > 0 ? (Math.random() * 4 - 2) | 0 : 0, up = this.st === 'cheer' && this.t >= 0;
    R(0, 14, W, H - 14, '#5e1f2c');
    for (let x = 0; x < W; x += 16) R(x, 14, 8, 4, C.y);   // 宴會廳的燈
    R(34 + sx, 20, 188, 12, C.r); R(36 + sx, 22, 184, 8, '#8a2f42');
    R(0, 82, W, 6, C.br); R(0, 88, W, H - 88, '#b8a066');   // 舞台與榻榻米
    const by = 40;   // 經理站的位置
    R(108 + sx, by + 24, 40, 18, '#8b5a3c'); R(108 + sx, by + 24, 40, 2, '#5e3a26');   // 講台
    person(stand(118 + sx, by, 'down'), BM, 2);
    if (up) { R(140 + sx, by - 8, 4, 6, C.y); R(138 + sx, by - 2, 4, 8, SKIN); } else { R(140 + sx, by + 16, 4, 6, C.y); R(138 + sx, by + 22, 4, 4, SKIN); }   // 經理的酒杯
    // 兩張長桌和同事（背對鏡頭）
    for (const tx of [10, 146]) { R(tx, 128, 100, 16, '#5e3a26'); R(tx, 126, 100, 3, '#8b5a3c'); for (let i = 0; i < 4; i++) R(tx + 8 + i * 24, 126, 6, 3, C.w); }
    for (let i = 0; i < 4; i++) for (const tx of [10, 146]) { const mx = tx + 6 + i * 24; person(stand(mx, 108, 'up'), i % 2 ? GM : CM); if (up && this.ok) R(mx + 9, 104, 2, 4, C.y); }
    person(stand(116, 150, 'up'), PT, 2);
    if (this.ok && up) { R(134, 140, 4, 6, C.y); R(134, 146, 4, 4, SKIN); }
    hud('19:30');
    const f = clamp(this.t / this.dur, 0, 1); R(0, 14, W, 3, C.sl); R(0, 14, Math.round(W * f), 3, C.o);
    layer();
    T('辛苦商事 北海道員工旅遊', 128 + sx, 22.5, { align:'center', size:6, color:C.y, shadow:false });
    if (this.t >= 0 && !this.end) {
      const s = this.st === 'cheer' ? '乾杯！' : this.line;
      const bw = Math.min(150, s.length * 8 + 12);
      box(148 + sx, 46, bw, 14, C.w); T(s, 148 + sx + bw / 2, 49, { align:'center', size:8, color: this.st === 'cheer' ? C.r : C.k, shadow:false, max:bw - 6 });
    }
    if (this.mt > 0 && !this.end) T(this.msg, 128, 92, { align:'center', size:8, color:this.mc });
    if (this.intro) { tripBanner('公司宴會', '經理要致詞了…撐住！', ['經理喊「乾杯！」時按{A}舉杯', '經理還在講話時別亂舉杯', '小心「乾…」開頭的假動作！'], this.it); return; }
    if (this.t < 0) { box(88, 70, 80, 30); T('開始！', 128, 79, { align:'center', size:12, color:C.y }); }
    if (this.end) {
      R(0, 64, W, 64, C.k); R(0, 64, W, 2, C.y); R(0, 126, W, 2, C.y);
      T('宴會結束！', 128, 72, { align:'center', size:12, color:C.y });
      T(`乾杯 ${this.done} 次　失誤 ${this.miss} 次　壓力 +${this.ws}`, 128, 90, { align:'center', size:8 });
      T('終於可以去泡溫泉了…', 128, 102, { align:'center', size:6, color:C.gy });
      if (this.et > .8 && this.et % 1 < .6) T(`${KA()} 去泡溫泉`, 128, 114, { align:'center', size:8, color:C.lg });
    }
  },
};

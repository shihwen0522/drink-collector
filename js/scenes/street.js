'use strict';
const ANIM = { lift:.5, sip:2.1, end:3.8 };   // 喝飲料動畫時間軸（秒）
// 街道配置
const SOLID = [[0,128,60,42],[80,128,96,42],[196,128,60,42]].map(([x, y, w, h]) => ({ x, y, w, h }));
const ZONES = [
  { t:'shop', s:0, x:28, y:56, w:20, h:8 }, { t:'shop', s:1, x:118, y:56, w:20, h:8 }, { t:'shop', s:2, x:208, y:56, w:20, h:8 },
  { t:'cart', s:5, x:72, y:56, w:24, h:8 }, { t:'shop', s:3, x:20, y:168, w:20, h:8 }, { t:'office', x:118, y:168, w:20, h:8 }, { t:'shop', s:4, x:216, y:168, w:20, h:8 },
];
const blocked = (x, y) => { const f = { x:x + 1, y:y + 10, w:8, h:4 }; return f.y < 58 || f.y + 4 > 192 || f.x < 0 || f.x + 8 > W || SOLID.some(s => ov(f, s)); };
const CARC = [C.r, C.bl, C.gr, C.w, C.o, C.te, C.pu];
const pSpeed = () => day.weather === 'plum' ? 46 : day.weather === 'rain' ? 50 : 56;   // 主角走路速度：下雨慢一點，梅雨更慢
const windPush = t => day.weather === 'wind' ? Math.sin(t * .9) * 18 + Math.sin(t * 2.3) * 6 : 0;   // 起風：一陣一陣把人往左右吹（每秒幾格）

SC.street = {
  enter(arg) {
    day.mate = arg === 'mate';
    music('street');
    this.t = 0; this.min = 0; this.over = 0; this.shop = null; this.anim = null; this.msg = null; this.flash = 0; this.zone = null;
    this.p = { x:123, y:172, dir:'up', mv:false, anim:0, inv:1.5, frz:0, safe:'mid' };
    this.mate = day.mate ? stand(123, 176, 'up') : null; this.trail = [];
    const f = 1 + Math.min(.5, (run.day - 1) * .04), rf = day.weather === 'plum' ? .8 : day.weather === 'rain' ? .85 : 1;   // 雨天車子開慢一點，梅雨更慢
    this.lanes = [{ y:79, dir:1, v:(52 + Math.random() * 18) * f * rf, cd:.2 }, { y:98, dir:-1, v:(46 + Math.random() * 18) * f * rf, cd:1 }];
    this.cars = [];
    this.boss = run.day >= 2 && day.wd !== 4 && !stayWeek(run.day) ? { x:8, y:106, dir:'right', mv:true, anim:0, wait:0, sp:Math.min(46, 20 + run.day * 3), say:0 } : null;
    this.drops = wet(day.weather) ? Array.from({ length: day.weather === 'plum' ? 120 : 70 }, () => ({ x:Math.random() * W, y:Math.random() * H })) : null;   // 下雨天才有雨滴，梅雨更密
    this.leaves = day.weather === 'wind' ? Array.from({ length:14 }, () => ({ x:Math.random() * W, y:14 + Math.random() * (H - 14), v:50 + Math.random() * 40, ph:Math.random() * 6 })) : null;   // 起風：滿街飛的落葉
    this.say(day.mate ? '跟同事一起去買飲料！' : day.stayEv === 'cart' ? '攤車老闆真的來了！' : stayWeek(run.day) ? '經理去北海道了，街上好安靜～' : day.wd === 4 ? '週五！經理今天請假～' : day.cart ? '咦？好像有神秘攤車出現了！' : '下午三點，飲料時間！', 2.5);
  },
  say(text, t = 2) { this.msg = { text, t }; },
  // 同事沿著主角走過的路跟在後面
  follow(dt) {
    const m = this.mate, p = this.p; if (!m) return;
    m.mv = false;
    if (!p.mv) return;
    this.trail.push({ x:p.x, y:p.y, dir:p.dir });
    while (this.trail.length > 14) { Object.assign(m, this.trail.shift()); m.mv = true; }
    if (m.mv) m.anim += dt;
  },
  update(dt) {
    const p = this.p; this.t += dt;
    if (this.drops) for (const d of this.drops) { d.y += 170 * dt; d.x -= 35 * dt; if (d.y > H) { d.y = 0; d.x = Math.random() * (W + 40); } }
    if (this.leaves) for (const l of this.leaves) { l.x += (l.v + windPush(this.t) * 3) * dt; l.y += Math.sin(this.t * 3 + l.ph) * 20 * dt; if (l.x > W + 4) { l.x = -4; l.y = 14 + Math.random() * (H - 14); } if (l.x < -6) l.x = W; }
    if (this.over > 0) { this.over -= dt; if (this.over <= 0) go('dayend', this.endKind); return; }
    if (this.anim) { this.animUpdate(dt); return; }   // 喝飲料動畫中：不接受任何操作，時間暫停
    if (this.shop) { this.shopUpdate(dt); return; }
    if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
    this.flash = Math.max(0, this.flash - dt);
    this.min += dt / 1.2;
    if (this.min >= 30) {
      this.min = 30; this.endKind = day.drink ? 'late' : 'none'; this.over = 2.2; sfx.bad();
      this.say(day.drink ? '15:30 了！遲到了…' : '15:30 休息結束…今天沒喝到', 3);
      return;
    }
    // 玩家
    p.inv = Math.max(0, p.inv - dt);
    let vx = 0, vy = 0;
    if (p.frz > 0) p.frz -= dt;
    else { if (held.left) vx--; if (held.right) vx++; if (held.up) vy--; if (held.down) vy++; }
    p.mv = !!(vx || vy);
    if (p.mv) {
      p.dir = vx ? (vx < 0 ? 'left' : 'right') : (vy < 0 ? 'up' : 'down');
      const okX = vx && !blocked(p.x + vx, p.y), okY = vy && !blocked(p.x, p.y + vy);
      const sp = pSpeed() * (okX && okY ? .707 : 1);   // 斜走貼牆時只剩一軸能動，不打折
      const nx = p.x + vx * sp * dt; if (!blocked(nx, p.y)) p.x = nx;
      const ny = p.y + vy * sp * dt; if (!blocked(p.x, ny)) p.y = ny;
      p.anim += dt;
    }
    if (p.frz <= 0) { const nx = p.x + windPush(this.t) * dt; if (!blocked(nx, p.y)) p.x = nx; }   // 起風：站著不動也會被吹走
    this.follow(dt);
    const fy = p.y + 10;
    if (fy + 4 <= 74) p.safe = 'top'; else if (fy >= 114) p.safe = 'mid';
    // 車
    for (const L of this.lanes) {
      L.cd -= dt;
      if (L.cd <= 0) {
        const r = Math.random(), t = r < .45 ? 'scooter' : r < .9 ? 'car' : 'bus';
        const w = { scooter:16, car:24, bus:40 }[t], h = { scooter:11, car:13, bus:14 }[t];
        this.cars.push({ t, w, h, x: L.dir > 0 ? -w : W, y: L.y + 13 - h, v: L.v * L.dir, col: pick(CARC) });
        L.cd = Math.max((w + 16) / L.v, .9 + Math.random() * 1.5);
      }
    }
    const pb = { x:p.x + 2, y:p.y + 6, w:6, h:8 };
    for (const c of this.cars) {
      c.x += c.v * dt;
      if (p.inv <= 0 && ov(pb, { x:c.x, y:c.y + 2, w:c.w, h:c.h - 3 })) {
        sfx.hit(); addStress(3); day.ev.car++; this.min += 2; saveDay('street');
        p.y = p.safe === 'top' ? 50 : 106; p.inv = 1.5; p.frz = .5; this.flash = .3;
        if (this.mate) { this.trail = []; Object.assign(this.mate, { x:p.x, y:p.y, mv:false }); }
        this.say('叭叭！小心車子！', 1.5);
      }
    }
    this.cars = this.cars.filter(c => c.x > -50 && c.x < W + 50);
    // 經理
    const b = this.boss;
    if (b) {
      b.say = Math.max(0, b.say - dt);
      const chase = run.day >= 4 && fy >= 114 && fy <= 128 && Math.abs(p.x - b.x) < 70 && p.inv <= 0;
      if (chase) b.wait = 0;   // 發現主角就不發呆，直接追
      if (b.wait > 0) { b.wait -= dt; b.mv = false; }
      else {
        b.mv = true; b.anim += dt;
        if (chase) { const d = Math.sign(p.x - b.x); b.dir = d < 0 ? 'left' : 'right'; b.x = clamp(b.x + d * Math.min(b.sp * 1.3, pSpeed() * .9) * dt, 4, 240); }   // 追人最快是主角的九成，直線跑一定甩得掉
        else {
          b.x += (b.dir === 'right' ? 1 : -1) * b.sp * dt;
          if (b.x > 240) { b.x = 240; b.dir = 'left'; } else if (b.x < 4) { b.x = 4; b.dir = 'right'; }
          if (Math.random() < dt * .3) b.wait = .6 + Math.random();
        }
      }
      if (p.inv <= 0 && ov({ x:p.x + 1, y:p.y + 2, w:8, h:12 }, { x:b.x + 1, y:b.y + 2, w:8, h:12 })) {
        sfx.bad(); addStress(5); day.ev.boss++; this.min += 2; saveDay('street');
        p.frz = 1; p.inv = 2.2; b.say = 1.8; b.wait = 1.4; b.dir = p.x < b.x ? 'left' : 'right';
      }
    }
    // 互動
    const feet = { x:p.x + 1, y:p.y + 10, w:8, h:4 };
    this.zone = ZONES.find(z => (z.t !== 'cart' || day.cart) && ov(feet, z)) || null;
    if (hit('a') && this.zone) this.act(this.zone);
  },
  act(z) {
    if (z.t === 'office') {
      if (day.drink) { sfx.ok(); go('dayend', 'ok'); } else { sfx.sel(); this.say('還沒買到飲料…再去逛逛吧', 2); }
      return;
    }
    if (day.drink) { sfx.sel(); this.say('今天已經買過了，快回公司！', 2); return; }
    sfx.ok(); this.shop = { s:z.s, i:0, list:DR.filter(d => d.s === z.s), msg:'', mt:0 };
  },
  shopUpdate(dt) {
    const sh = this.shop;
    if ((sh.mt -= dt) <= 0) sh.msg = '';
    sh.i = nav(sh.i, sh.list.length);
    if (hit('b')) { sfx.sel(); this.shop = null; return; }
    if (hit('a')) {
      const d = sh.list[sh.i];
      if (!avail(d)) { sfx.bad(); sh.msg = d.cond === 'mate' ? '要揪同事一起來才能買喔' : d.cond === 'stress' ? '做完工作時壓力沒到 70，先不用黑糖' : '今天沒有賣喔'; sh.mt = 1.5; return; }
      const pay = cost(d);
      if (run.money < pay) { sfx.bad(); sh.msg = '錢不夠…'; sh.mt = 1.5; return; }
      run.money -= pay;
      const isNew = !save.owned[d.id];
      save.owned[d.id] = (save.owned[d.id] || 0) + 1;
      const before = run.stress; addStress(-heal(d));
      day.drink = d; day.isNew = isNew;
      day.log.push([day.mate ? `${d.n} ×2（揪同事）` : d.n, `-$${pay}`, C.y]);
      if (before > run.stress) day.log.push(['療癒效果', `-${before - run.stress}`, C.gr]);   // 壓力本來就是 0 時不列「-0」
      saveDay('street');   // 圖鑑、錢、壓力一起存，重新整理不能重買
      this.shop = null; sfx.coin();
      this.anim = { d, isNew, heal: before - run.stress, t:0, tick:-1, fan:false };
    }
  },
  draw() {
    const p = this.p;
    R(0, 14, W, 44, C.sl);
    tiles(58, 16); R(0, 73, W, 1, C.dg);
    R(0, 74, W, 40, '#3a3f55');
    for (let x = 0; x < W; x += 16) R(x, 93, 8, 2, C.y);
    for (let yy = 76; yy < 112; yy += 6) R(62, yy, 16, 3, 'rgba(244,244,244,.7)');
    tiles(114, 14); R(0, 114, W, 1, C.dg);
    R(0, 128, W, 42, C.st);
    tiles(170, 22);
    bld(6, 14, 64, 44, 0); bld(96, 14, 64, 44, 1); bld(186, 14, 64, 44, 2);
    tree(165, 34);
    if (day.cart) {
      R(70, 28, 28, 5, C.pu); for (let i = 0; i < 28; i += 4) R(70 + i, 28, 2, 5, C.y);
      R(83, 33, 2, 10, C.gy); R(73, 42, 22, 12, C.pu); R(73, 42, 22, 2, C.y); R(76, 53, 4, 4, C.k); R(88, 53, 4, 4, C.k);
      T('?', 84, 43.5, { align:'center', color:C.y, size:8 });
      if (this.t % .8 < .4) { R(68, 38, 1, 1, C.w); R(99, 46, 1, 1, C.w); } else { R(97, 36, 1, 1, C.w); R(69, 48, 1, 1, C.w); }
    } else tree(76, 34);
    bld(2, 128, 56, 42, 3); bld(198, 128, 56, 42, 4);
    R(80, 128, 96, 42, C.dg); R(80, 128, 96, 2, C.sl);
    for (let x = 84; x < 172; x += 12) { R(x, 132, 8, 7, C.lb); R(x, 132, 8, 1, C.cy); }
    R(100, 142, 56, 11, C.k); T('辛苦商事', 128, 143.5, { align:'center', color:C.w, shadow:false });
    for (const x of [84, 96, 152, 164]) { R(x, 156, 8, 7, C.lb); R(x, 156, 8, 1, C.cy); }
    R(117, 155, 22, 15, C.sl); R(118, 156, 20, 14, C.cy); R(127, 156, 2, 14, C.sl); R(110, 163, 5, 7, C.gr); R(141, 163, 5, 7, C.gr);
    // 人與車依深度排序
    const ents = this.cars.map(c => [c.y + c.h, () => this.car(c)]);
    if (this.boss) ents.push([this.boss.y + 14, () => person(this.boss, BM)]);
    if (this.mate) ents.push([this.mate.y + 14, () => person(this.mate, CM, 1, day.drink)]);
    if (!(p.inv > 0 && (this.t * 10 | 0) % 2 && p.frz <= 0)) ents.push([p.y + 14, () => {
      person(p, PM, 1, day.drink);
      if (run.stress > 70 && this.t % 1 < .6) R(p.x + 9, p.y + 1, 1, 2, C.cy);
      if ((day.weather === 'cold' || day.weather === 'damp') && this.t % 1.2 < .4 && p.dir !== 'up') R(p.x + (p.dir === 'left' ? -2 : p.dir === 'right' ? 10 : 4), p.y + 6, 2, 2, 'rgba(244,244,244,.8)');
    }]);
    ents.sort((a, b) => a[0] - b[0]).forEach(e => e[1]());
    if (this.drops) { R(0, 14, W, H, 'rgba(26,28,44,.22)'); for (const d of this.drops) R(d.x, d.y, 1, 3, 'rgba(115,239,247,.6)'); }
    if (this.leaves) for (const l of this.leaves) { R(l.x, l.y, 2, 2, (l.ph | 0) % 2 ? C.o : C.y); R(l.x + 1, l.y + 2, 1, 1, C.br); }
    if (day.weather === 'cold') R(0, 14, W, H, 'rgba(65,166,246,.12)');
    if (day.weather === 'damp') R(0, 14, W, H, 'rgba(148,176,194,.18)');   // 濕冷：灰濛濛
    if (day.weather === 'plum') R(0, 14, W, H, 'rgba(26,28,44,.12)');   // 梅雨：再暗一點
    if (day.weather === 'hot') R(0, 14, W, H, 'rgba(239,125,87,.12)');
    if (this.flash > 0) R(0, 0, W, H, 'rgba(177,62,83,.35)');
    hud(`15:${pad(Math.floor(this.min))}`);
    layer();
    // 疊加資訊
    const b = this.boss;
    if (b && b.say > 0) { const bx = clamp(b.x + 5, 34, W - 34); box(bx - 32, b.y - 14, 64, 12, C.w); T('上班時間跑去哪？', bx, b.y - 12, { align:'center', size:6, color:C.k, shadow:false }); }
    if (this.zone && !this.shop) {
      const ka = KA(), bw = ka.length * 6 + 4; box(p.x + 5.5 - bw / 2, p.y - 11, bw, 9, C.w); T(ka, p.x + 5.5, p.y - 10, { align:'center', size:6, color:C.k, shadow:false });
    }
    const label = this.zone ? (this.zone.t === 'office' ? (day.drink ? `${KA()} 回公司（今天任務完成）` : '公司門口') : `${KA()} 進入 ${SHOPS[this.zone.s].n}`) : '';
    const text = this.msg ? this.msg.text : label;
    if (text) { R(0, 178, W, 14, 'rgba(26,28,44,.85)'); T(text, 128, 180, { align:'center', size:8, color: this.msg ? C.w : C.y }); }
    if (this.shop) { layer(); this.drawShop(); }
    if (this.anim) { layer(); this.drawAnim(); }
  },
  animUpdate(dt) {
    const a = this.anim; a.t += dt;
    if (a.t > ANIM.lift && a.t < ANIM.sip) { const n = Math.floor(a.t * 5); if (n !== a.tick) { a.tick = n; tone(380 + Math.random() * 120, .05, 'triangle', .35); } }
    if (a.t >= ANIM.sip && !a.fan) { a.fan = true; sfx.fan(); }
    if (a.t >= ANIM.end) { this.anim = null; this.say(a.isNew ? '新飲料入手！趁時間內回公司吧' : day.mate ? '跟同事邊喝邊聊，回公司吧' : '呼～趁時間內回公司吧', 2.5); }
  },
  drawAnim() {
    const a = this.anim, t = a.t, d = a.d, happy = t >= ANIM.sip, k = 4;
    R(0, 0, W, H, 'rgba(26,28,44,.72)');
    box(40, 20, 176, 156, happy ? C.pu : C.te);
    if (happy) for (let i = 0; i < 14; i++) {
      const an = i / 14 * Math.PI * 2 + t * 1.5, rr = 52 + Math.sin(t * 6 + i) * 6;
      R(128 + Math.cos(an) * rr, 92 + Math.sin(an) * rr * .8, 2, 2, [C.y, C.w, C.cy, C.lg][i % 4]);
    }
    const x = 108, y = 58 + (happy ? -Math.round(Math.abs(Math.sin((t - ANIM.sip) * 7)) * 4) : 0);
    R(x - 4, y + 58, 48, 3, 'rgba(0,0,0,.25)');
    person(stand(x, y), this.outfit || PM, k);   // 員工旅遊時穿羽絨外套（見 trip.js 的 drawHkAnim）
    if (day.mate) person(stand(56, 104), CM, 2, d);
    if (happy) {
      for (const ex of [x + 12, x + 24]) { R(ex, y + 12, 4, 4, SKIN); R(ex, y + 14, 1, 1, C.k); R(ex + 1, y + 13, 2, 1, C.k); R(ex + 3, y + 14, 1, 1, C.k); }
      R(x + 9, y + 17, 3, 2, 'rgba(239,125,87,.8)'); R(x + 28, y + 17, 3, 2, 'rgba(239,125,87,.8)');
      R(x + 17, y + 20, 6, 1, C.k); R(x + 16, y + 19, 1, 1, C.k); R(x + 23, y + 19, 1, 1, C.k);
      const hb = Math.round(Math.sin(t * 5) * 2);
      spr(HEART, { x:C.r }, x - 14, y + 2 + hb); spr(HEART, { x:C.r }, x + 47, y + 6 - hb);
    } else if (t > ANIM.lift) R(x + 18, y + 19, 4, 3, C.k);
    // 杯子：從手邊舉到嘴邊，喝完再放下
    const straw = hasStraw(d);
    const sx0 = x + 30, sy0 = y + 30, tx = straw ? x + 4 : x + 8, ty = straw ? y + 21 : y + 16;
    const e = happy ? 1 - clamp((t - ANIM.sip) / .4, 0, 1) : clamp(t / ANIM.lift, 0, 1);
    const cx = Math.round(sx0 + (tx - sx0) * e), cy = Math.round(sy0 + (ty - sy0) * e);
    drawDrink(d, cx, cy, 2);
    if (d.cup === 'plastic' || d.cup === 'dome' || d.cup === 'glass') {
      const rows = Math.floor(9 * .9 * clamp((t - ANIM.lift) / (ANIM.sip - ANIM.lift), 0, 1));
      const c0 = d.cup === 'glass' ? 3 : 2, cw = d.cup === 'glass' ? 6 : 8;
      if (rows > 0) R(cx + c0 * 2, cy + 12, cw * 2, rows * 2, C.pa);
    }
    R(cx - 2, cy + 16, 4, 6, SKIN); R(cx + 22, cy + 16, 4, 6, SKIN);
    if (!happy && t > ANIM.lift) for (let i = 0; i < 3; i++) R(cx + 6 + i * 5, cy + 20 - ((t * 30 + i * 9) % 14), 2, 2, 'rgba(244,244,244,.7)');
    // 文字
    if (t < ANIM.lift) T('開動！', 128, 28, { align:'center', size:12, color:C.y });
    else if (!happy) T('咕嚕咕嚕…', 128, 28, { align:'center', size:12, color:C.cy });
    T(d.n, 128, 134, { align:'center', size:8 });
    if (happy) {
      T('呼～活過來了！', 128, 28, { align:'center', size:12, color:C.y });
      if (a.heal > 0) T(`壓力 -${a.heal}`, 128, 147, { align:'center', size:8, color:C.lg });
      if (a.isNew && t % .5 < .32) T('NEW!', 128, 159, { align:'center', size:8, color:C.o });
    }
  },
  car(c) {
    const x = Math.round(c.x), y = Math.round(c.y), rt = c.v > 0;
    if (c.t === 'scooter') {
      R(x + 2, y + 6, 12, 3, c.col); R(x + 1, y + 8, 4, 3, C.k); R(x + 11, y + 8, 4, 3, C.k);
      R(x + 6, y, 4, 4, c.col === C.w ? C.r : C.w); R(x + 6, y + 4, 4, 3, C.sl); R(rt ? x + 14 : x + 1, y + 5, 1, 2, C.y);
    } else if (c.t === 'car') {
      R(x, y + 4, 24, 6, c.col); R(x + 5, y, 14, 5, c.col); R(x + 7, y + 1, 4, 3, C.cy); R(x + 13, y + 1, 4, 3, C.cy);
      R(x + 3, y + 9, 5, 4, C.k); R(x + 16, y + 9, 5, 4, C.k); R(rt ? x + 23 : x, y + 5, 1, 2, C.y);
    } else {
      R(x, y, 40, 11, C.y); R(x, y + 7, 40, 2, C.o);
      for (let i = 3; i < 36; i += 7) R(x + i, y + 2, 5, 4, C.cy);
      R(x + 5, y + 10, 6, 4, C.k); R(x + 29, y + 10, 6, 4, C.k);
    }
  },
  drawShop() {
    const sh = this.shop, S0 = SHOPS[sh.s], d = sh.list[sh.i], av = avail(d), own = !!save.owned[d.id];
    R(0, 0, W, H, 'rgba(26,28,44,.6)');
    panel(16, 172, S0.a1, S0.a1 === C.pu ? C.y : C.k, S0.n);
    sh.list.forEach((x, i) => {
      const y = 38 + i * 16, a = avail(x), o = !!save.owned[x.id];
      rowSel(y, i === sh.i);
      if (!o && a) spr(STAR, { y:C.y }, 18, y + 2.5);
      T(x.n, 26, y + 0.5, { color: !a ? C.dg : run.money < cost(x) ? C.gy : C.w, max:84 });
      T(a ? `$${cost(x)}` : '限定', 140, y + 0.5, { align:'right', size:8, color: !a ? C.o : run.money < cost(x) ? C.r : C.y });
    });
    T(`今天：${WN[day.weather]}${day.wd === 4 ? '・週五' : ''}${day.mate ? '・揪同事' : ''}`, 14, 128, { size:6, color:C.gy });
    spr(STAR, { y:C.y }, 14, 142); T('＝還沒喝過', 21, 140.5, { size:6, color:C.gy });
    R(150, 36, 94, 64, C.sl);
    drawDrink(d, 179, 44, 3, !(av || own));
    T(d.n, 197, 104, { align:'center', max:90 });
    if (av) {
      T(`$${cost(d)}${day.mate ? '（兩杯）' : ''}・壓力 -${heal(d)}`, 197, 116, { align:'center', size:6, color:C.y });
      wrap(d.d, 14).slice(0, 3).forEach((l, i) => T(l, 197, 128 + i * 9, { align:'center', size:6, color:C.gy }));
    } else T(HINT[d.cond], 197, 118, { align:'center', size:6, color:C.o });
    panelFoot(170, sh.msg, `${KA()} 購買　${KB()} 離開`, C.r);
  },
};

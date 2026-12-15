// 上班小遊戲：用抽籤袋輪流出現，每種都輪過一次才重新洗牌（見 state.js 的 drawTask）
// 每種任務在 SC.work 上有 xxxInit / xxxUpdate / xxxDraw 三個方法，任務清單見 data.js 的 TASKS
'use strict';
const BUG = ['l...l', '.rrr.', 'lrkrl', '.rrr.', 'l...l'];
const BGC = 3, BGR = 4;   // 修 bug 的程式碼格：3 欄 × 4 列
const DOLLAR = ['.x.', 'xxx', 'x..', 'xxx', '..x', 'xxx', '.x.'];
const PHONES = { up:[128, 61], left:[94, 76], right:[162, 76], down:[128, 91] };   // 分機面板上四支電話的中心點
const SIDE = { up:'上蓋', down:'紙匣', left:'左側蓋', right:'右側蓋' }, OPP = { up:'down', down:'up', left:'right', right:'left' };
SC.work = {
  // arg === 'ot'：三點選擇繼續工作，加班再玩一輪（換一種跟今天不同的小遊戲，15:00–18:00）
  enter(arg) {
    this.ot = arg === 'ot';
    this.task = this.ot ? drawTask('otBag', day.task) : TASKS[day.task] ? day.task : 'doc';
    this.intro = true; this.it = 0; this.t = -.8; this.at = 0;   // 先顯示介紹橫幅，按確定後倒數 0.8 秒開始
    this.dur = this.task === 'order' ? 10 : 15;   // 記飲料訂單看訂單時時間會停住，總時間短一點
    this.done = 0; this.miss = 0; this.shake = 0; this.end = false; this.et = 0; this.choice = 0;
    this.msg = ''; this.mt = 0; this.mc = C.r; this.nod = 0;
    this.mate = !this.ot && !stayWeek(run.day) && Math.random() < .45; this.rej = 0; this.acc = 0;   // 做完工作時同事隨機出現
    this[this.task + 'Init']();
    music('work');
    saveDay(this.ot ? 'ot' : 'work');
  },
  say(m, c = C.r, t = 1.2) { this.msg = m; this.mc = c; this.mt = t; },
  opts() { return this.mate ? ['self', 'mate', 'work'] : ['self', 'work']; },
  oops(m) { this.miss++; this.shake = .25; sfx.bad(); if (m) this.say(m); },
  good() { this.done++; sfx.coin(); },

  // ---- 處理公文：照順序按方向鍵 ----
  docInit() { this.newSeq(); },
  newSeq() { const n = 3 + Math.min(4, this.done >> 1); this.seq = Array.from({ length:n }, () => pick(DIRS)); this.idx = 0; },
  docUpdate() {
    for (const d of DIRS) if (hit(d)) {
      if (d === this.seq[this.idx]) { this.idx++; sfx.sel(); if (this.idx >= this.seq.length) { this.good(); this.newSeq(); } }
      else this.oops();
      break;
    }
  },
  docDraw(sx) {
    const n = this.seq.length, tw = n * 17 - 3, x0 = 128 - tw / 2 + sx;
    this.seq.forEach((d, i) => {
      const x = x0 + i * 17, cur = i === this.idx;
      R(x, 62, 14, 14, i < this.idx ? C.gr : cur ? C.y : C.sl);
      spr(ARROWS[d], { x: i < this.idx ? C.k : cur ? C.k : C.w }, x + 3.5, 65.5);
    });
    T('照順序按方向鍵！', 128 + sx, 45, { align:'center', size:6, color:C.cy });
    T(`完成 ${this.done} 件`, 128 + sx, 84, { align:'center', size:6, color:C.lg });
  },

  // ---- 修 bug：移動游標抓 bug ----
  bugInit() { this.cx = 1; this.cy = 1; this.bugs = []; this.fx = []; this.spawnT = 0; this.spawn(); },
  spawn() {
    const free = [];
    for (let y = 0; y < BGR; y++) for (let x = 0; x < BGC; x++) if (!this.bugs.some(b => b.x === x && b.y === y) && !(x === this.cx && y === this.cy)) free.push([x, y]);
    if (!free.length) return;
    const far = free.filter(([x, y]) => Math.abs(x - this.cx) + Math.abs(y - this.cy) >= 2);   // 盡量出現在離游標遠一點的地方
    const [x, y] = pick(far.length ? far : free), life = Math.max(2.5, 4.5 - this.done * .15);
    this.bugs.push({ x, y, life, max:life });
  },
  bugUpdate(dt) {
    this.fx = this.fx.filter(f => (f.t -= dt) > 0);
    // bug 放太久就上線了
    for (const b of this.bugs) b.life -= dt;
    for (const b of this.bugs.filter(b => b.life <= 0)) { this.oops('bug 跑到正式環境了！'); this.fx.push({ x:b.x, y:b.y, t:.3, c:C.r }); }
    this.bugs = this.bugs.filter(b => b.life > 0);
    const cap = 1 + Math.min(2, this.done >> 2);
    this.spawnT -= dt;
    if (this.bugs.length < cap && this.spawnT <= 0) { this.spawn(); this.spawnT = 1.6; }
    if (hit('up')) { this.cy = (this.cy + BGR - 1) % BGR; sfx.sel(); }
    if (hit('down')) { this.cy = (this.cy + 1) % BGR; sfx.sel(); }
    if (hit('left')) { this.cx = (this.cx + BGC - 1) % BGC; sfx.sel(); }
    if (hit('right')) { this.cx = (this.cx + 1) % BGC; sfx.sel(); }
    if (hit('a')) {
      const i = this.bugs.findIndex(b => b.x === this.cx && b.y === this.cy);
      if (i < 0) { this.oops('這行沒有 bug 啦…'); return; }
      this.bugs.splice(i, 1); this.good();
      if (!this.bugs.length) this.spawnT = Math.max(this.spawnT, .5);   // 清空後喘口氣，下一隻稍後出現
      this.fx.push({ x:this.cx, y:this.cy, t:.3, c:C.gr });
      // 修一個 bug 生出兩個（不受 cap 限制，但畫面上最多 5 隻）
      if (this.done >= 2 && Math.random() < .25 && this.bugs.length < 5) {
        for (let i = 0; i < 2 && this.bugs.length < 5; i++) this.spawn();
        this.say('修一個 bug 生出兩個！', C.o);
      }
    }
  },
  bugDraw(sx) {
    const cell = (x, y) => [64 + sx + x * 43, 53 + y * 12];
    T(`移到 bug 上按${KA()}！　已修 ${this.done} 隻`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
    for (let y = 0; y < BGR; y++) for (let x = 0; x < BGC; x++) {
      const [px, py] = cell(x, y), s = x * 7 + y * 13;
      R(px, py, 41, 10, C.k);
      R(px + 2, py + 4, 2, 2, C.dg);   // 行號
      R(px + 6 + (s % 3) * 2, py + 4, 8 + s % 7, 2, [C.pu, C.lb, C.o][s % 3]);
      R(px + 18 + s % 5, py + 4, 6 + (s >> 1) % 9, 2, [C.gr, C.w, C.y][(s >> 2) % 3]);
    }
    for (const f of this.fx) { const [px, py] = cell(f.x, f.y); R(px, py, 41, 10, f.c); }
    for (const b of this.bugs) {
      if (b.life < 1 && this.t % .2 < .1) continue;   // 快上線了，閃爍
      const [px, py] = cell(b.x, b.y), wig = Math.round(Math.sin(this.t * 12 + b.x * 3 + b.y) * 1);
      R(px, py, 41, 10, '#4a2036');   // 有 bug 的那行底色變暗紅
      spr(BUG, { l:C.pa, r: b.life < 1 ? C.o : C.r, k:C.k }, px + 16 + wig, py, false, 2);
    }
    const [cx, cy] = cell(this.cx, this.cy);
    outline(cx - 1, cy - 1, 43, 12, C.y);
  },

  // ---- 蓋章：公文從右往左滑，進紅框時按確定 ----
  stampInit() { this.docs = []; this.spawnT = 0; this.flash = 0; },
  stampUpdate(dt) {
    this.flash = Math.max(0, this.flash - dt);
    const sp = Math.min(95, 55 + this.done * 3);
    this.spawnT -= dt;
    if (this.spawnT <= 0) { this.docs.push({ x:196, bill: this.docs.length > 0 && Math.random() < .25, st:false, gone:false }); this.spawnT = Math.max(.75, 1.15 - this.done * .03); }
    for (const d of this.docs) {
      d.x -= sp * dt;
      if (!d.bill && !d.st && !d.gone && d.x + 12 < 114) { d.gone = true; this.oops('漏蓋了一張！'); }
    }
    this.docs = this.docs.filter(d => d.x > 36);
    if (hit('a')) {
      this.flash = .12;
      const d = this.docs.find(d => !d.st && Math.abs(d.x + 12 - 128) <= 14);
      if (!d) this.oops(this.docs.some(d => d.st && Math.abs(d.x + 12 - 128) <= 14) ? '這張已經蓋過了！' : '紅框裡沒有公文…');
      else { d.st = true; if (d.bill) this.oops('那是經理的私人帳單！'); else this.good(); }
    }
  },
  stampDraw(sx) {
    T(`紅框裡按${KA()}蓋章！　已蓋 ${this.done} 張`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
    R(60 + sx, 92, 136, 4, C.dg);   // 輸送帶
    g.save(); g.beginPath(); g.rect(60 + sx, 40, 136, 64); g.clip();
    for (const d of this.docs) {
      const x = Math.round(d.x) + sx;
      R(x, 56, 24, 34, d.bill ? '#ffc4d6' : C.w); R(x, 89, 24, 1, C.gy);
      if (d.bill) spr(DOLLAR, { x:C.r }, x + 10.5, 60.5);
      else for (let i = 0; i < 4; i++) R(x + 4, 61 + i * 5, i === 3 ? 10 : 16, 2, C.gy);
      if (d.st) { R(x + 8, 72, 8, 8, C.r); R(x + 10, 74, 4, 4, d.bill ? '#ffc4d6' : C.w); }   // 紅色印章
    }
    g.restore();
    const fc = this.flash > 0 ? C.w : C.r;
    outline(113 + sx, 52, 30, 40, fc, 2);
  },

  // ---- 接電話：方向鍵選分機，確定接起 ----
  phoneInit() { this.sel = 'up'; this.ph = {}; for (const k of DIRS) this.ph[k] = { ring:0, max:1, talk:0 }; this.spawnT = .3; },
  phoneUpdate(dt) {
    for (const k of DIRS) {
      const p = this.ph[k];
      p.talk = Math.max(0, p.talk - dt);
      if (p.ring > 0 && (p.ring -= dt) <= 0) { p.ring = 0; this.oops('對方掛掉了…'); }
    }
    const idle = DIRS.filter(k => !this.ph[k].ring && !this.ph[k].talk), ringing = DIRS.some(k => this.ph[k].ring);
    this.spawnT -= dt;
    if (!ringing) this.spawnT = Math.min(this.spawnT, .9);   // 都沒在響時，下一通不會等太久
    if (this.spawnT <= 0 && idle.length) {
      const p = this.ph[pick(idle)]; p.ring = p.max = Math.max(2, 3.2 - this.done * .08);
      this.spawnT = Math.max(1, 1.35 - this.done * .025);
    }
    for (const k of DIRS) if (hit(k)) { this.sel = k; sfx.sel(); }
    if (hit('a')) {
      const p = this.ph[this.sel];
      if (p.ring > 0) { p.ring = 0; p.talk = .6; this.good(); this.say('您好，辛苦商事！', C.lg, .6); }
      else this.oops('這支沒有在響…');
    }
  },
  phoneDraw(sx) {
    T(`選響鈴的分機按${KA()}！　已接 ${this.done} 通`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
    T('分機', 128 + sx, 73, { align:'center', size:6, color:C.dg });
    for (const k of DIRS) {
      const p = this.ph[k], [cx, cy] = PHONES[k], ring = p.ring > 0, warn = ring && p.ring < 1;
      const wob = ring ? Math.round(Math.sin(this.t * 40)) : 0, x = cx - 9 + sx + wob, y = cy - 6;
      if (k === this.sel) outline(x - 3, y - 3, 24, 18, C.y);
      R(x + 2, y + 5, 14, 7, ring ? (warn && this.t % .2 < .1 ? C.o : C.r) : C.pa);   // 機身
      R(x, y + (ring ? 0 : 2), 18, 3, C.k);   // 話筒（響鈴時跳起來）
      R(x + 6, y + 7, 6, 3, C.sl);
      if (p.talk > 0) R(x + 7, y + 7, 4, 1, C.lg);
      if (ring) { R(x - 2, y - 1, 1, 3, C.y); R(x + 19, y - 1, 1, 3, C.y); }
    }
  },

  // ---- 開會：視訊會議，經理看鏡頭時點頭 ----
  meetInit() { this.st = 'talk'; this.pt = rnd(.4, .9); this.nodded = false; this.side = 'left'; },
  meetUpdate(dt) {
    this.pt -= dt;
    if (this.pt <= 0) {
      if (this.st === 'talk') { this.st = 'warn'; this.pt = .3; }
      else if (this.st === 'warn') {
        if (this.done > 0 && Math.random() < .25) { this.st = 'side'; this.side = pick(['left', 'right']); this.pt = .7; }
        else { this.st = 'look'; this.nodded = false; this.pt = Math.max(.55, .9 - this.done * .025); }
      } else {
        if (this.st === 'look' && !this.nodded) this.oops('被發現在發呆！');
        this.st = 'talk'; this.pt = rnd(.15, .45);
      }
    }
    if (hit('a')) {
      if (this.st === 'look' && !this.nodded) { this.nodded = true; this.good(); this.nod = .25; this.say('（點頭）嗯嗯，好的！', C.lg, .6); this.pt = Math.min(this.pt, .25); }
      else if (this.st !== 'look') this.oops(this.st === 'side' ? '經理在看別人啦！' : '亂點頭被發現了！');
    }
  },
  meetDraw(sx) {
    T(`經理看鏡頭時按${KA()}點頭！　已點 ${this.done} 次`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
    R(64 + sx, 52, 96, 48, C.st); R(64 + sx, 52, 96, 8, C.k); R(70 + sx, 63, 50, 22, C.w);   // 會議室牆面、視訊標題列、白板
    for (let i = 0; i < 3; i++) R(74 + sx, 67 + i * 6, 20 + (i * 13) % 22, 2, [C.bl, C.r, C.gr][i]);
    R(64 + sx, 90, 96, 10, '#8b5a3c');
    const dir = this.st === 'look' ? 'down' : this.st === 'side' ? this.side : 'up';
    person(stand(116 + sx, 62, dir), BM, 2);
    if (this.st === 'warn') T('嗯…', 142 + sx, 62, { size:6, color:C.y });
    if (this.st === 'look') { R(66 + sx, 54, 4, 4, C.r); T('看鏡頭', 72 + sx, 52.5, { size:6, color:C.r }); }
    // 右側兩格是其他與會者
    for (let i = 0; i < 2; i++) { R(164 + sx, 52 + i * 25, 28, 23, C.sl); person(stand(173 + sx, 56 + i * 25), GM, 1); }
  },

  // ---- 記飲料訂單：先看同事點什麼，再一項一項用方向鍵選；四個選項排成十字，位置就是要按的方向 ----
  orderInit() { this.orders = 0; this.newOrder(); },
  newOrder() {
    const n = Math.min(4, 2 + this.orders), names = DR.filter(d => d.n.length <= 7).map(d => d.n);   // 品項、甜度起跳，之後多冰塊、加料
    this.ord = ['品項', '甜度', '冰塊', '加料'].slice(0, n).map(k => {
      const all = k === '品項' ? names : ORDER[k], ans = pick(all);
      return { k, ans, opts: shuf([ans, ...shuf(all.filter(v => v !== ans)).slice(0, 3)]) };   // opts 依 DIRS 順序：上、右、下、左
    });
    this.oi = 0; this.os = 'show'; this.pt = this.pmax = .8 + n * .5;
  },
  orderUpdate(dt) {
    if (this.os === 'show') { if ((this.pt -= dt) <= 0 || hit('a')) { this.os = 'input'; this.pt = 4; sfx.sel(); } return; }   // 每一項有 4 秒可以選
    if (this.os !== 'input') { if ((this.pt -= dt) <= 0) this.newOrder(); return; }   // ok／fail：停一下再換下一單
    const f = this.ord[this.oi];
    if ((this.pt -= dt) <= 0) { this.oops('同事等不及了…'); this.os = 'fail'; this.pt = .9; return; }
    for (let i = 0; i < 4; i++) if (hit(DIRS[i])) {
      if (f.opts[i] === f.ans) {
        this.good(); this.pt = 4;
        if (++this.oi >= this.ord.length) { this.orders++; this.os = 'ok'; this.pt = .5; this.say('同事：謝啦！', C.lg, .6); }
      } else { this.oops(`記錯了！是「${f.ans}」`); this.os = 'fail'; this.pt = .9; }
      break;
    }
  },
  orderDraw(sx) {
    if (this.os === 'show') {
      T('同事：「幫我買…」', 128 + sx, 43, { align:'center', size:6, color:C.cy });
      T(this.ord[0].ans, 128 + sx, 56, { align:'center', color:C.y });
      if (this.ord.length > 1) T(this.ord.slice(1).map(f => f.ans).join('／'), 128 + sx, 68, { align:'center' });
      R(80 + sx, 84, 96, 3, C.sl); R(80 + sx, 84, Math.round(96 * clamp(this.pt / this.pmax, 0, 1)), 3, C.o);
      T(`記好了按${KA()}`, 128 + sx, 92, { align:'center', size:6, color:C.lg });
      return;
    }
    if (this.os === 'ok') { T('訂單全對！', 128 + sx, 68, { align:'center', color:C.lg }); return; }
    const f = this.ord[Math.min(this.oi, this.ord.length - 1)], fail = this.os === 'fail';
    T(`${f.k}是？（${this.oi + 1}/${this.ord.length}）　已記對 ${this.done} 項`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
    f.opts.forEach((o, i) => {
      const d = DIRS[i], c = fail ? (o === f.ans ? C.lg : C.dg) : C.w, ac = fail ? c : C.y, w = Math.min(54, [...o].length * 8);
      if (d === 'left') { spr(ARROWS.left, { x:ac }, 62 + sx, 72); T(o, 72 + sx, 71, { color:c, max:54 }); }
      else if (d === 'right') { spr(ARROWS.right, { x:ac }, 187 + sx, 72); T(o, 184 + sx, 71, { color:c, align:'right', max:54 }); }
      else {   // 上、下：箭頭加文字一起置中
        const x0 = 128 - (w + 10) / 2 + sx, y = d === 'up' ? 54 : 88;
        spr(ARROWS[d], { x:ac }, x0, y + 1); T(o, x0 + 10, y, { color:c, max:54 });
      }
    });
    if (!fail) { R(80 + sx, 100, 96, 2, C.sl); const w = Math.round(96 * clamp(this.pt / 4, 0, 1)); R(80 + sx, 100, w, 2, this.pt < 1.5 ? C.r : C.o); }   // 剩餘時間
  },

  // ---- 修印表機：開蓋（方向）→（搖碳粉匣）→ 連按確定拉卡紙 → 關蓋（反方向）----
  // 修好一台算一件；修好的台數（jams）越多，卡紙越難拉，也開始要搖碳粉匣
  printInit() { this.nextT = 0; this.wig = 0; this.jams = 0; this.newJam(); },
  newJam() {
    const d = pick(DIRS);
    this.steps = [{ k:'open', d }];
    if (this.jams >= 1 && Math.random() < .4) this.steps.push({ k:'shake', n:4, c:0, last:null });
    this.steps.push({ k:'pull', n: 3 + Math.min(3, this.jams), c:0 }, { k:'close', d:OPP[d] });
    this.si = 0; this.side = d; this.open = false;
  },
  printNext() {
    if (++this.si < this.steps.length) return;
    this.good(); this.jams++; this.say(`印表機復活了！（第 ${this.jams} 台）`, C.lg, .6); this.nextT = .45;
  },
  printUpdate(dt) {
    this.wig = Math.max(0, this.wig - dt);
    if (this.nextT > 0) { if ((this.nextT -= dt) <= 0) this.newJam(); return; }
    const s = this.steps[this.si], d = DIRS.find(k => hit(k)), a = hit('a');
    if (!d && !a) return;
    if (s.k === 'open' || s.k === 'close') {
      if (d === s.d) { sfx.sel(); this.open = s.k === 'open'; this.printNext(); }
      else if (!d) this.oops(s.k === 'open' ? '先用方向鍵打開蓋子！' : '先用方向鍵關上蓋子！');   // 按了確定
      else this.oops(s.k === 'open' ? '不是那邊的蓋子…' : '蓋子要推回去啦！');
    } else if (s.k === 'pull') {
      if (a) { s.c++; sfx.sel(); this.wig = .1; if (s.c >= s.n) this.printNext(); }
      else this.oops('先把卡紙拉出來！');
    } else {   // 搖碳粉匣：左右交替按，哪邊先都可以
      if ((d === 'left' || d === 'right') && d !== s.last) { s.c++; s.last = d; sfx.sel(); this.wig = .1; if (s.c >= s.n) this.printNext(); }
      else this.oops('碳粉匣要左右交替搖！');
    }
  },
  printDraw(sx) {
    T(`照指示修印表機！　已修好 ${this.jams} 台`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
    const s = this.steps[this.si], x = 104 + sx, w = this.wig > 0 ? 1 : 0;
    // 指示
    const say = (txt, arrows) => {
      T(txt, 128 + sx, 52, { align:'center', color:C.y });
      const half = txt.length * 4;
      if (arrows[0]) spr(ARROWS[arrows[0]], { x:C.y }, 128 + sx - half - 11, 53);
      if (arrows[1]) spr(ARROWS[arrows[1]], { x:C.y }, 128 + sx + half + 4, 53);
    };
    if (this.nextT > 0) T('修好了！', 128 + sx, 52, { align:'center', color:C.lg });
    else if (s.k === 'open') say(`打開${SIDE[s.d]}`, [s.d]);
    else if (s.k === 'close') say(`關上${SIDE[this.side]}`, [s.d]);
    else if (s.k === 'pull') say(`連按${KA()}拉出卡紙 ${s.c}/${s.n}`, []);
    else say(`左右交替搖碳粉匣 ${s.c}/${s.n}`, ['left', 'right']);
    if (this.nextT <= 0) T(`步驟 ${this.si + 1}/${this.steps.length}`, 192 + sx, 96, { align:'right', size:6, color:C.gy });
    // 印表機本體
    const op = this.open && this.nextT <= 0, sd = this.side;
    g.save(); g.translate(0, 3);   // 印表機往下挪一點，打開上蓋時卡紙才不會碰到指示文字
    R(x, 66, 48, 4, C.gy); R(x + 6, 67, 36, 1, C.k);   // 上蓋與出紙口
    R(x, 70, 48, 22, C.pa); R(x + 4, 92, 40, 4, C.gy);   // 機身、紙匣
    R(x + 38, 74, 6, 3, C.sl); R(x + 39, 75, 2, 1, this.nextT > 0 ? C.gr : this.t % .5 < .25 ? C.r : C.o);   // 狀態燈
    if (op) {
      if (sd === 'up') { R(x, 66, 48, 4, C.k); R(x, 61, 48, 3, C.gy); }
      if (sd === 'down') { R(x + 4, 92, 40, 4, C.k); R(x + 4, 97, 40, 4, C.gy); }
      if (sd === 'left') { R(x, 72, 5, 18, C.k); R(x - 7, 71, 4, 20, C.gy); }
      if (sd === 'right') { R(x + 43, 72, 5, 18, C.k); R(x + 51, 71, 4, 20, C.gy); }
    }
    // 卡住的紙：還沒拉完的長度
    const pull = this.steps.find(t => t.k === 'pull'), L = pull ? Math.round(10 * (1 - pull.c / pull.n)) : 0;
    if (op && L > 0) {
      const wx = w * (this.t % .1 < .05 ? 1 : -1);
      if (sd === 'up') { const u = Math.min(L, 6); R(x + 16 + wx, 66 - u, 16, u, C.w); R(x + 20 + wx, 66 - u, 8, 1, C.gy); }
      if (sd === 'down') { R(x + 14 + wx, 96, 20, Math.min(L, 4), C.w); }
      if (sd === 'left') { R(x - L, 76 + wx, L, 8, C.w); R(x - L, 79 + wx, L, 1, C.gy); }
      if (sd === 'right') { R(x + 48, 76 + wx, L, 8, C.w); R(x + 48, 79 + wx, L, 1, C.gy); }
    }
    if (this.nextT <= 0 && s && s.k === 'shake') { const o = s.last === 'left' ? -2 : s.last === 'right' ? 2 : 0; R(x + 14 + o, 78, 20, 6, C.k); R(x + 16 + o, 79, 4, 1, C.dg); }   // 碳粉匣
    g.restore();
  },

  // 開場橫幅：這次抽到的遊戲情境與操作，按確定才開始計時
  banner(tk) {
    R(0, 17, W, H - 17, 'rgba(26,28,44,.6)');
    R(0, 34, W, 126, C.k); R(0, 34, W, 2, C.y); R(0, 158, W, 2, C.y);
    T(`${this.ot ? '加班工作' : '今天的工作'}・約 ${this.dur} 秒`, 128, 40, { align:'center', size:6, color:C.cy });
    T(tk.n, 128, 49, { align:'center', size:12, color:C.y });
    T(tk.scene, 128, 66, { align:'center', color:C.w, max:240 });
    const n = tk.how.length, y0 = 80 + (3 - n) * 6.5;   // 操作說明 2～3 行，置中在同一塊區域
    R(12, y0, 232, n * 13 + 5, C.sl);
    tk.how.forEach((s, i) => { R(19, y0 + 7 + i * 13, 3, 3, C.o); T(K(s), 26, y0 + 4 + i * 13, { max:214 }); });
    T('完成越多賺越多，失誤會增加壓力', 128, 130, { align:'center', size:6, color:C.gy });
    if (this.it % 1 < .65) T(`${KA()} ${this.ot ? '開始加班' : '開始上班'}`, 128, 143, { align:'center', color:C.lg });
  },
  update(dt) {
    if (this.end) {
      this.et += dt;
      if (this.et < .8) return;
      if (this.rej > 0) { if ((this.rej -= dt) <= 0) go('street'); return; }   // 被拒絕：看完訊息直接自己去買
      if (this.acc > 0) { if ((this.acc -= dt) <= 0) go('street', 'mate'); return; }   // 答應：看完回應一起出門
      const opts = this.opts();
      if (!this.ot) this.choice = nav(this.choice, opts.length, ['left', 'up'], ['right', 'down']);
      if (hit('a')) {
        if (this.ot) { sfx.ok(); go('dayend', 'work'); return; }
        const o = opts[this.choice];
        if (o === 'mate') {
          if (Math.random() < .3) {   // 同事要去跟經理 1 on 1，被拒絕
            sfx.bad(); this.rej = 2.2; this.why = pick(REJECT);   // 同事說完拒絕的話才離開（rej 倒數完直接自己上街）
            addStress(5); day.log.push(['揪同事被拒絕', '+5', C.r]); saveDay('pm');
          } else { sfx.ok(); this.acc = 1.8; this.why = pick(ACCEPT); }
        } else { sfx.ok(); if (o === 'self') go('street'); else go('work', 'ot'); }
      }
      return;
    }
    if (this.intro) { this.it += dt; if (this.it > .4 && hit('a')) { this.intro = false; sfx.ok(); } return; }   // 介紹橫幅：計時還沒開始
    const hold = this.t >= 0 && this.task === 'order' && this.os === 'show';   // 記飲料訂單在看同事點什麼時，上班時間停住
    if (!hold) this.t += dt;
    this.at += dt;   // 動畫用的時間（窗外下雨），時間停住時照樣動
    this.shake = Math.max(0, this.shake - dt); this.mt = Math.max(0, this.mt - dt); this.nod = Math.max(0, this.nod - dt);
    if (this.t < 0) return;
    if (this.t >= this.dur) {
      this.end = true; music(null); sfx.fan();
      const phone = !this.ot && day.stayEv === 'phone';   // 留守驚喜：一個人代接全公司電話，收入 ×1.5、壓力 +5
      this.earn = Math.round((60 + this.done * TASKS[this.task].pay) * (phone ? 1.5 : 1)); this.ws = WORK_STRESS + this.miss * 2 + (phone ? 5 : 0);
      run.money += this.earn; addStress(this.ws);
      if (!this.ot) day.ws = run.stress;   // 做完工作時的壓力，決定能不能買黑糖
      const tk = TASKS[this.task];
      day.log.push([`${this.ot ? '加班' : ''}${tk.done} ${this.done} ${tk.unit}${phone ? '・代接電話' : ''}`, `+$${this.earn}`, C.lg], [this.ot ? '加班壓力' : '工作壓力', `+${this.ws}`, C.r]);
      if (!this.ot && stayWeek(run.day)) { run.money += STAY_PAY; day.log.push(['留守津貼', `+$${STAY_PAY}`, C.lg]); }   // 同事都去北海道了，一個人顧辦公室
      saveDay(this.ot ? 'otdone' : 'pm');
      return;
    }
    this[this.task + 'Update'](dt);
  },
  draw() {
    const sx = this.shake > 0 ? (Math.random() * 4 - 2) | 0 : 0, tk = TASKS[this.task];
    R(0, 0, W, H, C.gy); R(0, 140, W, 52, C.dg); R(0, 140, W, 2, C.sl);
    const sky = this.ot ? C.pu : { sun:C.lb, rain:C.dg, cold:'#a9c6e8', hot:C.o, plum:C.sl, typhoon:C.sl, wind:'#8fc9e0', damp:C.gy }[day.weather];
    R(10, 22, 38, 34, C.w); R(12, 24, 34, 30, sky); R(28, 24, 2, 30, C.w);
    if (wet(day.weather)) for (let i = 0; i < 8; i++) R(14 + (i * 7) % 30, 26 + ((i * 11 + this.at * 60) % 26), 1, 3, C.cy);
    // 待辦堆（左）與完成堆（右）
    const left = Math.max(2, 30 - this.done * 3);
    for (let i = 0; i < left; i += 2) R(24, 116 - i, 22, 2, i % 4 ? C.w : C.pa);
    for (let i = 0; i < Math.min(30, this.done * 3); i += 2) R(210, 116 - i, 22, 2, i % 4 ? C.w : C.pa);
    R(16, 118, 224, 6, '#8b5a3c'); R(16, 124, 224, 3, '#5e3a26'); R(22, 127, 4, 14, '#5e3a26'); R(230, 127, 4, 14, '#5e3a26');
    R(56 + sx, 36, 144, 74, C.sl); R(60 + sx, 40, 136, 64, C.nv); R(120, 110, 16, 8, C.sl);
    if (this.t >= 0 && !this.end) this[this.task + 'Draw'](sx);
    if (this.mt > 0 && !this.end) T(this.msg, 128, 24, { align:'center', size:6, color:this.mc });
    R(104, 128, 28, 20, C.nv);
    person(stand(108, 124 + (this.nod > 0 ? 2 : 0), 'up'), PM, 2);
    if (this.end && this.mate) person(stand(150, 128, 'left'), CM, 2);
    const h0 = this.ot ? 15 : 9, hs = this.ot ? 3 : 6, f = clamp(this.t / this.dur, 0, 1);   // 上班 09–15 點、加班 15–18 點
    hud(this.t < 0 ? `${pad(h0)}:00` : f >= 1 ? `${pad(h0 + hs)}:00` : `${pad(h0 + Math.floor(f * hs))}:${pad(Math.floor(f * hs * 60) % 60)}`);   // 結束時顯示 15:00／18:00
    R(0, 14, W, 3, C.sl); R(0, 14, Math.round(W * clamp(this.t / this.dur, 0, 1)), 3, C.o);
    if (this.intro) { this.banner(tk); return; }
    if (this.t < 0) { box(88, 70, 80, 30); T('開始！', 128, 79, { align:'center', size:12, color:C.y }); }
    if (this.end) {
      R(0, 64, W, 64, C.k); R(0, 64, W, 2, C.y); R(0, 126, W, 2, C.y);
      T(this.ot ? '六點了！終於下班！' : '下午三點！飲料時間！', 128, 72, { align:'center', size:12, color:C.y });
      T(`${tk.done} ${this.done} ${tk.unit}　收入 +$${this.earn}　壓力 +${this.ws}`, 128, 88, { align:'center', size:6 });
      if (this.ot) { if (this.et % 1 < .6) T(`${KA()} 下班`, 128, 108, { align:'center', color:C.lg }); }
      else if (this.acc > 0) {
        T(`同事：「${this.why}」`, 128, 102, { align:'center', size:8, color:C.w, max:240 });
        T('一起去買飲料！', 128, 116, { align:'center', size:6, color:C.lg });
      } else if (this.rej > 0) {
        T(`同事：「${this.why}」`, 128, 102, { align:'center', size:8, color:C.w, max:240 });
        T('壓力 +5…只好自己去買了', 128, 116, { align:'center', size:6, color:C.r });
      } else if (this.et > .8) {
        const opts = this.opts(), xs = opts.length === 3 ? [48, 128, 208] : [72, 168];
        const NAME = { self: this.mate ? '自己去買' : '出去買飲料', mate:'揪同事買', work:'繼續工作' };   // 同事沒出現時維持原本兩個選項
        const HELP = { self:'出去買一杯，15:30 前回公司', mate:'錢付兩杯，減壓 +5；植蘊水果茶只能揪人買', work:'加班再做一輪，多賺一筆，但沒飲料喝' };
        opts.forEach((o, i) => {
          const s = NAME[o], x = xs[i], on = this.choice === i;
          if (on) spr(CUR, { x:C.y }, x - s.length * 4 - 8, 103);
          T(s, x, 102, { align:'center', color: on ? C.y : C.gy });
        });
        T(HELP[opts[this.choice]], 128, 116, { align:'center', size:6, color:C.lg });
      }
    } else { R(0, 173, W, 13, 'rgba(26,28,44,.85)'); T(K(tk.help), 128, 176, { align:'center', size:6, color:C.w }); }
  },
};

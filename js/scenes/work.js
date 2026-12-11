// 上班小遊戲：每天換一種（不和前一天重複）
// 每種任務在 SC.work 上有 xxxInit / xxxUpdate / xxxDraw 三個方法，任務清單見 data.js 的 TASKS
'use strict';
const BUG = ['l...l', '.rrr.', 'lrkrl', '.rrr.', 'l...l'];
const BGC = 3, BGR = 4;   // 修 bug 的程式碼格：3 欄 × 4 列
const DOLLAR = ['.x.', 'xxx', 'x..', 'xxx', '..x', 'xxx', '.x.'];
const PHONES = { up:[128, 61], left:[94, 76], right:[162, 76], down:[128, 91] };   // 分機面板上四支電話的中心點
SC.work = {
  // arg === 'ot'：三點選擇繼續工作，加班再玩一輪（換一種跟今天不同的小遊戲，15:00–18:00）
  enter(arg) {
    this.ot = arg === 'ot';
    this.task = this.ot ? pick(Object.keys(TASKS).filter(k => k !== day.task)) : TASKS[day.task] ? day.task : 'doc';
    this.t = -1.5; this.dur = 15; this.done = 0; this.miss = 0; this.shake = 0; this.end = false; this.et = 0; this.pick = 0;
    this.msg = ''; this.mt = 0; this.mc = C.r; this.nod = 0;
    this.mate = !this.ot && Math.random() < .45; this.rej = 0; this.acc = 0;   // 做完工作時同事隨機出現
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
      // 修一個 bug 生出兩個
      if (this.done >= 2 && Math.random() < .25) { this.spawn(); this.spawn(); this.say('修一個 bug 生出兩個！', C.o); }
    }
  },
  bugDraw(sx) {
    const cell = (x, y) => [64 + sx + x * 43, 53 + y * 12];
    T(`移到 bug 上按 A！　已修 ${this.done} 隻`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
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

  // ---- 蓋章：公文從右往左滑，進紅框時按 A ----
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
      if (!d) this.oops('紅框裡沒有公文…');
      else { d.st = true; if (d.bill) this.oops('那是經理的私人帳單！'); else this.good(); }
    }
  },
  stampDraw(sx) {
    T(`紅框裡按 A 蓋章！　已蓋 ${this.done} 張`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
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

  // ---- 接電話：方向鍵選分機，A 接起 ----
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
    T(`選響鈴的分機按 A！　已接 ${this.done} 通`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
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
    T(`經理看鏡頭時按 A 點頭！　已點 ${this.done} 次`, 128 + sx, 43, { align:'center', size:6, color:C.cy });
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

  update(dt) {
    if (this.end) {
      this.et += dt;
      if (this.et < .8) return;
      if (this.rej > 0) { if ((this.rej -= dt) <= 0) go('street'); return; }   // 被拒絕：看完訊息直接自己去買
      if (this.acc > 0) { if ((this.acc -= dt) <= 0) go('street', 'mate'); return; }   // 答應：看完回應一起出門
      const opts = this.opts();
      if (!this.ot) {
        if (hit('left') || hit('up')) { this.pick = (this.pick + opts.length - 1) % opts.length; sfx.sel(); }
        if (hit('right') || hit('down')) { this.pick = (this.pick + 1) % opts.length; sfx.sel(); }
      }
      if (hit('a')) {
        if (this.ot) { sfx.ok(); go('dayend', 'work'); return; }
        const o = opts[this.pick];
        if (o === 'mate') {
          if (Math.random() < .3) {   // 同事要去跟經理 1 on 1，被拒絕
            sfx.bad(); this.mate = false; this.rej = 2.2; this.why = pick(REJECT);
            addStress(5); day.log.push(['揪同事被拒絕', '+5', C.r]); saveDay('pm');
          } else { sfx.ok(); this.acc = 1.8; this.why = pick(ACCEPT); }
        } else { sfx.ok(); if (o === 'self') go('street'); else go('work', 'ot'); }
      }
      return;
    }
    this.t += dt; this.shake = Math.max(0, this.shake - dt); this.mt = Math.max(0, this.mt - dt); this.nod = Math.max(0, this.nod - dt);
    if (this.t < 0) return;
    if (this.t >= this.dur) {
      this.end = true; music(null); sfx.fan();
      this.earn = 60 + this.done * 8; this.ws = 12 + this.miss * 2;
      run.money += this.earn; addStress(this.ws);
      if (!this.ot) day.ws = run.stress;   // 做完工作時的壓力，決定能不能買黑糖
      const tk = TASKS[this.task];
      day.log.push([`${this.ot ? '加班' : ''}${tk.done} ${this.done} ${tk.unit}`, `+$${this.earn}`, C.lg], [this.ot ? '加班壓力' : '工作壓力', `+${this.ws}`, C.r]);
      saveDay(this.ot ? 'otdone' : 'pm');
      return;
    }
    this[this.task + 'Update'](dt);
  },
  draw() {
    const sx = this.shake > 0 ? (Math.random() * 4 - 2) | 0 : 0, tk = TASKS[this.task];
    R(0, 0, W, H, C.gy); R(0, 140, W, 52, C.dg); R(0, 140, W, 2, C.sl);
    const sky = this.ot ? C.pu : { sun:C.lb, rain:C.dg, cold:'#a9c6e8', hot:C.o }[day.weather];
    R(10, 22, 38, 34, C.w); R(12, 24, 34, 30, sky); R(28, 24, 2, 30, C.w);
    if (day.weather === 'rain') for (let i = 0; i < 8; i++) R(14 + (i * 7) % 30, 26 + ((i * 11 + this.t * 60) % 26), 1, 3, C.cy);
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
    if (this.t < 0) { box(68, 70, 120, 30); T(this.ot ? `加班：${tk.n}` : tk.start, 128, 80, { align:'center', color:C.y }); }
    if (this.end) {
      R(0, 64, W, 64, C.k); R(0, 64, W, 2, C.y); R(0, 126, W, 2, C.y);
      T(this.ot ? '六點了！終於下班！' : '下午三點！飲料時間！', 128, 72, { align:'center', size:12, color:C.y });
      T(`${tk.done} ${this.done} ${tk.unit}　收入 +$${this.earn}　壓力 +${this.ws}`, 128, 88, { align:'center', size:6 });
      if (this.ot) { if (this.et % 1 < .6) T('A 下班', 128, 108, { align:'center', color:C.lg }); }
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
          const s = NAME[o], x = xs[i], on = this.pick === i;
          if (on) spr(CUR, { x:C.y }, x - s.length * 4 - 8, 103);
          T(s, x, 102, { align:'center', color: on ? C.y : C.gy });
        });
        T(HELP[opts[this.pick]], 128, 116, { align:'center', size:6, color:C.lg });
      }
    } else { R(0, 173, W, 13, 'rgba(26,28,44,.85)'); T(tk.help, 128, 176, { align:'center', size:6, color:C.w }); }
  },
};

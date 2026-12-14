// 假日：選行程（電影院／在家耍廢）。電影院可以看一部電影，看過的電影可以在周邊櫃買對應的手錶
'use strict';
const HOME_HEAL = 15;   // 在家耍廢的減壓值
const MOVIE_LEN = 5.5;  // 看電影動畫長度（秒）
const PC = { ...PM, w:C.o, b:C.o, n:C.bl };   // 假日便服：橘色 T 恤配牛仔褲

// 銀幕畫面：給海報、放映廳和結算用，畫在 (x, y, w, h) 框裡
function drawScreen(vis, x, y, w, h, t = 0) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const cx = x + w / 2, cy = y + h / 2, u = h / 44;   // u：以 44 高為基準的縮放
  if (vis === 'space') {
    R(x, y, w, h, C.k);
    for (let i = 0; i < 24; i++) R(x + (i * 37 + t * 6 * (i % 3 + 1)) % w, y + (i * 23) % h, 1, 1, i % 4 ? C.w : C.cy);
    const r = 11 * u;
    for (let a = 0; a < 64; a++) { const an = a / 64 * Math.PI * 2; R(cx + Math.cos(an) * r * 1.6 - u, cy + Math.sin(an) * r * .45 - u / 2, 2 * u, u, a % 3 ? C.o : C.y); }
    for (let yy = -r; yy <= r; yy++) { const hw = Math.sqrt(r * r - yy * yy); R(cx - hw, cy + yy, hw * 2, 1, C.k); }
    for (let a = 0; a < 40; a++) { const an = a / 40 * Math.PI * 2; R(cx + Math.cos(an) * (r + 1), cy + Math.sin(an) * (r + 1), 1, 1, C.y); }
    for (let a = 0; a < 32; a++) { const an = a / 32 * Math.PI; R(cx + Math.cos(an) * r * 1.6, cy + Math.sin(an) * r * .45, u, u, C.o); }   // 前方的吸積盤蓋過黑洞
    R(x + (t * 14 * u) % (w + 10) - 6, y + 8 * u, 5 * u, 2 * u, C.gy);   // 小太空船
  }
  g.restore();
}

SC.weekend = {
  enter() {
    music('weekend');
    this.t = 0; this.mode = 'menu'; this.i = 0; this.msg = ''; this.mt = 0; this.anim = null;
    saveDay('weekend');
  },
  say(s) { this.msg = s; this.mt = 1.8; },
  // 電影院清單：上映中的電影（全部都上映）、周邊櫃、回家
  items() { return [...MOVIES.map(m => ({ t:'movie', m })), { t:'goods' }, { t:'home' }]; },
  leave() {
    if (!day.log.length) { day.log.push(['在影城逛了一圈', '', C.gy]); day.stroll = true; }   // 結算畫面顯示「逛了一圈」，不是在家耍廢
    sfx.ok(); go('dayend', 'weekend');
  },
  update(dt) {
    this.t += dt;
    if ((this.mt -= dt) <= 0) this.msg = '';
    if (this.anim) { this.animUpdate(dt); return; }
    this.i = nav(this.i, this.mode === 'menu' ? 2 : this.mode === 'cinema' ? this.items().length : WATCHES.length);
    if (this.mode === 'menu') {
      if (!hit('a')) return;
      if (this.i === 0) { sfx.ok(); this.mode = 'cinema'; this.i = 0; return; }
      const before = run.stress; addStress(-HOME_HEAL);
      day.log.push(['在家耍廢一整天', '', C.gy]); day.home = true;   // 結算畫面靠這個判斷是不是在家耍廢
      if (before > run.stress) day.log.push(['好好休息', `-${before - run.stress}`, C.gr]);   // 壓力本來就是 0 時不列「-0」
      saveDay('weekend'); sfx.ok(); this.anim = { kind:'home', t:0, heal:before - run.stress };   // heal：實際降了多少（壓力最低到 0）
    } else if (this.mode === 'cinema') {
      const it = this.items()[this.i];
      if (hit('b')) {   // 還沒做任何事可以回到行程選單，否則跳到「回家」
        sfx.sel();
        if (!day.movie && !day.watch) { this.mode = 'menu'; this.i = 0; } else this.i = this.items().length - 1;
        return;
      }
      if (!hit('a')) return;
      if (it.t === 'home') { this.leave(); return; }
      if (it.t === 'goods') { sfx.ok(); this.mode = 'goods'; this.i = 0; return; }
      const m = it.m;
      if (day.movie) { sfx.bad(); this.say('今天已經看過一部電影了'); return; }
      if (run.money < m.p) { sfx.bad(); this.say('錢不夠買電影票…'); return; }
      run.money -= m.p;
      const before = run.stress; addStress(-m.h);
      const first = !save.seen[m.id]; save.seen[m.id] = (save.seen[m.id] || 0) + 1;
      day.movie = m.id;
      day.log.push([`電影《${m.n}》`, `-$${m.p}`, C.y]);
      if (before > run.stress) day.log.push(['看電影好放鬆', `-${before - run.stress}`, C.gr]);
      saveDay('weekend'); sfx.coin(); music(null);
      this.anim = { kind:'movie', m, t:0, first, heal:before - run.stress };
    } else {
      if (hit('b')) { sfx.sel(); this.mode = 'cinema'; this.i = this.items().length - 2; return; }
      if (!hit('a')) return;
      const w = WATCHES[this.i], m = movieOf(w);
      if (save.watch[w.id]) { sfx.bad(); this.say('這支已經收藏了'); return; }
      if (day.watch) { sfx.bad(); this.say('今天已經買過一支了，下次再來'); return; }   // 一天只能買一支手錶
      if (!save.seen[m.id]) { sfx.bad(); this.say(`先去看《${m.n}》才買得到`); return; }
      if (run.money < w.p) { sfx.bad(); this.say(`錢不夠…還差 ${money(w.p - run.money)}`); return; }
      run.money -= w.p; save.watch[w.id] = 1; day.watch = w.id;
      day.log.push([`買了 ${w.n}`, `-${money(w.p)}`, C.y]);
      saveDay('weekend'); sfx.fan();
      this.anim = { kind:'buy', w, t:0 };
    }
  },
  animUpdate(dt) {
    const a = this.anim; a.t += dt;
    if (a.kind === 'movie') {
      if (a.t > 1.2 && hit('a')) a.t = Math.max(a.t, MOVIE_LEN);
      if (a.t >= MOVIE_LEN + .8) {   // 散場：直接帶到周邊櫃，游標停在這部電影的手錶
        const w = watchOf(a.m);
        this.anim = null; music('weekend');
        if (!w) { this.mode = 'cinema'; this.i = this.items().length - 1; return; }   // 這部電影沒有周邊手錶：回到影城清單，游標停在「回家」
        this.mode = 'goods'; this.i = WATCHES.indexOf(w);
        const left = WATCHES.filter(x => x.m === a.m.id && !save.watch[x.id]).length;
        this.say(left ? `周邊櫃有賣電影裡的 ${a.m.wn}！` : `${a.m.wn} 已經全部收藏了`);
      }
    } else if (a.kind === 'home') {
      if (a.t > 2.6 || (a.t > .6 && hit('a'))) go('dayend', 'weekend');
    } else if (a.t > 2.4 || (a.t > .6 && hit('a'))) this.anim = null;
  },
  draw() {
    const a = this.anim;
    if (a && a.kind === 'movie') { this.drawMovie(a); return; }
    if (this.mode === 'menu' || (a && a.kind === 'home')) this.drawRoom(); else this.drawCinema();
    hud(this.mode === 'menu' ? '10:00' : '14:00');
    if (a && a.kind === 'buy') { layer(); this.drawBuy(a); }
  },
  drawRoom() {
    const home = this.anim && this.anim.kind === 'home';
    R(0, 14, W, H, '#4a3a5c'); R(0, 140, W, 52, C.br); R(0, 140, W, 2, '#4a2e1a');
    const sky = { sun:C.lb, rain:C.dg, cold:C.gy, hot:C.o }[day.weather];
    R(150, 30, 74, 52, C.w); R(153, 33, 32, 46, sky); R(189, 33, 32, 46, sky);
    spr(WX[day.weather], WXM, 160, 40, false, 2);
    R(20, 108, 96, 34, C.r); R(20, 98, 96, 14, '#8a2f42'); R(14, 104, 10, 38, '#8a2f42'); R(112, 104, 10, 38, '#8a2f42');   // 沙發
    if (home) {
      person(stand(44, 94, 'right'), PC, 2);
      for (let i = 0; i < 3; i++) T('Z', 72 + i * 8, 84 - ((this.anim.t * 12 + i * 8) % 24), { size:6 + i * 2, color:C.cy });
      T('在家耍廢中…', 128, 60, { align:'center', size:12, color:C.y });
      if (this.anim.heal > 0) T(`壓力 -${this.anim.heal}`, 128, 160, { align:'center', color:C.lg });
      return;
    }
    person(stand(56, 84), PC, 2);
    menuBox(132, 98, ['去電影院', '在家耍廢'], this.i, 40);
    T('假日！今天要做什麼呢？', 128, 20, { align:'center', color:C.y });
    R(0, 178, W, 14, 'rgba(26,28,44,.85)');
    T(this.i === 0 ? '看電影降壓，看過的電影還能買周邊手錶' : `免費・壓力 -${HOME_HEAL}`, 128, 180, { align:'center', color:C.w });
  },
  drawCinema() {
    R(0, 14, W, H, '#3a1a2a');
    for (let x = 0; x < W; x += 8) { R(x, 14, 4, 6, C.r); R(x + 4, 14, 4, 6, '#8a2f42'); }
    const goods = this.mode === 'goods';
    panel(22, 156, goods ? C.y : C.r, goods ? C.k : C.y, goods ? '電影周邊櫃' : '週末影城・本週上映');
    R(150, 42, 94, 64, C.sl);
    if (goods) {
      WATCHES.forEach((w, i) => {
        const y = 44 + i * 16, own = !!save.watch[w.id], seen = !!save.seen[w.m];
        rowSel(y, i === this.i);
        T(seen || own ? w.n : '？？？', 20, y + 0.5, { color: own ? C.gy : seen ? C.w : C.dg, max:76 });
        T(own ? '已收藏' : seen ? money(w.p) : '未解鎖', 140, y + 0.5, { align:'right', size:8, color: own ? C.lg : !seen ? C.o : day.watch ? C.dg : run.money < w.p ? C.r : C.y });   // 今天買過了：價格變暗
      });
      const w = WATCHES[this.i], own = !!save.watch[w.id], seen = !!save.seen[w.m];
      drawWatch(w, 179, 50, 3, !(own || seen));
      T(seen || own ? w.n : '？？？', 197, 110, { align:'center', max:90 });
      if (seen || own) T(`${w.sz}・${money(w.p)}`, 197, 120, { align:'center', size:6, color:C.y });
      if (seen || own) wrap(w.d, 14).slice(0, 2).forEach((l, i) => T(l, 197, 130 + i * 9, { align:'center', size:6, color:C.gy }));
      else T(`看《${movieOf(w).n}》解鎖`, 197, 124, { align:'center', size:6, color:C.o, max:90 });
      T(`手錶收藏 ${watchCount()}/${WATCHES.length}`, 14, 134, { size:6, color:C.gy });
      T(day.watch ? '今天已經買過一支了' : '一天只能買一支手錶', 14, 146, { size:6, color: day.watch ? C.o : C.gy });
    } else {
      this.items().forEach((it, i) => {
        const y = 44 + i * 16;
        rowSel(y, i === this.i);
        if (it.t === 'movie') {
          const m = it.m, done = !!day.movie;
          if (!save.seen[m.id]) spr(STAR, { y:C.y }, 18, y + 2.5);
          T(m.n, 26, y + 0.5, { color: done ? C.dg : run.money < m.p ? C.gy : C.w, max:84 });
          T(day.movie === m.id ? '看過了' : `$${m.p}`, 140, y + 0.5, { align:'right', color: done ? C.dg : run.money < m.p ? C.r : C.y });
        } else T(it.t === 'goods' ? '電影周邊櫃' : '回家', 26, y + 0.5, { color: it.t === 'goods' ? C.lg : C.w });
      });
      const it = this.items()[this.i];
      if (it.t === 'movie') {
        const m = it.m, nw = WATCHES.filter(x => x.m === m.id).length;
        drawScreen(m.vis, 152, 44, 90, 60, this.t);
        T(m.n, 197, 110, { align:'center', max:90 });
        T(`票價 $${m.p}・壓力 -${m.h}`, 197, 122, { align:'center', size:6, color:C.y });
        T(m.tag, 197, 132, { align:'center', size:6, color:C.gy, max:92 });
        T(`看完可以買：${m.wn}${nw > 1 ? `（${nw} 款）` : ''}`, 197, 142, { align:'center', size:6, color:C.lg, max:92 });
      } else if (it.t === 'goods') {
        WATCHES.forEach((w, i) => drawWatch(w, 191 - (WATCHES.length - 1) * 10 + i * 20, 66, 1, !save.watch[w.id] && !save.seen[w.m]));
        T('看過的電影可以買手錶', 197, 116, { align:'center', size:6, color:C.gy });
      } else {
        T(day.movie || day.watch ? '今天玩得很開心！' : '今天什麼都不做嗎？', 197, 70, { align:'center', size:6, color:C.gy });
        T('結束今天的行程', 197, 116, { align:'center', size:6, color:C.gy });
      }
      spr(STAR, { y:C.y }, 14, 136); T('＝還沒看過', 21, 134.5, { size:6, color:C.gy });
      T('一天只能看一部電影', 14, 146, { size:6, color:C.gy });
    }
    panelFoot(167, this.msg, `${KA()} ${goods ? '購買' : '選擇'}　${KB()} 返回`, C.o);
  },
  drawMovie(a) {
    const t = a.t, m = a.m, end = t >= MOVIE_LEN;
    R(0, 0, W, H, C.k);
    R(22, 14, 212, 106, '#222538');
    if (end) { R(26, 18, 204, 98, C.dg); T('— 劇終 —', 128, 58, { align:'center', size:12 }); }
    else drawScreen(m.vis, 26, 18, 204, 98, t);
    // 觀眾席：一排一排的後腦勺，中間是主角
    for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
      const x = 14 + i * 26 + row * 13, y = 138 + row * 22;
      if (row === 1 && i === 4) { person(stand(x - 4, y - 8, 'up'), PC, 2); continue; }
      R(x, y, 14, 12, '#2d3148'); R(x - 2, y + 10, 18, 20, '#2d3148');
    }
    layer();
    T(`《${m.n}》`, 128, 122, { align:'center', size:8, color:C.y });
    if (t > 1.2 && !end) T(m.tag, 128, 2, { align:'center', size:8, color:C.gy });
    if (end) T(a.heal > 0 ? `壓力 -${a.heal}　散場囉～` : '散場囉～',128, 2, { align:'center', size:8, color:C.lg });
    else if (t > 1.2) T(`${KA()} 快轉`, 250, 182, { align:'right', size:6, color:C.dg });
  },
  drawBuy(a) {
    const t = a.t, w = a.w;
    R(0, 0, W, H, 'rgba(26,28,44,.72)');
    box(56, 30, 144, 132, C.pu);
    for (let i = 0; i < 12; i++) {
      const an = i / 12 * Math.PI * 2 + t * 1.5, rr = 40 + Math.sin(t * 6 + i) * 4;
      R(128 + Math.cos(an) * rr, 92 + Math.sin(an) * rr * .9, 2, 2, [C.y, C.w, C.cy, C.lg][i % 4]);
    }
    drawWatch(w, 104, 68 - Math.round(Math.abs(Math.sin(t * 4)) * 3), 4);
    T(`${w.n} 入手！`, 128, 38, { align:'center', size:12, color:C.y, max:136 });
    if (t % .5 < .32) T('NEW!', 128, 138, { align:'center', size:8, color:C.o });
    T(`手錶收藏 ${watchCount()}/${WATCHES.length}`, 128, 150, { align:'center', size:6, color:C.gy });
  },
};

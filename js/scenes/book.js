// 圖鑑：飲料、手錶、北海道合在同一頁，上方標題列有分頁鈕。選擇框往上移到分頁鈕那一列，左右就能切換分頁
'use strict';
const BOOK_TABS = [['drink', '飲料'], ['watch', '手錶'], ['hk', '北海道']];
const HK_ROWS = [HK.length, SV_ALL.length];   // 北海道分頁：上排飲料、下排伴手禮和音樂盒
SC.book = {
  // 從結算畫面進來時，員工旅遊先開北海道分頁，假日先開手錶分頁，平日和標題畫面先開飲料分頁；選擇框一開始在內容裡（top 為真表示選擇框在分頁鈕上）
  enter(back) { this.back = back || 'title'; this.tab = back === 'dayend' && day.hk ? 'hk' : back === 'dayend' && day.weekend ? 'watch' : 'drink'; this.top = false; this.i = 0; this.w = 0; this.hr = 0; this.hc = 0; this.t = 0; },
  update(dt) {
    this.t += dt;
    if (hit('b')) { sfx.sel(); go(this.back, null, true); return; }
    if (this.top) {   // 選擇框在分頁鈕上：左右切換分頁，下或確定回到內容
      const j = nav(BOOK_TABS.findIndex(([k]) => k === this.tab), BOOK_TABS.length, 'left', 'right');
      this.tab = BOOK_TABS[j][0];
      if (hit('down') || hit('a')) { sfx.sel(); this.top = false; }
      return;
    }
    if (this.tab === 'hk') {   // 北海道：兩排（飲料、伴手禮），左右在同一排裡選，上下換排
      this.hc = nav(this.hc, HK_ROWS[this.hr], 'left', 'right');
      if (hit('up')) { sfx.sel(); if (this.hr) this.hr = 0; else this.top = true; }
      if (hit('down') && !this.hr) { sfx.sel(); this.hr = 1; }
      this.hc = Math.min(this.hc, HK_ROWS[this.hr] - 1);
      return;
    }
    if (this.tab === 'watch') {   // 手錶只有一排：左右選，往上到分頁鈕
      this.w = nav(this.w, WATCHES.length, 'left', 'right');
      if (hit('up')) { sfx.sel(); this.top = true; }
      return;
    }
    const n = DR.length;
    this.i = nav(this.i, n, 'left', 'right');
    if (hit('up')) { sfx.sel(); if (this.i >= 9) this.i -= 9; else this.top = true; }   // 第一排再往上就到分頁鈕
    if (hit('down') && this.i + 9 < n) { this.i += 9; sfx.sel(); }
  },
  draw() {
    if (this.tab === 'watch') this.drawWatches(); else if (this.tab === 'hk') this.drawHK(); else this.drawDrinks();
    // 上方標題列的分頁鈕：「飲料」「手錶」，目前的分頁墊黃底；選擇框在這一列時外圍再框白框（收集進度在標題列右邊）
    BOOK_TABS.forEach(([k, n], j) => {
      const x = 4 + j * 48, on = k === this.tab;
      if (on && this.top) R(x - 2, 0, 48, 14, C.w);
      R(x, 1, 44, 12, on ? C.y : C.sl);
      T(n, x + 22, 3, { align:'center', size:8, color: on ? C.k : C.gy, shadow:false });
    });
    T(this.top ? `←→ 切換分頁　↓ 回到內容　${KB()} 返回` : `↑ 移到分頁鈕　${KB()} 返回`, 128, 181, { align:'center', size:6, color:C.gy });
  },
  drawDrinks() {
    pageHead(`收集 ${ownedCount()}/${DR.length}`);
    DR.forEach((d, i) => {
      const x = 11 + (i % 9) * 26, y = 18 + (i / 9 | 0) * 31, o = !!save.owned[d.id];
      if (i === this.i && !this.top) R(x - 1, y - 1, 26, 31, C.y);
      R(x, y, 24, 29, o ? C.sl : '#222538');
      drawDrink(d, x + 6, y + 5, 1, !o);
      if (d.cond) R(x + 20, y + 2, 2, 2, C.o);
    });
    const d = DR[this.i], o = save.owned[d.id];
    box(6, 112, 244, 63, C.k);
    R(12, 117, 44, 53, C.sl);
    drawDrink(d, 16, 120, 3, !o);
    if (o) {
      T(d.n, 62, 116, { color:C.y });
      T(`${SHOPS[d.s].n}・$${d.p}・壓力 -${d.h}`, 62, 129, { size:6, color:C.gy });
      wrap(d.d, 22).forEach((l, i) => T(l, 62, 139 + i * 11, { size:8, max:180 }));
      T(`已經喝過 ${o} 杯`, 62, 163, { size:6, color:C.lg });
    } else {
      T('？？？', 62, 116, { color:C.dg });
      T(d.cond ? HINT[d.cond] : `在「${SHOPS[d.s].n}」可以買到`, 62, 134, { size:8, color:C.o });
    }
  },
  // 手錶：假日在影城看完對應的電影，當天在周邊櫃買下來收藏
  drawWatches() {
    pageHead(`收藏 ${watchCount()}/${WATCHES.length}`);
    R(8, 20, 240, 72, C.br); R(10, 22, 236, 68, '#4a2e1a');   // 木頭錶盒
    WATCHES.forEach((w, i) => {
      const x = 103 - (WATCHES.length - 1) * 29 + i * 58, y = 26, own = !!save.watch[w.id];
      if (i === this.w && !this.top) R(x - 1, y - 1, 52, 62, C.y);
      R(x, y, 50, 60, own ? '#8a2f42' : '#2d1c12');   // 絨布底
      drawWatch(w, x + 7, y + 6, 3, !own);
    });
    const w = WATCHES[this.w], m = movieOf(w), own = !!save.watch[w.id];
    box(6, 98, 244, 77, C.k);
    if (own) {
      T(w.n, 14, 104, { color:C.y });
      T(`電影《${m.n}》・${w.sz}・${money(w.p)}`, 14, 118, { size:6, color:C.gy });
      wrap(w.d, 28).forEach((l, i) => T(l, 14, 130 + i * 11, { max:228 }));
      if (this.t % 1.2 < .8) T('★ 收藏中', 242, 104, { align:'right', size:6, color:C.lg });
    } else {
      T('？？？', 14, 104, { color:C.dg });
      T(`看完電影《${m.n}》才買得到`, 14, 122, { color:C.o });
      T(`每次看完當天，影城的周邊櫃就有賣（${money(w.p)}）`, 14, 136, { size:6, color:C.gy });
    }
  },
  // 北海道：冬季員工旅遊喝到的限定飲料（上排）和伴手禮（下排）
  drawHK() {
    pageHead(`收集 ${hkCount()}/${HK_TOTAL}`);
    R(6, 17, 244, 88, '#22324f');
    T('北海道限定飲料', 12, 19, { size:6, color:C.cy });
    T('伴手禮・音樂盒', 12, 61, { size:6, color:C.cy });
    [HK, SV_ALL].forEach((list, r) => list.forEach((o, c) => {
      const x = 128 - list.length * 13 + c * 26, y = 27 + r * 42, own = !!(r ? save.sv : save.hk)[o.id];
      if (r === this.hr && c === this.hc && !this.top) R(x - 1, y - 1, 26, 31, C.y);
      R(x, y, 24, 29, own ? C.sl : '#222538');
      if (r) drawSouv(o, x + 6, y + 6, 1, !own); else drawDrink(o, x + 6, y + 6, 1, !own);
    }));
    const r = this.hr, o = (r ? SV_ALL : HK)[this.hc], own = (r ? save.sv : save.hk)[o.id];
    box(6, 110, 244, 65, C.k);
    R(12, 115, 44, 55, C.sl);
    if (r) drawSouv(o, 16, 119, 3, !own); else drawDrink(o, 16, 119, 3, !own);
    if (own) {
      T(o.n, 62, 114, { color:C.y });
      T(r ? `${o.tune ? '音樂盒' : '伴手禮'}・${money(o.p)}` : `${o.where}・壓力 -${o.h}`, 62, 127, { size:6, color:C.gy, max:184 });
      wrap(o.d, 22).forEach((l, i) => T(l, 62, 137 + i * 11, { size:8, max:180 }));
      if (!r) T(`已經喝過 ${own} 杯`, 62, 162, { size:6, color:C.lg });
    } else {
      T('？？？', 62, 114, { color:C.dg });
      T(r ? (o.tune ? '小樽運河自由行時，在音樂盒堂買得到' : '員工旅遊回程，在新千歲機場買得到') : `員工旅遊時，在「${o.where}」喝得到`, 62, 132, { size:6, color:C.o, max:184 });
      T(r ? (o.tune ? '冬天第 5 天（週五）早上報名，第 8 天出發' : '沒參加的話，同事回來會送你一份') : '冬天第 5 天（週五）早上報名，第 8 天出發', 62, 144, { size:6, color:C.gy, max:184 });
    }
  },
};

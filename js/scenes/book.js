'use strict';
SC.book = {
  enter(back) { this.back = back || 'title'; this.i = 0; },
  update() {
    const n = DR.length;
    this.i = nav(this.i, n, 'left', 'right');
    if (hit('up') && this.i >= 9) { this.i -= 9; sfx.sel(); }
    if (hit('down') && this.i + 9 < n) { this.i += 9; sfx.sel(); }
    if (hit('b')) { sfx.sel(); go(this.back, null, true); }
  },
  draw() {
    pageHead('飲料圖鑑', `收集 ${ownedCount()}/${DR.length}`);
    DR.forEach((d, i) => {
      const x = 11 + (i % 9) * 26, y = 18 + (i / 9 | 0) * 31, o = !!save.owned[d.id];
      if (i === this.i) R(x - 1, y - 1, 26, 31, C.y);
      R(x, y, 24, 29, o ? C.sl : '#222538');
      drawDrink(d, x + 6, y + 5, 1, !o);
      if (d.cond) R(x + 20, y + 2, 2, 2, C.o);
    });
    const d = DR[this.i], o = save.owned[d.id];
    box(6, 114, 244, 74, C.k);
    R(12, 122, 44, 58, C.sl);
    drawDrink(d, 16, 127, 3, !o);
    if (o) {
      T(d.n, 62, 120, { color:C.y });
      T(`${SHOPS[d.s].n}・$${d.p}・壓力 -${d.h}`, 62, 134, { size:6, color:C.gy });
      wrap(d.d, 22).forEach((l, i) => T(l, 62, 146 + i * 11, { size:8, max:180 }));
      T(`已經喝過 ${o} 杯`, 62, 172, { size:6, color:C.lg });
    } else {
      T('？？？', 62, 120, { color:C.dg });
      T(d.cond ? HINT[d.cond] : `在「${SHOPS[d.s].n}」可以買到`, 62, 140, { size:8, color:C.o });
    }
    T(`${KB()} 返回`, 244, 176, { align:'right', size:6, color:C.gy });
  },
};

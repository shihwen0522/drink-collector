// 手錶收藏：看過的電影解鎖手錶，在假日影城的周邊櫃買下來收藏
'use strict';
SC.watchbox = {
  enter(back) { this.back = back || 'title'; this.i = 0; this.t = 0; },
  update(dt) {
    this.t += dt;
    this.i = nav(this.i, WATCHES.length, 'left', 'right');
    if (hit('b')) { sfx.sel(); go(this.back, null, true); }
  },
  draw() {
    pageHead('手錶收藏', `收藏 ${watchCount()}/${WATCHES.length}`);
    R(8, 20, 240, 72, C.br); R(10, 22, 236, 68, '#4a2e1a');   // 木頭錶盒
    WATCHES.forEach((w, i) => {
      const x = 103 - (WATCHES.length - 1) * 29 + i * 58, y = 26, own = !!save.watch[w.id];
      if (i === this.i) R(x - 1, y - 1, 52, 62, C.y);
      R(x, y, 50, 60, own ? '#8a2f42' : '#2d1c12');   // 絨布底
      drawWatch(w, x + 7, y + 6, 3, !own);
      if (!own && save.seen[w.m]) T('可購買', x + 25, y + 50, { align:'center', size:6, color:C.lg, shadow:false });
    });
    const w = WATCHES[this.i], m = movieOf(w), own = !!save.watch[w.id], seen = !!save.seen[w.m];
    box(6, 100, 244, 88, C.k);
    if (own) {
      T(w.n, 14, 106, { color:C.y });
      T(`電影《${m.n}》・${w.sz}・${money(w.p)}`, 14, 120, { size:6, color:C.gy });
      wrap(w.d, 28).forEach((l, i) => T(l, 14, 132 + i * 11, { max:228 }));
      if (this.t % 1.2 < .8) T('★ 收藏中', 242, 106, { align:'right', size:6, color:C.lg });
    } else {
      T('？？？', 14, 106, { color:C.dg });
      T(seen ? `看過《${m.n}》了！` : `看電影《${m.n}》後解鎖`, 14, 124, { color:C.o });
      T(seen ? `假日到影城的周邊櫃就買得到（${money(w.p)}）` : '週六、週日可以去影城看電影', 14, 138, { size:6, color:C.gy });
    }
    T(WATCHES.length > 1 ? `←→ 切換　${KB()} 返回` : `${KB()} 返回`, 244, 176, { align:'right', size:6, color:C.gy });
  },
};

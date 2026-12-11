// 共用畫面元件
'use strict';
const stressColor = v => v < 50 ? C.gr : v < 80 ? C.y : C.r;
// 空心方框：(x, y, w, h) 是外緣，t 是線寬
function outline(x, y, w, h, c, t = 1) { R(x, y, w, t, c); R(x, y + h - t, w, t, c); R(x, y, t, h, c); R(x + w - t, y, t, h, c); }
// 標題與結局的夕陽背景：五條色帶，最後一條高度 last
const sunset = (last = 20) => [C.pu, '#7a2f5c', C.r, C.o, C.y].forEach((c, i) => R(0, i * 20, W, i === 4 ? last : 20, c));
function hud(clock) {
  R(0, 0, W, 13, C.k); R(0, 13, W, 1, C.dg);
  T(`第${run.day}天 週${WD[day.wd]}`, 3, 2.5);
  spr(WX[day.weather], WXM, 66, 2);
  T(clock, 112, 2.5, { align:'center', color:C.y });
  T('$' + run.money, 180, 2.5, { align:'right', max:54, color:C.lg });   // 靠右貼著「壓力」，位數變多往左長，超過時壓縮字寬，不會壓到時鐘或壓力
  const sc = stressColor(run.stress);
  T('壓力', 184, 2.5, { color:C.gy });
  R(203, 4, 32, 6, C.sl);
  R(203, 4, Math.round(32 * run.stress / 100), 6, sc);
  T(run.stress, 254, 2.5, { align:'right', color:sc });
}
function box(x, y, w, h, bg = C.k) { R(x, y, w, h, C.w); R(x + 1, y + 1, w - 2, h - 2, bg); }
function bld(x, y, w, h, s) {
  const sh = SHOPS[s], cx = x + w / 2;
  R(x, y, w, h, sh.wall); R(x, y, w, 2, 'rgba(0,0,0,.3)');
  R(x + 3, y + 3, w - 6, 11, C.k);
  T(sh.n, cx, y + 4.5, { align:'center', color:C.y, shadow:false, max:w - 8 });
  for (let i = 0; i * 6 < w; i++) { const c = i % 2 ? sh.a2 : sh.a1, sw = Math.min(6, w - i * 6); R(x + i * 6, y + 15, sw, 6, c); R(x + i * 6 + 1, y + 21, Math.max(0, sw - 2), 1, c); }
  R(x, y + 22, w, 1, 'rgba(0,0,0,.25)');
  const dy = y + h - 16, ww = w / 2 - 12;
  for (const wx of [x + 3, cx + 9]) { R(wx, dy + 1, ww, 10, C.k); R(wx + 1, dy + 2, ww - 2, 8, C.cy); R(wx + 2, dy + 3, 1, 5, C.w); }
  R(cx - 7, dy, 14, 16, C.k); R(cx - 6, dy + 1, 12, 15, '#ffe2a0'); R(cx, dy + 1, 1, 15, C.k);
}
function tree(x, y) { R(x + 6, y + 14, 4, 6, C.br); R(x + 2, y, 12, 4, C.gr); R(x, y + 3, 16, 9, C.gr); R(x + 2, y + 12, 12, 3, C.te); R(x + 3, y + 2, 4, 3, C.lg); }
function tiles(y, h) { R(0, y, W, h, C.gy); for (let x = 0; x < W; x += 12) R(x, y, 1, h, C.st); for (let yy = y + 8; yy < y + h; yy += 8) R(0, yy, W, 1, C.st); }

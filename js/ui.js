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
  const se = seasonOf(run.day); T(se.n, 78, 2.5, { color:se.c });   // 天氣圖示右邊的季節
  T(clock, 112, 2.5, { align:'center', color:C.y });
  T(money(run.money), 180, 2.5, { align:'right', max:54, color:C.lg });   // 靠右貼著「壓力」，位數變多往左長，超過時壓縮字寬，不會壓到時鐘或壓力
  const sc = stressColor(run.stress);
  T('壓力', 184, 2.5, { color:C.gy });
  R(203, 4, 32, 6, C.sl);
  R(203, 4, Math.round(32 * run.stress / 100), 6, sc);
  T(run.stress, 254, 2.5, { align:'right', color:sc });
}
function box(x, y, w, h, bg = C.k) { R(x, y, w, h, C.w); R(x + 1, y + 1, w - 2, h - 2, bg); }

// ---- 選單共用元件 ----
// 選單游標移動：按 prev／next 往前／往後一格，頭尾相接，回傳新的位置。prev、next 可以是一個鍵或幾個鍵的陣列
function nav(i, n, prev = 'up', next = 'down') {
  const any = k => [].concat(k).some(hit);
  if (any(prev)) { i = (i + n - 1) % n; sfx.sel(); }
  if (any(next)) { i = (i + 1) % n; sfx.sel(); }
  return i;
}
// 方框選單（標題畫面、假日行程）：(x, y) 是方框左上角，一項 14 高，選到的那項有游標、變黃色
function menuBox(x, y, items, i, h = 16 + items.length * 14) {
  box(x, y, 116, h, C.k);
  items.forEach((s, j) => {
    if (j === i) spr(CUR, { x:C.y }, x + 6, y + 8 + j * 14);
    T(s, x + 14, y + 7 + j * 14, { color: j === i ? C.y : C.w });
  });
}
// 商店式面板（飲料店、影城、周邊櫃）：白框加彩色標題列，左邊店名、右邊錢包；ink 是標題列的字色
function panel(y, h, bar, ink, title) {
  box(6, y, 244, h);
  R(7, y + 1, 242, 15, bar);
  T(title, 14, y + 4.5, { color:ink, shadow:false });
  T(`錢包 ${money(run.money)}`, 242, y + 4.5, { align:'right', color:ink, shadow:false });
}
// 面板底部：文字上方 6 格畫分隔線，下面是按鍵提示，有訊息時改顯示訊息
function panelFoot(y, msg, hint, msgColor) { R(7, y - 6, 242, 1, C.dg); T(msg || hint, 14, y, { color: msg ? msgColor : C.w }); }
// 面板裡清單的一列：選到的那列墊深色底、畫游標；y 是這列文字的位置
function rowSel(y, on) { if (on) { R(10, y - 2, 134, 14, C.sl); spr(CUR, { x:C.y }, 12, y + 1.5); } }
// 圖鑑（飲料、手錶分頁）的背景與標題列：左邊留給分頁鈕（SC.book.draw 畫），右邊收集進度
function pageHead(count) {
  R(0, 0, W, H, C.nv); R(0, 0, W, 14, C.k);
  T(count, 252, 2.5, { align:'right', color:C.lg });
}
function bld(x, y, w, h, s) {   // s：SHOPS 的編號，或直接給 { n, wall, a1, a2 }（小樽的店）
  const sh = typeof s === 'number' ? SHOPS[s] : s, cx = x + w / 2;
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

// 假日電影院與手錶收藏：電影、手錶資料與手錶像素圖
'use strict';
// 電影：id, 片名, 票價, 減壓, 周邊手錶的名稱, 銀幕畫面, 一句宣傳詞
const MOVIES = [
  ['ist', '星際效應', 200, 60, 'Murph', 'space', '穿越蟲洞，只為了回到她身邊。'],
].map(([id, n, p, h, wn, vis, tag]) => ({ id, n, p, h, wn, vis, tag }));
// 手錶：id, 名稱, 對應電影, 價格（約現實售價的二十五分之一，取整到百位）, 錶殼, 錶盤, 指針, 錶帶, 錶帶款式（leather 皮帶｜steel 鋼帶）, 錶盤款式（grad 漸變）, 說明
// 黑面皮帶款沿用最早的 id 'murph'，舊存檔買過的照樣算收藏
const WATCHES = [
  ['murph', 'Murph 黑面皮帶', 'ist', 1200, C.gy, C.k, C.w, C.br, 'leather', '', '爸爸留給女兒的手錶，秒針一頓一頓的，像在說些什麼。'],
  ['murph_s', 'Murph 黑面鋼帶', 'ist', 1400, C.gy, C.k, C.w, C.gy, 'steel', '', '同樣的黑色錶盤換上鋼錶帶，戴起來更有份量。'],
  ['murph_b', 'Murph 漸變藍面', 'ist', 1400, C.gy, C.bl, C.w, C.gy, 'steel', 'grad', '藍色錶盤從中間往外慢慢變深，像看著遙遠的星空。'],
].map(([id, n, m, p, cs, dial, hand, strap, band, face, d]) => ({ id, n, m, p, cs, dial, hand, strap, band, face, d, sz:'38mm' }));
const money = n => '$' + n.toLocaleString('en-US');   // 手錶價格加千分位：$30,500
const movieOf = w => MOVIES.find(m => m.id === w.m);
const watchOf = m => WATCHES.find(w => w.m === m.id);   // 這部電影的第一款手錶
const watchCount = () => WATCHES.filter(w => save.watch[w.id]).length;

// 手錶像素圖：12 × 16，sil 為真時畫成剪影（還沒收藏）
function drawWatch(w, x, y, k = 1, sil = false) {
  const P = (dx, dy, ww, h, c) => { g.fillStyle = sil ? C.k : c; g.fillRect(Math.round(x + dx * k), Math.round(y + dy * k), ww * k, h * k); };
  P(3, 0, 6, 4, w.strap); P(3, 12, 6, 4, w.strap);   // 錶帶
  if (w.band === 'steel') for (const r of [1, 3, 13, 15]) P(3, r, 6, 1, C.dg);   // 鋼帶的鏈節
  else P(5, 14, 2, 1, 'rgba(0,0,0,.35)');            // 皮帶的錶帶孔
  P(2, 3, 8, 1, w.cs); P(1, 4, 10, 8, w.cs); P(2, 12, 8, 1, w.cs); P(11, 7, 1, 2, w.cs);   // 錶殼與錶冠
  P(3, 4, 6, 8, w.dial); P(2, 5, 8, 6, w.dial);     // 錶盤
  if (w.face === 'grad') { P(4, 6, 4, 4, C.lb); P(2, 10, 8, 1, C.nv); P(3, 11, 6, 1, C.nv); P(2, 5, 1, 6, C.nv); P(9, 5, 1, 6, C.nv); }   // 漸變：中間亮、外圈深
  P(5, 4, 2, 1, w.hand); P(5, 11, 2, 1, w.hand);   // 12、6 點刻度
  P(5, 5, 1, 3, w.hand); P(6, 7, 2, 1, w.hand);     // 分針、時針
  if (w.m === 'ist') P(6, 8, 1, 2, C.r);            // Murph 的紅色秒針
  P(5, 7, 1, 1, w.hand);
}

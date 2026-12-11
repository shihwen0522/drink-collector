// 飲料像素圖
'use strict';
// 有吸管的杯子：塑膠杯、圓頂杯，以及沒加冰塊的玻璃杯
const hasStraw = d => ['plastic', 'dome', 'glass'].includes(d.cup) && d.top !== 'ice';
function drawDrink(d, x, y, k = 1, sil = false) {
  const P = (dx, dy, w, h, c) => { g.fillStyle = sil ? C.k : c; g.fillRect(Math.round(x + dx * k), Math.round(y + dy * k), w * k, h * k); };
  const L = d.liq, A = d.acc || C.w, hl = 'rgba(255,255,255,.35)';
  const steam = () => { P(4, 0, 1, 1, C.gy); P(5, 1, 1, 1, C.gy); P(7, 0, 1, 1, C.gy); P(6, 1, 1, 1, C.gy); };
  switch (d.cup) {
    case 'plastic': case 'dome':
      P(7, 0, 2, 5, d.top === 'gold' ? C.y : C.r);
      if (d.cup === 'dome') { P(3, 2, 6, 1, C.pa); P(2, 3, 8, 1, C.pa); }
      P(1, 4, 10, 1, C.w);
      for (let r = 0; r < 11; r++) { const i = r > 6 ? 1 : 0; P(1 + i, 5 + r, 10 - 2 * i, 1, r === 0 ? C.pa : L); }
      P(2, 6, 1, 7, hl);
      break;
    case 'glass':
      if (hasStraw(d)) P(7, 0, 1, 6, C.lb);
      P(2, 3, 8, 13, C.pa); P(3, 5, 6, 10, L); P(2, 15, 8, 1, C.gy);
      if (d.top === 'rainbow') [C.r, C.o, C.y, C.gr, C.lb].forEach((c, i) => P(3, 5 + i * 2, 6, 2, c));
      if (d.top === 'cream') { P(3, 3, 6, 3, C.w); P(4, 4, 1, 1, A); P(6, 3, 1, 1, A); P(7, 5, 1, 1, A); }
      P(3, 6, 1, 7, hl);
      break;
    case 'paper':
      steam(); P(2, 2, 8, 1, C.w); P(1, 3, 10, 2, C.pa);
      P(2, 5, 8, 5, C.w); P(3, 10, 6, 6, C.w); P(3, 15, 6, 1, C.gy);
      P(2, 8, 8, 2, L); P(3, 10, 6, 2, L); P(5, 9, 2, 2, C.w);
      break;
    case 'mug':
      steam(); P(1, 5, 9, 1, C.gy); P(2, 5, 7, 1, L); P(1, 6, 9, 9, C.w); P(2, 15, 7, 1, C.gy);
      P(10, 7, 2, 1, C.w); P(11, 8, 1, 4, C.w); P(10, 12, 2, 1, C.w); P(1, 9, 9, 2, A);
      break;
    case 'can':
      P(4, 2, 4, 1, C.pa); P(3, 3, 6, 1, C.gy); P(3, 4, 6, 11, L); P(3, 15, 6, 1, C.gy); P(3, 8, 6, 3, A); P(4, 5, 1, 9, hl);
      break;
    case 'bottle':
      P(5, 0, 2, 2, A); P(5, 2, 2, 2, C.pa); P(4, 4, 4, 1, C.pa); P(3, 5, 6, 11, L); P(3, 8, 6, 4, A); P(4, 6, 1, 9, hl);
      break;
    case 'mini':
      P(4, 5, 4, 1, A); P(4, 6, 4, 2, L); P(5, 8, 2, 1, L); P(4, 9, 4, 7, L); P(4, 11, 4, 2, A); P(4, 9, 1, 6, C.pa);
      break;
  }
  const ts = (d.top || '').split('+'), has = x => ts.includes(x), t = d.top, dk = '#2a1a14';
  if (has('pearl') || t === 'gold') [[3,13],[5,14],[7,13],[4,11],[8,14],[6,12],[2,14]].forEach(([a, b]) => P(a, b, 1, 1, t === 'gold' ? '#b8862b' : dk));
  if (t === 'gold') { P(3, 7, 1, 1, C.w); P(8, 9, 1, 1, C.w); P(5, 6, 1, 1, C.w); }
  if (has('tiger')) { P(2, 6, 1, 4, C.br); P(4, 8, 1, 5, C.br); P(6, 6, 1, 3, C.br); P(8, 9, 1, 4, C.br); }
  if (has('cube')) { P(3, 10, 2, 2, A); P(6, 12, 2, 2, A); P(5, 8, 2, 2, A); }
  if (t === 'seed') [[3,8],[6,10],[8,7],[4,12],[7,13],[5,6]].forEach(([a, b]) => P(a, b, 1, 1, C.k));
  if (t === 'fruit') { P(0, 2, 3, 2, L); P(0, 4, 3, 1, A); }
  if (t === 'ice') { P(3, 6, 2, 2, C.pa); P(6, 8, 2, 2, C.pa); P(4, 10, 2, 2, C.pa); }
  if (has('foam')) { P(1, 5, 10, 2, C.w); P(3, 5, 1, 1, '#d9d4c8'); P(7, 6, 1, 1, '#d9d4c8'); }
}

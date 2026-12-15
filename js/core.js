// 畫布、調色盤、繪圖與通用工具
'use strict';
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W = 256, H = 192;
let S = 4;
// 依實際顯示大小 × DPR 設定解析度，讓小字保持清晰
function fit() {
  const d = window.devicePixelRatio || 1;   // clientWidth 不含邊框，量到的才是真正畫圖的區域
  const w = Math.max(W, Math.round((cv.clientWidth || W * 4) * d));
  if (w === cv.width) return;
  cv.width = w; cv.height = Math.round(w * 3 / 4); S = w / W;
}
fit();
if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(cv); } else addEventListener('resize', fit);
// 瀏覽器縮放或把視窗拖到另一個螢幕時，DPR 會變但畫布的 CSS 大小可能沒變，ResizeObserver 不會通知，要另外監聽
(function watchDpr() {
  const mq = matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
  if (mq.addEventListener) mq.addEventListener('change', () => { fit(); watchDpr(); }, { once:true });
})();
const buf = document.createElement('canvas'); buf.width = W; buf.height = H;
const g = buf.getContext('2d');
g.imageSmoothingEnabled = false;   // 像素圖用 drawImage 貼上（見 spr），旅遊動畫放大兩倍畫時才不會糊掉
const FONT = "'DotGothic16','Microsoft JhengHei','PingFang TC',monospace";
const C = { k:'#1a1c2c', pu:'#5d275d', r:'#b13e53', o:'#ef7d57', y:'#ffcd75', lg:'#a7f070', gr:'#38b764', te:'#257179', nv:'#29366f', bl:'#3b5dc9', lb:'#41a6f6', cy:'#73eff7', w:'#f4f4f4', gy:'#94b0c2', dg:'#566c86', sl:'#333c57', pa:'#dfe8ef', br:'#6b4226', st:'#7f97ab' };

const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
let texts = [];
const T = (s, x, y, o = {}) => texts.push([String(s), x, y, o]);
function layer() {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buf, 0, 0, cv.width, cv.height);
  g.clearRect(0, 0, W, H);
  if (!texts.length) return;
  ctx.textBaseline = 'top';
  let font = '';   // 字型字串每次指定都要重新解析，大小沒變就不重設
  for (const [s, x, y, o] of texts) {
    const f = `${(o.size || 8) * S}px ${FONT}`;
    if (f !== font) ctx.font = font = f;
    ctx.textAlign = o.align || 'left';
    const X = x * S, Y = y * S, m = o.max ? o.max * S : undefined;
    if (o.shadow !== false) { ctx.fillStyle = C.k; ctx.fillText(s, X + S * .75, Y + S * .75, m); }
    ctx.fillStyle = o.color || C.w; ctx.fillText(s, X, Y, m);
  }
  texts = [];
}
// 像素圖快取：同一張圖（同色盤、翻轉、倍率）第一次畫時先畫到小畫布，之後每幀只貼一次 drawImage，
// 不用每個像素各 fillRect 一次（一個人物近百次、圖鑑一頁上千次）。obj 是圖的原始資料（像素陣列、飲料、手錶…）
const BAKED = new WeakMap();
// 快取裡沒有才建小畫布：make(im) 自己設定大小再畫上去，尺寸只在第一次算
function baked(obj, key, make) {
  let m = BAKED.get(obj); if (!m) BAKED.set(obj, m = new Map());
  let im = m.get(key);
  if (!im) { im = document.createElement('canvas'); make(im); m.set(key, im); }
  return im;
}
function spr(rows, map, x, y, flip = false, k = 1) {
  let key = (flip ? 'f' : '') + k;
  for (const ch in map) key += '|' + ch + map[ch];   // 色盤常是當場寫的物件，用內容當鍵
  const img = baked(rows, key, im => {
    im.width = Math.max(...rows.map(r => r.length)) * k; im.height = rows.length * k;
    const b = im.getContext('2d');
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r], n = row.length;
      for (let c = 0; c < n; c++) {
        const col = map[row[c]]; if (!col) continue;
        b.fillStyle = col; b.fillRect((flip ? n - 1 - c : c) * k, r * k, k, k);
      }
    }
  });
  g.drawImage(img, Math.round(x), Math.round(y));
}
// 12 × 16 的圖示（飲料、手錶、伴手禮）：paint(P) 用 P(dx, dy, w, h, 顏色) 畫，sil 為真時整張畫成剪影
function icon(o, x, y, k, sil, paint) {
  const img = baked(o, k + (sil ? 's' : ''), im => {
    im.width = 12 * k; im.height = 16 * k;
    const b = im.getContext('2d');
    paint((dx, dy, w, h, c) => { b.fillStyle = sil ? C.k : c; b.fillRect(dx * k, dy * k, w * k, h * k); });
  });
  g.drawImage(img, Math.round(x), Math.round(y));
}
const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const WRAP = new Map();   // 每幀都會斷行同一段說明文字，結果記起來不重算
const wrap = (s, n) => { const k = n + '|' + s; let r = WRAP.get(k); if (!r) WRAP.set(k, r = s.match(new RegExp(`.{1,${n}}`, 'gu')) || ['']); return r; };
const pick = a => a[Math.random() * a.length | 0];
const shuf = a => a.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pad = n => String(n).padStart(2, '0');
const rnd = (a, b) => a + Math.random() * (b - a);

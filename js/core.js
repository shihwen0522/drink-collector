// 畫布、調色盤、繪圖與通用工具
'use strict';
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const W = 256, H = 192;
let S = 4;
// 依實際顯示大小 × DPR 設定解析度，讓小字保持清晰
function fit() {
  const r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
  const w = Math.max(W, Math.round((r.width || W * 4) * d));
  if (w === cv.width) return;
  cv.width = w; cv.height = Math.round(w * 3 / 4); S = w / W;
}
fit();
if (window.ResizeObserver) { const ro = new ResizeObserver(fit); ro.observe(cv); } else addEventListener('resize', fit);
const buf = document.createElement('canvas'); buf.width = W; buf.height = H;
const g = buf.getContext('2d');
const FONT = "'DotGothic16','Microsoft JhengHei','PingFang TC',monospace";
const C = { k:'#1a1c2c', pu:'#5d275d', r:'#b13e53', o:'#ef7d57', y:'#ffcd75', lg:'#a7f070', gr:'#38b764', te:'#257179', nv:'#29366f', bl:'#3b5dc9', lb:'#41a6f6', cy:'#73eff7', w:'#f4f4f4', gy:'#94b0c2', dg:'#566c86', sl:'#333c57', pa:'#dfe8ef', br:'#6b4226', st:'#7f97ab' };

const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
let texts = [];
const T = (s, x, y, o = {}) => texts.push([String(s), x, y, o]);
function layer() {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buf, 0, 0, cv.width, cv.height);
  g.clearRect(0, 0, W, H);
  ctx.textBaseline = 'top';
  for (const [s, x, y, o] of texts) {
    ctx.font = `${(o.size || 8) * S}px ${FONT}`;
    ctx.textAlign = o.align || 'left';
    const X = x * S, Y = y * S, a = o.max ? [o.max * S] : [];
    if (o.shadow !== false) { ctx.fillStyle = C.k; ctx.fillText(s, X + S * .75, Y + S * .75, ...a); }
    ctx.fillStyle = o.color || C.w; ctx.fillText(s, X, Y, ...a);
  }
  texts = [];
}
function spr(rows, map, x, y, flip = false, k = 1) {
  x = Math.round(x); y = Math.round(y);
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r], n = row.length;
    for (let c = 0; c < n; c++) {
      const col = map[row[c]]; if (!col) continue;
      g.fillStyle = col; g.fillRect(x + (flip ? n - 1 - c : c) * k, y + r * k, k, k);
    }
  }
}
const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const wrap = (s, n) => s.match(new RegExp(`.{1,${n}}`, 'gu')) || [''];
const pick = a => a[Math.random() * a.length | 0];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pad = n => String(n).padStart(2, '0');
const rnd = (a, b) => a + Math.random() * (b - a);

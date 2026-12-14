'use strict';
const held = {}, pressed = new Set();
const KM = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', Space:'a', Enter:'a', KeyZ:'b', Escape:'b', KeyM:'m' };
const press = k => { initAudio(); if (!held[k]) pressed.add(k); held[k] = true; };
addEventListener('keydown', e => { const k = KM[e.code]; if (!k) return; e.preventDefault(); press(k); });
addEventListener('keyup', e => { const k = KM[e.code]; if (k) held[k] = false; });
// 觸控手把：每根手指記住目前壓在哪顆鈕上。觸控會被瀏覽器鎖定在一開始按的那顆鈕，
// 所以改用手指座標找鈕，手指在十字鍵上滑動就能直接換方向（只在同一組裡換：十字鍵或確定／返回）
const PADS = new Map();   // pointerId → { grp: 按下時所在的組, b: 目前壓著的鈕 }
const padAt = (x, y, grp) => { const el = document.elementFromPoint(x, y), b = el && el.closest('.pad button'); return b && b.parentElement === grp ? b : null; };
function padSet(id, b) {
  const p = PADS.get(id); if (!p || p.b === b) return;
  const o = p.b; p.b = b;
  if (o && ![...PADS.values()].some(q => q.b === o)) { held[o.dataset.k] = false; o.classList.remove('on'); }   // 別根手指還壓著就不放開
  if (b) { b.classList.add('on'); press(b.dataset.k); }
}
const padEl = document.querySelector('.pad');
padEl.addEventListener('pointerdown', e => {
  const b = e.target.closest('button'); if (!b) return;
  e.preventDefault(); PADS.set(e.pointerId, { grp:b.parentElement, b:null }); padSet(e.pointerId, b);
});
padEl.addEventListener('pointermove', e => { const p = PADS.get(e.pointerId); if (p) padSet(e.pointerId, padAt(e.clientX, e.clientY, p.grp)); });
['pointerup', 'pointercancel'].forEach(ev => padEl.addEventListener(ev, e => { padSet(e.pointerId, null); PADS.delete(e.pointerId); }));
// Android 長按會跳出右鍵選單（contextmenu），在按鈕和畫面上擋掉
document.querySelectorAll('.pad, #game').forEach(el => el.addEventListener('contextmenu', e => e.preventDefault()));
// iPhone 長按選字／放大鏡是看 touch 事件，擋 pointerdown 沒用，要在手把上擋 touchstart（pointer 事件照常觸發）
document.querySelector('.pad').addEventListener('touchstart', e => e.preventDefault(), { passive:false });
// 在 iframe（artifact、預覽視窗）裡，要點一下畫面才拿得到鍵盤焦點
const grab = () => { try { window.focus(); cv.focus({ preventScroll:true }); } catch (e) {} };
cv.addEventListener('pointerdown', () => { initAudio(); grab(); });
addEventListener('blur', () => { for (const k in held) held[k] = false; PADS.clear(); padEl.querySelectorAll('.on').forEach(b => b.classList.remove('on')); });
grab();
const hit = k => pressed.has(k);
// 按鍵提示文字：觸控裝置（畫面下方有手把）顯示按鈕名稱，其他顯示鍵盤按鍵；條件和 style.css 顯示手把的 media query 相同
const COARSE = matchMedia('(pointer: coarse)');
const KA = () => COARSE.matches ? '確定' : '空白鍵', KB = () => COARSE.matches ? '返回' : 'Z';
const K = s => s.replace(/\{A\}/g, KA()).replace(/\{B\}/g, KB());   // 把 {A}、{B} 換成對應的按鍵名稱

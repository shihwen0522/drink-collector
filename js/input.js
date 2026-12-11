'use strict';
const held = {}, pressed = new Set();
const KM = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right', KeyA:'a', KeyZ:'a', Space:'a', Enter:'a', KeyB:'b', KeyX:'b', Escape:'b', KeyM:'m' };
const press = k => { initAudio(); if (!held[k]) pressed.add(k); held[k] = true; };
addEventListener('keydown', e => { const k = KM[e.code]; if (!k) return; e.preventDefault(); press(k); });
addEventListener('keyup', e => { const k = KM[e.code]; if (k) held[k] = false; });
document.querySelectorAll('.pad button').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); press(k); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, () => { held[k] = false; }));
});
// 在 iframe（artifact、預覽視窗）裡，要點一下畫面才拿得到鍵盤焦點
const grab = () => { try { window.focus(); cv.focus({ preventScroll:true }); } catch (e) {} };
cv.addEventListener('pointerdown', () => { initAudio(); grab(); });
addEventListener('blur', () => { for (const k in held) held[k] = false; });
grab();
const hit = k => pressed.has(k);

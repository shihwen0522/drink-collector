'use strict';
let last = performance.now();
const COARSE = matchMedia('(pointer: coarse)');   // 手機、平板（主要用手指操作）不自動暫停；觸控筆電仍會暫停
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (hit('m')) toggleMute();
  const paused = !document.hasFocus() && !COARSE.matches;   // 切到別的視窗就暫停：時間、車子、音樂都停
  if (!paused) SC[scene].update(dt);
  pressed.clear();
  ctx.fillStyle = C.k; ctx.fillRect(0, 0, cv.width, cv.height);
  g.clearRect(0, 0, W, H);
  SC[scene].draw();
  if (muted) T('靜音', 252, 182, { align:'right', size:6, color:C.gy });
  if (paused) {
    layer();
    R(0, 0, W, H, 'rgba(26,28,44,.55)'); box(48, 80, 160, 30, C.k);
    T('暫停中・點一下畫面繼續', 128, 87, { align:'center', size:8, color:C.y });
    T('（鍵盤需要先選取遊戲視窗）', 128, 98, { align:'center', size:6, color:C.gy });
  }
  layer();
  if (!paused) tickMusic();
  requestAnimationFrame(loop);
}
go('title');
requestAnimationFrame(loop);

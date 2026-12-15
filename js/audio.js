'use strict';
let ac = null, master = null, muted = false, nb = null;
try { muted = localStorage.getItem('dc-mute') === '1'; } catch (e) {}
function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : .12;
  try { localStorage.setItem('dc-mute', muted ? '1' : '0'); } catch (e) {}
}
function initAudio() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }   // 手機切到背景再回來會被暫停（iOS 是 interrupted），按鍵時叫它恢復
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = muted ? 0 : .12; master.connect(ac.destination); } catch (e) { ac = null; }
}
function play(f, d, type, v, t, f2 = 0) {
  const o = ac.createOscillator(), gn = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(gn); gn.connect(master); o.start(t); o.stop(t + d + .02);
}
const tone = (f, d, type = 'square', v = .3, at = 0, f2 = 0) => { if (ac) play(f, d, type, v, ac.currentTime + at, f2); };
function noise(d, v) {
  if (!ac) return;
  if (!nb) { nb = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), gn = ac.createGain(), t = ac.currentTime;
  s.buffer = nb; gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.001, t + d);
  s.connect(gn); gn.connect(master); s.start(t); s.stop(t + d);
}
const sfx = {
  sel: () => tone(880, .05, 'square', .2),
  ok: () => { tone(660, .06); tone(990, .1, 'square', .3, .06); },
  bad: () => tone(200, .22, 'sawtooth', .3, 0, 80),
  coin: () => { tone(988, .05); tone(1319, .18, 'square', .3, .05); },
  hit: () => { noise(.25, .5); tone(140, .25, 'square', .35, 0, 50); },
  fan: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, .12, 'square', .3, i * .08)),
};
const n2f = n => { const m = /^([A-G])(#?)(\d)$/.exec(n); if (!m) return 0; const st = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 }[m[1]] + (m[2] ? 1 : 0) + (+m[3] + 1) * 12; return 440 * 2 ** ((st - 69) / 12); };
const SONG = (bpm, L, B) => ({ bpm, L: L.split(' '), B: B.split(' ') });
const SONGS = {
  title: SONG(104, 'E5 - - D5 C5 - G4 - A4 - C5 - D5 - - - E5 - - G5 E5 - D5 - C5 - D5 - C5 - - -', 'C3 - G2 - A2 - E2 - F2 - C3 - G2 - - - C3 - G2 - A2 - E2 - F2 - G2 - C3 - - -'),
  work: SONG(150, 'A4 C5 E5 C5 A4 C5 E5 C5 G4 B4 D5 B4 G4 B4 D5 B4 F4 A4 C5 A4 F4 A4 C5 A4 E4 G#4 B4 G#4 E5 - - -', 'A2 - A2 - A2 - A2 - G2 - G2 - G2 - G2 - F2 - F2 - F2 - F2 - E2 - E2 - E2 - E2 -'),
  weekend: SONG(96, 'G4 - B4 - D5 - B4 - C5 - E5 - D5 - - - B4 - D5 - G5 - E5 - D5 - C5 - B4 - G4 -', 'G2 - D3 - G2 - D3 - C3 - G3 - D3 - A2 - G2 - D3 - E3 - B2 - C3 - D3 - G2 - - -'),
  trip: SONG(100, 'E5 - G5 - A5 - G5 E5 D5 - E5 - C5 - - - D5 - E5 - G5 - E5 D5 C5 - A4 - C5 - - -', 'A2 - E3 - F2 - C3 - C3 - G3 - A2 - E3 - G2 - D3 - C3 - G3 - F2 - C3 - A2 - E3 -'),   // 北海道員工旅遊
  street: SONG(132, 'C5 - E5 G5 A5 G5 E5 - F5 - A5 - G5 - E5 - D5 - F5 E5 D5 - C5 - D5 E5 D5 C5 A4 - G4 -', 'C3 G3 C3 G3 C3 G3 C3 G3 F2 C3 F2 C3 C3 G3 C3 G3 D3 A3 D3 A3 G2 D3 G2 D3 F2 C3 F2 C3 G2 D3 G2 B2'),
};
let song = null, step = 0, nextT = 0;
function music(n) { const s = SONGS[n] || null; if (s === song) return; song = s; step = 0; nextT = ac ? ac.currentTime + .05 : 0; }
function tickMusic() {
  if (!ac || !song) return;
  const sd = 60 / song.bpm / 2;
  if (nextT < ac.currentTime - .2) nextT = ac.currentTime + .02;
  while (nextT < ac.currentTime + .12) {
    const l = n2f(song.L[step % song.L.length]), b = n2f(song.B[step % song.B.length]);
    if (l) play(l, sd * .9, 'square', .16, nextT);
    if (b) play(b, sd * 1.6, 'triangle', .32, nextT);
    nextT += sd; step++;
  }
}

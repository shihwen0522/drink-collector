// 壓力爆表與全收集結局
'use strict';
SC.over = {
  enter() { this.t = 0; music(null); },
  update(dt) { this.t += dt; if (this.t > 1 && hit('a')) { sfx.ok(); go('title'); } },
  draw() {
    R(0, 0, W, H, C.k);
    person(stand(113, 50), GM, 3);
    T('壓力爆表了…', 128, 104, { align:'center', size:12, color:C.r });
    T('請了三天病假，好好休息吧。', 128, 124, { align:'center', color:C.gy });
    T(`撐了 ${run.day - 1} 天・飲料 ${ownedCount()}/${DR.length}・手錶 ${watchCount()}/${WATCHES.length}（圖鑑會保留）`, 128, 142, { align:'center', size:6 });
    if (this.t > 1 && this.t % 1 < .7) T(`${KA()} 回到標題`, 128, 168, { align:'center', color:C.y });
  },
};

SC.ending = {
  enter(dead) { this.t = 0; this.dead = !!dead; save.cleared = true; persist(); music('title'); sfx.fan(); },
  update(dt) { this.t += dt; if (this.t > 1 && hit('a')) { sfx.ok(); go(this.dead ? 'over' : 'intro'); } },
  draw() {
    sunset();
    R(0, 100, W, 92, C.nv);
    for (let i = 0; i < 40; i++) R((i * 53 + this.t * 30 * (i % 3 + 1)) % W, (i * 37 + this.t * 40) % 100, 2, 2, [C.w, C.cy, C.lg, C.y][i % 4]);
    DR.forEach((d, i) => drawDrink(d, 11 + (i % 14) * 17.5, 108 + (i / 14 | 0) * 22, 1));
    T('全部收集完成！', 128, 20, { align:'center', size:16 });
    T('辛苦的每一天，都有一杯飲料陪著你。', 128, 50, { align:'center' });
    T('你是真正的飲料大師！', 128, 66, { align:'center', color:C.k, shadow:false });
    if (this.t > 1 && this.t % 1 < .7) T(this.dead ? `${KA()} 繼續` : `${KA()} 繼續上班`, 128, 170, { align:'center', color:C.y });
  },
};

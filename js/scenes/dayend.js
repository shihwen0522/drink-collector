'use strict';
SC.dayend = {
  enter(kind) {
    music('title');
    this.t = 0; this.n = run.day;
    if (day.ev.car) day.log.push([`被車撞 ×${day.ev.car}`, `+${day.ev.car * 3}`, C.r]);
    if (day.ev.boss) day.log.push([`被經理抓到 ×${day.ev.boss}`, `+${day.ev.boss * 5}`, C.r]);
    if (kind === 'late') { addStress(15); day.log.push(['遲到被碎念', '+15', C.r]); }
    if (kind === 'none') { addStress(10); day.log.push(['沒喝到飲料…', '+10', C.r]); }
    this.dead = run.stress >= 100;
    save.best = Math.max(save.best, run.day);
    run.day++; delete run.today;   // 這天結束，明天早上重新抽
    save.run = this.dead ? null : { ...run };
    this.complete = !save.cleared && ownedCount() === DR.length;   // 真的進到結局畫面才記成看過（見 SC.ending）
    persist();
  },
  update(dt) {
    this.t += dt;
    if (this.t < .5) return;
    if (hit('a')) { sfx.ok(); if (this.complete) go('ending', this.dead); else go(this.dead ? 'over' : 'intro'); }   // 先播結局，看完再判斷壓力爆表
    else if (hit('b') && !this.dead) { sfx.sel(); go(day.weekend ? 'watchbox' : 'book', 'dayend'); }   // 假日看手錶收藏，平日看飲料圖鑑
  },
  draw() {
    R(0, 0, W, H, C.nv); R(0, 0, W, 36, C.k);
    T(`第 ${this.n} 天 結束`, 128, 6, { align:'center', size:12, color:C.y });
    T(this.dead ? '撐不住了…' : day.weekend ? '假日愉快！' : '今天也辛苦了！', 128, 22, { align:'center', size:6, color:C.gy });
    box(10, 44, 66, 78, C.sl);
    const wt = day.watch && WATCHES.find(w => w.id === day.watch), mv = day.movie && MOVIES.find(m => m.id === day.movie);
    if (wt) {   // 假日：買了手錶 > 看了電影 > 在家耍廢 > 影城逛一圈 > 中途離開
      drawWatch(wt, 25, 52, 3);
      T(wt.n, 43, 104, { align:'center', size:6, max:60 });
      if (this.t % .6 < .4) T('NEW!', 43, 112, { align:'center', size:6, color:C.o });
    } else if (mv) {
      drawScreen(mv.vis, 14, 56, 58, 40, this.t);
      T(`《${mv.n}》`, 43, 104, { align:'center', size:6, max:62 });
    } else if (day.weekend) {
      spr(WX[day.weather], WXM, 34, 60, false, 2);
      T(day.home ? '在家耍廢' : day.stroll ? '逛了一圈' : '中途離開', 43, 90, { align:'center', size:8, color: day.home || day.stroll ? C.cy : C.gy });
    } else if (day.drink) {
      drawDrink(day.drink, 25, 52, 3);
      T(day.drink.n, 43, 104, { align:'center', size:6, max:60 });
      if (day.isNew && this.t % .6 < .4) T('NEW!', 43, 112, { align:'center', size:6, color:C.o });
    } else T('沒喝到…', 43, 78, { align:'center', size:8, color:C.gy });
    const nl = day.log.length, lh = nl > 9 ? 7 : nl > 7 ? 9 : 11, fs = nl > 9 ? 6 : 8;   // 明細越多行距越緊，超過 9 行改小字，全部都放得下
    day.log.forEach(([a, b, c], i) => { T(a, 86, 44 + i * lh, { size:fs, max:110 }); T(b, 246, 44 + i * lh, { align:'right', size:fs, color:c }); });
    T('壓力', 10, 130, { color:C.gy });
    R(34, 131, 212, 7, C.k);
    R(34, 131, Math.round(212 * run.stress / 100), 7, stressColor(run.stress));
    R(34 + Math.round(212 * day.s0 / 100), 129, 1, 11, C.w);
    T(`${day.s0} → ${run.stress}`, 246, 142, { align:'right', size:6, color:C.gy });
    T(`錢包 $${run.money}`, 10, 150);
    T(day.weekend ? `手錶 ${watchCount()}/${WATCHES.length}` : `圖鑑 ${ownedCount()}/${DR.length}`, 246, 150, { align:'right', color:C.lg });
    if (this.t > .5 && this.t % 1 < .7) T(this.dead ? `${KA()} 繼續` : `${KA()} 下一天　${KB()} ${day.weekend ? '看手錶收藏' : '看圖鑑'}`, 128, 174, { align:'center', color:C.y });
  },
};

'use strict';
SC.intro = {
  enter() {
    this.t = 0; music(null);
    if (run.today) { loadDay(run.today); this.line = day.line; this.oncall = day.oncall; return; }   // 早晨已經抽過：沿用，不重抽
    const r = Math.random();
    const wd = (run.day - 1) % 7, we = wd >= 5;   // 一週 7 天：週六、週日（wd 5、6）放假
    day = { weather: r < .4 ? 'sun' : r < .65 ? 'rain' : r < .825 ? 'cold' : 'hot', wd, weekend: we, cart: !we && run.day >= 3 && (Math.random() < .25 || run.day % 7 === 3), log: [], ev: { car:0, boss:0 }, s0: run.stress, drink: null, isNew: false };
    this.line = pick(we ? LINES_WE : LINES);
    if (!we) { day.task = drawTask('taskBag', run.lastTask); run.lastTask = day.task; }   // 假日不上班
    this.oncall = !we && this.line.includes('on-call');
    day.line = this.line; day.oncall = this.oncall;
    if (day.wd === 0) { addStress(5); day.log.push(['Blue Monday', '+5', C.r]); }
    if (day.wd === 4) { addStress(-5); day.log.push(['週五快放假了', '-5', C.gr]); }
    if (this.oncall) { addStress(8); day.log.push(['半夜 on-call', '+8', C.r]); }
    saveDay('morning');
  },
  update(dt) { this.t += dt; if (this.t > .4 && hit('a')) { sfx.ok(); go(day.weekend ? 'weekend' : 'work'); } },
  draw() {
    R(0, 0, W, H, C.k);
    T(`第 ${run.day} 天`, 128, 40, { align:'center', size:16 });
    T(`週${WD[day.wd]}・${WN[day.weather]}`, 128, 66, { align:'center', color:C.y });
    spr(WX[day.weather], WXM, 119, 82, false, 2);
    T(this.line, 128, 112, { align:'center', color:C.gy });
    if (day.wd === 0) T('Blue Monday…壓力 +5', 128, 128, { align:'center', size:6, color:C.lb });
    if (day.wd === 4) T('週五快放假了！壓力 -5', 128, 128, { align:'center', size:6, color:C.lg });
    if (this.oncall) T('半夜 on-call…壓力 +8', 128, 140, { align:'center', size:6, color:C.r });
    if (day.weekend) T('假日！今天不用上班～', 128, 128, { align:'center', size:6, color:C.lg });
    if (this.t % 1 < .6) T(day.weekend ? `${KA()} 開始放假` : `${KA()} 出門上班`, 128, 160, { align:'center', color:C.y });
  },
};

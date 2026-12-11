'use strict';
const SKYLINE = [[0,30,50],[28,22,70],[48,34,40],[80,26,85],[104,40,55],[142,24,75],[164,30,45],[192,28,90],[218,40,60]];
SC.title = {
  enter() {
    music('title'); this.t = 0; this.i = 0; this.confirm = false;
    this.opts = [];
    if (save.run) this.opts.push([`繼續（第${save.run.day}天）`, 'cont']);
    this.opts.push(['新的開始', 'new'], ['飲料圖鑑', 'book']);
  },
  update(dt) {
    this.t += dt;
    if (this.confirm) {
      if (hit('a')) { sfx.ok(); newRun(); } else if (hit('b')) { sfx.sel(); this.confirm = false; }
      return;
    }
    const n = this.opts.length;
    if (hit('up')) { this.i = (this.i + n - 1) % n; sfx.sel(); }
    if (hit('down')) { this.i = (this.i + 1) % n; sfx.sel(); }
    if (hit('a')) {
      sfx.ok();
      const k = this.opts[this.i][1];
      if (k === 'cont') {
        run = JSON.parse(JSON.stringify(save.run));   // 深複製，不和存檔共用同一份
        const td = run.today;
        if (td && td.phase !== 'morning') {   // 上次在一天中途離開：不能重來，直接結算這一天
          loadDay(td); day.log.push(['中途離開', '', C.gy]);
          if (td.phase === 'ot') { addStress(12); day.log.push(['加班壓力（沒做完）', '+12', C.r]); }   // 加班到一半離開：選了不買飲料，不算沒喝到；收入拿不到，基本加班壓力照算
          go('dayend', td.phase === 'ot' || td.phase === 'otdone' ? 'work' : day.drink ? 'late' : 'none');
        } else go('intro');
      }
      else if (k === 'new') { if (save.run) this.confirm = true; else newRun(); }
      else go('book', 'title');
    }
  },
  draw() {
    sunset(70);
    R(178, 70, 30, 30, '#ffe9a8');
    SKYLINE.forEach(([x, w, h], i) => {
      R(x, 150 - h, w, h, C.nv);
      for (let yy = 150 - h + 5; yy < 146; yy += 8) for (let xx = x + 3; xx < x + w - 3; xx += 6) if ((xx * 7 + yy * 13 + i) % 5 < 2) R(xx, yy, 3, 4, C.y);
    });
    R(0, 150, W, 42, C.sl); R(0, 150, W, 2, C.dg);
    person(stand(20, 94), PM, 4);
    const own = DR.filter(d => save.owned[d.id]), list = own.length ? own : [DR[0]];
    drawDrink(list[(this.t / 1.6 | 0) % list.length], 64, 100 + Math.round(Math.sin(this.t * 3) * 2), 3);
    T('今天也喝一杯吧！', 128, 14, { align:'center', size:16, color:C.w });
    T('8-BIT 飲料收集日記', 128, 36, { align:'center', color:C.y });
    box(130, 96, 116, 16 + this.opts.length * 14, C.k);
    this.opts.forEach(([s], i) => {
      if (i === this.i) spr(CUR, { x:C.y }, 136, 104 + i * 14);
      T(s, 144, 103 + i * 14, { color: i === this.i ? C.y : C.w });
    });
    T(`收集 ${ownedCount()}/${DR.length}　最長紀錄 ${save.best} 天`, 128, 176, { align:'center', size:6, color:C.gy });
    if (this.confirm) {
      box(40, 70, 176, 50, C.sl);
      T('會覆蓋目前的進度喔！', 128, 78, { align:'center' });
      T('（圖鑑會保留）', 128, 90, { align:'center', size:6, color:C.gy });
      T('A 確定　B 取消', 128, 104, { align:'center', color:C.y });
    }
  },
};

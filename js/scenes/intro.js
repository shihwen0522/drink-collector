'use strict';
SC.intro = {
  enter() {
    this.t = 0; music(null); this.sc = 0; this.smsg = null; this.card = null;
    if (run.today) { loadDay(run.today); this.line = day.line; this.oncall = day.oncall; this.sign = signupDay(run.day) && !tripDecided(run.day); return; }   // 早晨已經抽過：沿用，不重抽
    const wd = (run.day - 1) % 7, td = tripDay(run.day);   // 一週 7 天：週六、週日（wd 5、6）放假
    if (td >= 0) {   // 員工旅遊中：北海道的天氣，不上班，平日公司照付底薪
      day = { weather: rollHK(), wd, weekend:false, hk:true, trip:td, cart:false, log:[], ev:{ car:0, boss:0 }, s0: run.stress, drink:null, isNew:false };
      this.line = day.line = TRIP_DAYS[td].line; this.oncall = day.oncall = false; this.sign = false;
      if (wd < 5) { run.money += TRIP_PAY; day.log.push(['員工旅遊（照付底薪）', `+$${TRIP_PAY}`, C.lg]); }
      saveDay('morning');
      return;
    }
    const weather = rollWeather(run.day);   // 依季節抽天氣（見 data.js 的 SEASONS）
    const off = wd >= 5;
    const ty = weather === 'typhoon' && !off;   // 平日碰到颱風：放颱風假，走假日流程
    const we = off || ty, stay = stayWeek(run.day) && !we, back = backDay(run.day);
    day = { weather, wd, weekend: we, typhoon: ty, cart: !we && run.day >= 3 && (Math.random() < .25 || run.day % 7 === 3), log: [], ev: { car:0, boss:0 }, s0: run.stress, drink: null, isNew: false };
    // 假日小確幸：不是晴天就不抽「陽光」那句；週末碰到颱風另外給一句；留守週換成留守的日常
    this.line = ty ? pick(LINES_TY) : off && weather === 'typhoon' ? '颱風天，乖乖待在家吧。' : stay ? pick(LINES_STAY) : pick(we ? LINES_WE.filter(s => weather === 'sun' || !s.includes('陽光')) : LINES);
    if (back && run.trip.join) this.line = '收假症候群…人還在北海道。';
    if (back && !run.trip.join) {   // 沒去旅遊：同事回來送一份伴手禮（優先送還沒收藏的）
      const left = SOUV.filter(s => !save.sv[s.id]), s = pick(left.length ? left : SOUV);
      save.sv[s.id] = (save.sv[s.id] || 0) + 1; day.gift = s.id;
      day.log.push([`同事送的伴手禮：${s.n}`, '', C.lg]);
    }
    if (stay) this.stayRoll();
    if (!we) { day.task = drawTask('taskBag', run.lastTask); run.lastTask = day.task; }   // 假日不上班
    this.oncall = !we && this.line.includes('on-call');
    day.line = this.line; day.oncall = this.oncall;
    // 假日和颱風假不算上班日：Blue Monday、週五、on-call 都不會發生
    if (!we && day.wd === 0) { addStress(5); day.log.push(['Blue Monday', '+5', C.r]); }
    if (!we && day.wd === 4) { addStress(-5); day.log.push(['週五快放假了', '-5', C.gr]); }
    if (this.oncall) { addStress(8); day.log.push(['半夜 on-call', '+8', C.r]); }
    if (day.weather === 'damp') { addStress(3); day.log.push(['濕冷到不想出門', '+3', C.r]); }
    this.sign = signupDay(run.day) && !tripDecided(run.day);   // 冬季第 5 天（週五）：報名北海道員工旅遊
    saveDay('morning');
  },
  // 留守驚喜（hokkaido.js 的 rollStay）：效果現在就算好、寫進明細，抽到 none 以外的跳卡片
  stayRoll() {
    const e = rollStay(); day.stayEv = e.id;
    if (e.heal) { const b = run.stress; addStress(-e.heal); const d = b - run.stress; if (d) day.log.push([e.lg, d > 0 ? `-${d}` : `+${-d}`, d > 0 ? C.gr : C.r]); }
    if (e.id === 'pack') {   // 優先送還沒喝過的北海道飲料
      const pool = HK.filter(h => h.id !== 'hk8'), left = pool.filter(h => !save.hk[h.id]), d = pick(left.length ? left : pool);   // 哈斯卡普果汁只在機場買得到，包裹不送
      save.hk[d.id] = (save.hk[d.id] || 0) + 1; day.stayD = d.id; day.stayNew = left.length > 0;
      const b = run.stress; addStress(-d.h);
      day.log.push([`北海道包裹：${d.n}`, '', C.cy]);
      if (b > run.stress) day.log.push(['療癒效果', `-${b - run.stress}`, C.gr]);
    }
    if (e.id === 'cart') day.cart = true;
    if (e.id !== 'none') this.card = { e, t:0 };
  },
  stayEff(e) {   // 卡片最下面那行：效果
    if (e.id === 'pack') { const d = hkOf(day.stayD); return [`收到「${d.n}」・壓力 -${d.h}`, C.lg]; }
    if (e.heal) return [`壓力 ${e.heal > 0 ? '-' : '+'}${Math.abs(e.heal)}`, e.heal > 0 ? C.lg : C.r];
    return [e.eff, C.y];
  },
  staySfx(id) {
    if (id === 'pack' || id === 'snack') sfx.coin();
    else if (id === 'boss') sfx.bad();
    else if (id === 'phone') for (let i = 0; i < 4; i++) tone(880, .05, 'square', .2, i * .1);
    else sfx.ok();
  },
  drawCard() {
    const c = this.card, e = c.e, pop = Math.min(1, c.t * 5);
    R(0, 0, W, H, 'rgba(26,28,44,.75)');
    box(32, 18, 192, 162, C.nv);
    T('留守驚喜！', 128, 24, { align:'center', size:6, color:C.cy });
    T(e.t, 128, 34, { align:'center', size:12, color:C.y, max:180 });
    R(62, 52, 132, 84, C.w);
    if (pop >= 1) drawStayView(e.id, 64, 54, 2, c.t, day.stayD && hkOf(day.stayD));
    else R(64 + 64 * (1 - pop), 54 + 40 * (1 - pop), 128 * pop, 80 * pop, C.sl);
    T(e.line, 128, 141, { align:'center', size:6, max:184 });
    const [s, col] = this.stayEff(e);
    T(s, 128, 152, { align:'center', size:8, color:col, max:184 });
    if (e.id === 'pack' && day.stayNew && c.t % .6 < .4) T('NEW!', 190, 57, { align:'right', size:6, color:C.o });
    if (c.t > .6 && c.t % 1 < .6) T(`${KA()} 繼續`, 128, 167, { align:'center', size:6, color:C.y });
  },
  // 報名：參加（公司全額招待，另發旅遊津貼）或不參加（留守）
  signUp(join) {
    run.trip = { c: tripCycle(run.day), join };
    if (join) { sfx.coin(); run.money += TRIP_BONUS; day.log.push(['員工旅遊津貼', `+$${TRIP_BONUS}`, C.lg]); this.smsg = [`報名成功！旅遊津貼 +$${TRIP_BONUS}`, C.lg]; }
    else { sfx.ok(); this.smsg = ['不參加，下週留守辦公室', C.gy]; }
    this.sign = false; this.t = 0;
    saveDay('morning');
  },
  update(dt) {
    this.t += dt;
    if (this.card) {
      if (!this.card.t) this.staySfx(this.card.e.id);
      this.card.t += dt;
      if (this.card.t > .6 && hit('a')) { sfx.ok(); this.card = null; this.t = 0; }
      return;
    }
    if (this.sign) {
      this.sc = nav(this.sc, 2, ['up', 'left'], ['down', 'right']);
      if (this.t > .4 && hit('a')) this.signUp(this.sc === 0);
      return;
    }
    if (this.t > .4 && hit('a')) { sfx.ok(); go(day.hk ? 'trip' : day.weekend ? 'weekend' : 'work'); }
  },
  draw() {
    R(0, 0, W, H, C.k);
    T(`第 ${run.day} 天`, 128, 36, { align:'center', size:16 });
    const se = seasonOf(run.day), sd = seasonDay(run.day);
    if (day.hk) T(`北海道員工旅遊 第 ${day.trip + 1}/7 天`, 128, 55, { align:'center', size:6, color:C.cy });
    else T(`${se.n}季 第 ${sd}/${SEASON_LEN} 天`, 128, 55, { align:'center', size:6, color:se.c });
    T(`週${WD[day.wd]}・${WN[day.weather]}`, 128, 66, { align:'center', color:C.y });
    spr(WX[day.weather], WXM, 119, 82, false, 2);
    T(this.line, 128, 112, { align:'center', color:C.gy });
    if (this.sign) { this.drawSign(); return; }
    // 今天的狀況，一行一則往下排
    const notes = [];
    if (this.smsg) notes.push(this.smsg);
    if (day.hk) {
      notes.push([`今天：${TRIP_DAYS[day.trip].loc}`, C.y]);
      if (day.wd < 5) notes.push([`公司照付底薪 +$${TRIP_PAY}`, C.lg]);
      if (day.weather === 'bliz') notes.push(['暴風雪！戶外行程可能取消', C.r]);
    } else {
      if (sd === 1) notes.push([se.hi, se.c]);
      if (tripNotice(run.day)) notes.push([`公告：下週北海道員工旅遊，週五報名（公司招待）`, C.cy]);
      if (day.gift) notes.push([`同事送你伴手禮：${svOf(day.gift).n}！`, C.lg]);
      if (day.typhoon) notes.push(['颱風假！今天不用上班～', C.lg]);
      else if (day.weekend) notes.push(['假日！今天不用上班～', C.lg]);
      else {
        if (stayWeek(run.day)) notes.push([`大家都去北海道了…留守津貼 +$${STAY_PAY}`, C.lg]);
        if (day.stayEv && day.stayEv !== 'none') { const e = stayOf(day.stayEv); notes.push([`留守驚喜：${e.t}`, C.cy]); }
        if (day.wd === 0) notes.push(['Blue Monday…壓力 +5', C.lb]);
        if (day.wd === 4) notes.push(['週五快放假了！壓力 -5', C.lg]);
      }
      if (this.oncall) notes.push(['半夜 on-call…壓力 +8', C.r]);
      if (day.weather === 'damp') notes.push(['濕冷到不想出門…壓力 +3', C.r]);
      if (day.weather === 'plum') notes.push(['梅雨下不停，路上更難走了', C.lb]);
      if (day.weather === 'wind') notes.push(['風好大，走路會被吹偏', C.gy]);
    }
    const lh = notes.length > 4 ? 8 : 10;   // 狀況太多行時排緊一點，才不會壓到下面的提示
    notes.forEach(([s, c], i) => T(s, 128, 126 + i * lh, { align:'center', size:6, color:c }));
    if (this.t % 1 < .6) T(day.hk ? `${KA()} 出發` : day.weekend ? `${KA()} 開始放假` : `${KA()} 出門上班`, 128, 172, { align:'center', color:C.y });
    if (this.card) { layer(); this.drawCard(); }
  },
  drawSign() {
    box(20, 122, 216, 66, C.nv);
    T('要參加北海道員工旅遊嗎？（下週一到週日）', 128, 127, { align:'center', size:8, color:C.cy, max:208 });
    ['參加（公司招待）','不參加（留守辦公室）'].forEach((s, i) => {
      const x = i ? 180 : 76, on = this.sc === i;
      if (on) spr(CUR, { x:C.y }, x - s.length * 4 - 6, 142);
      T(s, x, 141, { align:'center', color: on ? C.y : C.gy, max:100 });
    });
    T(this.sc === 0 ? `發旅遊津貼 $${TRIP_BONUS}；滑雪、泡溫泉、收集北海道飲料，經理也會去` : '經理不在、同事也不在，每天多領留守津貼', 128, 158, { align:'center', size:6, color:C.lg, max:208 });
    if (this.t % 1 < .6) T(`${KA()} 決定`, 128, 172, { align:'center', size:8, color:C.y });
  },
};

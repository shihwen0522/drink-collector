// 假日：選行程（電影院／在家耍廢）。電影院可以看一部電影，看完當天才會開放周邊櫃，只賣這部電影的手錶
'use strict';
const HOME_HEAL = 15;   // 在家耍廢的減壓值
const MOVIE_LEN = 5.5;  // 看電影動畫長度（秒）
const PC = { ...PM, w:C.o, b:C.o, n:C.bl };   // 假日便服：橘色 T 恤配牛仔褲

// 銀幕畫面：給海報、放映廳和結算用，畫在 (x, y, w, h) 框裡
function drawScreen(vis, x, y, w, h, t = 0) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const cx = x + w / 2, cy = y + h / 2, u = h / 44;   // u：以 44 高為基準的縮放
  // 縮放後的座標和寬高常有小數，四邊都取整數再畫，像素邊緣才不會變半透明（至少 1 格）
  const Q = (a, b, ww, hh, c) => { const x0 = Math.round(a), y0 = Math.round(b); R(x0, y0, Math.max(1, Math.round(a + ww) - x0), Math.max(1, Math.round(b + hh) - y0), c); };
  if (vis === 'space') {
    Q(x, y, w, h, C.k);
    for (let i = 0; i < 24; i++) Q(x + (i * 37 + t * 6 * (i % 3 + 1)) % w, y + (i * 23) % h, 1, 1, i % 4 ? C.w : C.cy);
    const r = 7 * u;
    for (let a = 0; a < 64; a++) { const an = a / 64 * Math.PI * 2; Q(cx + Math.cos(an) * r * 1.6 - u, cy + Math.sin(an) * r * .45 - u / 2, 2 * u, u, a % 3 ? C.o : C.y); }
    for (let yy = -r; yy <= r; yy++) { const hw = Math.sqrt(r * r - yy * yy); Q(cx - hw, cy + yy, hw * 2, 1, C.k); }
    for (let a = 0; a < 40; a++) { const an = a / 40 * Math.PI * 2; Q(cx + Math.cos(an) * (r + 1), cy + Math.sin(an) * (r + 1), 1, 1, C.y); }
    for (let a = 0; a < 32; a++) { const an = a / 32 * Math.PI; Q(cx + Math.cos(an) * r * 1.6, cy + Math.sin(an) * r * .45, u, u, C.o); }   // 前方的吸積盤蓋過黑洞
    Q(x + (t * 14 * u) % (w + 10) - 6, y + 8 * u, 5 * u, 2 * u, C.gy);   // 小太空船
    // 太空人：白色太空衣，在黑洞左邊慢慢飄，抬起左手低頭看手腕上的手錶（v：太空人用的放大單位）
    const v = u * 1.6, ax = cx - 28 * u, ay = cy - 8 * u + Math.sin(t * 1.5) * v;
    Q(ax - v, ay + 4 * v, v, 5 * v, C.gy);   // 背包
    Q(ax, ay, 5 * v, 4 * v, C.w); Q(ax + 2 * v, ay + 2 * v, 3 * v, 2 * v, C.lb); Q(ax + 4 * v, ay + 2 * v, v, v, C.cy);   // 頭盔、往右下看的面罩、反光
    Q(ax, ay + 4 * v, 5 * v, 5 * v, C.w); Q(ax + v, ay + 6 * v, v, v, C.r);   // 太空衣、胸前的徽章
    Q(ax + 5 * v, ay + 6 * v, 2 * v, v, C.w); Q(ax + 6 * v, ay + 4 * v, v, 3 * v, C.w);   // 抬起來的左手
    Q(ax + 5.5 * v, ay + 3 * v, 2 * v, 2 * v, C.dg); Q(ax + 6 * v, ay + 3.5 * v, v, v, C.y);   // 手腕上的手錶（錶帶、發光的錶面）
    if ((t * 2) % 1 < .5) Q(ax + 6 * v, ay + 3.5 * v, 1, 1, C.w);   // 一閃一閃的指針
    Q(ax, ay + 9 * v, 2 * v, 3 * v, C.w); Q(ax + 3 * v, ay + 9 * v, 2 * v, 3 * v, C.w);   // 腿
    Q(ax, ay + 12 * v, 2 * v, v, C.gy); Q(ax + 3 * v, ay + 12 * v, 2 * v, v, C.gy);   // 靴子
  }
  if (vis === 'doom') {   // 末日：暗紅天空下的城市剪影，索爾高舉雷神之鎚引來閃電，美國隊長舉著盾牌站在旁邊
    Q(x, y, w, h, C.pu); Q(x, y + h * .55, w, h * .45, C.r);
    for (let i = 0; i < 9; i++) { const bw = w / 9; Q(x + i * bw, y + h * (.45 + (i * 7 % 5) * .05), bw - 1, h, C.k); }   // 大樓
    for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) Q(x + i * w / 9 + 2 * u, y + h * .62 + j * 4 * u, u, u, C.y);   // 窗戶的燈
    const fy = y + h - 2 * u, strike = (t * 2.5) % 3 < .35;
    // 索爾：金髮、紅披風、灰色盔甲，右手高舉鎚子
    const ox = cx + 14 * u, hy = fy - 17 * u, fl = Math.sin(t * 6) * u;
    Q(ox - 2 * u - fl, hy + 5 * u, 9 * u + fl, 11 * u, C.r);   // 披風（會飄）
    Q(ox, hy + 12 * u, 2 * u, 4 * u, C.sl); Q(ox + 3 * u, hy + 12 * u, 2 * u, 4 * u, C.sl);   // 腿
    Q(ox - u, hy + 16 * u, 3 * u, u, C.br); Q(ox + 3 * u, hy + 16 * u, 3 * u, u, C.br);   // 靴子
    Q(ox - u, hy + 5 * u, 7 * u, 7 * u, C.dg);   // 盔甲
    for (let k = 0; k < 3; k++) Q(ox + k * 2 * u, hy + 7 * u, u, u, C.gy);   // 胸前的圓片
    Q(ox - u, hy + 11 * u, 7 * u, u, C.st);   // 腰帶
    Q(ox - 2 * u, hy + 5 * u, u, 6 * u, SKIN);   // 垂下的左手
    Q(ox + 6 * u, hy - 2 * u, u, 8 * u, SKIN);   // 高舉的右手
    Q(ox - u, hy, 7 * u, 2 * u, C.y); Q(ox - u, hy + u, u, 5 * u, C.y); Q(ox + 5 * u, hy + u, u, 5 * u, C.y);   // 金色長髮
    Q(ox, hy + 2 * u, 5 * u, 3 * u, SKIN); Q(ox + u, hy + 3 * u, u, u, C.k); Q(ox + 3 * u, hy + 3 * u, u, u, C.k);   // 臉
    Q(ox + u, hy + 5 * u, 3 * u, u, C.o);   // 鬍子
    const mx = ox + 6.5 * u, my = hy - 8 * u;   // 鎚頭中心上緣
    Q(mx, hy - 5 * u, u, 3 * u, C.br);   // 鎚柄
    if (strike) Q(mx - 3 * u, my - u, 7 * u, 5 * u, C.cy);   // 被雷打中時鎚子發光
    Q(mx - 2 * u, my, 5 * u, 3 * u, C.gy); Q(mx - 2 * u, my + 2 * u, 5 * u, u, C.st);   // 鎚頭
    if (strike) { let lx = mx; const sh = (my - y) / 4; for (let j = 0; j < 4; j++) { const nx = lx + ((j % 2) ? -3 : 3) * u; Q(Math.min(lx, nx), my - (j + 1) * sh, Math.abs(nx - lx) + u, sh, C.w); lx = nx; } }   // 閃電從天而降打在鎚子上
    // 美國隊長：藍色制服、頭盔上的白色 A、胸前白星、紅白條紋，左手舉著紅白藍圓盾
    const ax = cx - 20 * u, ay = fy - 17 * u + Math.abs(Math.sin(t * 4)) * -u;   // 微微彈跳，像準備衝出去
    Q(ax, ay + 12 * u, 2 * u, 4 * u, C.bl); Q(ax + 3 * u, ay + 12 * u, 2 * u, 4 * u, C.bl);   // 腿
    Q(ax - u, ay + 16 * u, 3 * u, u, C.r); Q(ax + 3 * u, ay + 16 * u, 3 * u, u, C.r);   // 紅靴子
    Q(ax - u, ay + 5 * u, 7 * u, 7 * u, C.bl);   // 制服
    Q(ax + 2 * u, ay + 6 * u, u, 3 * u, C.w); Q(ax + u, ay + 7 * u, 3 * u, u, C.w);   // 胸前的白星
    for (let k = 0; k < 3; k++) Q(ax + k * 2 * u, ay + 9 * u, u, 2 * u, C.r);   // 腹部的紅白條紋
    Q(ax + u, ay + 9 * u, u, 2 * u, C.w); Q(ax + 3 * u, ay + 9 * u, u, 2 * u, C.w);
    Q(ax + 6 * u, ay + 5 * u, u, 5 * u, C.bl); Q(ax + 6 * u, ay + 10 * u, u, u, C.r);   // 垂下的右手、紅手套
    Q(ax, ay, 5 * u, 3 * u, C.bl); Q(ax + 2 * u, ay, u, 2 * u, C.w);   // 頭盔和白色 A
    Q(ax, ay + 3 * u, 5 * u, 2 * u, SKIN); Q(ax + u, ay + 3 * u, u, u, C.k); Q(ax + 3 * u, ay + 3 * u, u, u, C.k);   // 臉
    const sx = ax - 3 * u, sy = ay + 8 * u, glint = (t * 1.5) % 2 < .3;   // 盾牌中心
    for (const [r, c] of [[4.5, C.r], [3.5, C.w], [2.5, C.r], [1.5, C.bl]]) {   // 一圈一圈的圓盾
      const rr = r * u; for (let yy = -rr; yy < rr; yy += u) { const hw = Math.sqrt(Math.max(0, rr * rr - (yy + u / 2) ** 2)); Q(sx - hw, sy + yy, hw * 2, u, c); }
    }
    Q(sx - u / 2, sy - u, u, 2 * u, C.w); Q(sx - u, sy - u / 2, 2 * u, u, C.w);   // 盾牌中間的白星
    if (glint) { Q(sx + 2 * u, sy - 4 * u, u, u, C.w); Q(sx + 3 * u, sy - 3 * u, u, u, C.w); }   // 盾牌反光
  }
  g.restore();
}

SC.weekend = {
  enter() {
    music('weekend');
    this.t = 0; this.mode = 'menu'; this.i = 0; this.msg = ''; this.mt = 0; this.anim = null;
    saveDay('weekend');
  },
  say(s) { this.msg = s; this.mt = 1.8; },
  // 周邊櫃賣的手錶：只有今天看的那部電影的手錶（每次都要看完電影才買得到）
  goods() { return day.movie ? WATCHES.filter(w => w.m === day.movie) : []; },
  // 電影院清單：上映中的電影（全部都上映）、周邊櫃（今天看的電影有周邊才出現）、回家
  items() { return [...MOVIES.map(m => ({ t:'movie', m })), ...(this.goods().length ? [{ t:'goods' }] : []), { t:'home' }]; },
  leave() {
    if (!day.movie) { day.log.push(['在影城逛了一圈', '', C.gy]); day.stroll = true; }   // 結算畫面顯示「逛了一圈」，不是在家耍廢（不能看 log 是不是空的：濕冷的早上已經記了一筆）
    sfx.ok(); go('dayend', 'weekend');
  },
  update(dt) {
    this.t += dt;
    if ((this.mt -= dt) <= 0) this.msg = '';
    if (this.anim) { this.animUpdate(dt); return; }
    this.i = nav(this.i, this.mode === 'menu' ? 2 : this.mode === 'cinema' ? this.items().length : this.goods().length);
    if (this.mode === 'menu') {
      if (!hit('a')) return;
      if (this.i === 0) { sfx.ok(); this.mode = 'cinema'; this.i = 0; return; }
      const before = run.stress; addStress(-HOME_HEAL);
      day.log.push(['在家耍廢一整天', '', C.gy]); day.home = true;   // 結算畫面靠這個判斷是不是在家耍廢
      if (before > run.stress) day.log.push(['好好休息', `-${before - run.stress}`, C.gr]);   // 壓力本來就是 0 時不列「-0」
      saveDay('weekend'); sfx.ok(); this.anim = { kind:'home', t:0, heal:before - run.stress };   // heal：實際降了多少（壓力最低到 0）
    } else if (this.mode === 'cinema') {
      const it = this.items()[this.i];
      if (hit('b')) {   // 還沒做任何事可以回到行程選單，否則跳到「回家」
        sfx.sel();
        if (!day.movie && !day.watch) { this.mode = 'menu'; this.i = 0; } else this.i = this.items().length - 1;
        return;
      }
      if (!hit('a')) return;
      if (it.t === 'home') { this.leave(); return; }
      if (it.t === 'goods') { sfx.ok(); this.mode = 'goods'; this.i = 0; return; }
      const m = it.m;
      if (day.movie) { sfx.bad(); this.say('今天已經看過一部電影了'); return; }
      if (run.money < m.p) { sfx.bad(); this.say('錢不夠買電影票…'); return; }
      run.money -= m.p;
      const before = run.stress; addStress(-m.h);
      const first = !save.seen[m.id]; save.seen[m.id] = (save.seen[m.id] || 0) + 1;
      day.movie = m.id;
      day.log.push([`電影《${m.n}》`, `-$${m.p}`, C.y]);
      if (before > run.stress) day.log.push(['看電影好放鬆', `-${before - run.stress}`, C.gr]);
      saveDay('weekend'); sfx.coin(); music(null);
      this.anim = { kind:'movie', m, t:0, first, heal:before - run.stress };
    } else {
      if (hit('b')) { sfx.sel(); this.mode = 'cinema'; this.i = this.items().length - 2; return; }
      if (!hit('a')) return;
      const w = this.goods()[this.i];
      if (save.watch[w.id]) { sfx.bad(); this.say('這支已經收藏了'); return; }
      if (day.watch) { sfx.bad(); this.say('今天已經買過一支了，下次再來'); return; }   // 一天只能買一支手錶
      if (run.money < w.p) { sfx.bad(); this.say(`錢不夠…還差 ${money(w.p - run.money)}`); return; }
      run.money -= w.p; save.watch[w.id] = 1; day.watch = w.id;
      day.log.push([`買了 ${w.n}`, `-${money(w.p)}`, C.y]);
      saveDay('weekend'); sfx.fan();
      this.anim = { kind:'buy', w, t:0 };
    }
  },
  animUpdate(dt) {
    const a = this.anim; a.t += dt;
    if (a.kind === 'movie') {
      if (a.t > 1.2 && hit('a')) a.t = Math.max(a.t, MOVIE_LEN);
      if (a.t >= MOVIE_LEN + .8) {   // 散場：直接帶到周邊櫃（只賣這部電影的手錶）
        this.anim = null; music('weekend');
        if (!this.goods().length) { this.mode = 'cinema'; this.i = this.items().length - 1; return; }   // 這部電影沒有周邊手錶：回到影城清單，游標停在「回家」
        this.mode = 'goods'; this.i = 0;
        const left = this.goods().filter(x => !save.watch[x.id]).length;
        this.say(left ? `周邊櫃有賣電影裡的 ${a.m.wn}！` : `${a.m.wn} 已經全部收藏了`);
      }
    } else if (a.kind === 'home') {
      if (a.t > 2.6 || (a.t > .6 && hit('a'))) go('dayend', 'weekend');
    } else if (a.t > 2.4 || (a.t > .6 && hit('a'))) this.anim = null;
  },
  draw() {
    const a = this.anim;
    if (a && a.kind === 'movie') { this.drawMovie(a); return; }
    if (this.mode === 'menu' || (a && a.kind === 'home')) this.drawRoom(); else this.drawCinema();
    hud(this.mode === 'menu' ? '10:00' : '14:00');
    if (a && a.kind === 'buy') { layer(); this.drawBuy(a); }
  },
  drawRoom() {
    const home = this.anim && this.anim.kind === 'home';
    R(0, 14, W, H, '#4a3a5c'); R(0, 140, W, 52, C.br); R(0, 140, W, 2, '#4a2e1a');
    const sky = { sun:C.lb, rain:C.dg, cold:C.gy, hot:C.o, plum:C.sl, typhoon:C.sl, wind:'#8fc9e0', damp:C.gy }[day.weather];
    R(150, 30, 74, 52, C.w); R(153, 33, 32, 46, sky); R(189, 33, 32, 46, sky);
    if (wet(day.weather)) {   // 窗外下雨；颱風雨斜著打
      const sl = day.weather === 'typhoon' ? 2 : 0;
      for (let i = 0; i < 14; i++) { const wy = 34 + ((i * 17 + this.t * 70) % 40), wx = 154 + ((i * 13) % 60 + sl * ((wy - 34) / 10 | 0)) % 66; if (wx < 184 || (wx > 189 && wx < 220)) R(wx, wy, 1, 3, C.cy); }   // 只畫在兩片玻璃裡
    }
    spr(WX[day.weather], WXM, 160, 40, false, 2);
    R(20, 108, 96, 34, C.r); R(20, 98, 96, 14, '#8a2f42'); R(14, 104, 10, 38, '#8a2f42'); R(112, 104, 10, 38, '#8a2f42');   // 沙發
    if (home) {
      person(stand(44, 94, 'right'), PC, 2);
      for (let i = 0; i < 3; i++) T('Z', 72 + i * 8, 84 - ((this.anim.t * 12 + i * 8) % 24), { size:6 + i * 2, color:C.cy });
      T('在家耍廢中…', 128, 60, { align:'center', size:12, color:C.y });
      if (this.anim.heal > 0) T(`壓力 -${this.anim.heal}`, 128, 160, { align:'center', color:C.lg });
      return;
    }
    person(stand(56, 84), PC, 2);
    menuBox(132, 98, ['去電影院', '在家耍廢'], this.i, 40);
    T(day.typhoon ? '颱風假！今天要做什麼呢？' : '假日！今天要做什麼呢？', 128, 20, { align:'center', color:C.y });
    R(0, 178, W, 14, 'rgba(26,28,44,.85)');
    T(this.i === 0 ? '看電影降壓，看完還能買電影的周邊手錶' : `免費・壓力 -${HOME_HEAL}`, 128, 180, { align:'center', color:C.w });
  },
  drawCinema() {
    R(0, 14, W, H, '#3a1a2a');
    for (let x = 0; x < W; x += 8) { R(x, 14, 4, 6, C.r); R(x + 4, 14, 4, 6, '#8a2f42'); }
    const goods = this.mode === 'goods';
    panel(22, 156, goods ? C.y : C.r, goods ? C.k : C.y, goods ? '電影周邊櫃' : '週末影城・本週上映');
    R(150, 42, 94, 64, C.sl);
    if (goods) {
      const list = this.goods();
      list.forEach((w, i) => {
        const y = 44 + i * 16, own = !!save.watch[w.id];
        rowSel(y, i === this.i);
        T(w.n, 20, y + 0.5, { color: own ? C.gy : C.w, max:76 });
        T(own ? '已收藏' : money(w.p), 140, y + 0.5, { align:'right', size:8, color: own ? C.lg : day.watch ? C.dg : run.money < w.p ? C.r : C.y });   // 今天買過了：價格變暗
      });
      const w = list[this.i];
      drawWatch(w, 179, 50, 3);
      T(w.n, 197, 110, { align:'center', max:90 });
      T(`${w.sz}・${money(w.p)}`, 197, 120, { align:'center', size:6, color:C.y });
      wrap(w.d, 14).slice(0, 2).forEach((l, i) => T(l, 197, 130 + i * 9, { align:'center', size:6, color:C.gy }));
      T(`手錶收藏 ${watchCount()}/${WATCHES.length}`, 14, 134, { size:6, color:C.gy });
      T(day.watch ? '今天已經買過一支了' : '一天只能買一支手錶', 14, 146, { size:6, color: day.watch ? C.o : C.gy });
    } else {
      this.items().forEach((it, i) => {
        const y = 44 + i * 16;
        rowSel(y, i === this.i);
        if (it.t === 'movie') {
          const m = it.m, done = !!day.movie;
          if (!save.seen[m.id]) spr(STAR, { y:C.y }, 18, y + 2.5);
          T(m.n, 26, y + 0.5, { color: done ? C.dg : run.money < m.p ? C.gy : C.w, max:84 });
          T(day.movie === m.id ? '看過了' : `$${m.p}`, 140, y + 0.5, { align:'right', color: done ? C.dg : run.money < m.p ? C.r : C.y });
        } else T(it.t === 'goods' ? '電影周邊櫃' : '回家', 26, y + 0.5, { color: it.t === 'goods' ? C.lg : C.w });
      });
      const it = this.items()[this.i];
      if (it.t === 'movie') {
        const m = it.m, nw = WATCHES.filter(x => x.m === m.id).length;
        drawScreen(m.vis, 152, 44, 90, 60, this.t);
        T(m.n, 197, 110, { align:'center', max:90 });
        T(`票價 $${m.p}・壓力 -${m.h}`, 197, 122, { align:'center', size:6, color:C.y });
        T(m.tag, 197, 132, { align:'center', size:6, color:C.gy, max:92 });
        if (nw) T(`看完當天可買：${m.wn}${nw > 1 ? `（${nw} 款）` : ''}`, 197, 142, { align:'center', size:6, color:C.lg, max:92 });
        else T('這部電影沒有周邊手錶', 197, 142, { align:'center', size:6, color:C.gy, max:92 });
      } else if (it.t === 'goods') {
        const list = this.goods();
        list.forEach((w, i) => drawWatch(w, 191 - (list.length - 1) * 10 + i * 20, 66, 1, !save.watch[w.id]));   // 還沒收藏的畫成剪影
        T(`《${movieOf(list[0]).n}》的周邊手錶`, 197, 116, { align:'center', size:6, color:C.gy, max:92 });
      } else {
        T(day.movie || day.watch ? '今天玩得很開心！' : '今天什麼都不做嗎？', 197, 70, { align:'center', size:6, color:C.gy });
        T('結束今天的行程', 197, 116, { align:'center', size:6, color:C.gy });
      }
      spr(STAR, { y:C.y }, 14, 136); T('＝還沒看過', 21, 134.5, { size:6, color:C.gy });
      T('一天只能看一部電影', 14, 146, { size:6, color:C.gy });
    }
    panelFoot(167, this.msg, `${KA()} ${goods ? '購買' : '選擇'}　${KB()} 返回`, C.o);
  },
  drawMovie(a) {
    const t = a.t, m = a.m, end = t >= MOVIE_LEN;
    R(0, 0, W, H, C.k);
    R(22, 14, 212, 106, '#222538');
    if (end) { R(26, 18, 204, 98, C.dg); T('— 劇終 —', 128, 58, { align:'center', size:12 }); }
    else drawScreen(m.vis, 26, 18, 204, 98, t);
    // 觀眾席：一排一排的後腦勺，中間是主角
    for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
      const x = 14 + i * 26 + row * 13, y = 138 + row * 22;
      if (row === 1 && i === 4) { person(stand(x - 4, y - 8, 'up'), PC, 2); continue; }
      R(x, y, 14, 12, '#2d3148'); R(x - 2, y + 10, 18, 20, '#2d3148');
    }
    layer();
    T(`《${m.n}》`, 128, 122, { align:'center', size:8, color:C.y });
    if (t > 1.2 && !end) T(m.tag, 128, 2, { align:'center', size:8, color:C.gy });
    if (end) T(a.heal > 0 ? `壓力 -${a.heal}　散場囉～` : '散場囉～',128, 2, { align:'center', size:8, color:C.lg });
    else if (t > 1.2) T(`${KA()} 快轉`, 250, 182, { align:'right', size:6, color:C.dg });
  },
  drawBuy(a) {
    const t = a.t, w = a.w;
    R(0, 0, W, H, 'rgba(26,28,44,.72)');
    box(56, 30, 144, 132, C.pu);
    for (let i = 0; i < 12; i++) {
      const an = i / 12 * Math.PI * 2 + t * 1.5, rr = 40 + Math.sin(t * 6 + i) * 4;
      R(128 + Math.cos(an) * rr, 92 + Math.sin(an) * rr * .9, 2, 2, [C.y, C.w, C.cy, C.lg][i % 4]);
    }
    drawWatch(w, 104, 68 - Math.round(Math.abs(Math.sin(t * 4)) * 3), 4);
    T(`${w.n} 入手！`, 128, 38, { align:'center', size:12, color:C.y, max:136 });
    if (t % .5 < .32) T('NEW!', 128, 138, { align:'center', size:8, color:C.o });
    T(`手錶收藏 ${watchCount()}/${WATCHES.length}`, 128, 150, { align:'center', size:6, color:C.gy });
  },
};

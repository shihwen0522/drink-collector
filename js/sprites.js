'use strict';
// 站著不動的人物（給 person() 用）
const stand = (x, y, dir = 'down') => ({ x, y, dir, mv:false, anim:0 });
const P_DOWN = ['...kkkk...','..kkkkkk..','..kssssk..','..sesses..','..ssssss..','...ssss...','.wwwbbwww.','wwwwbbwwww','swwwbbwwws','swwwbbwwws','.wwwwwwww.','.nnnnnnnn.'];
const P_UP = ['...kkkk...','..kkkkkk..','..kkkkkk..','..kkkkkk..','..skkkks..','...ssss...','.wwwwwwww.','wwwwwwwwww','swwwwwwwws','swwwwwwwws','.wwwwwwww.','.nnnnnnnn.'];
const P_SIDE = ['...kkkk...','..kkkkkk..','..kkkssss.','..kksses..','..kkssss..','...sss....','..wwwbw...','..wwwbww..','..wwswww..','..wwswww..','..wwwwww..','..nnnnnn..'];
const L_DOWN = [['.nnn..nnn.','.kkk..kkk.'],['.nnn..nnn.','.kkk......'],['.nnn..nnn.','......kkk.']];
const L_SIDE = [['..nn.nn...','..kk.kkk..'],['..nn..nn..','.kk...kkk.'],['...nnnn...','...kkkk...']];
const SKIN = '#f2b48b';
const PM = { k:C.k, s:SKIN, e:C.k, w:C.w, b:C.bl, n:C.nv };
const BM = { k:C.gy, s:SKIN, e:C.k, w:C.sl, b:C.r, n:C.sl };
const GM = { k:C.dg, s:C.gy, e:C.k, w:C.pa, b:C.dg, n:C.sl };
const CM = { k:C.br, s:SKIN, e:C.k, w:C.y, b:C.o, n:C.sl };   // 同事
const ARROW_UP = ['...x...','..xxx..','.xxxxx.','xxxxxxx','..xxx..','..xxx..','..xxx..'];
const rot = a => a[0].split('').map((_, c) => a.map((_, r) => a[a.length - 1 - r][c]).join(''));
const ARROWS = { up: ARROW_UP }; ARROWS.right = rot(ARROWS.up); ARROWS.down = rot(ARROWS.right); ARROWS.left = rot(ARROWS.down);
const DIRS = ['up', 'right', 'down', 'left'];
const HEART = ['.xx.xx.', 'xxxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'];
const STAR = ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'];
const CUR = ['x...', 'xx..', 'xxx.', 'xxxx', 'xxx.', 'xx..', 'x...'];
const WX = {
  sun: ['....y....','.y.....y.','...yyy...','..yyyyy..','y.yyyyy.y','..yyyyy..','...yyy...','.y.....y.','....y....'],
  rain: ['..www....','.wwwww...','wwwwwwww.','wwwwwwwww','.wwwwwww.','.........','.b..b..b.','b..b..b..','.........'],
  cold: ['....c....','.c..c..c.','..c.c.c..','...ccc...','ccccccccc','...ccc...','..c.c.c..','.c..c..c.','....c....'],
  hot: ['....o....','.o.....o.','...rrr...','..rrrrr..','o.rrrrr.o','..rrrrr..','...rrr...','.o.....o.','....o....'],
  // 季節限定天氣（見 data.js 的 SEASONS）
  plum: ['..ddddd..','.ddddddd.','ddddddddd','.ddddddd.','b.b.b.b.b','.b.b.b.b.','b.b.b.b.b','.b.b.b.b.','b.b.b.b.b'],   // 春：梅雨，烏雲下大雨
  typhoon: ['..cccc...','.c....c..','c..ccc.c.','c.c...cc.','c.c.c..c.','c.cc..c..','.c...c...','..ccc....','.........'],   // 夏：颱風，漩渦
  wind: ['.........','wwwwww...','......w..','wwwwwww..','.......w.','.wwww....','.....w.o.','wwwww.oo.','.......o.'],   // 秋：起風，風線和落葉
  damp: ['..ggg....','.ggggg...','ggggggg..','ggggggggg','.ggggggg.','.........','..c...c..','....c....','.c....c..'],   // 冬：濕冷，陰天飄毛毛雨
};
const WXM = { y:C.y, w:C.w, b:C.lb, c:C.cy, o:C.o, r:C.r, g:C.gy, d:C.dg };
const WN = { sun:'晴天', rain:'下雨', cold:'寒流', hot:'酷暑', plum:'梅雨', typhoon:'颱風', wind:'起風', damp:'濕冷' };
const wet = w => w === 'rain' || w === 'plum' || w === 'typhoon';   // 會下雨的天氣（窗外、街上畫雨滴）
const WD = ['一', '二', '三', '四', '五', '六', '日'];

function person(o, map, k = 1, hold = null) {
  const x = Math.round(o.x), y = Math.round(o.y), d = o.dir, side = d === 'left' || d === 'right';
  const f = o.mv ? 1 + ((o.anim * 8 | 0) % 2) : 0;
  R(x + k, y + 13 * k, 8 * k, 2 * k, 'rgba(0,0,0,.25)');
  spr(d === 'up' ? P_UP : side ? P_SIDE : P_DOWN, map, x, y, d === 'left', k);
  spr((side ? L_SIDE : L_DOWN)[f], map, x, y + 12 * k, d === 'left', k);
  if (map === BM && d === 'down') R(x + 3 * k, y + 5 * k, 4 * k, k, C.dg);
  if (hold && d !== 'up') {
    const cx = d === 'down' ? x + 8 * k : d === 'right' ? x + 6 * k : x + k;
    R(cx, y + 6 * k, 3 * k, k, C.w); R(cx, y + 7 * k, 3 * k, 3 * k, hold.liq);
  }
}

import { drawLanguage } from './illustrations';

export type Scene = 'hero' | 'window' | 'doorway' | 'pool' | 'plan' | 'street' | 'robot' | 'ending' | 'language';

const lerp = (start: number, end: number, t: number) => start + (end - start) * t;
const clamp = (t: number) => Math.max(0, Math.min(1, t));
const smooth = (t: number) => { const p = clamp(t); return p * p * (3 - 2 * p); };

function line(c: CanvasRenderingContext2D, coordinates: number[], color: string, width = 1) {
  c.beginPath();
  c.moveTo(coordinates[0], coordinates[1]);
  for (let i = 2; i < coordinates.length; i += 2) c.lineTo(coordinates[i], coordinates[i + 1]);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}

function polygon(c: CanvasRenderingContext2D, coordinates: number[], color: string | CanvasGradient) {
  c.beginPath();
  c.moveTo(coordinates[0], coordinates[1]);
  for (let i = 2; i < coordinates.length; i += 2) c.lineTo(coordinates[i], coordinates[i + 1]);
  c.closePath();
  c.fillStyle = color;
  c.fill();
}

function glow(c: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  c.fillStyle = gradient;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function sphere(c: CanvasRenderingContext2D, x: number, y: number, r: number, blue = false) {
  const gradient = c.createRadialGradient(x - r * .34, y - r * .44, 0, x + r * .13, y + r * .18, r * 1.08);
  gradient.addColorStop(0, blue ? '#f1fcff' : '#fff5dc');
  gradient.addColorStop(.22, blue ? '#8ec9da' : '#ead5a0');
  gradient.addColorStop(.62, blue ? '#3e7384' : '#9a7137');
  gradient.addColorStop(.91, blue ? '#142a38' : '#261a16');
  gradient.addColorStop(1, blue ? '#568b99' : '#6f4e2a');
  c.fillStyle = gradient;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function windowScene(c: CanvasRenderingContext2D, p: number, kind: 'hero' | 'window' | 'ending') {
  const hero = kind === 'hero';
  const phase = p < .22 ? 0 : (p - .22) / .26;
  const outcome = kind === 'ending' ? 0 : Math.min(2, Math.floor(phase));
  const moment = kind === 'ending' ? smooth(p * 1.3) : smooth((phase % 1) / .7);
  const blend = kind === 'window' && p >= .22 ? smooth((phase % 1) / .11)
    * (outcome < 2 ? 1 - smooth(((phase % 1) - .86) / .14) : 1) : 1;
  let x = p < .22 && kind !== 'ending' ? lerp(-350, -91, smooth(p / .22)) : lerp(-91, 68, moment);
  if (outcome === 1 && p >= .22) x = moment < .45 ? lerp(-91, 12, moment / .45) : lerp(12, -245, (moment - .45) / .55);
  if (hero) x = -110;
  if (kind === 'ending' && p > .78) c.globalAlpha = 1 - smooth((p - .78) / .22) * .7;

  glow(c, 104, -30, 345, '#1b3545');
  glow(c, -190, 105, 240, '#252022');

  const top = [-25, -202, 210, -148, 210, 157, -25, 213];
  const pane = [-10, -179, 191, -135, 191, 139, -10, 184];
  const glass = c.createLinearGradient(-45, -160, 225, 145);
  glass.addColorStop(0, '#223d4c');
  glass.addColorStop(.29, '#121f29');
  glass.addColorStop(.67, '#111924');
  glass.addColorStop(1, '#355965');
  polygon(c, [-25, -202, -47, -185, -47, 196, -25, 213], '#0a1119');
  polygon(c, [-25, 213, 210, 157, 197, 173, -47, 228], '#14242f');
  polygon(c, top, '#344653');
  const open = !hero && outcome === 0 && (p >= .22 || kind === 'ending') ? smooth(moment * 2.4) : 0;
  const bottomLeft = lerp(184, -65, open);
  const bottomRight = lerp(139, -76, open);
  polygon(c, pane, '#0b141e');
  polygon(c, [-10, -179, 191, -135, 191, bottomRight, -10, bottomLeft], glass);
  c.save();
  c.beginPath();
  c.moveTo(-10, -179); c.lineTo(191, -135); c.lineTo(191, bottomRight); c.lineTo(-10, bottomLeft); c.clip();
  polygon(c, [-60, 67, 107, -200, 149, -170, -4, 91], '#9fd9fd16');
  polygon(c, [7, 193, 195, -101, 206, -74, 52, 181], '#b4e4ff0d');
  for (let i = 0; i < 16; i++) {
    const drift = (i * 37) % 220;
    line(c, [20 + drift, -150, 20 + drift, 210], '#a2d5f108', 1);
  }
  c.restore();
  line(c, [-25, -202, 210, -148, 210, 157, -25, 213, -25, -202], '#648293', 1.4);
  line(c, [-10, bottomLeft, 191, bottomRight], open > 0 ? '#9cbec5' : '#51717e', 4);
  line(c, [-10, -179, 191, -135, 191, 139], '#a9d9ef73', 1.4);

  if (outcome === 2 && moment > .47) {
    const center = [20, -2];
    const intensity = smooth((moment - .47) * 8);
    c.globalAlpha = intensity;
    for (let i = 0; i < 10; i++) {
      const angle = i * 2.4;
      const radius = 28 + (i * 23) % 83;
      const endX = Math.max(-7, center[0] + Math.cos(angle) * radius);
      const endY = center[1] + Math.sin(angle) * radius;
      line(c, [20, -2, 20 + (endX - 20) * .55, endY * .43 + 7, endX, endY], '#c1e8f7a3', 1.15);
    }
    for (let i = 0; i < 7; i++) {
      const fly = smooth((moment - .58) / .42);
      const sx = 24 + fly * (20 + i * 12);
      const sy = (i - 3) * (9 + fly * 13) + fly * fly * 31;
      c.globalAlpha = fly * (1 - fly * .75);
      polygon(c, [sx, sy, sx + 5 + i % 4, sy - 7, sx + 2, sy + 3], '#b5d7e2');
    }
    c.globalAlpha = 1;
  }
  if (kind === 'ending' && moment > .94) return;
  c.globalAlpha *= blend;
  const y = Math.sin((x + 90) * .004) * 12;
  const radius = hero ? 35 : lerp(29, 17, clamp((x + 260) / 440));
  const trail = c.createLinearGradient(x - 90, y, x, y);
  trail.addColorStop(0, 'transparent');
  trail.addColorStop(1, '#d4a96865');
  c.fillStyle = trail;
  c.fillRect(x - 90, y - .8, 90, 1.6);
  glow(c, x, y, radius * 2.8, '#d2994a20');
  sphere(c, x, y, radius);
}

function doorway(c: CanvasRenderingContext2D, p: number) {
  c.save();
  c.translate(lerp(30, -24, Math.sin(p * Math.PI)), 0);
  glow(c, 0, -25, 340, '#2d2828');
  for (let i = 6; i >= 0; i--) {
    const scale = 1 / (1 + i * .4);
    const x = (1 - scale) * lerp(55, -45, p);
    c.fillStyle = i % 2 === 0 ? '#1a1e25' : '#22252a';
    c.fillRect(x - 220 * scale, -185 * scale, 440 * scale, 365 * scale);
    c.strokeStyle = i % 2 === 0 ? '#806356' : '#413b3a';
    c.lineWidth = 8 * scale;
    c.strokeRect(x - 195 * scale, -174 * scale, 390 * scale, 354 * scale);
    line(c, [x - 182 * scale, -166 * scale, x + 182 * scale, -166 * scale], '#d8a577', 3 * scale);
  }
  glow(c, -100, 120, 200, '#ac64302b');
  c.restore();
}

type PoolBall = { x: number; y: number; color: string; striped?: boolean };

const poolLayout: PoolBall[] = [
  { x: 35, y: 15, color: '#e5a854', striped: true },
  { x: -175, y: -88, color: '#8a9fed' },
  { x: -99, y: 101, color: '#dc715d' },
  { x: 155, y: 73, color: '#a285d9', striped: true },
  { x: 197, y: 92, color: '#ecd580' },
  { x: 234, y: 52, color: '#c272af' },
  { x: 228, y: -3, color: '#6eb99f', striped: true },
  { x: 98, y: -105, color: '#8cabc5' },
  { x: -31, y: -64, color: '#465870' },
];

function poolBall(c: CanvasRenderingContext2D, ball: PoolBall, radius = 12) {
  const { x, y, color, striped } = ball;
  c.fillStyle = '#0007';
  c.beginPath(); c.ellipse(x + 3, y + 5, radius + 2, radius, 0, 0, Math.PI * 2); c.fill();
  c.save();
  c.translate(x, y);
  c.beginPath(); c.arc(0, 0, radius, 0, Math.PI * 2); c.clip();
  c.fillStyle = striped ? '#e5dec7' : color;
  c.fillRect(-radius, -radius, radius * 2, radius * 2);
  if (striped) {
    c.rotate(-.46);
    c.fillStyle = color;
    c.fillRect(-radius, -radius * .48, radius * 2, radius * .96);
    c.rotate(.46);
  }
  const light = c.createRadialGradient(-5, -6, 0, 1, 2, radius * 1.37);
  light.addColorStop(0, '#fff9');
  light.addColorStop(.4, '#fff1');
  light.addColorStop(.75, '#0002');
  light.addColorStop(1, '#000a');
  c.fillStyle = light;
  c.fillRect(-radius, -radius, 2 * radius, 2 * radius);
  c.restore();
}

function poolTable(c: CanvasRenderingContext2D) {
  const wood = c.createLinearGradient(-300, -150, 310, 190);
  wood.addColorStop(0, '#83594b');
  wood.addColorStop(.48, '#41302d');
  wood.addColorStop(1, '#64453d');
  const felt = c.createRadialGradient(-92, -80, 20, 12, 14, 322);
  felt.addColorStop(0, '#28524e');
  felt.addColorStop(1, '#152e32');
  c.save();
  c.shadowColor = '#000a';
  c.shadowBlur = 28;
  c.shadowOffsetY = 12;
  c.fillStyle = wood;
  c.beginPath(); c.roundRect(-323, -174, 646, 348, 28); c.fill();
  c.restore();
  c.strokeStyle = '#ad85704f';
  c.lineWidth = 1.4;
  c.beginPath(); c.roundRect(-319, -170, 638, 340, 24); c.stroke();
  c.fillStyle = '#101d20';
  c.beginPath(); c.roundRect(-307, -158, 614, 316, 17); c.fill();
  c.fillStyle = felt;
  c.beginPath(); c.roundRect(-295, -146, 590, 292, 15); c.fill();
  c.strokeStyle = '#91c2ac55';
  c.lineWidth = 1.2;
  c.stroke();
  for (let i = 0; i < 90; i++) {
    const x = -280 + (i * 103) % 560;
    const y = -136 + (i * 53) % 270;
    line(c, [x, y, x + 6 + i % 8, y], '#aac9bb0b', 1);
  }
  for (const x of [-225, -150, -75, 75, 150, 225]) {
    for (const y of [-161, 161]) polygon(c, [x - 4, y, x, y - 3, x + 4, y, x, y + 3], '#d1bba486');
  }
  for (const x of [-290, 0, 290]) for (const y of [-140, 140]) {
    c.fillStyle = '#0a1418';
    c.beginPath(); c.arc(x, y, x === 0 ? 13 : 18, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#0009'; c.lineWidth = 2; c.stroke();
  }
}

function cue(c: CanvasRenderingContext2D, tipX: number, tipY: number, direction: number) {
  c.save();
  c.translate(tipX, tipY);
  c.rotate(direction);
  polygon(c, [-154, -4.3, -154, 4.3, 0, 2, 0, -2], '#c2a483');
  line(c, [-150, 0, -10, 0], '#ecd0a470', 1.2);
  line(c, [-7, 0, 0, 0], '#89aeb1', 4);
  c.restore();
}

function featureTiles(c: CanvasRenderingContext2D, alpha: number, cueX: number) {
  c.save();
  c.globalAlpha = alpha;
  for (let x = -286; x <= 286; x += 26) line(c, [x, -128, x, 128], '#a9cdd625');
  for (let y = -128; y <= 128; y += 26) line(c, [-286, y, 286, y], '#a9cdd625');
  for (const ball of [{ x: cueX, y: 25, color: '#c0eaf4' }, ...poolLayout]) {
    c.fillStyle = ball.color + '37';
    c.strokeStyle = ball.color + 'b0';
    c.lineWidth = 1.4;
    c.fillRect(ball.x - 17, ball.y - 17, 34, 34);
    c.strokeRect(ball.x - 17, ball.y - 17, 34, 34);
  }
  line(c, [cueX - 66, 25, cueX - 19, 25], '#d0eef6d8', 2.6);
  polygon(c, [cueX - 22, 20, cueX - 15, 25, cueX - 22, 30], '#d0eef6d8');
  c.restore();
}

function tableState(c: CanvasRenderingContext2D, balls: PoolBall[], brightness: number, kind: 'forecast' | 'observed') {
  c.save();
  c.globalAlpha *= brightness;
  const color = kind === 'forecast' ? '#e4b66d' : '#a6d6ec';
  c.fillStyle = '#15252c';
  c.beginPath(); c.roundRect(-299, -146, 598, 292, 14); c.fill();
  c.strokeStyle = color + '99'; c.lineWidth = 2;
  c.setLineDash(kind === 'forecast' ? [8, 5] : []);
  c.stroke();
  for (const ball of balls) {
    c.strokeStyle = ball.color + 'ed'; c.fillStyle = ball.color + '55';
    c.beginPath(); c.arc(ball.x, ball.y, 12, 0, Math.PI * 2); c.fill(); c.stroke();
    c.setLineDash([]);
    c.fillStyle = ball.color + '36';
    c.fillRect(ball.x - 2, ball.y - 2, 4, 4);
    c.setLineDash(kind === 'forecast' ? [8, 5] : []);
  }
  for (const x of [-290, 0, 290]) for (const y of [-140, 140]) {
    c.strokeStyle = color + '90';
    c.beginPath(); c.arc(x, y, 8, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
}

function pool(c: CanvasRenderingContext2D, p: number, planning: boolean, narrow: boolean) {
  glow(c, 0, 10, 370, '#183236');
  const compare = planning ? 0 : smooth((p - .49) / .14) * (1 - smooth((p - .87) / .13));
  const played = planning ? smooth((p - .72) / .24) : 0;
  const travel = planning ? 1 : smooth(p / .24);
  const cueX = lerp(-227, 8, travel);
  const cueBall = { x: lerp(cueX, 137, played), y: lerp(25, 111, played), color: '#f1eadd' };
  const shotBalls = poolLayout.map((ball, index) => {
    if (index === 0) return { ...ball, x: lerp(ball.x, 288, played), y: lerp(ball.y, -138, played) };
    if (index === 3) return { ...ball, x: lerp(ball.x, 168, played), y: lerp(ball.y, 86, played) };
    if (index === 8) return { ...ball, x: lerp(ball.x, -27, played), y: lerp(ball.y, -69, played) };
    return ball;
  });

  c.save();
  c.globalAlpha = 1 - compare;
  poolTable(c);
  if (!planning) {
    c.globalAlpha *= smooth(p / .1) * .32;
    poolBall(c, { x: cueX - 26, y: 25, color: '#f1eadd' }, 11);
    c.globalAlpha *= .55;
    poolBall(c, { x: cueX - 48, y: 25, color: '#f1eadd' }, 10);
  }
  c.globalAlpha = 1 - compare;
  shotBalls.filter((_, index) => index !== 0 || played < .995).forEach((ball) => poolBall(c, ball));
  poolBall(c, cueBall);
  if (!planning && travel < .97) cue(c, cueX - 17, 25, 0);
  if (planning && played < .95) {
    const first = smooth((p - .08) / .16);
    const second = smooth((p - .33) / .17);
    c.globalAlpha = first * (1 - played);
    cue(c, 8 - 16, 28, -.22);
    c.setLineDash([5, 7]);
    line(c, [48, 14, 151, -10, 282, -52], '#bdccdb82', 2.2);
    c.setLineDash([]);
    c.globalAlpha = second * (1 - played);
    cue(c, 8 - 12, 34, -.56);
    c.setLineDash([5, 7]);
    line(c, [46, 9, 163, -63, 289, -139], '#e3b36a', 2.8);
    c.setLineDash([]);
  }
  if (!planning) featureTiles(c, smooth((p - .23) / .11) * (1 - compare), cueX);
  c.restore();

  if (!compare) return;
  const future = smooth((p - .59) / .19);
  for (const [index, kind] of (['forecast', 'observed'] as const).entries()) {
    const observed = kind === 'observed';
    const scale = narrow ? .79 : .48;
    c.save();
    const side = index === 0 ? -1 : 1;
    c.translate(narrow ? 0 : side * 158, narrow ? side * 123 : 0);
    c.scale(scale, scale);
    const striped = { ...poolLayout[0], x: lerp(35, observed ? 150 : 166, future), y: lerp(15, observed ? -31 : -51, future) };
    const white = { ...cueBall, x: lerp(cueX, observed ? 66 : 83, future), y: lerp(25, observed ? 67 : 54, future) };
    tableState(c, [striped, white, ...poolLayout.slice(1)], compare, kind);
    c.globalAlpha = compare * future;
    const color = observed ? '#a6d6ec' : '#e4b66d';
    c.setLineDash(observed ? [] : [6, 7]);
    line(c, [35, 15, striped.x, striped.y], color + 'd0', 2.5);
    line(c, [cueX, 25, white.x, white.y], '#bfdfe47a', 2);
    c.restore();
  }
}

function street(c: CanvasRenderingContext2D, p: number) {
  c.fillStyle = '#242b31'; c.fillRect(-330, -152, 660, 304);
  c.fillStyle = '#33383d'; c.fillRect(-330, -152, 660, 36); c.fillRect(-330, 108, 660, 44);
  line(c, [-330, -116, 330, -116], '#657073', 3);
  line(c, [-330, 109, 330, 109], '#657073', 3);
  c.setLineDash([36, 26]); line(c, [-330, 59, 330, 59], '#d1bd9275', 3); c.setLineDash([]);
  const x = lerp(-273, 270, smooth(p * 1.13));
  line(c, [Math.max(-290, x - 63), -24, x, -24], '#8bbdd764', 2);
  line(c, [x - 17, -25, x + 17, -25], '#9dcedd', 4);
  line(c, [x - 19, -24, x - 10, -24], '#0e161a', 5);
  line(c, [x + 10, -24, x + 19, -24], '#0e161a', 5);
  c.fillStyle = '#8bc4db'; c.beginPath(); c.roundRect(x - 8, -29, 13, 10, 5); c.fill();
  sphere(c, x + 5, -25, 4, true);
  c.fillStyle = '#162128'; c.beginPath(); c.roundRect(-99, -83, 193, 81, 12); c.fill();
  c.fillStyle = '#84939d'; c.beginPath(); c.roundRect(-106, -90, 190, 74, 10); c.fill();
  c.fillStyle = '#536977'; c.beginPath(); c.roundRect(31, -85, 42, 64, 7); c.fill();
  c.fillStyle = '#9babb1'; c.fillRect(-90, -81, 110, 57);
  line(c, [-91, -69, 17, -69], '#b8cace', 1);
}

function robot(c: CanvasRenderingContext2D, p: number) {
  glow(c, 10, 15, 333, '#334650');
  c.fillStyle = '#222b31'; c.beginPath(); c.roundRect(-256,-160,512,320,18); c.fill();
  line(c, [-238, 143, 237, 143], '#637580', 1);
  const armX = lerp(-210, -67, smooth(p * 1.4));
  line(c, [-266, 0, armX, 0], '#a3acb0', 30);
  line(c, [armX + 40, -29, armX, -29, armX, 29, armX + 40, 29], '#a3acb0', 10);
  c.strokeStyle = '#c0a46b'; c.lineWidth = 6;
  c.beginPath(); c.ellipse(71, 10, 17, 10, .3, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#1c2328';
  c.beginPath(); c.arc(41, 0, 28, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#dec58c'; c.lineWidth = 4;
  c.stroke();
  if (p < .49) return;
  c.setLineDash([6, 7]);
  c.globalAlpha = smooth((p - .49) / .2);
  line(c, [41, 0, 90, -18, 143, -28, 213, -24], '#80b9df', 2);
  line(c, [41, 0, 91, -13, 151, -2, 211, 29], '#e3b36a', 2);
  c.setLineDash([]);
}

export function drawScene(c: CanvasRenderingContext2D, scene: Scene, width: number, height: number, progress: number) {
  c.fillStyle = '#0c0e12';
  c.fillRect(0, 0, width, height);
  c.save();
  const hero = scene === 'hero';
  const scale = Math.min(width / (hero && width > 670 ? 770 : 680), height / 466);
  c.translate(width * (hero && width > 670 ? .76 : .51), height * (hero && width <= 670 ? .62 : .51));
  c.scale(scale, scale);
  if (scene === 'window' || scene === 'hero' || scene === 'ending') windowScene(c, progress, scene);
  if (scene === 'doorway') doorway(c, progress);
  if (scene === 'pool' || scene === 'plan') pool(c, progress, scene === 'plan', width <= 520 && height / width > .8);
  if (scene === 'street') street(c, progress);
  if (scene === 'robot') robot(c, progress);
  if (scene === 'language') drawLanguage(c, progress);
  c.restore();
}

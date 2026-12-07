type Canvas = CanvasRenderingContext2D;
type XY = [number, number];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
function ease(t: number) {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
}

function path(c: Canvas, points: XY[], color: string, width = 1, fill = false) {
  c.beginPath();
  points.forEach(([x, y], i) => i === 0 ? c.moveTo(x, y) : c.lineTo(x, y));
  if (fill) {
    c.closePath();
    c.fillStyle = color;
    c.fill();
  } else {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
}

function rect(c: Canvas, x: number, y: number, w: number, h: number, radius: number, fill: string | CanvasGradient, border?: string) {
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fillStyle = fill;
  c.fill();
  if (border) {
    c.lineWidth = 1.2;
    c.strokeStyle = border;
    c.stroke();
  }
}

function disc(c: Canvas, x: number, y: number, r: number, color: string, border?: string) {
  if (r <= 0) return;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  if (border) {
    c.strokeStyle = border;
    c.lineWidth = 1.3;
    c.stroke();
  }
}

function light(c: Canvas, x: number, y: number, r: number, fill: string) {
  const light = c.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, fill);
  light.addColorStop(1, 'transparent');
  c.fillStyle = light;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

function cup(c: Canvas, x: number, y: number, falling: number) {
  c.save();
  c.translate(x, y);
  c.rotate(falling * .48);
  light(c, 3, 6, 54, '#08101689');
  c.strokeStyle = '#c7a978';
  c.lineWidth = 7;
  c.beginPath(); c.ellipse(30, 0, 16, 12, 0, 0, Math.PI * 2); c.stroke();
  disc(c, 0, 0, 29, '#dbbf87', '#f9d6a3');
  disc(c, -2, -3, 23.5, '#71634e', '#fae5b0');
  disc(c, -2, -3, 19, '#282a2b');
  path(c, [[-14, -12], [-1, -19], [11, -15]], '#ae9981', 1.2);
  c.restore();
}

export function drawLanguage(c: Canvas, p: number) {
  const approach = ease((p - .08) / .31);
  const alternatives = ease((p - .28) / .28);
  const choice = ease((p - .63) / .3);
  const surface = c.createLinearGradient(-240, -114, 214, 128);
  surface.addColorStop(0, '#4c4240');
  surface.addColorStop(1, '#242b2e');
  c.save();
  c.shadowColor = '#000b';
  c.shadowBlur = 27;
  c.shadowOffsetY = 9;
  rect(c, -274, -142, 485, 284, 11, surface, '#92887b');
  c.restore();
  path(c, [[207, -128], [207, 129]], '#e0ba925a', 2);
  for (let i = 0; i < 26; i++) {
    const y = -127 + i * 10;
    path(c, [[-251, y], [-115, y + Math.sin(i) * 2], [95, y + 1], [193, y + 2]], '#d6c9be12');
  }
  const x = mix(105, 172, approach) - choice * 40;
  cup(c, x, 5, 0);
  c.save();
  c.globalAlpha = alternatives * (1 - choice * .67);
  c.setLineDash([6, 7]);
  path(c, [[-239, 45], [-132, 71], [10, 62], [146, 44]], '#e8a47d', 2);
  path(c, [[-239, 45], [-101, -38], [44, -51], [181, -29]], '#d7a7c7', 2);
  path(c, [[-239, 45], [-109, 26], [1, 6], [134, 5]], '#a9dcec', 2.8);
  c.setLineDash([]);
  disc(c, 146, 44, 8, '#0000', '#e8a47d');
  disc(c, 181, -29, 8, '#0000', '#d7a7c7');
  disc(c, 134, 5, 8, '#0000', '#a9dcec');
  c.restore();
  if (choice > 0) {
    const wrist = mix(-252, x - 46, choice);
    path(c, [[-274, 45], [wrist - 25, 20], [wrist, 7]], '#783830', 29);
    path(c, [[-274, 43], [wrist - 25, 18], [wrist, 5]], '#91acb5', 23);
    const open = mix(38, 25, choice);
    path(c, [[wrist + 45, 5 - open], [wrist, 5 - open], [wrist, 5 + open], [wrist + 45, 5 + open]], '#b9cacf', 9);
  }
}

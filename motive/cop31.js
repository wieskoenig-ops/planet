/* Hintergrundmotiv „cop31“: Ein Entwurf als Seite aus Zeilen. Runde um Runde verliert der Text,
   zuerst die kupfernen Stellen mit den schärfsten Kanten (Namen, Zahlen, Fristen), dann die Zeilen selbst.
   Am Ende ist die Seite leer. Dahinter steigt eine dünne Kurve weiter, die von alldem nichts weiß. */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let W, H, lines, frame = 0, curve = [];

const ROUNDS = 5;         // Entwurfsrunden bis zum leeren Blatt
const ROUND_LEN = 260;    // Bilder pro Runde

function build() {
  lines = [];
  const n = 18;
  for (let i = 0; i < n; i++) {
    const len = i === n - 1 ? 0.45 : 0.75 + Math.random() * 0.25;
    const marks = [];
    for (let k = 0; k < 2; k++) if (Math.random() < 0.45) marks.push({ at: Math.random() * len * 0.9, w: 0.06 + Math.random() * 0.06 });
    lines.push({ len, cur: len, marks, dies: 1 + Math.floor(Math.random() * ROUNDS) });
  }
}
function resize() {
  W = canvas.width = canvas.clientWidth;
  H = canvas.height = canvas.clientHeight;
  build(); curve = []; frame = 0;
}
resize();
window.addEventListener('resize', resize);

function draw() {
  frame++;
  const round = frame / ROUND_LEN;
  if (round > ROUNDS + 1.5) { build(); frame = 0; }

  ctx.clearRect(0, 0, W, H);

  // die Kurve dahinter: steigt gleichmäßig, Runde für Runde, ohne Rücksicht auf den Text
  const u = (frame % (ROUND_LEN * (ROUNDS + 1.5))) / (ROUND_LEN * (ROUNDS + 1.5));
  curve.push({ x: W * (0.05 + 0.9 * u), y: H * (0.86 - 0.5 * u - 0.02 * Math.sin(u * 40)) });
  if (u < 0.002) curve = [];
  ctx.beginPath();
  curve.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
  ctx.strokeStyle = 'rgba(176,96,58,0.22)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // die Seite
  const pw = Math.min(W * 0.5, 520), px = (W - pw) / 2, top = H * 0.18, gap = (H * 0.64) / lines.length;
  ctx.lineWidth = 2;
  lines.forEach((l, i) => {
    // Zeilen schrumpfen von rechts, bis sie in ihrer Runde ganz verschwinden
    const target = round >= l.dies ? 0 : l.len * (1 - 0.12 * Math.floor(round));
    l.cur += (target - l.cur) * 0.01;
    if (l.cur < 0.004) return;
    const y = top + i * gap;
    ctx.beginPath();
    ctx.moveTo(px, y); ctx.lineTo(px + pw * l.cur, y);
    ctx.strokeStyle = `rgba(${PLANET.ink},0.10)`;
    ctx.stroke();
    // Kupferstellen gehen schon in der ersten Runde verloren
    const markAlpha = Math.max(0, 1 - round * 1.4) * 0.45;
    if (markAlpha > 0.01) for (const m of l.marks) {
      if (m.at > l.cur) continue;
      ctx.beginPath();
      ctx.moveTo(px + pw * m.at, y); ctx.lineTo(px + pw * Math.min(l.cur, m.at + m.w), y);
      ctx.strokeStyle = `rgba(176,96,58,${markAlpha})`;
      ctx.stroke();
    }
  });

  PLANET.next(draw);
}

draw();

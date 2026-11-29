/* Hintergrundmotiv „finanzierung“: Ein Netz aus langen Leitungen wird angefangen und nie fertig,
   es verblasst. Stattdessen leuchten über die Fläche verteilt viele kleine Punkte auf, jeder für sich:
   der Sprung über das alte System. Sie gehen nur langsam an, denn jeder wartet auf sein Kapital. */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
let W, H, nodes, grid, frame = 0;

function resize() {
  W = canvas.width = canvas.clientWidth;
  H = canvas.height = canvas.clientHeight;
  nodes = [];
  const n = Math.round(W * H / 9000);
  for (let i = 0; i < n; i++) {
    nodes.push({ x: Math.random() * W, y: Math.random() * H,
                 wait: 30 + Math.random() * 900,   // Wartezeit bis zum Anschluss
                 glow: 0 });
  }
  // ein zentrales Netz: einige lange Linien von einem Knoten aus, die nie bis ans Ende kommen
  const hub = { x: W * 0.5, y: H * 0.5 };
  grid = [];
  for (let k = 0; k < 7; k++) {
    const a = k * Math.PI * 2 / 7 + Math.random() * 0.3;
    grid.push({ hub, a, reach: 0, max: Math.min(W, H) * (0.18 + Math.random() * 0.25) });
  }
  frame = 0;
}
resize();
window.addEventListener('resize', resize);

function draw() {
  frame++;
  ctx.clearRect(0, 0, W, H);

  // das alte Netz: wächst ein Stück, bleibt stehen, verblasst
  const gAlpha = Math.max(0, 0.16 - frame * 0.00008);
  if (gAlpha > 0.003) {
    ctx.lineWidth = 1.4;
    for (const g of grid) {
      g.reach += (g.max - g.reach) * 0.006;
      ctx.beginPath();
      ctx.moveTo(g.hub.x, g.hub.y);
      ctx.lineTo(g.hub.x + Math.cos(g.a) * g.reach, g.hub.y + Math.sin(g.a) * g.reach);
      ctx.strokeStyle = `rgba(${PLANET.ink},${gAlpha})`;
      ctx.stroke();
    }
  }

  // die verteilten Punkte
  for (const p of nodes) {
    if (frame > p.wait) p.glow = Math.min(1, p.glow + 0.006);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.6 + p.glow * 1.4, 0, Math.PI * 2);
    ctx.fillStyle = p.glow > 0
      ? `rgba(176,96,58,${0.15 + 0.4 * p.glow})`
      : `rgba(${PLANET.ink},0.16)`;
    ctx.fill();
    if (p.glow > 0.2) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 + 5 * p.glow, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(176,96,58,${0.06 * p.glow})`;
      ctx.fill();
    }
  }

  if (frame > 2400) resize();   // neu anfangen
  PLANET.next(draw);
}

draw();

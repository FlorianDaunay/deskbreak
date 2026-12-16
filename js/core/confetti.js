// Confettis maison sur canvas : rubans, ronds et étoiles, gravité + flottement.

const COLORS = ['#ff5b35', '#f5b700', '#2f5bff', '#12a36b', '#00a6b8', '#e8418c', '#16150f', '#fffdf6'];
let canvas, ctx, parts = [], raf = 0, last = 0;

function setup() {
  canvas = document.getElementById('confetti');
  ctx = canvas.getContext('2d');
  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener('resize', resize);
}

function spawn(x, y, angle, spread, count, power) {
  for (let i = 0; i < count; i++) {
    const a = angle + (Math.random() - 0.5) * spread;
    const v = power * (0.55 + Math.random() * 0.6);
    parts.push({
      x, y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.4,
      w: 6 + Math.random() * 8,
      h: 4 + Math.random() * 6,
      kind: Math.random() < 0.6 ? 0 : Math.random() < 0.7 ? 1 : 2,
      color: COLORS[(Math.random() * COLORS.length) | 0],
      wob: Math.random() * 10,
      life: 0,
    });
  }
}

function star(r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
}

function frame(t) {
  const dt = Math.min(2.5, (t - last) / 16.67 || 1);
  last = t;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of parts) {
    p.life += dt;
    p.vy += 0.32 * dt;
    p.vx *= Math.pow(0.985, dt);
    p.vy *= Math.pow(0.985, dt);
    p.wob += 0.15 * dt;
    p.x += (p.vx + Math.sin(p.wob) * 0.8) * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.kind === 0) {
      ctx.scale(1, Math.cos(p.wob));
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    } else if (p.kind === 1) {
      ctx.beginPath(); ctx.arc(0, 0, p.h / 1.6, 0, Math.PI * 2); ctx.fill();
    } else star(p.w / 1.4);
    ctx.restore();
  }
  parts = parts.filter((p) => p.y < innerHeight + 40 && p.life < 400);
  if (parts.length) raf = requestAnimationFrame(frame);
  else { ctx.clearRect(0, 0, innerWidth, innerHeight); raf = 0; }
}

export function confetti(big = true) {
  if (!canvas) setup();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const k = reduce ? 0.25 : big ? 1 : 0.5;
  const W = innerWidth, H = innerHeight;
  const power = Math.max(14, Math.min(24, H / 38));
  spawn(0, H * 0.75, -Math.PI / 3.2, 0.9, 90 * k, power);
  spawn(W, H * 0.75, -Math.PI + Math.PI / 3.2, 0.9, 90 * k, power);
  setTimeout(() => spawn(W / 2, H * 0.45, -Math.PI / 2, Math.PI * 1.6, 70 * k, power * 0.7), 220);
  if (big && !reduce) setTimeout(() => {
    spawn(W * 0.25, -10, Math.PI / 2, 1.2, 40, 4);
    spawn(W * 0.75, -10, Math.PI / 2, 1.2, 40, 4);
  }, 500);
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
}

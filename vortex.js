'use strict';
// The vortex: a tilted disc of blocks spiralling into a core, coloured by the gradient.
const Vortex = (() => {
  const cv = document.getElementById('vortex');
  const g = cv.getContext('2d');
  const N = 950; const SHADES = 48; const TAU = Math.PI * 2;
  const blocks = Array.from({ length: N }, () => ({
    r: 0.09 + Math.random() ** 0.75 * 0.91, a: 0, s: 0.5 + Math.random() ** 3 * 2.1, h: (Math.random() - 0.5) * 0.09, v: 0.8 + Math.random() * 0.4, x: 0, y: 0, d: 0, size: 0,
  }));
  // Two loose arms look like a storm; an even ring looks like a plate.
  for (const b of blocks) b.a = (Math.random() < 0.5 ? 0 : Math.PI) + Math.log(b.r) * -2.6 + (Math.random() + Math.random() - 1) * 1.25;
  let top = []; let left = []; let right = [];
  const cur = { x: 0.7, y: 0.5, k: 0.62, tilt: 0.42, speed: 1, open: 3 };
  const aim = { x: 0.7, y: 0.5, k: 0.62, tilt: 0.42, speed: 1 };
  let still = false; let paused = false; let last = 0; let w = 0; let h = 0; let px = 0; let py = 0; let raf = 0; let kick = 0;

  function colours(theme) {
    const shade = (hex, k) => { const c = Gradient.rgb(hex).map((v) => Math.round(Math.min(1, v * k) * 255)); return `rgb(${c})`; };
    top = []; left = []; right = [];
    for (let i = 0; i < SHADES; i++) { const c = Gradient.at(theme.stops, i / (SHADES - 1)); top.push(shade(c, 1.12)); left.push(shade(c, 0.74)); right.push(shade(c, 0.48)); }
    if (still) draw();
  }
  function size() {
    const d = Math.min(devicePixelRatio || 1, 1.5);
    w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0);
    if (still) draw();
  }
  function draw() {
    g.clearRect(0, 0, w, h);
    const R = Math.min(w, h * 1.6) * cur.k; const cx = cur.x * w + px * 14; const cy = cur.y * h + py * 10; const tilt = cur.tilt + py * 0.03;
    const spread = 1 + cur.open;
    for (const b of blocks) {
      const r = b.r * spread; const sn = Math.sin(b.a);
      const sink = 0.2 / (b.r + 0.14); // the funnel dips towards the core
      b.x = cx + Math.cos(b.a) * r * R; b.y = cy + sn * r * R * tilt + (sink - 0.18) * R * 0.17 + b.h * R * b.r;
      b.d = sn; b.size = (1.9 + b.r * 6.2) * b.s * (0.8 + 0.3 * sn) * (R / 560);
    }
    blocks.sort((a, b) => a.d * a.r - b.d * b.r);
    for (const b of blocks) {
      const edge = Math.min(1, (1 - b.r) * 7) * Math.min(1, (b.r - 0.07) * 14) * (cur.open > 0.02 ? Math.max(0, 1 - cur.open / 3) : 1);
      if (edge <= 0.02 || b.x < -40 || b.x > w + 40 || b.y < -40 || b.y > h + 40) continue;
      const i = Math.min(SHADES - 1, Math.max(0, Math.round((b.r - 0.06) / 0.94 * (SHADES - 1))));
      const { x, y } = b; const s = b.size;
      g.globalAlpha = edge * (0.62 + 0.38 * (b.d * 0.5 + 0.5));
      if (s < 2.6) { g.fillStyle = top[i]; g.fillRect(x, y, s * 1.3, s * 1.3); continue; }
      const q = s * 0.5; // isometric cube
      g.fillStyle = top[i]; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y - q); g.lineTo(x, y); g.lineTo(x - s, y - q); g.fill();
      g.fillStyle = left[i]; g.beginPath(); g.moveTo(x - s, y - q); g.lineTo(x, y); g.lineTo(x, y + s); g.lineTo(x - s, y + q); g.fill();
      g.fillStyle = right[i]; g.beginPath(); g.moveTo(x + s, y - q); g.lineTo(x, y); g.lineTo(x, y + s); g.lineTo(x + s, y + q); g.fill();
    }
    g.globalAlpha = 1;
  }
  function step(dt) {
    const e = 1 - Math.exp(-dt * 3.2);
    for (const k of Object.keys(aim)) cur[k] += (aim[k] - cur[k]) * e;
    cur.open += kick * dt; kick *= Math.exp(-dt * 4); cur.open *= Math.exp(-dt * 2.4);
    for (const b of blocks) {
      b.a += dt * 0.115 * cur.speed * b.v / (b.r + 0.12) ** 0.9;
      b.r -= dt * 0.011 * cur.speed * b.v * (0.6 + 0.3 / (b.r + 0.2));
      if (b.r < 0.07) { b.r = 1; b.a = (Math.random() < 0.5 ? 0 : Math.PI) + Math.random() * 1.2 + last / 9000; }
    }
  }
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; step(dt); draw(); raf = requestAnimationFrame(frame);
  }
  function run() { cancelAnimationFrame(raf); if (still || paused || document.hidden) { if (still) { Object.assign(cur, aim, { open: 0 }); draw(); } return; } last = performance.now(); raf = requestAnimationFrame(frame); }
  addEventListener('resize', size); document.addEventListener('visibilitychange', run);
  addEventListener('pointermove', (e) => { px += ((e.clientX / w - 0.5) - px) * 0.08; py += ((e.clientY / h - 0.5) - py) * 0.08; });

  const places = { play: { x: innerWidth < 820 ? 0.5 : 0.73, y: innerWidth < 820 ? 0.74 : 0.5, k: innerWidth < 820 ? 0.72 : 0.6, tilt: 0.44 } };
  return {
    colours, start() { size(); run(); },
    go(page) { Object.assign(aim, places[page]); if (still) run(); },
    speed(v) { aim.speed = v; }, burst(v = 4) { if (!still) kick = v; },
    pause(v) { if (paused !== v) { paused = v; run(); } },
    still(v) { still = v; run(); },
  };
})();

// Адрас: узор собран из отдельных вертикальных нитей. Каждая нить — свой сдвиг, поэтому края «дышат», как в ручном икате.
{
const INK = '#12263f', SEA = '#009eb0', ANOR = '#d3184a', SUN = '#ffc233', WHITE = '#ffffff';
const W = 300, H = 760, STEP = 3;
const palettes = [
  [WHITE, INK, ANOR, SUN, SEA], [INK, SEA, WHITE, ANOR, SUN], [SUN, ANOR, WHITE, INK, SEA], [ANOR, WHITE, INK, SEA, SUN],
];
const still = matchMedia('(prefers-reduced-motion: reduce)');
let seed = 14;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// Один раппорт: два медальона в шахматном порядке, гранаты и зубцы гребня.
function tile([ground, a, b, c, d], s) {
  const cv = Object.assign(document.createElement('canvas'), {width: W * s, height: H * s}), g = cv.getContext('2d');
  g.scale(s, s); g.fillStyle = ground; g.fillRect(0, 0, W, H);
  const lens = (x, y, w, h, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x, y - h); g.bezierCurveTo(x + w * 1.3, y - h * .38, x + w * 1.3, y + h * .38, x, y + h); g.bezierCurveTo(x - w * 1.3, y + h * .38, x - w * 1.3, y - h * .38, x, y - h); g.fill(); };
  const medal = (x, y, [p, q, r, t, v]) => {
    g.fillStyle = p;
    for (let k = -6; k <= 6; k++) { const w = 134 * Math.cos(k / 7.6 * Math.PI / 2) + 16; g.fillRect(x - w, y + k * 40 - 9, w * 2, 18); }
    lens(x, y, 124, 318, p); lens(x, y, 96, 256, q); lens(x, y, 74, 204, r); lens(x, y, 48, 142, t); lens(x, y, 25, 84, v);
  };
  const anor = (x, y, f, k) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 20, y - 54); g.lineTo(x - 8, y - 24); g.lineTo(x + 8, y - 24); g.lineTo(x + 20, y - 54); g.lineTo(x, y - 38); g.fill(); g.fillStyle = k; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); };
  for (const o of [-H, 0, H]) {
    medal(W / 2, H / 2 + o, [a, ground, b, c, a]);
    for (const x of [0, W]) medal(x, o, [d, ground, a, b, c]);
    anor(W / 2, o + 6, b, c); for (const x of [0, W]) anor(x, H / 2 + o + 6, b, c);
  }
  g.fillStyle = 'rgba(18,38,63,.13)'; for (let x = 0; x < W; x += STEP) g.fillRect(x, 0, .8, H);
  return cv;
}
// Нити вяжут пучками: соседние сдвинуты похоже, между пучками виден шаг.
function jitter(n) { const out = []; let base = 0, left = 0; for (let i = 0; i < n; i++) { if (left-- <= 0) { base = (rnd() - .5) * 34; left = 2 + rnd() * 5; } out.push(base + (rnd() - .5) * 15); } return out; }

palettes.forEach((p, k) => {
  const src = tile(p, 1.5), out = Object.assign(document.createElement('canvas'), {width: W * 1.5, height: H * 1.5}), g = out.getContext('2d');
  jitter(W / STEP).forEach((j, i) => { const x = i * STEP * 1.5, w = STEP * 1.5, y = j * 1.5; for (const o of [-1, 0, 1]) g.drawImage(src, x, 0, w, src.height, x, y + o * src.height, w, src.height); });
  out.toBlob(b => document.documentElement.style.setProperty('--k' + k, `url(${URL.createObjectURL(b)})`));
});

const box = document.querySelector('.cloth'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), TAIL = 96;
let s, w, h, src, rows = [], born = 0, last = 0, seen = true, raf = 0, drift = 0;
function size() {
  s = Math.min(devicePixelRatio || 1, 1.5); w = box.clientWidth; h = box.clientHeight;
  cv.width = Math.round(w * s); cv.height = Math.round((h + TAIL) * s);
  const one = tile(palettes[0], s), n = Math.ceil((h + H) / H) + 1;
  src = Object.assign(document.createElement('canvas'), {width: one.width, height: one.height * n});
  const c = src.getContext('2d'); for (let i = 0; i < n; i++) c.drawImage(one, 0, i * one.height);
  const js = jitter(Math.ceil(w / STEP)); let len = 60, left = 0;
  rows = js.map((j, i) => { if (left-- <= 0) { len = 34 + rnd() * 54; left = 3 + rnd() * 5; } return {j, d: rows[i]?.d || 0, v: 0, wait: Math.abs(i * STEP / w - .5) * .9 + rnd() * .5, far: (rnd() < .5 ? -1 : 1) * (300 + rnd() * 900), len: len * (.82 + rnd() * .18), ink: [INK, ANOR, INK, SEA][i % 4]}; });
}
function draw(now) {
  raf = 0;
  born ||= now; const age = (now - born) / 1000, dt = Math.min((now - last) / 1000, .04); last = now;
  if (!still.matches) drift += dt * 9;
  g.clearRect(0, 0, cv.width, cv.height);
  const th = one => one * s, hh = H * s;
  rows.forEach((r, i) => {
    const p = still.matches ? 1 : Math.min(Math.max((age - r.wait) / 1.9, 0), 1), k = p === 1 ? 1 : 1 - 2 ** (-10 * p);
    if (p <= 0) return;
    r.v += (-70 * r.d - 7 * r.v) * dt; r.d += r.v * dt;
    const x = Math.round(th(i * STEP)), cw = Math.round(th((i + 1) * STEP)) - x, top = Math.round(th(h * (1 - k)));
    const off = th(r.j + r.d + (1 - k) * r.far + drift + scrollY * .22), sy = ((off % hh) + hh) % hh;
    g.drawImage(src, Math.floor(th((i * STEP) % W)), sy, cw, th(h) - top, x, top, cw, th(h) - top);
    g.fillStyle = r.ink; g.fillRect(x, th(h), Math.max(1, s), th(r.len * k + Math.max(-20, Math.min(8, r.d * .2))));
  });
  if (seen && !still.matches) raf = requestAnimationFrame(draw);
}
const ready = () => { if (document.hidden) { born = performance.now() - 6000; last = performance.now(); draw(last); } };
const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(draw); } };
let px, py;
box.addEventListener('pointermove', ev => {
  const b = box.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top, dx = x - (px ?? x), dy = y - (py ?? y); px = x; py = y;
  rows.forEach((r, i) => { const q = (i * STEP - x) / 46; if (Math.abs(q) < 3) r.v -= (dy * 9 + Math.abs(dx) * 6 * (i % 2 ? 1 : -1)) * Math.exp(-(q ** 2)); });
});
box.addEventListener('pointerleave', () => { px = py = undefined; });
const clothSize = new ResizeObserver(() => { size(); ready(); go(); }); clothSize.observe(box);
const clothSeen = new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen) go(); }); clothSeen.observe(cv);
still.addEventListener('change', go);

const strips = [...document.querySelectorAll('.loom li')];
const open = li => strips.forEach(o => o.classList.toggle('on', o === li));
strips.forEach((li, i) => { li.style.setProperty('--i', i); li.addEventListener('pointerenter', () => open(li)); li.addEventListener('focusin', () => open(li)); });
}

// Field of needles: all point the same way until something moves them.
{
const c = document.getElementById('c'), x = c.getContext('2d');
let N = [], W, H, L, clear = [], s = 0, far = 1;
const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
// Soft spectrum, 48 steps, evenly bright so no colour shouts.
const tint = Array.from({ length: 48 }, (_, i) => `oklch(.80 .115 ${i * 7.5 + 10})`);
function build() {
  const d = Math.min(devicePixelRatio || 1, 2);
  W = c.clientWidth; H = c.clientHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  const g = W < 700 ? 15 : Math.max(17, Math.sqrt(W * H / 4200)); L = g * .95;
  const nx = Math.ceil(W / g) + 1, ny = Math.ceil(H / g) + 1, sx = W * .72, sy = H * .27; N = []; far = Math.hypot(Math.max(sx, W - sx), Math.max(sy, H - sy));
  let best = 1e9, first;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const n = { x: i * g + (j % 2 ? g / 2 : 0), y: j * g, r: hash(i, j), k: 0, touch: 0, f: 0, fa: 0, fh: 0 };
    n.dist = Math.hypot(n.x - sx, n.y - sy); if (n.dist < best) { best = n.dist; first = n; } N.push(n);
  }
  first.one = true;
}
// Needles have no front: turn by the shorter way, at most a quarter.
const turn = d => d - Math.PI * Math.round(d / Math.PI);
const boxes = () => { clear = [...document.querySelectorAll('[data-clear]')].map(e => e.getBoundingClientRect()).filter(b => b.width && b.bottom > -60 && b.top < H + 60); };
let lw = innerWidth; build();
addEventListener('resize', () => { if (Math.abs(innerWidth - lw) > 1 || innerWidth > 800) { lw = innerWidth; build(); } });
function draw(ms) {
  const t = calm ? 0 : ms / 1000; movePointer(t); s += (P.scroll - s) * .07; boxes();
  x.clearRect(0, 0, W, H); x.lineCap = 'round';
  const reach = Math.max(120, Math.min(W, H) * .30), wave = s * 1.3, wake = Math.max(84, Math.min(W, H) * .15);
  for (const n of N) {
    const dx = n.x - P.x, dy = n.y - P.y, near = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
    n.touch = Math.max(n.touch * .988, near * near * (3 - 2 * near));
    const spread = Math.min(1, Math.max(0, (wave - n.dist / far) * 3.2));
    n.k += ((n.one ? 1 : Math.max(n.touch, spread)) - n.k) * .07;
    // Flight: needles near him turn along his path, fan out a little to both sides and only slowly forget it.
    n.f *= .99;
    if (F.on) {
      const ex = n.x - F.x, ey = n.y - F.y, d = Math.hypot(ex, ey);
      if (d < wake) {
        const q = 1 - d / wake, g = q * q * (3 - 2 * q), side = (Math.cos(F.a) * ey - Math.sin(F.a) * ex) / wake;
        n.fa += turn(F.a + side * .7 - n.fa) * (n.f < .05 ? 1 : g * .5); n.f += (Math.max(n.f, g) - n.f) * .35; if (g > .1) n.fh = F.u;
      }
    }
    let fade = 1;
    for (const b of clear) {
      const bx = Math.max(b.left - n.x, 0, n.x - b.right), by = Math.max(b.top - n.y, 0, n.y - b.bottom);
      fade = Math.min(fade, Math.max(0, Math.min(1, (Math.hypot(bx, by) - 4) / (90 - 50 * n.f))));
    }
    if (fade < .02) continue;
    const flow = Math.sin(n.x * .0031 + t * .11) * 1.5 + Math.cos(n.y * .0037 - t * .09 + n.x * .0013) * 1.6 + Math.sin((n.x + n.y) * .0019 + t * .07);
    const f = Math.min(1, n.f * 1.5), k = Math.max(n.k, f);
    let a = n.one ? 1.15 + Math.sin(t * .5) * .08 : n.k * (flow + (n.r - .5) * .35); a += turn(n.fa - a) * f;
    const l = L * (.42 + .22 * k + .08 * f), cx = Math.cos(a) * l, cy = Math.sin(a) * l;
    const glint = .5 + .5 * Math.sin(flow * 2.2 + t * .3);
    x.globalAlpha = fade * Math.min(1, .34 * (1 - k) + k * (n.one ? 1 : Math.max(.22 + .62 * glint, f)));
    x.strokeStyle = f > .12 ? tint[Math.floor((n.fh * .9 + n.r * .06) * 48) % 48] : n.k > .05 ? tint[(Math.floor((flow * .13 + n.x / W * .55 + n.y / H * .25) * 48) % 48 + 48) % 48] : '#bcd0cf';
    x.lineWidth = n.one ? 2 : .9 + n.k * .35 + f * .7;
    x.beginPath(); x.moveTo(n.x - cx, n.y - cy); x.lineTo(n.x + cx, n.y + cy); x.stroke();
  }
  x.globalAlpha = 1; requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
}

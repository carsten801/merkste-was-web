// The little figure in the lower corner. His eyes are compass needles: they turn towards pointer or finger.
// A tap sends him on a round around the word that is on screen, a different one each time.
{
  const $ = (e, q) => e.querySelector(q), svg = document.getElementById('face'), home = svg.closest('.peek'), button = $(home, 'button');
  const needles = [...svg.querySelectorAll('.n')], pupils = $(svg, '.p'), bird = document.getElementById('fly'), wings = [...bird.querySelectorAll('.w')], eyes = $(bird, '.e');
  let a = 0, x = 0, y = 0, hide;

  const look = () => {
    const b = home.getBoundingClientRect(), tx = F.on ? F.x : P.x, ty = F.on ? F.y : P.y, dx = tx - (b.left + b.width / 2), dy = ty - (b.bottom - 14), to = Math.atan2(dy, dx), d = Math.hypot(dx, dy) || 1;
    a += Math.atan2(Math.sin(to - a), Math.cos(to - a)) * .09;
    const r = Math.min(50, d); x += (dx / d * r - x) * .15; y += (dy / d * r - y) * .15;
    needles.forEach((n, i) => n.setAttribute('transform', `rotate(${(a * 57.2958).toFixed(1)} ${i ? 430 : 170} 242)`));
    pupils.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    requestAnimationFrame(look);
  };
  // Now and then he ducks for a moment.
  const up = on => home.classList.toggle('up', on);
  const idle = () => setTimeout(() => { if (!F.on) { up(false); setTimeout(() => up(true), 1500); } idle(); }, 16000 + Math.random() * 16000);
  // After a tap the link stays for a while, since phones have no hover.
  const offer = () => { home.classList.add('show'); clearTimeout(hide); hide = setTimeout(() => home.classList.remove('show'), 7000); };

  const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
  const nest = () => { const b = home.getBoundingClientRect(); return [b.left + 28, innerHeight - 12.6]; };
  // The round goes around the headline that is most in view, or around the middle of the screen.
  const target = () => {
    let best = null, most = 0;
    for (const e of document.querySelectorAll('h1,h2')) {
      let b = e.getBoundingClientRect(); const p = e.nextElementSibling;
      if (p) { const q = p.getBoundingClientRect(); b = { left: Math.min(b.left, q.left), right: Math.max(b.right, q.right), top: b.top, bottom: q.bottom, height: q.bottom - b.top }; }
      const seen = Math.min(b.bottom, innerHeight) - Math.max(b.top, 0);
      if (seen > b.height * .5 && seen > most) { most = seen; best = b; }
    }
    return best || { left: innerWidth * .3, right: innerWidth * .7, top: innerHeight * .4, bottom: innerHeight * .55 };
  };
  function route() {
    const [hx, hy] = nest(), b = target(), W = innerWidth, H = innerHeight, edge = 40, cx = (b.left + b.right) / 2, cy = (b.top + b.bottom) / 2;
    const rx = (b.right - b.left) / 2 + rnd(60, 120), ry = (b.bottom - b.top) / 2 + rnd(80, 140), dir = Math.random() < .5 ? 1 : -1;
    const start = Math.atan2((hy - cy) / ry, (hx - cx) / rx), n = 8, loop = 2 + Math.floor(Math.random() * 5), pts = [[hx, hy]];
    const add = (px, py) => pts.push([Math.min(W - edge, Math.max(edge, px)), Math.min(H - edge * 1.4, Math.max(edge, py))]);
    add(hx + rnd(-60, 10), hy - rnd(110, 170));
    for (let i = 0; i <= n; i++) {
      const w = start + dir * i / n * Math.PI * 2, f = rnd(.92, 1.16), px = cx + Math.cos(w) * rx * f, py = cy + Math.sin(w) * ry * f;
      add(px, py);
      // Somewhere on the way he turns a small loop, outwards, so he does not cover the word.
      if (i === loop) { const r = Math.min(46, W * .09), ox = px + Math.cos(w) * r, oy = py + Math.sin(w) * r; for (const q of [.25, .5, .75, 1]) add(ox - Math.cos(w - dir * q * 6.283) * r, oy - Math.sin(w - dir * q * 6.283) * r); }
    }
    add(hx - rnd(20, 90), hy - rnd(90, 140));
    pts.push([hx, hy]);
    // Smooth curve through all points, then a table with equal steps so that the speed is even.
    const fine = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[Math.max(0, i - 1)], q = pts[i], r = pts[i + 1], s = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < 24; k++) { const t = k / 24, u = t * t, v = u * t; fine.push([0, 1].map(j => .5 * (2 * q[j] + (r[j] - p[j]) * t + (2 * p[j] - 5 * q[j] + 4 * r[j] - s[j]) * u + (3 * q[j] - p[j] - 3 * r[j] + s[j]) * v))); }
    }
    fine.push([hx, hy]);
    const len = [0]; for (let i = 1; i < fine.length; i++) len.push(len[i - 1] + Math.hypot(fine[i][0] - fine[i - 1][0], fine[i][1] - fine[i - 1][1]));
    const total = len[len.length - 1]; let j = 0;
    return { total, at(d) { while (j < len.length - 2 && len[j + 1] < d) j++; const g = len[j + 1] - len[j] || 1, t = Math.min(1, Math.max(0, (d - len[j]) / g)), p = fine[j], q = fine[j + 1]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.atan2(q[1] - p[1], q[0] - p[0])]; } };
  }
  function fly() {
    if (F.on) return;
    if (calm) return offer();
    const way = route(), time = Math.min(8500, Math.max(5000, way.total / .5)); let begin = 0, tilt = 0, ex = 0, ey = 0;
    F.on = true; home.classList.add('away'); home.classList.remove('show'); bird.classList.add('on');
    const step = ms => {
      begin = begin || ms; const u = Math.min(1, (ms - begin) / time), e = u * .45 + u * u * (3 - 2 * u) * .55, [px, py, dir] = way.at(e * way.total);
      F.x = px; F.y = py; F.a = dir; F.u = e;
      const calmEnd = Math.min(1, u * 12, (1 - u) * 12), size = 1 + .22 * Math.sin(Math.PI * u), beat = Math.sin(ms * .024);
      tilt += (Math.cos(dir) * 20 - tilt) * .09; ex += (Math.cos(dir) * 46 - ex) * .16; ey += (Math.sin(dir) * 46 - ey) * .16;
      bird.style.transform = `translate(${(px - 44.8).toFixed(1)}px,${(py - 22.56 + beat * 2 * calmEnd).toFixed(1)}px) rotate(${(tilt * calmEnd).toFixed(1)}deg) scale(${size.toFixed(3)})`;
      wings.forEach((w, i) => { w.setAttribute('transform', `rotate(${((i ? 1 : -1) * (beat * 30 + 14) * calmEnd + (i ? 1 : -1) * 70 * (1 - calmEnd)).toFixed(1)} ${i ? 560 : 40} 350)`); w.style.opacity = calmEnd; });
      eyes.setAttribute('transform', `translate(${ex.toFixed(1)} ${ey.toFixed(1)})`);
      if (u < 1) return requestAnimationFrame(step);
      F.on = false; bird.classList.remove('on'); home.classList.remove('away'); up(true); offer();
    };
    requestAnimationFrame(step);
  }
  // Finger: start as soon as it lifts. Mouse and keyboard: click. A second event during the flight is ignored.
  button.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') fly(); });
  button.addEventListener('click', fly);
  if (calm) needles.forEach((n, i) => n.setAttribute('transform', `rotate(-125 ${i ? 430 : 170} 242)`));
  else { requestAnimationFrame(look); setTimeout(() => up(true), 900); idle(); }
}

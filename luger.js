// Luger hangs around in the lower corner. His eyes are compass needles: they turn towards pointer or finger.
{
  const svg = document.getElementById('luger'), link = svg.closest('.luger'), needles = [...svg.querySelectorAll('.n')], pupils = svg.querySelector('.p');
  let a = 0, x = 0, y = 0;
  const look = () => {
    const b = link.getBoundingClientRect(), dx = P.x - (b.left + b.width / 2), dy = P.y - (b.bottom - 14), to = Math.atan2(dy, dx), d = Math.hypot(dx, dy) || 1;
    a += Math.atan2(Math.sin(to - a), Math.cos(to - a)) * .09;
    const r = Math.min(50, d); x += (dx / d * r - x) * .15; y += (dy / d * r - y) * .15;
    needles.forEach((n, i) => n.setAttribute('transform', `rotate(${(a * 57.2958).toFixed(1)} ${i ? 430 : 170} 242)`));
    pupils.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    requestAnimationFrame(look);
  };
  // Now and then he ducks for a moment.
  const up = on => link.classList.toggle('up', on);
  const idle = () => setTimeout(() => { up(false); setTimeout(() => up(true), 1500); idle(); }, 16000 + Math.random() * 16000);
  if (calm) needles.forEach((n, i) => n.setAttribute('transform', `rotate(-125 ${i ? 430 : 170} 242)`));
  else { requestAnimationFrame(look); setTimeout(() => up(true), 900); idle(); }
}

// Shared by all pages: smoothed pointer, scroll progress and the flight of the little figure.
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const P = { x: innerWidth * .68, y: innerHeight * .4, tx: 0, ty: 0, used: false, scroll: 0 };
P.tx = P.x; P.ty = P.y;
// While he flies: position, direction and progress. The needles read it.
const F = { on: false, x: 0, y: 0, a: 0, u: 0 };
addEventListener('pointermove', e => { P.tx = e.clientX; P.ty = e.clientY; P.used = true; }, { passive: true });
addEventListener('pointerdown', e => { P.tx = e.clientX; P.ty = e.clientY; P.used = true; }, { passive: true });
addEventListener('touchmove', e => { P.tx = e.touches[0].clientX; P.ty = e.touches[0].clientY; P.used = true; }, { passive: true });
const readScroll = () => { const m = document.documentElement.scrollHeight - innerHeight; P.scroll = m > 0 ? Math.min(1, Math.max(0, scrollY / m)) : 0; };
addEventListener('scroll', readScroll, { passive: true }); readScroll();

function movePointer(t) {
  // Until somebody touches the page, the pointer wanders by itself.
  if (!P.used && !calm) { P.tx = innerWidth * (.5 + .34 * Math.sin(t * .23 + 1)); P.ty = innerHeight * (.45 + .28 * Math.cos(t * .31)); }
  P.x += (P.tx - P.x) * .06; P.y += (P.ty - P.y) * .06;
}

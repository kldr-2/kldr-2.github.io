/* ==========================================================================
   E. Wiring
   ========================================================================== */
/* Each letter gets an invisible area to aim at: its whole outline, holes and bays filled in, thickened by a fixed number of
   screen pixels, so thin strokes and the gaps between letters are easy to hit. They sit above the tubes and do the pointing. */
function hullOf(el, n = 240) {                  // the letter's outline with every hole and bay filled in (its convex hull), found by walking the path
  if (!el.getTotalLength) return el.getAttribute('d');
  const len = el.getTotalLength(), pts = Array.from({ length: n }, (_, i) => { const q = el.getPointAtLength((len * i) / n); return [q.x, q.y]; });
  pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => { const out = []; list.forEach((q) => { while (out.length >= 2 && cross(out[out.length - 2], out[out.length - 1], q) <= 0) out.pop(); out.push(q); }); out.pop(); return out; };
  const hull = [...half(pts), ...half([...pts].reverse())];
  return `M${hull.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
}
const hitLayer = ns('g', { class: 'hits' });
logo.append(hitLayer);
letters.forEach((el) => {
  const key = el.dataset.letter, p = PROJECTS[key];
  el.setAttribute('aria-label', `Open ${p.title === 'Coming soon' ? 'letter ' + p.letter : p.title}`);
  const glow = (c) => stage.style.setProperty('--glow', c);
  const aim = (on) => { el.classList.toggle('hot', on); glow(on ? p.color : 'transparent'); hoverTag(on ? key : null); };
  const hit = ns('path', { d: hullOf(el), class: 'hit', 'data-letter': key, fill: 'transparent', stroke: 'transparent' });
  hit.addEventListener('pointerenter', () => aim(true));
  hit.addEventListener('pointerleave', () => aim(false));
  hit.addEventListener('click', () => el.dispatchEvent(new Event('click')));
  hitLayer.append(hit);
  el.addEventListener('focus', () => { glow(p.color); hoverTag(key); });
  el.addEventListener('blur', () => { glow('transparent'); hoverTag(null); });
  el.addEventListener('click', () => { aim(false); location.hash = key; });
  el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.dispatchEvent(new Event('click')); } });
});
$('back').addEventListener('click', () => { location.hash = 'sign'; });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && current && !modalOpen()) location.hash = 'sign'; });
addEventListener('hashchange', route);
addEventListener('resize', () => {
  if (frontOn) requestAnimationFrame(placeGlow);
  if (busy || frontOn) return;
  applyBox(current ? camera(current, 1) : homeBox());
  if (!current && root.dataset.layout !== 'neon') buildHome();
  if (current) layoutStairs(current);
});

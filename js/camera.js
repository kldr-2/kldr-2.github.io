/* ==========================================================================
   B. Camera: the logo is a full-screen SVG, zooming = animating its viewBox
   ========================================================================== */
const $ = (id) => document.getElementById(id);
const stage = $('stage'), logo = $('logo'), project = $('project'), content = $('content');
const letters = [...logo.querySelectorAll('.letter')];
/* Animations are always on when the site loads; the button turns them off for the current visit. */
const root = document.documentElement, motionBtn = $('motion');
const setMotion = (mode) => {
  root.dataset.motion = mode; motionBtn.setAttribute('aria-pressed', String(mode === 'full'));
  motionBtn.textContent = mode === 'full' ? 'Animations on' : 'Animations off';
};
setMotion('full');
motionBtn.addEventListener('click', () => {
  setMotion(root.dataset.motion === 'full' ? 'reduce' : 'full');
});
const reduced = () => root.dataset.motion === 'reduce';

/* The tagline next to the brand turns into the title of the letter you point at, and takes a hint of its colour. */
const brandEl = stage.querySelector('.brand'), tag = $('tag'), TAGLINE = 'Software engineer';
let tagText = TAGLINE;
const tagChars = (text) => {
  const el = document.createElement('span');
  el.className = 'chars'; el.setAttribute('aria-hidden', 'true');
  el.append(...[...text].map((c) => Object.assign(document.createElement('i'), { className: 'ch', textContent: c })));
  return el;
};
function setTag(text, key) {
  tag.classList.toggle('on', Boolean(key));
  tag.style.color = key ? `color-mix(in srgb, ${PROJECTS[key].color} 50%, ${getComputedStyle(brandEl).color})` : '';
  if (text === tagText) return;
  tagText = text;
  const old = tag.querySelector('.chars:not(.ghost)'), next = tagChars(text);
  tag.querySelector('.sr').textContent = text;
  tag.querySelectorAll('.ghost').forEach((g) => g.remove());                 // a hover that arrives before the last one has finished
  if (reduced()) { old?.replaceWith(next); return; }
  if (old) {                                                                 // the old letters lift away while the new ones rise in
    old.classList.add('ghost');
    [...old.children].forEach((c, i) => c.animate([{ opacity: 1, transform: 'none', filter: 'none' }, { opacity: 0, transform: 'translateY(-.55em)', filter: 'blur(3px)' }], { duration: 260, delay: i * 14, easing: 'ease-in', fill: 'forwards' }));
    setTimeout(() => old.remove(), 260 + old.children.length * 14 + 60);
  }
  tag.append(next);
  [...next.children].forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(.6em)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 480, delay: 120 + i * 24, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
}
let tagTimer = 0;
const hoverTag = (key) => {                      // leaving waits a beat, so sliding from one letter to the next is one change, not two
  clearTimeout(tagTimer);
  const apply = () => setTag(key ? (PROJECTS[key].label ?? PROJECTS[key].title) : TAGLINE, key);
  if (key) apply(); else tagTimer = setTimeout(apply, 90);
};
tag.querySelector('.chars').replaceWith(tagChars(TAGLINE));

const homeBox = () => {                     // logo centred, ~85% of the screen
  const aspect = innerWidth / innerHeight, w = Math.max(535, 497 * aspect);
  return { cx: 230, cy: 194, w };
};
const applyBox = ({ cx, cy, w }) => {
  const h = (w * innerHeight) / innerWidth;
  logo.setAttribute('viewBox', `${cx - w / 2} ${cy - h / 2} ${w} ${h}`);
};
const art = (key) => logo.querySelector(`.letter[data-letter="${key}"]`);

/* Where the letter rests on its project page: the empty #slot in the layout. */
const boxFor = (key, r) => {                     // camera box that puts the letter inside screen rect r
  const b = art(key).getBBox();
  const s = Math.min(r.height / b.height, r.width / b.width);          // screen px per logo unit
  return { cx: b.x + b.width / 2 + (innerWidth / 2 - (r.left + r.width / 2)) / s,
           cy: b.y + b.height / 2 + (innerHeight / 2 - (r.top + r.height / 2)) / s,
           w: innerWidth / s };
};
const pageBox = (key) => boxFor(key, $('slot').getBoundingClientRect());
const aboveSlot = () => { const r = $('slot').getBoundingClientRect(); return { left: r.left, top: -(r.height + 90), width: r.width, height: r.height }; };
const startBox = (key) => (root.dataset.layout === 'puppet' ? boxFor(key, aboveSlot()) : root.dataset.layout === 'stairs' ? boxFor(key, puppetRect(key)) : homeBox());
const fall = (t) => {                            // gravity, then a few bounces, starting a moment in
  let u = Math.min(1, Math.max(0, (t - .1) / .9)); const n = 7.5625, d = 2.75;
  if (u < 1 / d) return n * u * u;
  if (u < 2 / d) return n * (u -= 1.5 / d) * u + .75;
  if (u < 2.5 / d) return n * (u -= 2.25 / d) * u + .9375;
  return n * (u -= 2.625 / d) * u + .984375;
};
const floodOrigin = (key) => {                   // where the page colour starts to spread: the clicked letter
  if (root.dataset.layout !== 'puppet') return screenPos(key, startBox(key));
  const r = puppetRect(key); return [(r.left + r.width / 2) / innerWidth, (r.top + r.height / 2) / innerHeight];
};
const FALL_FRAMES = [{ translate: '0 -125vh', offset: 0, easing: 'cubic-bezier(.55,0,1,.6)' }, { translate: '0 0', offset: .58, easing: 'cubic-bezier(.2,.7,.4,1)' },
                     { translate: '0 16px', offset: .72, easing: 'ease-in-out' }, { translate: '0 -5px', offset: .86, easing: 'ease-in-out' }, { translate: '0 0', offset: 1 }];
function dropCutout(key) {                       // the pressed cutout is cut loose and falls away while its yarn is pulled back up
  const li = scene.querySelector(`[data-key="${key}"]`), btn = li.querySelector('.cutout'), yarn = li.querySelector('.strings');
  if (reduced()) { btn.style.visibility = 'hidden'; yarn.style.visibility = 'hidden'; return; }
  btn.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `0 ${innerHeight * 1.3}px`, rotate: `${ORDER.indexOf(key) % 2 ? 16 : -16}deg` }], { duration: 750, easing: 'cubic-bezier(.55,0,.9,.5)', fill: 'forwards' });
  yarn.animate([{ translate: '0 0' }, { translate: '0 -130vh' }], { duration: 700, delay: 60, easing: 'cubic-bezier(.5,0,.9,.45)', fill: 'forwards' });
}
/* Normalised screen position of a letter's centre for a given camera box. */
const screenPos = (key, box) => {
  const b = art(key).getBBox(), h = (box.w * innerHeight) / innerWidth;
  return [.5 + (b.x + b.width / 2 - box.cx) / box.w, .5 + (b.y + b.height / 2 - box.cy) / h];
};
/* t = 0: whole sign. t = 1: the letter sits in its page slot. The letter's
   centre slides in a straight line across the screen while the camera zooms. */
const camera = (key, t) => {
  const from = startBox(key), to = pageBox(key), b = art(key).getBBox();
  const w = from.w * Math.pow(to.w / from.w, t), h = (w * innerHeight) / innerWidth;
  const [x0, y0] = screenPos(key, from), [x1, y1] = screenPos(key, to);
  return { cx: b.x + b.width / 2 - w * (x0 + (x1 - x0) * t - .5),
           cy: b.y + b.height / 2 - h * (y0 + (y1 - y0) * (fallMode ? fall(t) : t) - .5), w };
};
const ease = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const tween = (from, to, ms, onFrame, curve = ease) => new Promise((done) => {
  if (reduced()) { onFrame(to); return done(); }
  const t0 = performance.now();
  const step = (now) => {
    const t = Math.max(0, Math.min(1, (now - t0) / ms));   // a frame's timestamp can fall just before the start
    onFrame(from + (to - from) * curve(t));
    t < 1 ? requestAnimationFrame(step) : done();
  };
  requestAnimationFrame(step);
});

/* ==========================================================================
   F. Front page: the storm, the rock and the strike. Everything is drawn from one clock, so any moment can be shown again exactly.
   ========================================================================== */
const front = $('front'), frontCopy = $('frontCopy'), frontArt = $('frontArt'), onward = $('onward');
const cam = $('cam'), armU = $('armU'), armF = $('armF'), boltLayer = $('bolts'), beamLayer = $('beams'), burst = $('burst'), star = $('star'), halo = $('halo');
const flashEl = $('flash'), skyglow = $('skyglow'), figureEl = $('figure'), rimShadow = $('rimShadow');
const FRONT_BG = '#efe8da';
let frontOn = false;
const TIP = [460.8, 309.6], FINAL_ZOOM = 1.12;                       // the jaw of the wrench, raised, in the picture's own units
const TL = { raise: [900, 1550], flash: 1550, cut: 1660, strike: [1720, 3900], settle: [4100, 5300], end: 5400, replay: 1450 };
const clamp01 = (x) => Math.max(0, Math.min(1, x)), lerp = (a, b, k) => a + (b - a) * k, smooth = (k) => k * k * (3 - 2 * k);
const seeded = (n) => { let v = ((n + 1) * 2654435761) >>> 0 || 1; return () => { v ^= v << 13; v >>>= 0; v ^= v >> 17; v ^= v << 5; v >>>= 0; return v / 4294967296; }; };
const pts = (list) => 'M' + list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z';

function boltPath(rnd, from, to, w0, w1, segs, amp = 1) {   // a flat comic bolt: a zigzag ribbon that narrows towards what it hits
  const line = Array.from({ length: segs + 1 }, (_, i) => {
    const k = i / segs, end = i === 0 || i === segs, swing = end ? 0 : (i % 2 ? 1 : -1) * (26 + rnd() * 70) * amp * (1 - k * .55);
    return [lerp(from[0], to[0], k) + swing, lerp(from[1], to[1], k) + (end ? 0 : (rnd() - .5) * 34 * amp)];
  });
  const side = (sgn) => line.map(([x, y], i) => [x + sgn * lerp(w0, w1, i / segs) / 2, y]);
  return { d: pts([...side(-1), ...side(1).reverse()]), line };
}
let boltKey = -1;
function drawBolts(t) {
  const [s0, s1] = TL.strike, fade = t > s1 ? clamp01(1 - (t - s1) / 320) : 1;
  if (t < s0 || fade <= 0) { boltKey = -1; boltLayer.replaceChildren(); return; }
  const n = Math.floor(t / 75);                    // a new bolt every few frames, the way hand-drawn lightning flickers
  if (n !== boltKey) {
    boltKey = n; const rnd = seeded(n);
    if (rnd() < .13 && t > s0 + 200) boltLayer.replaceChildren();
    else {
      const main = boltPath(rnd, [TIP[0] + (rnd() - .5) * 260, TIP[1] - 780], TIP, 30, 5, 7);
      const at = main.line[2 + Math.floor(rnd() * 2)], dir = rnd() < .5 ? -1 : 1;
      const branch = boltPath(rnd, at, [at[0] + dir * (90 + rnd() * 110), at[1] + 70 + rnd() * 90], 11, 1.5, 3, .5);
      boltLayer.replaceChildren(ns('path', { class: 'bolt', d: main.d }), ns('path', { class: 'bolt', d: branch.d }));
    }
  }
  boltLayer.style.opacity = fade;
}
const BEAMS = [[-14, 7, 0], [27, -5, 0], [163, 4, 60], [201, -6, 1550], [243, 4, 1720], [-42, -3, 1800]];   // angle (0 = right), drift per second, delay after the first hit
function drawBeams(t) {
  const s = t - TL.strike[0], out = clamp01(1 - (t - TL.strike[1]) / 450);
  if (s < 40 || out <= 0) { beamLayer.replaceChildren(); return; }
  const rnd = seeded(Math.floor(t / 75) + 991);
  beamLayer.replaceChildren(...BEAMS.filter(([, , d]) => s > d + 40).map(([a0, drift, d]) => {
    const grow = smooth(clamp01((s - d - 40) / 160)), a = ((a0 + (drift * (s - d)) / 1000) * Math.PI) / 180, len = 1900 * grow, w = (16 + rnd() * 30) * out;
    const ex = TIP[0] + Math.cos(a) * len, ey = TIP[1] + Math.sin(a) * len, px = (-Math.sin(a) * w) / 2, py = (Math.cos(a) * w) / 2;
    return ns('path', { class: 'beam', d: pts([TIP, [ex + px, ey + py], [ex - px, ey - py]]) });
  }));
}
function starPath(rnd, R, spikes) {
  const turn = rnd() * Math.PI;
  return pts(Array.from({ length: spikes * 2 }, (_, i) => {
    const a = turn + (i * Math.PI) / spikes, r = i % 2 ? R * .2 : R * (.6 + rnd() * .4);
    return [Math.cos(a) * r, Math.sin(a) * r];
  }));
}
function drawBurst(t) {
  const [s0, s1] = TL.strike, rnd = seeded(Math.floor(t / 60) + 5003);
  if (t < s0) { star.setAttribute('d', ''); halo.setAttribute('opacity', 0); return; }
  if (t < s1) {
    const pop = clamp01(1 - (t - s0) / 240);
    star.setAttribute('d', starPath(rnd, (40 + rnd() * 28) * (1 + pop), 12)); halo.setAttribute('r', 90 + rnd() * 30); halo.setAttribute('opacity', .9);
  } else {                                         // the charge stays in the wrench: a small star and a soft halo
    const k = smooth(clamp01((t - s1) / 600));
    star.setAttribute('d', starPath(seeded(7), lerp(56, 17, k), 8)); halo.setAttribute('r', lerp(100, 46, k)); halo.setAttribute('opacity', lerp(.9, .7, k));
  }
}
function drawArm(t) {
  const [r0, r1] = TL.raise, k = clamp01((t - r0) / (r1 - r0)), e = k < .5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
  let a = lerp(164, -5, e);
  const b = lerp(-14, 0, e) - 58 * Math.sin(Math.PI * k);
  if (t > r1) a = lerp(-5, 0, smooth(clamp01((t - r1) / 260)));
  if (t < r0) a += Math.sin(t / 420) * 1.6;       // a breath before the raise
  armU.setAttribute('transform', `rotate(${a.toFixed(2)} 472 414)`);
  armF.setAttribute('transform', `rotate(${b.toFixed(2)} 474 330)`);
}
function drawCam(t) {                             // a wide shot, a cut to a low close-up under the flash, then back out as the page opens
  const close = [1.34 + .05 * clamp01((t - TL.cut) / (TL.settle[0] - TL.cut)), -2.5, 452, 470];
  let s, r, cx, cy;
  if (t < TL.cut) [s, r, cx, cy] = [1 + .05 * smooth(clamp01(t / TL.cut)), 0, 430, 600];
  else if (t < TL.settle[0]) [s, r, cx, cy] = close;
  else { const k = smooth(clamp01((t - TL.settle[0]) / (TL.settle[1] - TL.settle[0]))); [s, r, cx, cy] = [lerp(close[0], FINAL_ZOOM, k), lerp(-2.5, 0, k), 452, 470]; }
  let dx = 0, dy = 0;
  const shake = clamp01(1 - (t - TL.strike[0]) / 420);
  if (t >= TL.strike[0] && shake > 0) { const rnd = seeded(Math.floor(t / 40) + 77); dx = (rnd() - .5) * 18 * shake; dy = (rnd() - .5) * 14 * shake; }
  cam.setAttribute('transform', `translate(${(cx + dx).toFixed(2)} ${(cy + dy).toFixed(2)}) rotate(${r.toFixed(3)}) scale(${s.toFixed(4)}) translate(${-cx} ${-cy})`);
}
function drawLight(t) {
  const [s0, s1] = TL.strike, f = TL.flash;
  flashEl.style.opacity = t < f ? 0 : t < f + 70 ? (t - f) / 70 : t < f + 170 ? 1 : clamp01(1 - (t - f - 170) / 430);
  let g = 0, rim = 0;
  if (t < f) g = [[380, 460, .24], [520, 565, .12], [1080, 1150, .2]].reduce((v, [a, b, o]) => (t >= a && t < b ? o : v), 0);   // far-off flickers in the clouds
  else if (t < s0) g = .5;
  else if (t < s1) { const rnd = seeded(Math.floor(t / 75) + 31); g = .35 + rnd() * .5; rim = .6 + rnd() * .4; }
  else { const k = clamp01((t - s1) / 600); g = lerp(.5, .2, k); rim = lerp(.7, .3, k); }
  skyglow.style.opacity = g.toFixed(3);
  rimShadow.setAttribute('flood-opacity', rim.toFixed(3));
  if (rim > 0) figureEl.setAttribute('filter', 'url(#rimFx)'); else figureEl.removeAttribute('filter');
  placeGlow();
}
function placeGlow() {                            // the sky lights up around the wrench, wherever the camera has put it
  const svg = $('hero'), m = cam.getScreenCTM(), box = frontArt.getBoundingClientRect();
  if (m && box.width) {
    const q = svg.createSVGPoint(); q.x = TIP[0]; q.y = TIP[1]; const sp = q.matrixTransform(m);
    skyglow.style.setProperty('--tx', `${(((sp.x - box.left) / box.width) * 100).toFixed(1)}%`);
    skyglow.style.setProperty('--ty', `${(((sp.y - box.top) / box.height) * 100).toFixed(1)}%`);
  }
}
function heroAt(t) { drawArm(t); drawCam(t); drawBeams(t); drawBolts(t); drawBurst(t); drawLight(t); }

const HERO = { raf: 0, t0: 0, intro: false, crackle: 0 };
function playHero(from = 0, intro = false) {
  cancelAnimationFrame(HERO.raf); clearTimeout(HERO.crackle);
  burst.classList.remove('idle'); skyglow.classList.remove('idle'); skyglow.getAnimations().forEach((a) => a.cancel());
  HERO.intro = intro; HERO.t0 = performance.now() - from;
  const tick = (now) => {
    const t = now - HERO.t0;
    heroAt(Math.min(t, TL.end));
    if (HERO.intro && t >= TL.settle[0]) { HERO.intro = false; front.classList.remove('intro'); }   // the page opens while the camera pulls back
    if (t < TL.end) HERO.raf = requestAnimationFrame(tick); else { restHero(); setTimeout(placeGlow, 900); }
  };
  HERO.raf = requestAnimationFrame(tick);
}
function restHero() {                             // the last frame, then nothing runs but the clouds, a glow and the odd crackle
  cancelAnimationFrame(HERO.raf); HERO.intro = false; front.classList.remove('intro');
  heroAt(TL.end); burst.classList.add('idle'); skyglow.style.opacity = ''; skyglow.classList.add('idle');
  scheduleCrackle();
}
const skipIntro = () => { if (HERO.intro) HERO.t0 = Math.min(HERO.t0, performance.now() - TL.settle[0]); };
function scheduleCrackle() {
  clearTimeout(HERO.crackle);
  if (reduced()) return;
  HERO.crackle = setTimeout(() => { if (frontOn && !busy && !document.hidden) crackle(); scheduleCrackle(); }, 4500 + Math.random() * 4500);
}
function crackle() {                              // a little arc leaps off the wrench now and then
  const seed = Math.floor(performance.now()), rnd = seeded(seed), len = 100 + rnd() * 110, a = -Math.PI / 2 + (rnd() - .5) * 1.6, t0 = performance.now();
  const from = [TIP[0] + Math.cos(a) * len, TIP[1] + Math.sin(a) * len];
  skyglow.animate([{ opacity: .45 }, { opacity: .2 }], { duration: 420, easing: 'ease-out' });
  const step = (now) => {
    const k = (now - t0) / 340;
    if (k >= 1 || !frontOn) { boltLayer.replaceChildren(); return; }
    const n = Math.floor(k * 6);
    boltLayer.style.opacity = 1;
    boltLayer.replaceChildren(...(n % 3 === 2 ? [] : [ns('path', { class: 'bolt', d: boltPath(seeded(seed + n), from, TIP, 9, 2, 4, .45).d })]));
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
front.addEventListener('click', (e) => {          // a click skips the intro; afterwards, clicking the picture strikes again
  if (HERO.intro) { skipIntro(); return; }
  if (frontArt.contains(e.target) && !reduced()) playHero(TL.replay);
});
front.addEventListener('touchstart', () => { if (HERO.intro) skipIntro(); }, { passive: true });
onward.addEventListener('click', () => { location.hash = 'sign'; });
$('tofront').addEventListener('click', () => { location.hash = ''; });
$('tostart').addEventListener('click', () => { location.hash = ''; });

(function fillFront() {                           // the front page's words come from the same entries as the letter pages
  const about = PROJECTS.k;
  $('frontLead').textContent = about.lead.replace(' Every letter is a project.', '').replace(', which is why this sign has stairs', '');
  const work = ORDER.filter((k) => k !== 'k' && PROJECTS[k].title !== 'Coming soon'), soon = ORDER.filter((k) => PROJECTS[k].title === 'Coming soon');
  const badge = (k) => Object.assign(document.createElement('span'), { className: 'f-badge', textContent: PROJECTS[k].letter, style: `--c:${PROJECTS[k].color}` });
  const row = (k) => {                            // a line on the front page that leads to a letter's page
    const li = document.createElement('li'), a = document.createElement('a'), text = document.createElement('span'), go = ns('svg', { class: 'f-go', viewBox: '0 0 30 12', 'aria-hidden': 'true' });
    a.href = `#${k}`; text.append(Object.assign(document.createElement('b'), { textContent: PROJECTS[k].front?.title ?? PROJECTS[k].title }), Object.assign(document.createElement('small'), { textContent: PROJECTS[k].front?.lead ?? PROJECTS[k].lead }));
    go.append(ns('path', { d: 'M1 6H28.5M23.5 1.5L28.5 6L23.5 10.5' })); a.append(badge(k), text, go); li.append(a); return li;
  };
  const rows = work.map(row);
  $('frontAbout').replaceChildren(row('k'));
  if (soon.length) {
    const li = document.createElement('li'), row = document.createElement('div'), marks = document.createElement('span');
    row.className = 'f-soon'; marks.append(...soon.map(badge)); marks.querySelectorAll('.f-badge').forEach((b) => b.setAttribute('aria-hidden', 'true'));
    row.append(marks, Object.assign(document.createElement('span'), { textContent: `${soon.map((k) => PROJECTS[k].letter).join(', ').replace(/, ([^,]*)$/, ' and $1')}: in the works` }));
    li.append(row); rows.push(li);
  }
  $('frontWork').replaceChildren(...rows);
  $('frontFacts').replaceChildren(...about.facts.filter(([dt]) => dt !== 'Approach').flatMap(([dt, dd]) => [Object.assign(document.createElement('dt'), { className: 'f-label', textContent: dt }), Object.assign(document.createElement('dd'), { textContent: dd })]).reduce((out, el, i, all) => {
    if (i % 2 === 0) { const d = document.createElement('div'); d.append(el, all[i + 1]); out.push(d); } return out;
  }, []));
})();

function showFront(on) {                          // which of the two is live for the keyboard and screen readers
  frontOn = on; front.classList.toggle('on', true); front.inert = !on; stage.inert = on; replayBtn.hidden = !on;
}
const replayBtn = $('replay');
replayBtn.addEventListener('click', () => {      // the whole intro again: the picture takes the screen, the strike, then the page opens
  if (!frontOn || busy || reduced()) return;
  front.scrollTop = 0; frontCopy.scrollTop = 0;
  front.classList.add('intro'); heroAt(0); playHero(0, true);
});
async function leaveFront(ms = TRAVEL) {          // the front page slides away to the left; the sign comes in from the right, starting up as it arrives
  busy = true; showFront(false); cancelAnimationFrame(HERO.raf); clearTimeout(HERO.crackle);
  const W = innerWidth;
  stage.style.visibility = '';
  logo.classList.add('lit');
  setLayout(root.dataset.layout, reduced() ? null : 0);
  if (!reduced()) {
    [front, stage].forEach((el) => { el.style.willChange = 'translate'; });
    await Promise.all([stepTo(front, [0, 0], [-W, 0], ms, 0), stepTo(stage, [W * .35, 0], [0, 0], ms, 0)]);
  }
  [front, stage].forEach((el) => { el.style.willChange = ''; el.getAnimations().forEach((a) => a.cancel()); });
  front.classList.remove('on'); boltLayer.replaceChildren();
  settle();
}
async function leaveFrontTo(key, ms = TRAVEL) {  // straight from the front page into a letter's page: the page is set up at rest
  busy = true; showFront(false); cancelAnimationFrame(HERO.raf); clearTimeout(HERO.crackle); hoverTag(null);   // (as a deep link would) and slides in,
  setLayout(root.dataset.layout);                 // so no home screen's start-up or zoom is half-way through underneath it. The home screen is
  stage.style.visibility = ''; fallMode = false;  // built at rest anyway, for when "Back to the sign" is pressed.
  logo.classList.add('lit', 'zooming'); stage.dataset.mode = 'zoom'; scene.style.visibility = 'hidden'; scene.classList.add('sunk');
  stage.style.setProperty('--fx', '50%'); stage.style.setProperty('--fy', '50%');
  const layers = [flood, stairs, project];
  layers.forEach((el) => { el.style.transition = 'none'; });
  flood.classList.add('on'); stairs.classList.add('on');
  paint(key); layoutStairs(key); applyBox(camera(key, 1)); current = key; setOpen(true);
  void project.offsetWidth; layers.forEach((el) => { el.style.transition = ''; });
  if (!reduced()) {
    const W = innerWidth, moving = [front, stage, project];
    moving.forEach((el) => { el.style.willChange = 'translate'; });
    await Promise.all([stepTo(front, [0, 0], [-W, 0], ms, 0), stepTo(stage, [W * .35, 0], [0, 0], ms, 0), stepTo(project, [W * .35, 0], [0, 0], ms, 0)]);
    moving.forEach((el) => { el.style.willChange = ''; el.getAnimations().forEach((a) => a.cancel()); });
  }
  front.classList.remove('on'); boltLayer.replaceChildren();
  settle();
}
async function enterFrontFromPage(ms = TRAVEL) { // a letter's page straight back to the start page: the front page slides in over it,
  busy = true; showFront(true); restHero();        // then the sign is put back to its resting home screen out of sight
  if (!reduced()) {
    const W = innerWidth, moving = [front, stage, project];
    moving.forEach((el) => { el.style.willChange = 'translate'; });
    await Promise.all([stepTo(front, [-W, 0], [0, 0], ms, 0), stepTo(stage, [0, 0], [W * .35, 0], ms, 0), stepTo(project, [0, 0], [W * .35, 0], ms, 0)]);
    moving.forEach((el) => { el.style.willChange = ''; el.getAnimations().forEach((a) => a.cancel()); });
  }
  stage.style.visibility = 'hidden';
  const layers = [flood, stairs, project];
  layers.forEach((el) => { el.style.transition = 'none'; });
  stairs.getAnimations({ subtree: true }).forEach((a) => a.cancel()); stairs.style.removeProperty('clip-path');
  setOpen(false); flood.classList.remove('on'); stairs.classList.remove('on');
  stage.dataset.mode = 'home'; stage.classList.remove('returning'); logo.classList.remove('zooming');
  letters.forEach((l) => l.classList.remove('is-active'));
  current = null; fallMode = false; Object.keys(puppetCache).forEach((k) => delete puppetCache[k]);
  setLayout(root.dataset.layout); scene.style.visibility = ''; applyBox(homeBox());
  void project.offsetWidth; layers.forEach((el) => { el.style.transition = ''; });
  document.title = 'kldr2';
  settle();
}
async function enterFront() {                     // and back: the front page slides in over the sign
  busy = true; showFront(true); restHero();
  const W = innerWidth;
  if (!reduced()) {
    [front, stage].forEach((el) => { el.style.willChange = 'translate'; });
    await Promise.all([stepTo(front, [-W, 0], [0, 0], TRAVEL, 0), stepTo(stage, [0, 0], [W * .35, 0], TRAVEL, 0)]);
  }
  [front, stage].forEach((el) => { el.style.willChange = ''; el.getAnimations().forEach((a) => a.cancel()); });
  stage.style.visibility = 'hidden'; document.title = 'kldr2';
  settle();
}

(function init() {
  applyBox(homeBox());
  let layout = null; try { layout = localStorage.getItem('kldr2-layout'); } catch (e) { /* storage unavailable */ }
  setLayout(HOMES.includes(layout) ? layout : 'puppet');
  const key = location.hash.slice(1);
  if (key in PROJECTS) {                    // deep link: land directly inside the letter
    logo.classList.add('lit', 'zooming'); stage.dataset.mode = 'zoom'; scene.style.visibility = 'hidden'; scene.classList.add('sunk');
    [flood, stairs].forEach((el) => { el.style.transition = 'none'; el.classList.add('on'); });
    paint(key); layoutStairs(key); applyBox(camera(key, 1)); current = key; setOpen(true);
    requestAnimationFrame(() => [flood, stairs].forEach((el) => { el.style.transition = ''; }));
  } else setTimeout(() => logo.classList.add('lit'), 3400);   // after the ignition sequence
  if (!location.hash.slice(1)) {            // no address: the front page, with its intro
    showFront(true); stage.style.visibility = 'hidden';
    if (reduced()) restHero();
    else {                                  // the picture starts full-screen: it must not grow into place over the page underneath
      frontArt.style.transition = 'none'; front.classList.add('intro');
      void frontArt.offsetWidth; frontArt.style.transition = '';
      heroAt(0); playHero(0, true);
    }
  } else { front.inert = true; heroAt(TL.end); }
})();

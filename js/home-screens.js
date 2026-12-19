/* ==========================================================================
   Home layouts built on the cutout idea: a puppet show (paper-cut sky, cardboard letters hanging from yarn) and
   a stairs home (the project pages' staircase with the letters standing on its steps).
   ========================================================================== */
const scene = $('scene'), puppetCache = {};
let sceneAge = 0;                                // seconds a screen's looping motion has already run when it is built, so travel previews and real screens match
const LOBES = [[18, 36, 15], [36, 27, 19], [58, 25, 21], [78, 34, 16], [50, 38, 17]];   // cloud circles: cx, cy, r in a 100 x 56 box
const CLOUDS = [[2, 14, 24, 70, .1], [40, 22, 18, 90, .5], [66, 12, 26, 80, .8], [18, 40, 20, 100, .3], [58, 48, 24, 85, .6], [84, 36, 18, 95, .2]];   // x vw, top %, width vw, seconds, phase
const WAVES = [{ k: 1.25, depth: .15, fill: '#4a8fd0', roll: 30, dur: 5.2 }, { k: 1, depth: .095, fill: '#2f6cb0', roll: 21, dur: 4.4 }, { k: .8, depth: .045, fill: '#1f4c8a', roll: 14, dur: 3.7 }];
const puppetRect = (key) => (puppetCache[key] ||= scene.querySelector(`[data-key="${key}"] .paint`).getBoundingClientRect());

function cloud() {                               // a cardboard cutout: corrugated board, cream paper edge, white paint, speckle
  const svg = ns('svg', { viewBox: '-8 -8 116 72' });
  const shapes = () => [...LOBES.map(([cx, cy, r]) => ns('circle', { cx, cy, r })), ns('rect', { x: 6, y: 34, width: 88, height: 18, rx: 9 })];
  const layer = (style, filter) => { const g = ns('g', { style }); if (filter) g.setAttribute('filter', `url(#${filter})`); g.append(...shapes()); return g; };
  svg.append(layer('fill:url(#corrugation);stroke:#a8743b;stroke-width:12;stroke-linejoin:round', 'roughSoft'), layer('fill:#fbf7ee;stroke:#fbf7ee;stroke-width:5', 'roughSoft'),
             layer('fill:#fff'), ns('rect', { x: 10, y: 44, width: 80, height: 8, rx: 4, fill: '#e3f0fa' }), layer('fill:#000;opacity:.35;mix-blend-mode:multiply', 'grain'));
  return svg;
}
function sun() {
  const svg = ns('svg', { class: 'sun', viewBox: '-50 -50 100 100' });
  svg.style.animationDelay = `${-sceneAge}s`;
  for (let i = 0; i < 14; i++) svg.append(ns('polygon', { points: '-6,-30 0,-48 6,-30', fill: '#ffd23f', stroke: '#e39a12', 'stroke-width': 1.6, 'stroke-linejoin': 'round', transform: `rotate(${(i * 360) / 14})` }));
  svg.append(ns('circle', { r: 28, fill: '#ffe066', stroke: '#e39a12', 'stroke-width': 1.8 }), ns('circle', { r: 20, fill: '#fff09a', opacity: .7 }));
  return svg;
}
function wave({ k, depth, fill, roll, dur }, W, H, i) {   // cardboard swells: a long gentle rise and a steeper face, repeating
  const P = Math.max(170, W * .17) * k, A = Math.max(16, H * .028) * k, pad = 24, w = W + 2 * P, h = pad + A + H * depth + 60, n = Math.ceil(w / P) + 1;
  const crest = (dy) => `M0 ${pad + A + dy}` + `c${.3 * P} 0 ${.25 * P} ${-A} ${.62 * P} ${-A}c${.1 * P} 0 ${.15 * P} ${A} ${.38 * P} ${A}`.repeat(n);
  const d = `${crest(0)}V${h}H0Z`, svg = ns('svg', { class: 'wave', width: w, height: h, viewBox: `0 0 ${w} ${h}` });
  svg.style.cssText = `--z:${2 * i + 1};--period:${P}px;--roll:${roll}s;--dur:${dur}s;z-index:${2 * i + 1};animation-delay:${-i * 3.1 - sceneAge}s,${-i * 1.3 - sceneAge}s`;
  svg.append(ns('path', { class: 'board', d }), ns('path', { d, fill }), ns('path', { class: 'grain', d }),
             ns('path', { d: crest(A * .5), fill: 'none', stroke: 'rgb(255 255 255 / .38)', 'stroke-width': 3 }),
             ns('path', { d: crest(A * 1.05), fill: 'none', stroke: 'rgb(255 255 255 / .2)', 'stroke-width': 3 }));
  return svg;
}
function penguin() {                            // a cardboard penguin, nose up, painted on board like the clouds
  const svg = ns('svg', { viewBox: '-14 -6 128 162' });
  const outline = () => [
    ns('path', { d: 'M50 6C68 6 76 22 76 40C76 52 82 64 86 82C92 108 84 132 64 140H36C16 132 8 108 14 82C18 64 24 52 24 40C24 22 32 6 50 6Z' }),
    ns('path', { d: 'M23 62C9 72 2 92 4 106C14 98 21 87 27 78Z' }), ns('path', { d: 'M77 62C91 72 98 92 96 106C86 98 79 87 73 78Z' }),
    ns('path', { d: 'M31 134C27 141 24 146 21 149H45L43 134Z' }), ns('path', { d: 'M69 134C73 141 76 146 79 149H55L57 134Z' }),
  ];
  const layer = (style, filter) => { const g = ns('g', { style }); if (filter) g.setAttribute('filter', `url(#${filter})`); g.append(...outline()); return g; };
  const paint = ns('g', { style: 'stroke:rgb(0 0 0 / .25);stroke-width:1.2' });
  paint.innerHTML = '<path fill="#1d2433" d="M50 6C68 6 76 22 76 40C76 52 82 64 86 82C92 108 84 132 64 140H36C16 132 8 108 14 82C18 64 24 52 24 40C24 22 32 6 50 6Z"/>'
    + '<path fill="#1d2433" d="M23 62C9 72 2 92 4 106C14 98 21 87 27 78ZM77 62C91 72 98 92 96 106C86 98 79 87 73 78Z"/>'
    + '<path fill="#fbf7ee" d="M50 30C62 30 68 44 68 58C72 74 76 96 72 116C68 130 60 136 50 136C40 136 32 130 28 116C24 96 28 74 32 58C32 44 38 30 50 30Z"/>'
    + '<path fill="#f39a2b" d="M31 134C27 141 24 146 21 149H45L43 134ZM69 134C73 141 76 146 79 149H55L57 134Z"/>'
    + '<circle cx="41" cy="23" r="5" fill="#fff"/><circle cx="59" cy="23" r="5" fill="#fff"/><circle cx="42" cy="24" r="2.4" fill="#111"/><circle cx="60" cy="24" r="2.4" fill="#111"/>'
    + '<path fill="#f39a2b" d="M43 31H57L50 42Z"/><circle cx="34" cy="36" r="4" fill="#ff8fa6" opacity=".55" stroke="none"/><circle cx="66" cy="36" r="4" fill="#ff8fa6" opacity=".55" stroke="none"/>';
  svg.append(layer('fill:url(#corrugation);stroke:#a8743b;stroke-width:12;stroke-linejoin:round', 'roughSoft'), layer('fill:#fbf7ee;stroke:#fbf7ee;stroke-width:5;stroke-linejoin:round', 'roughSoft'),
             paint, layer('fill:#000;opacity:.3;mix-blend-mode:multiply', 'grain'));
  return svg;
}
function splashCut() {                           // a cardboard splash: a crown of water cut from board, with two loose drops
  const svg = ns('svg', { viewBox: '-12 -14 124 100' });
  const outline = () => [ns('path', { d: 'M6 80C12 64 4 50 12 34C18 48 24 54 28 60C25 40 30 20 41 6C46 24 48 40 48 56C54 40 61 28 72 18C70 36 66 50 67 62C73 54 81 50 92 48C86 58 84 66 86 80Z' }),
    ns('circle', { cx: 22, cy: 14, r: 6 }), ns('circle', { cx: 86, cy: 22, r: 5 })];
  const layer = (style, filter) => { const g = ns('g', { style }); if (filter) g.setAttribute('filter', `url(#${filter})`); g.append(...outline()); return g; };
  const shine = ns('path', { d: 'M18 72C20 62 17 54 18 46M40 70C38 52 41 36 45 24M66 70C65 60 67 52 70 44', fill: 'none', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: .8 });
  svg.append(layer('fill:url(#corrugation);stroke:#a8743b;stroke-width:11;stroke-linejoin:round', 'roughSoft'), layer('fill:#fbf7ee;stroke:#fbf7ee;stroke-width:5;stroke-linejoin:round', 'roughSoft'),
             layer('fill:#cfe8fb;stroke:rgb(0 0 0 / .2);stroke-width:1.2'), shine, layer('fill:#000;opacity:.3;mix-blend-mode:multiply', 'grain'));
  return svg;
}
const waterOf = (i, H) => {                       // how high a wave's lowest troughs reach, measured up from the bottom of the screen, and its swell height
  const wv = WAVES[i], A = Math.max(16, H * .028) * wv.k, h = 24 + A + H * wv.depth + 60;
  return [h - 30 - 24 - A - 16, A];
};
function penguinJump(W, H, from, to, at, later) {  // a penguin leaps out from behind one wave, arcs over it and dives into the gap behind the other
  const [w0, A0] = waterOf(from, H), [w1, A1] = waterOf(to, H), depth = (i) => 1 + (i - 1) * .12;   // nearer waves, slightly bigger penguin
  const ph = Math.max(64, Math.min(112, H * .13)), pw = (ph * 128) / 162, X = Math.min(W * .32, Math.max(ph * 2.2, Math.min(W * .2, 260))), x = Math.min(W * at, W - pw * 1.2 - X - 26);
  const delay = `${3.2 + later - sceneAge}s`, rise = ph + 22 + Math.max(70, H * .15), b0 = w0 - ph * depth(from) - 38, b1 = w1 - ph * depth(to) - 38;   // deep enough that no foot pokes over the wave while it waits
  const outer = document.createElement('div'), lift = document.createElement('div'), turn = document.createElement('div');
  outer.className = 'penguin'; lift.className = 'penguin-lift'; turn.className = 'penguin-turn';
  outer.style.cssText = `--z:${2 * from};left:${x}px;bottom:${b0}px;width:${pw}px;height:${ph}px;--jx:${X}px;--jy:${-rise}px;--jend:${b0 - b1}px;--z0:${2 * from};--z1:${2 * to};--s0:${depth(from)};--s1:${depth(to)};animation-delay:${delay}`;
  lift.style.animationDelay = delay; turn.style.animationDelay = delay;
  turn.append(penguin()); lift.append(turn); outer.append(lift);
  const splash = (cx, i, water, A, cls) => {      // pops up from behind the wave in front of that gap, like a prop on a stage
    const sw = ph * 1.05, sh = sw * .8, el = document.createElement('div');
    el.className = `splash ${cls}`; el.style.cssText = `--z:${2 * i};left:${cx}px;bottom:${water + A * .5}px;--sw:${sw}px;--hide:${sh + A + 26}px;z-index:${2 * i};animation-delay:${delay}`;
    el.append(splashCut());
    return el;
  };
  return [outer, [splash(x + pw * .5, from, w0, A0, 'out'), splash(x + pw * .5 + X, to, w1, A1, 'in')]];
}
function hookOf(src, b) {                        // where the yarn ties on: the top-most solid part of the letter
  if (!src.isPointInFill) return [b.x + b.width / 2, b.y];
  for (let y = b.y + 1; y < b.y + b.height; y += 1.5) {
    const xs = [];
    for (let x = b.x; x <= b.x + b.width; x += 1.5) if (src.isPointInFill(new DOMPoint(x, y))) xs.push(x);
    if (xs.length) { const end = xs.findIndex((x, j) => xs[j + 1] - x > 2); return [(xs[0] + xs[end < 0 ? xs.length - 1 : end]) / 2, y + 3]; }
  }
  return [b.x + b.width / 2, b.y];
}

function letterButton(key, h, pad, board) {      // a clickable letter: a cardboard cutout (board) or a flat painted letter
  const p = PROJECTS[key], src = art(key), b = src.getBBox(), d = src.getAttribute('d'), vw = b.width + 2 * pad, vh = b.height + 2 * pad;
  const btn = document.createElement('button'), face = ns('svg', { viewBox: `${b.x - pad} ${b.y - pad} ${vw} ${vh}` });
  btn.className = 'cutout'; btn.type = 'button';
  btn.setAttribute('aria-label', `Open ${p.title === 'Coming soon' ? 'letter ' + p.letter : p.title}`);
  if (board) face.append(ns('path', { class: 'board', d }), ns('path', { class: 'paper', d }));
  face.append(ns('path', { class: 'paint', d, fill: p.color }));
  if (board) face.append(ns('path', { class: 'grain', d }));
  btn.append(face);
  ['pointerenter', 'focus'].forEach((t) => btn.addEventListener(t, () => hoverTag(key)));
  ['pointerleave', 'blur'].forEach((t) => btn.addEventListener(t, () => hoverTag(null)));
  btn.addEventListener('click', () => { hoverTag(null); location.hash = key; });
  return { btn, b, src, vw, vh, w: (h * vw) / vh };
}

function buildScene(target = scene) {                          // puppet show
  const W = innerWidth, H = innerHeight, pad = 18;
  Object.keys(puppetCache).forEach((k) => delete puppetCache[k]);
  const clouds = CLOUDS.map(([x, top, w, dur, phase]) => {
    const c = document.createElement('i');
    c.className = 'cloud'; c.style.cssText = `--x:${x}vw;top:${top}%;--w:${w}vw;--dur:${dur}s;animation-delay:${-phase * dur - sceneAge}s`;
    c.append(cloud(), Object.assign(document.createElement('span'), { className: 'stick' }));        // held up from below, like a puppet-show prop
    return c;
  });
  const defs = ns('svg', { width: 0, height: 0, 'aria-hidden': 'true' });          // corrugated board, rough cut edge, speckle, fuzzy yarn
  defs.innerHTML = '<defs><pattern id="corrugation" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="7" height="7" fill="#c99a62"/><rect width="3" height="7" fill="#b98853"/></pattern><filter id="rough"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="6"/></filter><filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 1.6 -.55" result="speck"/><feComposite in="speck" in2="SourceAlpha" operator="in"/></filter><filter id="roughSoft"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/></filter><filter id="fuzz"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="1" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter></defs>';
  const h = Math.min(H * .3, W * .235, 290), base = H * .12;                         // sized by the screen, spaced like the first design
  const step = Math.max(.12 * h, Math.min(.32 * h, (H * .78 - h - base) / 4));      // each one hangs lower than the last
  const puppets = ORDER.map((key, i) => {
    const { btn, b, src, vw, vh, w } = letterButton(key, h, pad, true), [hx, hy] = hookOf(src, b);
    const fx = (hx - (b.x - pad)) / vw, x = W * (.12 + i * .19), li = document.createElement('li'), yarn = document.createElement('div');
    li.className = 'puppet'; li.dataset.key = key;
    li.style.cssText = `left:${x - fx * w}px;width:${w}px;--i:${i};--hook:${fx * 100}%;--drop:${base + step * i}px;--lift:${((hy - (b.y - pad)) / vh) * h}px;--dur:${3.4 + i * .5}s;--ph:${-i * 1.1 - sceneAge}s`;
    yarn.className = 'strings';
    li.append(yarn, btn);
    return li;
  });
  const waves = WAVES.map((wv, i) => wave(wv, W, H, i));
  const [left, leftSplash] = penguinJump(W, H, 1, 2, .2, 0), [right, rightSplash] = penguinJump(W, H, 2, 1, .63, 5);   // under K and L, back gap to front gap; under R and 2, 5 s later, front to back
  target.replaceChildren(sun(), ...clouds, defs, ...puppets, ...waves, left, right, ...leftSplash, ...rightSplash);   // stacking comes from z-index: wave i is 2i + 1, the gap behind it 2i
}

/* Stairs home: the page staircase at a larger size so a letter can stand on every step. Opening a letter shrinks that
   very staircase into the project page's one, so the stairs carry over instead of being covered. */
const STAIR_HOME = { fill: '#1d140d', stroke: '#7a5a38', glow: 'none' };
const tintOf = (c) => `color-mix(in srgb, #120d0c 15%, ${c})`;
function stairHome() {
  const W = innerWidth, H = innerHeight, [r, s] = stairGrid(W, H), k = Math.min(1.7, W / (5 * r)), x0 = (W - 5 * r * k) / 2, y0 = H * .33;
  return { k, r: r * k, s: s * k, x0, y0, hl: Math.min(H * .2, r * k * .95), ox: -x0, oy: -y0 };
}
function cobweb() {
  const svg = ns('svg', { class: 'web', viewBox: '0 0 150 150' }), pt = (a, r) => [r * Math.cos(a), r * Math.sin(a)].map((v) => v.toFixed(1));
  const spokes = [0, 1, 2, 3, 4].map((i) => .06 + (i * (Math.PI / 2 - .12)) / 4), stroke = 'rgb(235 225 205 / .4)';
  spokes.forEach((a) => svg.append(ns('path', { d: `M0 0L${pt(a, 145).join(' ')}`, stroke, fill: 'none' })));
  [38, 72, 106, 140].forEach((r) => svg.append(ns('path', { fill: 'none', stroke, d: `M${pt(spokes[0], r).join(' ')}` + spokes.slice(1).map((a, i) => `Q${pt((a + spokes[i]) / 2, r * .84).join(' ')} ${pt(a, r).join(' ')}`).join('') })));
  return svg;
}
function buildStairHome(target = scene) {                      // an old basement: brick, pipes, a cobweb, dust, and the staircase with a letter on each step
  const W = innerWidth, H = innerHeight, hm = stairHome(), svg = ns('svg', { class: 'homestairs' });
  Object.keys(puppetCache).forEach((k) => delete puppetCache[k]);
  drawStair(svg, hm.ox, hm.oy, hm.r, hm.s, hm.ox - hm.r, hm.ox + W + hm.r, H + 400);
  const make = (tag, cls, css) => { const el = document.createElement(tag); el.className = cls; el.style.cssText = css; return el; };
  const fogs = [[8, 14], [58, 19]].map(([y, d]) => make('div', 'fog', `--y:${y}%;--dur:${d}s;animation-delay:${-sceneAge}s`));
  const pipes = [5, 9.5].map((y) => make('div', 'pipe', `--y:${y}%`));
  const motes = Array.from({ length: 18 }, (_, i) => make('i', 'mote', `--x:${(i * 37) % 100}%;--y:${(i * 53 + 11) % 100}%;--d:${6 + (i % 5) * 2}s;animation-delay:${-i * .9 - sceneAge}s`));
  const letters = ORDER.map((key, i) => {
    const { btn, w } = letterButton(key, hm.hl, 8, false), li = document.createElement('li');
    li.className = 'standing'; li.dataset.key = key;
    li.style.cssText = `left:${hm.x0 + (i + .5) * hm.r - w / 2}px;top:${hm.y0 + i * hm.s - hm.hl}px;width:${w}px`;
    li.append(btn);
    return li;
  });
  target.replaceChildren(fogs[0], ...pipes, cobweb(), svg, fogs[1], ...motes, ...letters);
}
/* The page's staircase drawn wide enough to also cover the home view, and the transform that makes it look like the home one. */
const homeTransform = (key) => { const hm = stairHome(), [ox, oy] = windowOf(key); return `translate(${hm.k * ox - hm.ox}px, ${hm.k * oy - hm.oy}px) scale(${hm.k})`; };
function drawMorphStair(key) {
  const W = innerWidth, H = innerHeight, [r, s] = stairGrid(W, H), [ox, oy] = windowOf(key), hm = stairHome();
  const g = drawStair(stairs, ox, oy, r, s, Math.min(ox - r, hm.ox / hm.k - r), Math.max(ox + W + r, (hm.ox + W) / hm.k + r), 6 * H);
  g.style.cssText = '--sx:0px;--sy:0px';
  stairs.style.transition = 'none'; g.style.transition = 'none'; stairs.style.clipPath = 'none';   // visible at once, exactly over the home stairs
  stairs.classList.add('on'); void stairs.getBoundingClientRect();
  stairs.style.transition = ''; g.style.transition = '';
  return g;
}
function morphStair(key, toPage, ms) {
  const g = drawMorphStair(key), page = { fill: tintOf(PROJECTS[key].color), stroke: '#120d0c' }, home = { fill: STAIR_HOME.fill, stroke: STAIR_HOME.stroke };
  const frames = (a, b) => (toPage ? [a, b] : [b, a]), opts = { duration: ms, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' };
  stairs.animate(frames({ transform: homeTransform(key), filter: STAIR_HOME.glow }, { transform: 'none', filter: 'none' }), opts);
  g.firstElementChild.animate(frames(home, page), opts);
}
const stairsToPage = (key, ms) => { scene.querySelector('.homestairs').style.visibility = 'hidden'; morphStair(key, true, ms); };
const stairsToHome = (key, ms) => morphStair(key, false, ms);
function endStairsMorph() {                      // back on the stairs home: the home staircase takes over again
  stairs.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  stairs.style.transition = 'none'; stairs.classList.remove('on'); void stairs.getBoundingClientRect();
  stairs.style.transition = ''; stairs.style.removeProperty('clip-path');
  const hs = scene.querySelector('.homestairs'); if (hs) hs.style.visibility = '';
}
const buildHome = () => (root.dataset.layout === 'stairs' ? buildStairHome() : buildScene());
/* The basement light: dark until the chain is pulled (the bulb catches like an old one). Then a spotlight leaves the
   bulb, passes through the pointer and carries on past it, and follows the mouse. The bulb itself never moves. */
const touch = matchMedia('(hover: none)').matches;
const chalk = { el: null, charge: .85, t: 0, sig: '' };   // how much light the chalk has soaked up
const light = { mx: innerWidth * .5, my: innerHeight * .45, x: innerWidth * .5, y: innerHeight * .45, raf: 0, on: false, since: 0, from: 0, power: 0, sig: '' };
const lamp = $('lamp'), chain = $('chain'), shade = $('shade'), shadeCtx = shade.getContext('2d'), hintEl = stage.querySelector('.hint');
const POWER_ON = [[0, 0], [.08, .6], [.12, .03], [.2, .8], [.26, .1], [.4, .9], [.48, .4], [.6, 1], [1, 1]];
const bulbPos = () => [innerWidth / 2, Math.max(60, Math.min(140, innerHeight * .14)) + 36];
function updateHint() {
  const basement = root.dataset.layout === 'stairs';
  hintEl.textContent = basement ? (root.dataset.light === 'on' ? 'Aim the light, click a letter, or scroll up' : 'Pull the chain') : 'Click a letter to open a project, or scroll to explore';
}
function setLight(on) {
  light.on = on; light.since = performance.now(); light.from = light.power; light.sig = '';
  root.dataset.light = on ? 'on' : 'off'; chain.setAttribute('aria-pressed', String(on));
  scene.inert = root.dataset.layout === 'stairs' && !on;      // nothing in the dark can be pressed
  updateHint();
}
function powerAt(now) {
  if (reduced()) return light.on ? 1 : 0;
  const t = (now - light.since) / 1300;
  if (!light.on) return Math.max(0, light.from * (1 - (now - light.since) / 300));
  if (t >= 1) return 1 - .22 * Math.max(0, Math.sin(now / 1900 + Math.sin(now / 770) * 2)) ** 24;   // now and then it dips
  let n = 1; while (POWER_ON[n][0] < t) n++;
  const [t0, p0] = POWER_ON[n - 1], [t1, p1] = POWER_ON[n];
  return p0 + ((p1 - p0) * (t - t0)) / (t1 - t0);
}
function paintShade(p, bx, by) {
  const s = .5, w = Math.round(innerWidth * s), h = Math.round(innerHeight * s), ctx = shadeCtx, W = innerWidth, H = innerHeight;   // half resolution: the light is soft anyway
  if (shade.width !== w || shade.height !== h) { shade.width = w; shade.height = h; }
  ctx.setTransform(s, 0, 0, s, 0, 0); ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H); ctx.fillStyle = 'rgba(2,3,5,.985)'; ctx.fillRect(0, 0, W, H);
  if (p < .01) return;
  const dx = light.x - bx, dy = light.y - by, d = Math.max(90, Math.hypot(dx, dy)), aim = Math.atan2(dy, dx), far = Math.max(W, H);
  const L = Math.min(d * 1.9 + 140, 2.2 * far), half = ((touch ? 20 : 12) * Math.PI) / 180, pool = Math.max(95, Math.min(230, d * Math.tan(half) * 1.5));
  const cast = (rgb, k) => {                                  // the same light shapes, cut out of the dark (black) and then tinted (amber)
    const disc = (cx, cy, r, a) => {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, `rgba(${rgb},${a * k})`); g.addColorStop(.6, `rgba(${rgb},${a * k * .8})`); g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    };
    disc(bx, by, far * .28, .38);                              // the room around the bulb
    for (let i = 0; i < 7; i++) {                              // the beam: layered wedges, the widest and faintest outermost, strong past the pointer
      const ang = half * (.35 + i * .17), g = ctx.createRadialGradient(bx, by, 0, bx, by, L);
      g.addColorStop(0, `rgba(${rgb},${.3 * k})`); g.addColorStop(.62, `rgba(${rgb},${.28 * k})`); g.addColorStop(1, `rgba(${rgb},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(aim - ang) * L, by + Math.sin(aim - ang) * L); ctx.lineTo(bx + Math.cos(aim + ang) * L, by + Math.sin(aim + ang) * L); ctx.fill();
    }
    disc(light.x, light.y, pool, .9);                          // where the spotlight lands
  };
  ctx.globalCompositeOperation = 'destination-out'; cast('0,0,0', p);
  ctx.globalCompositeOperation = 'source-over'; cast('255,170,80', p * .16);
}
function lightLoop(now) {
  light.raf = 0;
  if (root.dataset.layout !== 'stairs' || stage.dataset.mode !== 'home') return;   // only while the stairs home is showing
  const [bx, by] = bulbPos(), ease = reduced() ? 1 : .14;
  light.x += (light.mx - light.x) * ease; light.y += (light.my - light.y) * ease;
  light.power = powerAt(now); lamp.style.setProperty('--power', light.power.toFixed(3));
  glowChalk(now, light.power);
  const sig = [Math.round(light.x), Math.round(light.y), Math.round(light.power * 100), innerWidth, innerHeight].join();
  if (sig !== light.sig) { light.sig = sig; paintShade(light.power, bx, by); }
  light.raf = requestAnimationFrame(lightLoop);
}
function glowChalk(now, power) {                  // charges while the bulb is on, then glows in the dark and slowly gives it back
  const el = chalk.el ??= $('chalk'), dt = Math.min(200, chalk.t ? now - chalk.t : 0); chalk.t = now;
  if (power > .5) chalk.charge = Math.min(1, chalk.charge + (dt / 2500) * power);
  else chalk.charge = .28 + (chalk.charge - .28) * Math.exp(-dt / 22000);   // never quite out, so the way to the chain can always be found
  const glow = chalk.charge * (1 - power) * (reduced() ? 1 : .94 + .06 * Math.sin(now / 900));   // a faint breathing
  const k = glow / Math.max(.001, glow + power * .7), mix = (a, b) => Math.round(a + (b - a) * k);
  const ink = `rgb(${mix(226, 165)} ${mix(222, 255)} ${mix(210, 200)})`, show = Math.max(glow, power * .5).toFixed(3);
  const sig = `${glow.toFixed(3)}|${show}|${ink}`;
  if (sig === chalk.sig) return;
  chalk.sig = sig; el.style.setProperty('--glow', glow.toFixed(3)); el.style.setProperty('--chalk-show', show); el.style.setProperty('--chalk-ink', ink);
}
const ensureLight = () => { if (!light.raf) light.raf = requestAnimationFrame(lightLoop); };
['pointermove', 'pointerdown'].forEach((t) => addEventListener(t, (e) => { light.mx = e.clientX; light.my = e.clientY; }));
chain.addEventListener('click', () => {
  chain.classList.add('pulled'); setTimeout(() => chain.classList.remove('pulled'), 450);
  setLight(!light.on);
});

/* The three home screens are stacked: the sky on top, the neon sign in the middle, the basement underneath. */
const HOMES = ['puppet', 'neon', 'stairs'];
const HOME_NAMES = { puppet: 'Sky', neon: 'Neon sign', stairs: 'Basement' };
const BACKDROP = { puppet: 'linear-gradient(#58b2ec, #dff1ff)', neon: '#120d0c', stairs: '#0d0907' };   // what slides in underneath while you travel
const hops = $('hops'), ARROW = { up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7' };
function renderHops(mode) {                      // an arrow for each neighbour: the sky only has down, the basement only up, the neon sign both
  const i = HOMES.indexOf(mode);
  hops.replaceChildren(...[['up', i - 1], ['down', i + 1]].filter(([, to]) => HOMES[to]).map(([dir, to]) => {
    const btn = document.createElement('button'), icon = ns('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }), name = document.createElement('span');
    btn.className = `hop ${dir}`; btn.type = 'button'; btn.setAttribute('aria-label', `Go ${dir} to the ${HOME_NAMES[HOMES[to]]}`);
    icon.append(ns('path', { d: ARROW[dir] })); name.textContent = HOME_NAMES[HOMES[to]];
    btn.append(icon, name);
    btn.addEventListener('click', () => goHome(HOMES[to]));
    return btn;
  }));
}
function setLayout(mode, age = null) {           // age: seconds since a travel began, so the new screen's start-up carries on mid-way instead of restarting
  logo.classList.add('snap');                    // the sign's letters must not fade while the screen changes under them
  letters.forEach((l) => l.classList.remove('hot'));
  root.dataset.layout = mode;
  scene.className = mode === 'stairs' ? 'scene stairhome' : 'scene';
  if (age === null) scene.style.removeProperty('--lag'); else scene.style.setProperty('--lag', `${SKY_LAG - age}s`);
  sceneAge = age ?? 0;
  if (mode === 'neon') { scene.replaceChildren(); applyBox(homeBox()); } else buildHome();
  sceneAge = 0;
  setLight(root.dataset.light === 'on');
  renderHops(mode);
  if (mode === 'stairs') ensureLight();
  void logo.getBoundingClientRect(); logo.classList.remove('snap');
  if (mode === 'neon' && age !== null) neonIntro({ wall: stage.querySelector('.wall'), rim: logo.querySelector('.rim'), tubes: letters }, age * 1000);
}
const preview = $('preview');
const SKY_LAG = .8;                              // seconds before the sky's cutouts start to fall, counted from the start of the slide
const IGNITE = [0, .06, .1, .18, .24, .32, .38, .54, 1].map((offset, i) => ({ offset, opacity: [0, .9, .08, 1, .2, .85, .12, 1, 1][i] }));   // the neon tubes catching
function neonIntro({ wall, rim, tubes }, elapsed = 0) {   // the sign's start-up: the wall, then the outline, then each tube catching in turn; elapsed lets the real sign carry on mid-way
  wall.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 300 - elapsed, fill: 'backwards' });
  rim?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, delay: 550 - elapsed, fill: 'backwards' });
  tubes.forEach((el, i) => el.animate(IGNITE, { duration: 900, delay: 1000 + i * 170 - elapsed, fill: 'backwards' }));
}
function buildPreview(mode) {                    // the screen you travel to, with its start-up already running inside the slide
  preview.className = mode === 'neon' ? 'preview neonview' : mode === 'stairs' ? 'preview scene stairhome' : 'preview scene';
  if (mode === 'neon') {
    const W = innerWidth, H = innerHeight, b = homeBox(), svg = logo.cloneNode(true), wall = stage.querySelector('.wall').cloneNode();
    svg.querySelector('.hits')?.remove();
    const rim = svg.querySelector('.rim'), tubes = [...svg.querySelectorAll('.letter')];
    svg.removeAttribute('id'); svg.querySelectorAll('[class]').forEach((n) => n.removeAttribute('class'));
    svg.setAttribute('viewBox', `${b.cx - b.w / 2} ${b.cy - (b.w * H) / (2 * W)} ${b.w} ${(b.w * H) / W}`);
    preview.replaceChildren(wall, svg);
    neonIntro({ wall, rim, tubes });
  } else {
    if (mode === 'puppet') preview.style.setProperty('--lag', `${SKY_LAG}s`);
    (mode === 'puppet' ? buildScene : buildStairHome)(preview);
    if (mode === 'stairs') {                     // the basement closes in dark, ending exactly as the real screen's darkness takes over
      const dark = document.createElement('div');
      dark.className = 'preview-dark'; preview.append(dark);
      dark.animate([{ opacity: .55 }, { opacity: 1 }], { duration: TRAVEL - 300, delay: 300, easing: 'ease-out', fill: 'both' });
    }
  }
}
function slotOf(key) {                           // where the letter will rest on a page that is not on screen yet: measured on an invisible copy, so nothing on screen is touched
  if (key === current) return $('slot').getBoundingClientRect();
  const probe = project.cloneNode(true);
  ['id', 'inert'].forEach((a) => probe.removeAttribute(a));
  probe.classList.remove('is-open'); probe.setAttribute('aria-hidden', 'true'); probe.style.cssText = 'visibility:hidden;pointer-events:none';
  fillContent(probe, key);
  document.body.append(probe);
  const r = probe.querySelector('.slot').getBoundingClientRect();
  probe.remove();
  return r;
}
function previewLetter(key) {                    // the next page's letter rides in with the incoming colour, so it never just appears
  const b = boxFor(key, slotOf(key)), h = (b.w * innerHeight) / innerWidth, svg = ns('svg', { class: 'preview-letter', viewBox: `${b.cx - b.w / 2} ${b.cy - h / 2} ${b.w} ${h}` });
  svg.append(ns('path', { d: art(key).getAttribute('d'), style: `fill:color-mix(in srgb, #120d0c 14%, ${PROJECTS[key].color});stroke:#120d0c;stroke-width:5.2;paint-order:stroke;stroke-linejoin:round` }));
  return svg;
}
async function goHome(mode) {                    // travel between home screens: the current one steps away while the next one arrives and plays its intro
  if (busy || current || mode === root.dataset.layout || !HOMES.includes(mode)) return;
  busy = true;
  const from = root.dataset.layout, dir = HOMES.indexOf(mode) > HOMES.indexOf(from) ? 1 : -1, H = innerHeight, t0 = performance.now();   // 1 = down the building
  logo.classList.add('lit');
  if (!reduced()) {
    buildPreview(mode);
    stage.style.background = BACKDROP[from];                                    // the leaving screen is opaque, so the next one only shows where it has moved away
    sheet.style.background = BACKDROP[mode]; sheet.style.visibility = 'visible';
    await Promise.all([stepTo(stage, [0, 0], [0, -dir * H], TRAVEL, 0), stepTo(sheet, [0, dir * H * .35], [0, 0], TRAVEL, 0)]);   // a clean glide; the start-up animation rides along inside it
  }
  [stage, sheet].forEach((el) => el.getAnimations({ subtree: true }).forEach((a) => a.cancel()));
  const age = reduced() ? null : (performance.now() - t0) / 1000;
  stage.style.background = ''; sheet.style.visibility = 'hidden'; preview.className = 'preview'; preview.replaceChildren();
  setLayout(mode, age);                                                         // the real screen carries on from where the preview's start-up had got to
  if (!reduced()) [hops, lamp, chain].forEach((el) => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700 }));
  try { localStorage.setItem('kldr2-layout', mode); } catch (e) { /* ignore */ }
  settle();
}

/* Scrolling: a strong wheel turn, swipe or arrow key moves between letter pages and between home screens. */
const scroller = () => (frontOn ? (front.scrollHeight > front.clientHeight + 2 ? front : frontCopy) : current ? project : null);   // what scrolls on its own before a scroll moves you on
const overflows = (el) => el.scrollHeight > el.clientHeight + 2;
const atEdge = (dir, el = scroller()) => !el || !overflows(el) || (dir > 0 ? el.scrollTop + el.clientHeight >= el.scrollHeight - 2 : el.scrollTop <= 2);
function navigate(dir) {                         // 1 = down / next, -1 = up / previous
  if (busy) return;
  if (frontOn) { if (dir > 0) location.hash = 'sign'; return; }   // down from the front page: into the sign
  if (current) {
    const i = ORDER.indexOf(current) + dir;
    if (i < 0) location.hash = 'sign'; else if (i < ORDER.length) location.hash = ORDER[i];   // up from the first letter goes back to the sign
  } else if (HOMES[HOMES.indexOf(root.dataset.layout) + dir]) goHome(HOMES[HOMES.indexOf(root.dataset.layout) + dir]);
  else if (dir < 0) location.hash = '';          // up from the sky: back to the front page
}
const scrollHint = $('scrollhint');
function renderScrollHint(key) {                 // the rail of five, with an arrow each way (up from the first letter goes home)
  const i = ORDER.indexOf(key), label = (to) => Object.assign(document.createElement('span'), { className: 'sc-label', textContent: to < 0 ? HOME_NAMES[root.dataset.layout] : to < ORDER.length ? PROJECTS[ORDER[to]].letter : '' });
  const button = (dir, to) => {
    const b = document.createElement('button'), icon = ns('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    b.className = `sc-btn ${dir}`; b.type = 'button'; b.disabled = to >= ORDER.length;
    b.setAttribute('aria-label', to < 0 ? 'Back to the sign' : `Go to letter ${PROJECTS[ORDER[to]]?.letter ?? ''}`);
    icon.append(ns('path', { d: ARROW[dir] })); b.append(icon);
    b.addEventListener('click', () => { if (to < 0) location.hash = 'sign'; else if (to < ORDER.length) location.hash = ORDER[to]; });
    return b;
  };
  const rail = document.createElement('div'); rail.className = 'rail';
  rail.append(...ORDER.map((k) => Object.assign(document.createElement('i'), { className: k === key ? 'on' : '' })));
  scrollHint.replaceChildren(label(i - 1), button('up', i - 1), rail, button('down', i + 1), label(i + 1));
}
const PULL = 70, GAP = 500;                      // px of scroll that moves you on (one mouse-wheel notch is about 100), and the pause that ends a scroll
const stamp = (e) => (e.timeStamp < 1e9 ? e.timeStamp : performance.now());   // when the input really happened, not when a busy page got round to it
const wheelState = { sum: 0, at: 0, quietUntil: 0, edgeAt: 0 };
const canGo = (dir) => frontOn ? dir > 0 : current ? ORDER.indexOf(current) + dir < ORDER.length : Boolean(HOMES[HOMES.indexOf(root.dataset.layout) + dir]) || dir < 0;
const aheadColour = (dir) => {                   // what waits behind the edge: the next page's colour, or the home screen's backdrop
  if (frontOn) return BACKDROP[root.dataset.layout];
  if (!current) return BACKDROP[HOMES[HOMES.indexOf(root.dataset.layout) + dir]] ?? FRONT_BG;
  const i = ORDER.indexOf(current) + dir;
  return i < 0 ? BACKDROP[root.dataset.layout] : PROJECTS[ORDER[i]].color;
};
let leanDir = 0, leanTimer = 0;
function lean(p, dir) {                          // the screen leans a little with the scroll and shows what is next in the gap, then eases back
  clearTimeout(leanTimer);
  if (p > 0) { if (leanDir !== dir) document.body.style.background = aheadColour(dir); leanDir = dir; }
  else { leanDir = 0; leanTimer = setTimeout(() => { document.body.style.background = ''; }, 600); }
  const k = 22 * (1 - (1 - p) ** 2);
  [stage, project, front].forEach((el) => {      // the front page leans sideways, towards the sign; everything else up or down
    const mine = p > 0 && (el === front) === frontOn;
    el.classList.toggle('leaning', mine); el.style.transform = !mine ? '' : el === front ? `translateX(${-k}px)` : `translateY(${-dir * k}px)`;
  });
}
let pullTimer = 0;
function pull(sum, hold = false) {               // everything that shows a scroll building up: the ring, the swelling arrow, the leaning screen
  const dir = Math.sign(sum), p = Math.min(1, Math.abs(sum) / PULL);
  scrollHint.querySelector('.up')?.style.setProperty('--p', dir < 0 ? p : 0);
  scrollHint.querySelector('.down')?.style.setProperty('--p', dir > 0 ? p : 0);
  hops.style.setProperty('--pu', dir < 0 ? p : 0); hops.style.setProperty('--pd', dir > 0 ? p : 0); onward.style.setProperty('--p', frontOn && dir > 0 ? p : 0);
  scrollHint.classList.toggle('pulling', p > 0);
  if (!reduced()) lean(p, dir);
  clearTimeout(pullTimer);
  if (sum && !hold) pullTimer = setTimeout(() => { wheelState.sum = 0; pull(0); }, GAP);   // a pause lets it ease back, and the count starts over
}
const modalOpen = () => Boolean(document.querySelector('dialog[open]'));   // the contact form takes the keyboard, wheel and touch
addEventListener('wheel', (e) => {
  if (e.ctrlKey || modalOpen()) return;                         // pinch-zoom, not a scroll
  const now = stamp(e), dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1), dir = Math.sign(dy);
  if (!dir) return;
  if (frontOn && HERO.intro) { skipIntro(); return; }
  if (busy || performance.now() < landedAt + 250 || now < wheelState.quietUntil) { wheelState.quietUntil = now + 140; wheelState.sum = 0; return; }   // the tail of the last scroll: wait until the wheel goes quiet
  if (now - wheelState.at > GAP) { wheelState.sum = 0; wheelState.edgeAt = 0; }
  wheelState.at = now;
  if (dir !== Math.sign(wheelState.sum)) wheelState.sum = 0;                                                     // turning back starts over
  const sc = scroller(), own = sc && overflows(sc) && sc.contains(e.target);                                   // on the front page, a scroll over the picture moves on at once
  if (own && !atEdge(dir, sc)) { wheelState.sum = 0; wheelState.edgeAt = 0; if (leanDir) pull(0); return; }      // the page itself is still scrolling
  if (own) { wheelState.edgeAt ||= now; if (now - wheelState.edgeAt < 140) return; }   // arriving at the end of a long page by momentum doesn't count
  if (!canGo(dir)) return;
  wheelState.sum += dy; pull(wheelState.sum);                                                                    // slow scrolling adds up too, as long as it keeps going
  if (Math.abs(wheelState.sum) < PULL) return;
  wheelState.sum = 0; wheelState.quietUntil = now + 500; pull(0); navigate(dir);
}, { passive: true });
let finger = null;
addEventListener('touchstart', (e) => {
  if (modalOpen()) { finger = null; return; }
  finger = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: stamp(e), up: atEdge(-1), down: atEdge(1) } : null;
}, { passive: true });
addEventListener('touchmove', (e) => {          // the screen follows a pull from the edge, so you can feel how far to go
  if (!finger || busy) return;
  const dy = finger.y - e.touches[0].clientY, dx = finger.x - e.touches[0].clientX, dir = Math.sign(dy);
  if (!dir || Math.abs(dy) < Math.abs(dx) || !(dir > 0 ? finger.down : finger.up) || !canGo(dir)) { if (leanDir) pull(0); return; }
  pull(dir * Math.min(1, Math.abs(dy) / 64) * PULL, true);
}, { passive: true });
addEventListener('touchend', (e) => {
  if (!finger) return;
  const t = finger, c = e.changedTouches[0]; finger = null;
  const dy = t.y - c.clientY, dx = t.x - c.clientX, dir = Math.sign(dy), far = Math.abs(dy), dt = Math.max(1, stamp(e) - t.t);
  pull(0);
  if (Math.abs(dx) > 1.5 * Math.abs(dy) && Math.abs(dx) >= 56 && !busy) {        // a sideways swipe: left into the sign, right back to the front page
    if (frontOn && dx > 0) location.hash = 'sign'; else if (!frontOn && !current && dx < 0) location.hash = '';
    return;
  }
  if (dir && far > 1.5 * Math.abs(dx) && (dir > 0 ? t.down : t.up) && canGo(dir) && (far >= 56 || (far >= 24 && far / dt > .3))) navigate(dir);   // a long pull, or a quick flick
}, { passive: true });
addEventListener('touchcancel', () => { finger = null; pull(0); }, { passive: true });
addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || modalOpen()) return;
  if (frontOn && HERO.intro) { if (e.key !== 'Tab') { e.preventDefault(); skipIntro(); } return; }
  if (e.key === 'ArrowRight' && frontOn && !busy) { e.preventDefault(); location.hash = 'sign'; return; }
  if (e.key === 'ArrowLeft' && !frontOn && !current && !busy) { e.preventDefault(); location.hash = ''; return; }
  const dir = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
  if (dir && atEdge(dir)) { e.preventDefault(); navigate(dir); }
});

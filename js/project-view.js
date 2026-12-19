/* ==========================================================================
   C. Project view
   ========================================================================== */
const nav = $('nav');
ORDER.forEach((key, n) => {
  const p = PROJECTS[key];
  const li = document.createElement('li'), a = document.createElement('a');
  a.href = `#${key}`; a.textContent = p.letter; a.dataset.key = key; a.setAttribute('aria-label', `Open ${p.title === 'Coming soon' ? 'letter ' + p.letter : p.title}`);
  li.style.setProperty('--n', n); li.append(a); nav.append(li);
});

function fillContent(scope, key) {               // the words of a page, written into the live page or into an invisible copy of it
  const p = PROJECTS[key], at = (id) => (scope === document ? $(id) : scope.querySelector(`#${id}`));
  at('title').textContent = p.title;
  at('title').style.setProperty('--len', Math.max(...p.title.split(' ').map((w) => w.length)));   // the longest word sets the size, so a title never breaks in the middle of a word
  at('lead').textContent = p.lead;
  at('cta').hidden = !p.link;                     // a page with a live project gets a way to it
  if (p.link) { at('ctaLink').href = p.link; at('ctaLink').querySelector('span').textContent = `Open ${p.title}`; }
  at('steps').replaceChildren(...p.steps.map((text, i) => {
    const li = document.createElement('li');
    li.className = 'rise'; li.style.setProperty('--i', i + 3); li.textContent = text;
    return li;
  }));
  const kit = at('toolkit');                     // the tools I work with: one row per kind, each tool a pill that opens its Wikipedia page
  kit.hidden = !p.toolkit;
  kit.replaceChildren(...(p.toolkit ? [Object.assign(document.createElement('h2'), { className: 'toolkit-title rise', textContent: 'Toolkit' })] : []),
    ...(p.toolkit ?? []).map(([group, tools], i) => {
      const row = document.createElement('div'), name = document.createElement('h3'), list = document.createElement('ul');
      row.className = 'toolkit-row rise'; row.style.setProperty('--i', i + 4); name.textContent = group;
      list.append(...tools.map(([label, article = label]) => {
        const li = document.createElement('li'), a = document.createElement('a');
        a.href = `https://en.wikipedia.org/w/index.php?title=Special:Search&go=Go&search=${encodeURIComponent(article)}`;
        a.target = '_blank'; a.rel = 'noopener'; a.textContent = label; a.title = `${label} on Wikipedia`;
        li.append(a); return li;
      }));
      row.append(name, list); return row;
    }),
    ...(p.toolkit ? [Object.assign(document.createElement('p'), { className: 'toolkit-note rise', textContent: 'Each one opens its Wikipedia page.' })] : []));
  if (p.toolkit) kit.lastElementChild.style.setProperty('--i', p.toolkit.length + 4);
  at('contactCta').hidden = !p.contact;
  at('facts').classList.toggle('is-list', Boolean(p.projects));
  if (p.projects) {                               // a page that lists several projects: name, who it was for, a line about it and a link
    at('facts').replaceChildren(...p.projects.map((item, i) => {
      const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      row.className = 'rise'; row.style.setProperty('--i', i + 3); dt.textContent = item.name;
      if (item.for) dd.append(Object.assign(document.createElement('small'), { textContent: item.for }));
      dd.append(Object.assign(document.createElement('p'), { textContent: item.text }));
      if (item.link) {
        const a = Object.assign(document.createElement('a'), { href: item.link, target: '_blank', rel: 'noopener', textContent: 'Visit site ' });
        a.append(Object.assign(document.createElement('b'), { textContent: '↗' }));
        a.querySelector('b').setAttribute('aria-hidden', 'true'); dd.append(a);
      }
      row.append(dt, dd);
      return row;
    }));
    return;
  }
  at('facts').replaceChildren(...(p.facts ?? []).map(([label, value], i) => {
    const row = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
    row.className = 'rise'; row.style.setProperty('--i', i + 3); dt.textContent = label; dd.textContent = value;
    row.append(dt, dd);
    return row;
  }));
}
function paint(key) {
  const p = PROJECTS[key];
  document.documentElement.style.setProperty('--accent', p.color);
  fillContent(document, key);
  nav.querySelectorAll('a').forEach((a) => (a.dataset.key === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  letters.forEach((l) => l.classList.toggle('is-active', l.dataset.letter === key));
  renderScrollHint(key);
  document.title = `${p.title} – kldr2`;
  content.classList.remove('on'); void content.offsetWidth; content.classList.add('on');
}
const setOpen = (open) => { project.classList.toggle('is-open', open); project.inert = !open; };

/* The one staircase: a solid body of small steps with a flat bottom. Every project page looks at a different part
   of it, and during a transition it stays put in the world while the camera walks past it. */
const stairs = $('stairs'), flood = $('flood'), SVG_NS = 'http://www.w3.org/2000/svg';
const ns = (tag, attrs = {}) => Object.entries(attrs).reduce((el, [a, v]) => (el.setAttribute(a, v), el), document.createElementNS(SVG_NS, tag));
const WINDOWS = [[0, .24], [.35, .3], [.7, .2], [.15, .27], [.5, .22]];     // per page: [phase along the steps, how far the stair sits down]
const stairGrid = (W, H) => (W < H ? [W / 6, H / 12] : [W / 12, H / 12]);   // step run and rise: small steps, sloped like the screen
const windowOf = (key) => {                                                 // world position of the page's top-left corner
  const [r, s] = stairGrid(innerWidth, innerHeight), i = ORDER.indexOf(key), [phase, down] = WINDOWS[i], ox = i * 1.5 * innerWidth + phase * r;
  return [ox, (s / r) * ox + down * innerHeight];
};
const stairPts = (ox, oy, x0, x1, r, s) => {                                // the step profile in window coordinates
  const pts = [];
  for (let k = Math.floor(x0 / r); k <= Math.ceil(x1 / r); k++) pts.push([k * r - ox, k * s - oy], [(k + 1) * r - ox, k * s - oy]);
  return pts;
};
const band = (pts, floor) => `M${pts.map(([x, y]) => `${x} ${y}`).join('L')}L${pts[pts.length - 1][0]} ${floor}L${pts[0][0]} ${floor}Z`;
function drawStair(svg, ox, oy, r, s, x0, x1, floor) {                      // world x range x0..x1 seen from window (ox, oy)
  const g = ns('g', { class: 'flight' });
  svg.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
  g.append(ns('path', { class: 'step-body', d: band(stairPts(ox, oy, x0, x1, r, s), floor) }));
  svg.replaceChildren(g);
  return g;
}
function layoutStairs(key) {
  const W = innerWidth, H = innerHeight, [r, s] = stairGrid(W, H), [ox, oy] = windowOf(key);
  const g = drawStair(stairs, ox, oy, r, s, ox - r, ox + W + r, H + 400);
  g.style.cssText = `--sx:${-W * .35}px;--sy:${-H * .35}px`;                // enters from the top left
  void stairs.getBoundingClientRect();                                       // commit the start state so the slide-in transitions
}

/* Switching letters on a project page: the camera walks. The page leaves one corner, the next page's colour
   arrives from the other, and a staircase that stands still sweeps past in front. */
const sheet = $('sheet');
function walkFrames(from, to, bobAmount = 6) {                  // a diagonal glide with a footstep bob, like going down or up stairs
  const N = 60, steps = 4;
  return Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, e = (1 - Math.cos(Math.PI * t)) / 2, bob = Math.sin(t * Math.PI * steps * 2) * Math.sin(t * Math.PI) * bobAmount;
    return { translate: `${from[0] + (to[0] - from[0]) * e}px ${from[1] + (to[1] - from[1]) * e + bob}px`, offset: t, easing: 'linear' };
  });
}
function relativeFrames([aFrom, aTo], [bFrom, bTo]) {   // how far a moves across b, frame by frame (the footstep bob is the same for both and cancels)
  const fa = walkFrames(aFrom, aTo), fb = walkFrames(bFrom, bTo), xy = (f) => f.translate.split(' ').map(parseFloat);
  return fa.map((f, i) => { const [ax, ay] = xy(f), [bx, by] = xy(fb[i]); return { translate: `${ax - bx}px ${ay - by}px`, offset: f.offset, easing: 'linear' }; });
}
const TRAVEL = 1900;                              // every page and screen change takes the same time
const stepTo = (el, from, to, ms = TRAVEL, bob = 6) => el.animate(walkFrames(from, to, bob), { duration: ms, fill: 'both' }).finished;

/* ==========================================================================
   D. Router: the URL hash is the source of truth (#l = LoopBooth, none = sign)
   ========================================================================== */
let current = null, busy = false, pending = false, fallMode = false, landedAt = 0;

async function open(key) {
  busy = true; hoverTag(null);
  stage.dataset.mode = 'zoom'; logo.classList.add('lit', 'zooming');
  paint(key); content.classList.remove('on'); layoutStairs(key);
  const [fx, fy] = floodOrigin(key);                  // the flood grows out of the clicked letter
  stage.style.setProperty('--fx', `${fx * 100}%`); stage.style.setProperty('--fy', `${fy * 100}%`);
  if (root.dataset.layout !== 'neon') { scene.querySelector(`[data-key="${key}"]`).classList.add('picked'); if (root.dataset.layout === 'stairs') scene.classList.add('away'); }
  scene.classList.add('sunk');                                 // the sky's sea goes down while the page takes over
  fallMode = root.dataset.layout === 'puppet';                 // the letter falls into its page from above, with a bounce
  if (fallMode) dropCutout(key);
  if (root.dataset.layout === 'stairs') stairsToPage(key, 1900);   // on the stairs home the others are pulled up out of frame
  flood.classList.add('on'); stairs.classList.add('on');
  let revealed = false;
  await tween(0, 1, 1900, (e) => {
    applyBox(camera(key, e));
    if (!revealed && e > .7) { revealed = true; setOpen(true); content.classList.add('on'); }
  }, fallMode ? (x) => x : ease);
  current = key; scene.style.visibility = 'hidden'; settle();
}

async function close() {
  busy = true; const key = current; setOpen(false); stage.classList.add('been-away'); scene.style.visibility = ''; fallMode = false;
  flood.classList.remove('on'); scene.classList.remove('away');
  void scene.offsetWidth; scene.classList.remove('sunk');     // and comes back up as the sky returns
  if (root.dataset.layout === 'stairs') stairsToHome(key, 1500); else stairs.classList.remove('on');
  await tween(1, 0, 1500, (e) => {
    applyBox(camera(key, e));
    if (e < .6) logo.classList.remove('zooming');
    if (e < .8) stage.classList.add('returning');   // the top bar, the hint and the arrows come back early, not after the zoom has ended
  });
  stage.dataset.mode = 'home'; stage.classList.remove('returning'); document.title = 'kldr2'; current = null;
  scene.querySelectorAll('.picked').forEach((el) => {          // the letter you came from falls back in with its yarn; the others never left
    el.classList.remove('picked');
    el.querySelectorAll('.cutout, .strings').forEach((n) => { n.getAnimations().forEach((a) => a.cancel()); n.style.visibility = ''; });
    if (root.dataset.layout === 'puppet' && !reduced()) el.animate(FALL_FRAMES, { duration: 1150, easing: 'linear' });   // the whole puppet, yarn and all, falls back in
  });
  letters.forEach((l) => l.classList.remove('is-active'));
  Object.keys(puppetCache).forEach((k) => delete puppetCache[k]);
  if (root.dataset.layout === 'stairs') { endStairsMorph(); ensureLight(); }
  settle();
}

async function swap(key) {                        // letter to letter: one camera glides along the one staircase, past every page in between
  busy = true;
  const from = current, i0 = ORDER.indexOf(from), i1 = ORDER.indexOf(key), n = Math.abs(i1 - i0);
  const path = i1 > i0 ? ORDER.slice(i0, i1 + 1) : ORDER.slice(i1, i0 + 1).reverse();   // the pages in the order you pass them
  let ghost = null;
  if (!reduced()) {
    /* All five pages already live on the same staircase, each further down it. The trip layer draws that stretch of stairs
       with every letter on it, in one picture; the text of the page you leave rides along with it, and a copy of the next
       page's text arrives with its letter. One colour fills the screen and shifts through the pages you pass. */
    const W = innerWidth, H = innerHeight, [r, s] = stairGrid(W, H), [ox0, oy0] = windowOf(from);
    const at = (k) => { const [ox, oy] = windowOf(k); return [ox - ox0, oy - oy0]; };
    const spots = path.map(at), [ex, ey] = spots[spots.length - 1], xs = spots.map(([x]) => x), ys = spots.map(([, y]) => y);
    const svg = ns('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }), world = ns('g');
    world.append(ns('path', { class: 'step-body', d: band(stairPts(ox0, oy0, ox0 + Math.min(...xs) - r, ox0 + Math.max(...xs) + W + r, r, s), Math.max(...ys) + H + 400) }));
    path.forEach((k, j) => {                       // each letter sits exactly where its own page shows it
      const [dx, dy] = spots[j], bx = boxFor(k, slotOf(k)), h = (bx.w * H) / W, src = art(k);
      const view = ns('svg', { x: dx, y: dy, width: W, height: H, viewBox: `${bx.cx - bx.w / 2} ${bx.cy - h / 2} ${bx.w} ${h}`, overflow: 'visible' });
      const letter = ns('path', { class: 'trip-letter', d: src.getAttribute('d'), style: `fill:color-mix(in srgb, #120d0c 14%, ${PROJECTS[k].color})` });
      if (src.getAttribute('fill-rule')) letter.setAttribute('fill-rule', src.getAttribute('fill-rule'));
      view.append(letter); world.append(view);
    });
    svg.append(world); trip.replaceChildren(svg);
    ghost = project.cloneNode(true);                // the next page's words, laid out exactly as the real page will lay them out
    ghost.removeAttribute('id'); fillContent(ghost, key);
    ghost.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    ghost.className = 'project is-open trip-ghost'; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true');
    const ghostContent = ghost.querySelector('.content'); ghostContent.classList.remove('on');
    project.after(ghost); ghost.scrollTop = 0;
    content.classList.remove('on');                 // the words on screen stay put on their page, no re-entrance
    nav.querySelectorAll('a').forEach((a) => (a.dataset.key === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    renderScrollHint(key);
    const tint = (e) => {                           // the colour of wherever the camera is: held near each page, blended in between
      const q = Math.max(0, Math.min(1, e)) * n, j = Math.min(n - 1, Math.floor(q)), f = smooth01(q - j);
      return `color-mix(in oklch, ${PROJECTS[path[j]].color} ${((1 - f) * 100).toFixed(2)}%, ${PROJECTS[path[j + 1]].color})`;
    };
    trip.hidden = false; project.classList.add('tripping');
    await tween(0, 1, TRAVEL, (e) => {
      const cx = ex * e, cy = ey * e;
      world.setAttribute('transform', `translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`);
      content.style.translate = `${-cx}px ${-cy}px`;
      ghostContent.style.translate = `${ex - cx}px ${ey - cy}px`;
      const c = tint(e); trip.style.setProperty('--accent', c); project.style.setProperty('--accent', c);
    }, glide);
  }
  content.style.translate = ''; project.scrollTop = 0;   // back in place first: the letter's spot is measured from the real page
  flood.style.transition = 'none';                 // the real page takes over underneath, already in the new colour: no wash
  logo.classList.add('snap');
  paint(key); content.classList.remove('on'); layoutStairs(key); applyBox(camera(key, 1)); current = key;
  void flood.offsetWidth; logo.classList.remove('snap'); flood.style.transition = '';
  project.style.removeProperty('--accent');
  project.classList.remove('tripping'); ghost?.remove(); trip.hidden = true; trip.replaceChildren(); trip.style.removeProperty('--accent');
  settle();
}
const smooth01 = (k) => k * k * (3 - 2 * k);
const glide = (t) => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);   // eases in, rushes through the middle, eases out
const trip = $('trip');

const settle = () => { busy = false; landedAt = performance.now(); if (pending) { pending = false; route(); } };   // landedAt: scroll that is still rolling when a move ends doesn't start the next one
function route() {
  if (busy) { pending = true; return; }
  const key = location.hash.slice(1);
  if (key in PROJECTS) {
    if (frontOn) leaveFrontTo(key);                             // from the front page: straight into the letter's page
    else if (!current) open(key); else if (key !== current) swap(key);
  } else if (current) { if (!key) enterFrontFromPage(); else close(); }   // a letter page: straight back to the start page, or to the sign
  else if (!key) { if (!frontOn) enterFront(); }
  else if (frontOn) leaveFront();                               // #sign (or anything else): the three playful screens
}

'use strict';
/* Open and close motion. */
const MAN = (c = '') => `<svg class="man ${c}" viewBox="0 0 80 110" width="100%" height="100%"><g fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path class="l2" d="M40 62l-3 20 1 20h7" stroke="var(--b)"/><path class="a2" d="M40 32l-4 14 8 12" stroke="var(--b)"/><path d="M40 30v32" stroke="var(--a)"/><path class="l1" d="M40 62l4 20-3 20h7" stroke="var(--a)"/><path class="a1" d="M40 32l4 14 10 8" stroke="var(--a)"/></g><circle cx="42" cy="13" r="10" fill="var(--a)"/></svg>`;
/* Every move is one continuous curve, sampled finely, so nothing jumps between steps. */
const soft = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
const part = (t, a, b) => soft((t - a) / (b - a));
const mix = (a, b, p) => a + (b - a) * p;
const curve = (f, n = 60) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const frames2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
async function run3d(jobs, ms, rev, end) {
  ms *= pace(); const app = $('#app'); app.classList.add('mv');
  const L = jobs.map(([el, f]) => { const a = el.animate(curve(f), { duration: ms, fill: 'both', easing: 'linear', direction: rev ? 'reverse' : 'normal' }); a.pause(); return a; });
  await frames2();                       /* let the new page finish drawing first */
  const t = document.timeline.currentTime; L.forEach((a) => { a.play(); if (t != null) a.startTime = t; });
  await Promise.all(L.map((a) => a.finished.catch(() => {})));
  end && end(); L.forEach((a) => a.cancel()); app.classList.remove('mv');
}

async function play(k, rect, rev, end) {
  const P = $('#page');
  if (calm() || !P.animate) { end && end(); return; }
  if (OF[k] && G.ready && await G.ready && G.ok) return stagePlay(k, rect, rev, end);
  if (!OF[k]) return run3d([[P, rev ? (t) => ({ transform: `perspective(1100px) translate3d(0,${(1 - soft(t)) * 62}%,${-(1 - soft(t)) * 400}px)`, opacity: part(t, .1, .8) }) : (t) => ({ transform: `translate3d(0,${mix(60, 0, soft(t))}px,0) scale(${mix(.95, 1, soft(t))})`, opacity: part(t, 0, .6) })]], 560, rev, end);
  return run3d([[P, (t) => ({ transform: `scale(${mix(.92, 1, soft(t))})`, opacity: part(t, 0, .7) })]], 520, rev, end);   /* no 3D on this phone */
}
async function door(rev, wheels) { if (!calm() && G.ready && await G.ready && G.ok) return stageDoor(rev, wheels); }

/* ---- menu ball ---- */
const NAV = ['Home', 'Apps', 'Add', 'Money', 'Vault'], NX = [56, 116, 177, 238, 298], NI = ['home', 'apps', 'add', 'expenses', 'vault'];
const nav = { on: 'Home', x: 56, from: 56, v: 0, raf: 0 };
function navShape(c) {
  const f = (n) => Math.round(n * 10) / 10, W = 353.5, l = Math.max(1, Math.min(37, c - 47)), r = Math.max(1, Math.min(37, W - c - 47));
  return `M${f(l + .5)} .5H${f(Math.max(l + .5, c - 47))}C${f(c - 27)} .5 ${f(c - 33)} 35 ${f(c)} 35C${f(c + 33)} 35 ${f(c + 27)} .5 ${f(Math.min(W - r, c + 47))} .5H${f(W - r)}Q${W} .5 ${W} ${f(Math.max(r, 14))}V42A31 31 0 0 1 322.5 73.5H31.5A31 31 0 0 1 .5 42V${f(Math.max(l, 14))}Q.5 .5 ${f(l + .5)} .5Z`;
}
function navDraw() {
  const N = $('#nav'), p = navShape(nav.x), s = Math.min(.22, Math.abs(nav.v) / 3200);
  $('.bg', N).style.clipPath = `path('${p}')`; $$('.ln path', N).forEach((e) => e.setAttribute('d', p));
  $('.ball', N).style.transform = `translate(${nav.x - 27}px,${2 + s * 34}px) scale(${1 + s},${1 - s})`;
  const goal = NAV.indexOf(nav.on), far = Math.abs(NX[goal] - nav.x); if (far < 46) { const e = $('.ball path', N); if (e.dataset.i !== String(goal)) { e.dataset.i = goal; e.setAttribute('d', I[NI[goal]]); } }
  $('.ball svg', N).style.opacity = far < 46 ? 1 - far / 46 : Math.max(0, 1 - Math.abs(nav.x - nav.from) / 30);
  $$('button', N).forEach((b, i) => { $('svg', b).style.opacity = Math.min(1, Math.max(0, (Math.abs(NX[i] - nav.x) - 22) / 24)); });
}
function navTo(n) {
  nav.from = nav.x; nav.on = n; const to = NX[NAV.indexOf(n)];
  $$('#nav button').forEach((b, i) => { b.classList.toggle('on', NAV[i] === n); b.setAttribute('aria-current', NAV[i] === n ? 'page' : 'false'); });
  cancelAnimationFrame(nav.raf);
  if (calm()) { nav.x = to; nav.v = 0; return navDraw(); }
  let last = performance.now();
  const step = (now) => {
    const dt = Math.min(.032, Math.max(.001, (now - last) / 1000)); last = now;
    for (let k = 0; k < 4; k++) { nav.v += (95 * (to - nav.x) - 15.5 * nav.v) * dt / 4; nav.x += nav.v * dt / 4; }
    if (Math.abs(to - nav.x) < .2 && Math.abs(nav.v) < 4) { nav.x = to; nav.v = 0; return navDraw(); }
    navDraw(); nav.raf = requestAnimationFrame(step);
  };
  nav.raf = requestAnimationFrame(step);
}
function navInit() {
  $('#nav').innerHTML = `<div class="bg"></div><svg class="ln" viewBox="0 0 354 74" width="354" height="74" aria-hidden="true"><path fill="none" stroke="var(--hi)" stroke-width="1.300"/></svg><div class="ball"><div>${ic('home')}</div></div>${NAV.map((n, i) => `<button data-a="nav" data-v="${n}" style="left:${NX[i] - 30}px">${ic(NI[i])}<span>${n}</span></button>`).join('')}`;
  navDraw(); navTo('Home');
}

/* ---- celebration particles ---- */
let fxRaf = 0;
function fx(kind, ms = 2600) {
  if (calm()) return;
  const c = $('#fx'), W = c.width = c.offsetWidth, H = c.height = c.offsetHeight, x = c.getContext('2d'), P = [], t0 = performance.now();
  const col = ['#F2A33C', '#EBB6A8', '#7CCBF2', '#F6D978', '#E0607A', '#fff'], R = Math.random;
  const burst = (bx, by, n = 46) => { const q = col[R() * col.length | 0]; for (let i = 0; i < n; i++) { const a = R() * 6.28, v = 1 + R() * 5; P.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: R() < .7 ? q : '#fff', l: 1, d: .012 + R() * .012, g: .05, s: 2.4 }); } };
  let nextB = 0; cancelAnimationFrame(fxRaf);
  const step = (now) => {
    const t = now - t0; x.clearRect(0, 0, W, H);
    if (t < ms) {
      if (kind === 'crackers' && t > nextB) { burst(W * (.15 + R() * .7), H * (.12 + R() * .4)); nextB = t + 260; }
      if (kind === 'confetti' && t < 700) for (let i = 0; i < 6; i++) P.push({ x: W / 2, y: H * .4, vx: (R() - .5) * 11, vy: -R() * 9 - 2, c: col[R() * 5 | 0], l: 1, d: .008, g: .22, s: 5 });
      if (kind === 'snow') for (let i = 0; i < 2; i++) P.push({ x: R() * W, y: -5, vx: (R() - .5) * .8, vy: 1 + R() * 1.6, c: '#fff', l: 1, d: .004, g: 0, s: 1.5 + R() * 3 });
      if (kind === 'pongal' && t < ms - 500) for (let i = 0; i < 4; i++) P.push({ x: W / 2 + (R() - .5) * 60, y: H * .62, vx: (R() - .5) * 4, vy: -4 - R() * 3, c: '#FFF8E8', l: 1, d: .014, g: .16, s: 5 + R() * 5 });
      if (kind === 'moon') P.push({ x: R() * W, y: R() * H * .5, vx: 0, vy: 0, c: '#F6E7A8', l: 1, d: .02, g: 0, s: 1 + R() * 2.5 });
    }
    if (kind === 'pongal' && t < ms) { x.fillStyle = '#B0532A'; x.beginPath(); x.ellipse(W / 2, H * .7, 62, 48, 0, 0, 7); x.fill(); x.fillRect(W / 2 - 42, H * .62, 84, 14); x.fillStyle = '#FFF8E8'; x.beginPath(); x.ellipse(W / 2, H * .62, 42, 10, 0, 0, 7); x.fill(); }
    if (kind === 'moon' && t < ms) { x.fillStyle = '#F6E7A8'; x.beginPath(); x.arc(W / 2, H * .24, 46, 0.6, 5.2); x.arc(W / 2 + 20, H * .24 - 10, 40, 4.9, 0.75, true); x.fill(); }
    for (let i = P.length; i--;) { const p = P[i]; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.l -= p.d; if (p.l <= 0) { P.splice(i, 1); continue; } x.globalAlpha = p.l; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.s, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    if (t < ms || P.length) fxRaf = requestAnimationFrame(step); else x.clearRect(0, 0, W, H);
  };
  fxRaf = requestAnimationFrame(step);
}

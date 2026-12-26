'use strict';
/* Open and close motion. Closing plays the same motion in reverse. */
const MAN = (c = '') => `<svg class="man ${c}" viewBox="0 0 80 110" width="100%" height="100%"><g fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path class="l2" d="M40 62l-3 20 1 20h7" stroke="var(--b)"/><path class="a2" d="M40 32l-4 14 8 12" stroke="var(--b)"/><path d="M40 30v32" stroke="var(--a)"/><path class="l1" d="M40 62l4 20-3 20h7" stroke="var(--a)"/><path class="a1" d="M40 32l4 14 10 8" stroke="var(--a)"/></g><circle cx="42" cy="13" r="10" fill="var(--a)"/></svg>`;
const KIND = { steps: 'walk', workout: 'walk', water: 'pour', notes: 'book', calendar: 'leaf', bills: 'roll', news: 'roll', brief: 'rise' };

function play(k, rect, rev) {
  const P = $('#page'), A = $('#actors'), W = P.offsetWidth, H = P.offsetHeight, root = $('#app').getBoundingClientRect();
  if (calm() || !P.animate) return Promise.resolve();
  const r = rect ? { x: rect.left - root.left, y: rect.top - root.top, w: rect.width, h: rect.height } : { x: W / 2 - 40, y: H / 2 - 40, w: 80, h: 80 };
  const o = (d, x = {}) => ({ duration: d, fill: 'both', easing: 'cubic-bezier(.35,.05,.2,1)', direction: rev ? 'reverse' : 'normal', ...x });
  const list = [], go = (el, f, op) => list.push(el.animate(f, op));
  const mk = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = css; d.innerHTML = html; A.append(d); return d; };
  const from = `translate(${r.x + r.w / 2 - W / 2}px,${r.y + r.h / 2 - H / 2}px) scale(${r.w / W},${r.h / H})`;
  const kind = KIND[k] || 'turn';
  if (kind === 'walk') {
    const m = mk('left:-46px;bottom:21%;width:92px;height:126px', MAN());
    go(m, [{ transform: 'translateX(0) scaleY(.45) translateY(60px)' }, { transform: 'translateX(0) scaleY(1)', offset: 0.18 }, { transform: `translateX(${W + 60}px)` }], o(1250, { easing: 'linear' }));
    go(P, [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 100% 0 0)', offset: 0.18 }, { clipPath: 'inset(0 0% 0 0)', offset: 0.96 }, { clipPath: 'inset(0 0% 0 0)' }], o(1250, { easing: 'linear' }));
  } else if (kind === 'pour') {
    const cx = Math.min(W - 120, Math.max(30, r.x + r.w / 2 - 45)), cy = Math.min(r.y, H * 0.45);
    const g = mk(`left:${cx}px;top:${cy}px;width:90px;height:110px`, '<svg viewBox="0 0 90 110" width="90" height="110"><path d="M14 34h62l-7 66H21z" fill="#2B8FD0" opacity=".9"/><path d="M8 6h74l-10 98H18z" fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="3"/></svg>');
    const s = mk(`left:${cx - 2}px;top:${cy + 50}px;width:18px;height:${H}px;background:linear-gradient(90deg,#7CCBF2,#2B8FD0,#7CCBF2);border-radius:9px;transform-origin:top`);
    go(g, [{ transform: 'rotate(0)', opacity: 1 }, { transform: 'rotate(-105deg)', offset: 0.35, opacity: 1 }, { transform: 'rotate(-118deg)', offset: 0.85, opacity: 1 }, { transform: 'rotate(-118deg)', opacity: 0 }], o(1150));
    go(s, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(0)', offset: 0.28 }, { transform: 'scaleY(1)', offset: 0.45 }, { transform: 'scaleY(1)', opacity: 1, offset: 0.85 }, { transform: 'scaleY(1)', opacity: 0 }], o(1150, { easing: 'linear' }));
    go(P, [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)', offset: 0.35 }, { clipPath: 'inset(0% 0 0 0)' }], o(1150));
  } else if (kind === 'book') {
    const c = mk('inset:0;background:linear-gradient(90deg,rgba(0,0,0,.35),transparent 12%),var(--b);border-radius:6px 20px 20px 6px;display:grid;place-items:center;transform-origin:left center;backface-visibility:hidden', `<span class="dp" style="font-size:44px;color:var(--k)">Notes</span>`);
    go(P, [{ transform: from }, { transform: 'none', offset: 0.5 }, { transform: 'none' }], o(1050));
    go(c, [{ transform: from + ' rotateY(0)' }, { transform: 'perspective(1300px) rotateY(0)', offset: 0.5 }, { transform: 'perspective(1300px) rotateY(-120deg)' }], o(1050));
  } else if (kind === 'leaf') {
    go(P, [{ transform: from }, { transform: 'none', offset: 0.4 }, { transform: 'none' }], o(1050));
    const mon = ['Jan', 'Mar', 'May', 'Aug', 'Nov'];
    mon.forEach((t, i) => { const l = mk(`inset:0;background:var(--sheet);display:grid;place-items:center;transform-origin:top;backface-visibility:hidden;z-index:${9 - i};box-shadow:0 10px 30px var(--sh)`, `<span class="dp" style="font-size:70px;color:var(--k)">${t}</span>`); go(l, [{ transform: from }, { transform: 'perspective(1300px) rotateX(0)', offset: 0.32 + i * 0.06 }, { transform: 'perspective(1300px) rotateX(100deg)', offset: 0.56 + i * 0.1 }, { transform: 'perspective(1300px) rotateX(100deg)' }], o(1050)); });
  } else if (kind === 'roll') {
    const c = mk('left:-2%;top:-26px;width:104%;height:34px;border-radius:17px;background:linear-gradient(#fff,#E9DFCB 40%,#B9A88A);box-shadow:0 14px 18px -6px var(--sh)');
    go(c, [{ transform: 'translateY(0)' }, { transform: `translateY(${H + 40}px)` }], o(850));
    go(P, [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }], o(850));
  } else if (kind === 'rise') {
    const c = mk(`left:50%;top:${H}px;width:150px;height:150px;margin-left:-75px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#FFE9A8,#F2A33C 70%)`);
    go(c, [{ transform: 'translateY(0) scale(1)', opacity: 1 }, { transform: `translateY(${-H * 0.62}px) scale(1.2)`, opacity: 1, offset: 0.65 }, { transform: `translateY(${-H * 0.62}px) scale(9)`, opacity: 0 }], o(1000));
    go(P, [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], o(1000));
  } else {
    const c = mk('inset:0;border-radius:40px;background:linear-gradient(145deg,var(--a),var(--b));display:grid;place-items:center;color:var(--on);backface-visibility:hidden', `<svg viewBox="0 0 24 24" width="170" height="170" fill="none" stroke="currentColor" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"><path d="${I[k] || I.apps}"/></svg>`);
    P.style.backfaceVisibility = 'hidden';
    go(c, [{ transform: 'perspective(1300px) ' + from + ' rotateY(0)' }, { transform: 'perspective(1300px) translate(0,0) scale(.72) rotateY(90deg)', offset: 0.5 }, { transform: 'perspective(1300px) translate(0,0) scale(.72) rotateY(180deg)' }], o(800));
    go(P, [{ transform: 'perspective(1300px) ' + from + ' rotateY(-180deg)' }, { transform: 'perspective(1300px) translate(0,0) scale(.72) rotateY(-90deg)', offset: 0.5 }, { transform: 'perspective(1300px) translate(0,0) scale(1) rotateY(0)' }], o(800));
  }
  return Promise.all(list.map((a) => a.finished.catch(() => {}))).then(() => { list.forEach((a) => a.cancel()); A.innerHTML = ''; P.style.backfaceVisibility = ''; });
}

/* steel door for the Vault, combination wheels for Passwords */
function door(rev, wheels) {
  const A = $('#actors'); if (calm()) return Promise.resolve();
  const d = document.createElement('div');
  d.style.cssText = 'inset:0;transform-origin:left center;background:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 2px,transparent 2px 5px),linear-gradient(135deg,#8B9097,#4B5057 55%,#737981);box-shadow:inset 0 0 0 14px #3A3E44,inset 0 0 0 17px #9AA0A8;display:grid;place-items:center';
  d.innerHTML = wheels ? `<div style="display:flex;gap:10px;padding:16px;border-radius:18px;background:#2A2D31">${[7, 2, 9, 4].map((n) => `<div style="width:56px;height:84px;overflow:hidden;border-radius:10px;background:linear-gradient(#777,#eee 50%,#777);color:#222;font:700 46px/84px var(--fb);text-align:center"><div class="wh">${Array.from({ length: 12 }, (_, i) => `<div>${(n + i * 3) % 10}</div>`).join('')}</div></div>`).join('')}</div>`
    : '<svg class="hw" viewBox="0 0 200 200" width="210" height="210"><g stroke="#D9DDE2" stroke-width="13" stroke-linecap="round"><path d="M100 18v164M18 100h164M42 42l116 116M158 42L42 158"/></g><circle cx="100" cy="100" r="58" fill="none" stroke="#C3C8CE" stroke-width="13"/><circle cx="100" cy="100" r="24" fill="#EDEFF1" stroke="#6D737A" stroke-width="5"/></svg>';
  A.append(d);
  const D = 1300, o = { duration: D, fill: 'both', direction: rev ? 'reverse' : 'normal', easing: 'cubic-bezier(.4,0,.2,1)' }, l = [];
  if (wheels) $$('.wh', d).forEach((w, i) => l.push(w.animate([{ transform: 'translateY(0)' }, { transform: `translateY(-${84 * (7 + i)}px)`, offset: 0.35 + i * 0.05 }, { transform: `translateY(-${84 * (7 + i)}px)` }], o)));
  else l.push($('.hw', d).animate([{ transform: 'rotate(0)' }, { transform: 'rotate(400deg)', offset: 0.5 }, { transform: 'rotate(400deg)' }], o));
  l.push(d.animate([{ transform: 'perspective(1300px) rotateY(0)' }, { transform: 'perspective(1300px) rotateY(0)', offset: 0.55 }, { transform: 'perspective(1300px) rotateY(-100deg)' }], o));
  return Promise.all(l.map((a) => a.finished.catch(() => {}))).then(() => { d.remove(); });
}

/* ---- menu ball ---- */
const NAV = ['Home', 'Apps', 'Add', 'Money', 'Vault'], NX = [56, 116, 177, 238, 298], NI = ['home', 'apps', 'add', 'expenses', 'vault'];
const nav = { on: 'Home', x: 56, v: 0, raf: 0 };
function navShape(c) {
  const f = (n) => Math.round(n * 10) / 10, W = 353.5, l = Math.max(1, Math.min(37, c - 47)), r = Math.max(1, Math.min(37, W - c - 47));
  return `M${f(l + .5)} .5H${f(Math.max(l + .5, c - 47))}C${f(c - 27)} .5 ${f(c - 33)} 35 ${f(c)} 35C${f(c + 33)} 35 ${f(c + 27)} .5 ${f(Math.min(W - r, c + 47))} .5H${f(W - r)}Q${W} .5 ${W} ${f(Math.max(r, 14))}V42A31 31 0 0 1 322.5 73.5H31.5A31 31 0 0 1 .5 42V${f(Math.max(l, 14))}Q.5 .5 ${f(l + .5)} .5Z`;
}
function navDraw() {
  const N = $('#nav'), p = navShape(nav.x), s = Math.min(.22, Math.abs(nav.v) / 3200);
  $('.bg', N).style.clipPath = `path('${p}')`; $$('.ln path', N).forEach((e) => e.setAttribute('d', p));
  $('.ball', N).style.transform = `translate(${nav.x - 27}px,${2 + s * 34}px) scale(${1 + s},${1 - s})`;
  let near = 0; NX.forEach((c, i) => { if (Math.abs(c - nav.x) < Math.abs(NX[near] - nav.x)) near = i; });
  $('.ball path', N).setAttribute('d', I[NI[near]]);
  $$('button', N).forEach((b, i) => { $('svg', b).style.opacity = Math.min(1, Math.max(0, (Math.abs(NX[i] - nav.x) - 22) / 24)); });
}
function navTo(n) {
  nav.on = n; const to = NX[NAV.indexOf(n)];
  $$('#nav button').forEach((b, i) => { b.classList.toggle('on', NAV[i] === n); b.setAttribute('aria-current', NAV[i] === n ? 'page' : 'false'); });
  cancelAnimationFrame(nav.raf);
  if (calm()) { nav.x = to; nav.v = 0; return navDraw(); }
  let last = performance.now();
  const step = (now) => {
    const dt = Math.min(.032, Math.max(.001, (now - last) / 1000)); last = now;
    for (let k = 0; k < 4; k++) { nav.v += (190 * (to - nav.x) - 19 * nav.v) * dt / 4; nav.x += nav.v * dt / 4; }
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

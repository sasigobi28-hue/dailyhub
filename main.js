'use strict';
/* Home, all apps, navigation, lock, theme, alerts */
let cur = null, busy = false, tab = 'Home', rectOf = null;
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const WX = (c) => c === 0 ? 'sun' : c <= 3 ? 'cloud' : c <= 48 ? 'fog' : (c >= 71 && c <= 77) || c === 85 || c === 86 ? 'snow' : c >= 95 ? 'storm' : 'rain';
const wxName = (c) => ({ sun: ['Clear'], cloud: ['Cloudy'], fog: ['Misty'], snow: ['Snow'], storm: ['Thunder'], rain: ['Rain'] }[WX(c)]);
function wxArt(w) {
  const k = w ? WX(w.c) : 'cloud', n = w ? !w.day : new Date().getHours() > 18, cl = '<path d="M19 34a8 8 0 0 1 1-16 11 11 0 0 1 20-1 8.500 8.500 0 0 1 2 17z" fill="#DCE8F2"/>';
  const drop = (c, r) => [18, 27, 36, 45].map((x, i) => `<${r ? `circle r="2" cx="${x}" cy="40"` : `path d="M${x} 38l-3 7" stroke="${c}" stroke-width="2.500" stroke-linecap="round"`} ${r ? `fill="${c}"` : ''}><animateTransform attributeName="transform" type="translate" from="0 -6" to="${r ? 2 : -5} 22" dur="${r ? 2.2 : .8}s" begin="${i * .19}s" repeatCount="indefinite"/></${r ? 'circle' : 'path'}>`).join('');
  return `<svg width="62" height="62" viewBox="0 0 62 62" aria-hidden="true"><rect width="62" height="62" rx="18" fill="${n ? '#1B2140' : k === 'sun' ? '#4B9BD6' : k === 'cloud' ? '#5C86A8' : '#2F4A63'}"/>${n ? '<circle cx="44" cy="16" r="9" fill="#F6E7A8"/><circle cx="14" cy="14" r="1.500" fill="#fff"/><circle cx="26" cy="9" r="1" fill="#fff"/><circle cx="52" cy="38" r="1.300" fill="#fff"/>' : ''}${k === 'sun' && !n ? '<g><circle cx="31" cy="31" r="11" fill="#FFD25E"/><path d="M31 11v5M31 46v5M11 31h5M46 31h5M17 17l3 3M42 42l3 3M17 45l3-3M42 20l3-3" stroke="#FFD25E" stroke-width="3" stroke-linecap="round"/><animateTransform attributeName="transform" type="rotate" from="0 31 31" to="360 31 31" dur="16s" repeatCount="indefinite"/></g>' : ''}${k === 'rain' || k === 'storm' ? drop('#8FC4EE') : k === 'snow' ? drop('#fff', 1) : ''}${k === 'sun' ? '' : cl}${k === 'storm' ? '<path d="M32 30l-6 11h6l-4 10 11-14h-6l4-7z" fill="#FFD25E"/>' : ''}</svg>`;
}
const coin = (g, up) => `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13" fill="${g ? '#D9A93F' : '#9AA3AD'}"/><circle cx="14" cy="14" r="10" fill="${g ? '#F2CC6B' : '#DDE3E9'}"/><path d="M10 12h.01M18 12h.01M10.500 ${up ? '18.500q3.500-3 7 0' : '16.500q3.500 4 7 0'}" stroke="${g ? '#5A3D05' : '#39424B'}" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`;
function rate(k) { const r = db.rates, v = r[k], p = r[k + 'Prev'], q = v && p ? (v - p) / p * 100 : 0, up = q >= .05, dn = q <= -.05; return `<button class="rate ${up ? 'up' : dn ? 'dn' : ''}" data-a="rates" aria-label="${k} rate">${coin(k === 'gold', up)}${v ? `<b>${k === 'gold' ? inr(v) : '₹' + v}</b> ${up || dn ? `${up ? '▲' : '▼'} ${Math.abs(q).toFixed(1)}%` : k === 'gold' ? '22K, 1 g' : 'silver, 1 g'}` : `${k === 'gold' ? 'Gold' : 'Silver'}…`}</button>`; }
const togg = () => { const l = db.theme === 'light'; return `<button class="tg g" data-a="theme" role="switch" aria-checked="${!l}" aria-label="Dark mode"><span class="kn">${l ? '<svg viewBox="0 0 24 24" class="ic"><path d="M12 8a4 4 0 1 0 .01 0z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.500 1.500 M17.500 17.500L19 19 M5 19l1.500-1.500 M17.500 6.500L19 5"/></svg>' : '<svg viewBox="0 0 24 24" class="ic"><path d="M19 14a8 8 0 1 1-9-10 6.500 6.500 0 0 0 9 10z"/></svg>'}</span><span class="tx">${l ? 'Light' : 'Dark'}</span></button>`; };

function homeHtml() {
  const B = brief().slice(0, 3), pin = db.notes.filter((n) => n.pin), last = db.notes.at(-1);
  return `<div class="r" style="align-items:flex-start"><div>${rate('gold')}${rate('silver')}</div><button class="wx" data-a="wx"><span><span class="dp" style="font-size:25px;line-height:1;display:block">${db.wx ? db.wx.t + '°' : '–'}</span><span class="lb">${db.wx ? (db.wx.p >= 50 && WX(db.wx.c) !== 'rain' ? 'Rain likely' : wxName(db.wx.c)[0]) : 'Tap for weather'}</span></span>${wxArt(db.wx)}</button></div>
  <div class="r">${togg()}<button class="nila g" id="nila" data-a="nila" aria-label="Talk to Nila"><span class="orb"></span><span class="t">Nila</span><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button></div>
  <div class="dp" style="font-size:24px">${greet()}${db.name ? ', ' + esc(db.name) : ''}</div>
  <button class="cd gt" data-a="open" data-v="brief"><div class="r"><span class="dp" style="font-size:22px">Today</span><span>${nice(ymd())}</span></div>${B.length ? B.map((b) => `<div class="r" style="margin-top:9px"><span>${esc(b[1])}</span><b style="flex:none">${b[2]}</b></div>`).join('') : '<p style="margin-top:9px">Nothing pending. Tap + to add your first item.</p>'}</button>
  ${editing ? `<div class="r"><b>Your widgets</b><button class="btn" data-a="edit">Done</button></div>` : ''}<div class="wd ${editing ? 'ed' : ''}">${db.home.map((k, i) => widget(k, i)).join('')}</div>
  ${editing ? `<b>Add more</b><div class="apps">${APPS.filter(([k]) => !db.home.includes(k)).map(([k, n]) => `<button class="app" data-a="wPlus" data-v="${k}"><span class="g">${icon3(k)}</span><span>+ ${n}</span></button>`).join('') || '<span class="lb">Everything is on your home</span>'}</div>` : `<div class="g2">${(pin.length ? pin : last ? [last] : []).slice(0, 4).map((n) => `<button class="stick" data-a="open" data-v="notes"><b>${esc(n.t)}</b><div>${esc((n.b || '').slice(0, 70))}</div></button>`).join('')}</div>
  <div class="g2"><button class="btn q g" data-a="edit">${ic('edit')}Widgets</button><button class="btn q g" data-a="settings">${ic('gear')}Settings</button></div>`}`;
}
/* one widget per app: [big text, small line, progress 0..1 or null] */
const WID = {
  expenses: () => [inr(sum(within(range('day')), 'out')), 'spent today'], steps: () => { const n = (db.steps[ymd()] || 0) + run.st; return [n.toLocaleString('en-IN'), 'steps', n / db.stepGoal]; }, water: () => [(drunk() / 1000).toFixed(1) + ' L', `of ${db.waterGoal / 1000} L`],
  reminders: () => { const r = remSort(db.rem.filter((x) => !x.ok))[0]; return r ? [t12(r.h), r.n] : ['None', 'to remind']; }, medicine: () => { const n = db.meds.flatMap((m) => m.h.filter((h) => !db.medlog[mKey(m, h)])).sort()[0]; return [n ? t12(n) : db.meds.length ? 'All taken' : 'Not set', 'medicine']; },
  calendar: () => { const e = eventsOn(ymd())[0]; return [new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), e ? e.n : 'Free day']; }, bills: () => { const b = db.bills.filter((x) => !isPaid(x)).sort((a, c) => nextDue(a).localeCompare(nextDue(c)))[0]; return b ? [inr(b.a), `${b.n}, ${nice(nextDue(b))}`] : [db.bills.length ? 'All paid' : 'No bills', 'this month']; },
  savings: () => { const j = db.jars[0]; return j ? [Math.round(Math.min(1, j.s / j.g) * 100) + '%', j.n, j.s / j.g] : ['Start', 'a savings jar']; }, habits: () => { const h = db.habits, d = h.filter((x) => x.log[ymd()]).length; return h.length ? [`${d} of ${h.length}`, 'habits today', d / h.length] : ['Start', 'a habit']; }, shopping: () => { const n = db.shop.filter((x) => !x.ok).length; return [String(n), n === 1 ? 'item to buy' : 'items to buy']; },
  notes: () => [String(db.notes.length), db.notes.length === 1 ? 'note' : 'notes'], workout: () => { const w = db.work, d = w.filter((x) => x.d === ymd()).length; return w.length ? [`${d} of ${w.length}`, 'exercises', d / w.length] : ['Plan', 'your workout']; }, panchangam: () => { const s = sky(), i = s.t % 15; return [i === 14 ? (s.t < 15 ? 'Pournami' : 'Amavasai') : TITHI[i], s.n]; }, fuel: () => { const a = db.fuel.at(-1); return a ? ['₹' + (a.a / a.l).toFixed(1), 'last litre'] : ['Fuel', 'add a fill']; },
  vault: () => ['Locked', 'your cards'], passwords: () => ['Locked', 'passwords'], brief: () => [String(brief().length), 'things today'], translate: () => ['Translate', 'தமிழ், हिन्दी'], calculator: () => ['Calculator', 'and units'], nearby: () => ['Nearby', 'ATM, hospital'], tools: () => ['Tools', 'PDF, scan'], news: () => ['News', 'today'], sos: () => ['SOS', 'hold to alert'], backup: () => ['Backup', 'save a copy']
};
let editing = false, HT = null;
function widget(k, i) {
  const [a, b, p] = WID[k](), n = APPS.find((x) => x[0] === k)[1];
  const body = `${k === 'water' ? '<span id="wt3"></span>' : ''}<span class="wr"><span class="wi">${icon3(k)}</span><span class="wx2"><span class="dp num">${esc(a)}</span><span class="lb">${esc(b)}</span></span></span>${p != null ? `<span class="bar"><i style="width:${Math.min(100, p * 100)}%"></i></span>` : ''}`;
  return editing ? `<div class="cd w3">${body}<span class="we"><button data-a="wMove" data-v="${i}|-1" aria-label="Move ${n} earlier">${ic('back')}</button><button data-a="wMinus" data-v="${k}" aria-label="Remove ${n}">${ic('x')}</button><button data-a="wMove" data-v="${i}|1" aria-label="Move ${n} later">${ic('next')}</button></span></div>` : `<button class="cd w3" data-a="open" data-v="${k}" aria-label="${n}: ${esc(a)}, ${esc(b)}">${body}</button>`;
}
ACT.edit = () => { editing = !editing; home(); if (!editing) $('#tab').scrollTop = 0; };
ACT.wPlus = (k) => { db.home.push(k); save(); home(); }; ACT.wMinus = (k) => { db.home = db.home.filter((x) => x !== k); save(); home(); };
ACT.wMove = (v) => { const [i, d] = v.split('|').map(Number), j = i + d, h = db.home; if (j < 0 || j >= h.length) return; [h[i], h[j]] = [h[j], h[i]]; save(); home(); };
function homeWater() { const e = $('#wt3'); if (!e || calm()) return; if (!HT) { HT = new Tank('wt2'); HT.scale = 2.6; } if (!HT.ok) return; HT.to = .1 + Math.min(1, drunk() / db.waterGoal) * .28; if (!HT.L) HT.L = HT.to; e.append(HT.c); HT.start(); }
const appsHtml = () => `<div class="hd"><h1 class="dp" style="font-size:31px">Everything</h1><span class="lb">${APPS.length} apps</span></div><div class="apps">${APPS.map(([k, n]) => `<button class="app" data-a="open" data-v="${k}"><span class="g">${icon3(k)}</span><span>${n}</span></button>`).join('')}</div>`;
const addHtml = () => `<div class="hd"><h1 class="dp" style="font-size:31px">Add new</h1></div><div class="g2">${[['notes', 'Note', 'noteNew'], ['expenses', 'Expense', 'txNew:out'], ['reminders', 'Reminder', 'remNew'], ['water', 'Water', 'wOther'], ['shopping', 'Shopping item', 'shopNew'], ['calendar', 'Event', 'evNew']].map(([k, n, a]) => `<button class="cd" data-a="quick" data-v="${k}|${a}" style="height:112px;display:flex;flex-direction:column;justify-content:space-between"><span class="ac">${icon3(k)}</span><b>${n}</b></button>`).join('')}</div><button class="cd gt r" data-a="nila"><span>Or just say it to Nila<br><b>“Spent 200 on petrol”</b></span>${ic('mic')}</button>`;
function home() { const T = $('#tab'), y = T.scrollTop; T.innerHTML = tab === 'Apps' ? appsHtml() : tab === 'Add' ? addHtml() : homeHtml(); T.scrollTop = y; if (tab === 'Home') homeWater(); }
function draw() { if (!cur) return home(); const P = $('#page'), y = P.scrollTop, p = PAGES[cur]; if (p.off && P.dataset.k === cur && cur === 'water') p.off(); P.innerHTML = p.html(); P.dataset.k = cur; P.scrollTop = y; p.on && p.on(); }

async function openPage(k, el, silent) {
  if (busy || cur === k || !PAGES[k]) return; busy = true;
  const P = $('#page'), was = cur; if (was) PAGES[was].off && PAGES[was].off();
  rectOf = el ? el.getBoundingClientRect() : null; cur = k; P.hidden = false; P.scrollTop = 0; P.dataset.k = ''; ST.day = ymd(); ST.mon = ymd().slice(0, 7) + '-01'; draw();
  if (!was && !silent) history.pushState({ p: 1 }, ''); $('#tab').inert = true;
  try { const go = play(k, rectOf, false); frames2().then(() => navTo(k === 'expenses' ? 'Money' : k === 'vault' ? 'Vault' : 'Apps')); await go; $('#tab').style.visibility = 'hidden'; HT && HT.stop(); } finally { busy = false; }
}
async function closePage() {
  if (busy || !cur) return; busy = true; const k = cur;
  const T = $('#tab'), P = $('#page');
  try {
    if (BOX[k]) await door(true, k === 'passwords');
    PAGES[k].off && PAGES[k].off(); cur = null; home(); T.style.visibility = '';
    const go = play(k, rectOf, true, () => { P.hidden = true; }); frames2().then(() => navTo(tab)); await go;
  } finally { cur = null; T.style.visibility = ''; P.hidden = true; P.innerHTML = ''; T.inert = false; busy = false; }
}
const pageAnim = (kind, rev) => { if (!calm()) return run3d([[$('#page'), (t) => { const p = part(t, 0, 1); return { transform: `perspective(1500px) rotateY(${mix(70, 0, p)}deg) scale(${mix(.55, 1, p)})`, transformOrigin: '0 50%', opacity: part(t, 0, .4) }; }]], rev ? 620 : 850, rev); if (calm()) return Promise.resolve(); return $('#page').animate(rev ? [{ transform: 'none' }, { transform: 'perspective(1300px) rotateY(55deg) scale(.5)', opacity: 0 }] : [{ transform: 'perspective(1300px) rotateY(75deg) scale(.45)', transformOrigin: 'left center' }, { transform: 'none', transformOrigin: 'left center' }], { duration: rev ? 320 : 560, easing: 'cubic-bezier(.3,.8,.2,1)' }).finished.catch(() => {}); };
ACT.open = (k, el) => openPage(k, el);
ACT.close = () => { if (cur) history.back(); };
ACT.quick = async (v, el) => { const [k, a] = v.split('|'), [n, x] = a.split(':'); await openPage(k, el); ACT[n](x); };
ACT.nav = async (n) => {
  if (busy) return; if (n === 'Money' || n === 'Vault') return openPage(n === 'Money' ? 'expenses' : 'vault', $(`#nav [data-v=${n}]`));
  const same = tab === n, was = tab; tab = n; if (cur) { $('#tab').scrollTop = 0; return history.back(); } if (same) { navTo(n); return home(); } tabTurn(n, was);
};
/* Apps: every icon bursts out of the menu ball and flies to its place. Home and Add rise gently. */
async function tabTurn(n) {
  const T = $('#tab'); editing = false; if (calm()) { T.scrollTop = 0; navTo(n); return home(); }
  busy = true; const o = T.cloneNode(true), y = T.scrollTop; o.removeAttribute('id'); o.className = 'tabv'; $$('[id]', o).forEach((e) => e.removeAttribute('id')); $$('.kn', o).forEach((e) => { e.style.viewTransitionName = 'none'; });
  T.after(o); o.scrollTop = y; o.style.zIndex = 0; home(); T.scrollTop = 0; navTo(n); T.style.background = 'none'; T.style.zIndex = 1; T.style.position = 'absolute';
  const R = $('#app').getBoundingClientRect(), H = R.height, J = [[o, (t) => ({ opacity: 1 - part(t, 0, .42), transform: `scale(${mix(1, .96, part(t, 0, .5))})` })]], bg = document.createElement('div'); bg.className = 'tabv'; bg.style.zIndex = 0; o.before(bg);
  if (n === 'Apps') {
    const N = $('#nav').getBoundingClientRect(), bx = N.left - R.left + NX[1], by = N.top - R.top + 28;
    $$('.app', T).forEach((e, i) => { const r = e.getBoundingClientRect(), dx = bx - (r.left - R.left + r.width / 2), dy = by - (r.top - R.top + r.height / 2), a = .06 + (23 - i) * .013, b = a + .6, s = dx > 0 ? -1 : 1; J.push([e, (t) => { const u = clamp((t - a) / (b - a)), p = soft(Math.min(1, u * 1.04)), z = Math.sin(p * Math.PI); return { transform: `perspective(900px) translate3d(${dx * (1 - p) + s * z * 46}px,${dy * (1 - p) - z * 34}px,${z * 260}px) rotateX(${z * -24}deg) rotateY(${z * s * 26}deg) scale(${mix(.12, 1, p)})`, opacity: Math.min(1, u * 5) }; }]); });
    J.push([$('.hd', T), (t) => ({ opacity: part(t, .3, .8) })]);
  } else [...T.children].filter((e) => e.offsetHeight).slice(0, 14).forEach((e, i) => { const a = .04 + i * .045; J.push([e, (t) => { const p = part(t, a, a + .55); return { transform: `translate3d(0,${mix(46, 0, p)}px,0)`, opacity: p }; }]); });
  try { await run3d(J, n === 'Apps' ? 1250 : 900, false, () => { o.remove(); bg.remove(); }); } finally { o.remove(); bg.remove(); T.style.background = T.style.zIndex = T.style.position = ''; busy = false; }
}
addEventListener('popstate', () => { if (!$('#sheet').hidden) { shut(); if (cur) history.pushState({ p: 1 }, ''); return; } if (cur === 'notes' && ST.note) { history.pushState({ p: 1 }, ''); return ACT.noteSave(); } if (cur) closePage(); });
ACT.shut = shut;

/* theme spreads from the button across the screen */
ACT.theme = (_, el) => {
  const to = db.theme === 'light' ? 'dark' : 'light', r = el.getBoundingClientRect(), k = $('.kn', el).getBoundingClientRect(), x = k.left + k.width / 2, y = k.top + k.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const set = () => { db.theme = to; save(); theme(); el.outerHTML = togg(); };
  if (calm()) return set();
  if (document.startViewTransition) { const v = document.startViewTransition(set); return v.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 1200, easing: 'cubic-bezier(.55,0,.15,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {}); }
  const A = $('#app').getBoundingClientRect(), d = document.createElement('div'); d.style.cssText = `position:absolute;z-index:11;left:${x - A.left - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;background:${to === 'dark' ? '#13070B' : '#FDF7F6'}`; $('#app').append(d);
  d.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 900, easing: 'cubic-bezier(.55,0,.3,1)', fill: 'both' }).finished.then(() => { set(); return d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'both' }).finished; }).then(() => d.remove());
};
function theme() { document.documentElement.dataset.theme = db.theme; const m = $('meta[name=theme-color]'); if (m) m.content = db.theme === 'light' ? '#FDF7F6' : '#13070B'; }

/* PIN pad: boxes join into one, tick, then the doors part */
function pinPad(el, msg, len, check, done) {
  let v = '', lock = false, fails = 0; const w = len === 6 ? 44 : 58, gap = (300 - w * len) / (len - 1), D = calm() ? { ok: false } : new Drops(len);
  el.innerHTML = `<div class="pw"><div class="pin">${Array.from({ length: len }, (_, i) => `<div class="bx g" style="left:${i * (w + gap)}px;width:${w}px"></div>`).join('')}<div class="tk">${ic('check')}</div><div class="ms" role="status">${msg}</div></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'x'].map((k) => k === '' ? '<span></span>' : `<button class="g" data-k="${k}" ${k === 'x' ? 'aria-label="Delete"' : ''}>${k === 'x' ? ic('del') : k}</button>`).join('')}</div></div>`;
  const pin = $('.pin', el), ms = $('.ms', el), box = $$('.bx', el), W = $('.pw', el); if (D.ok) { W.append(D.c); pin.classList.add('liq'); }
  const at = (e) => { const a = W.getBoundingClientRect(), b = e.getBoundingClientRect(); return [b.left - a.left + b.width / 2, b.top - a.top + b.height / 2]; };
  const wob = (e) => e && e.animate([{ transform: 'none' }, { transform: 'scale(1.16,.82) translateY(5px)' }, { transform: 'scale(.9,1.13) translateY(-4px)' }, { transform: 'scale(1.07,.94) translateY(1px)' }, { transform: 'scale(.98,1.02)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
  const show = () => { if (!D.ok) box.forEach((b, i) => { b.classList.toggle('f', i < v.length); b.textContent = i < v.length ? '•' : ''; }); };
  const wait = (n) => new Promise((z) => setTimeout(z, n));
  const put = async (k) => {
    if (lock || !el.isConnected) return; const key = $(`[data-k="${k}"]`, el); wob(key);
    if (k === 'x') { if (v) { v = v.slice(0, -1); D.ok && D.pop(); } } else if (v.length < len) { const i = v.length; v += k; if (D.ok) { const [x, y] = at(key), [tx, ty] = at(box[i]); D.add(x, y, tx, ty, len === 6 ? 13 : 16, () => { wob(box[i]); tick(900 + i * 90); }); } } show();
    if (v.length < len) return; lock = true; const [r] = await Promise.all([check(v), wait(D.ok ? 780 : 0)]);
    if (r === 'again') { D.ok && D.spill(); await wait(260); v = ''; lock = false; ms.textContent = 'Enter it once more'; return show(); }
    if (r === true) { pin.classList.add('ok'); const [x, y] = at(pin); if (D.ok) { D.melt(x, y - 41, 33); await wait(560); D.to = [.16, .74, .38]; await wait(330); } pin.classList.add('tkd'); ms.textContent = 'Verified'; tick(1500); await wait(calm() ? 150 : 900); return done(); }
    fails++; if (D.ok) D.to = [.86, .2, .27]; pin.classList.add('bad'); navigator.vibrate && navigator.vibrate([60, 40, 60]); ms.textContent = 'Wrong PIN, try again'; await wait(560); D.ok && D.spill(); await wait(fails > 4 ? 5000 : 420); D.to = [.17, .58, .86]; v = ''; lock = false; pin.classList.remove('bad'); show();
  };
  el.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) put(b.dataset.k); };
  el._put = put;
}
addEventListener('keydown', (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const p = !$('#lock').hidden ? $('#lock') : $('#boxPin'); if (p && p._put) { if (/^\d$/.test(e.key)) p._put(e.key); if (e.key === 'Backspace') p._put('x'); } if (e.key === 'Escape' && !$('#sheet').hidden) shut(); });
async function doorsOpen() { const L = $('#lock'); if (!calm() && await Promise.race([stageInit(), new Promise((z) => setTimeout(z, 8000))]) && G.ok) { $$(':scope>div', L).forEach((x) => { x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }); }); await stageGates(L); } else if (!calm()) { const bg = getComputedStyle(L).background; const mk = (c) => { const d = document.createElement('div'); d.className = 'leaf ' + c; d.style.boxShadow = 'inset 0 0 0 2px var(--a)'; L.append(d); return d; }; const a = mk('a'), b = mk('b'); $$(':scope>div:not(.leaf)', L).forEach((x) => { x.style.visibility = 'hidden'; }); L.style.background = 'none'; const o = { duration: 1300, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'both' }; await Promise.all([a.animate([{ transform: 'perspective(1100px) rotateY(0)' }, { transform: 'perspective(1100px) rotateY(-105deg)' }], o).finished, b.animate([{ transform: 'perspective(1100px) rotateY(0)' }, { transform: 'perspective(1100px) rotateY(105deg)' }], o).finished]); } L.hidden = true; L.innerHTML = ''; L.style.background = ''; L._put = null; }
/* the opening: drops join into one ball, the app objects circle it in 3D and sink back in, the name appears, then the PIN or the doors. Plays on every fresh start; a tap skips ahead. */
let opening = false;
async function intro() {
  const L = $('#lock'), D = new Drops(7), W = L.offsetWidth || innerWidth, H = L.offsetHeight || innerHeight, x = W / 2, cy = .43, y = H * cy; let skip, dead = false; const tap = new Promise((z) => { skip = () => { dead = true; z(); }; }), wait = (n) => Promise.race([tap, new Promise((z) => setTimeout(z, n))]);
  L.innerHTML = '<div class="intro"><b class="iname">DailyHub</b></div>'; const I = $('.intro', L); L.onclick = skip; D.col = [.86, .42, .42]; D.to = [.86, .42, .42];
  if (D.ok) { I.prepend(D.c); await frames2();
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 - 1.57, R = Math.max(W, H) * .62; D.add(x + Math.cos(a) * R, y + Math.sin(a) * R, x + Math.cos(a) * 74, y + Math.sin(a) * 74, 17); await wait(85); }
    await wait(560); D.melt(x, y, 46); await wait(420); }
  if (!dead && await Promise.race([stageInit(), tap, new Promise((z) => setTimeout(z, 6000))]) && G.ok) try { await stageOrbit(L, cy, () => dead); } catch {}
  if (!dead) D.b.forEach((b) => { b.vr = 55; b.w = 1.4; });
  I.classList.add('on'); await wait(950); L.onclick = null;
  if (db.pin) { await I.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' }).finished; return lockApp(); } await doorsOpen();
}
function lockApp() { const L = $('#lock'); L.hidden = false; pinPad(L, 'Enter your PIN', 4, async (p) => await pinHash(p, db.pin.s) === db.pin.h, doorsOpen); }
function setPin() { const L = $('#lock'); let f = null; L.hidden = false; pinPad(L, 'Choose a 4-digit PIN', 4, async (p) => { if (!f) { f = p; return 'again'; } if (f !== p) { f = null; return false; } const s = b64(crypto.getRandomValues(new Uint8Array(16))); db.pin = { s, h: await pinHash(p, s) }; save(); return true; }, doorsOpen); }

/* weather and rates */
ACT.wx = () => { if (!navigator.geolocation) return toast('Location is not available'); toast('Checking the weather…'); navigator.geolocation.getCurrentPosition((p) => { db.at = [+p.coords.latitude.toFixed(2), +p.coords.longitude.toFixed(2)]; wx(true); }, () => city(), { timeout: 10000, maximumAge: 6e5 }); };
/* no location allowed: use a town name instead */
const city = () => sheet('Weather for', [{ k: 'c', l: 'Your town', v: db.town || '', req: 1 }], async (v) => { try { const j = await (await fetch(`https://geocoding-api.open-meteo.com/v1/search?count=1&name=${encodeURIComponent(v.c)}`)).json(), r = j.results && j.results[0]; if (!r) return toast('Town not found. Check the spelling.'); db.town = r.name; db.at = [+r.latitude.toFixed(2), +r.longitude.toFixed(2)]; save(); wx(true); } catch { toast('Weather needs internet'); } });
/* first open: ask for the location once, so the weather is there by itself */
function live() { metal(); if (db.at) return wx(); if (db.locAsked || !navigator.geolocation) return; db.locAsked = 1; save(); navigator.geolocation.getCurrentPosition((p) => { db.at = [+p.coords.latitude.toFixed(2), +p.coords.longitude.toFixed(2)]; save(); wx(); }, () => {}, { timeout: 15000, maximumAge: 6e5 }); }
async function wx(loud) { if (!db.at) return; try { const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${db.at[0]}&longitude=${db.at[1]}&current=temperature_2m,weather_code,is_day&daily=precipitation_probability_max&timezone=auto&forecast_days=1`)).json(); db.wx = { t: Math.round(j.current.temperature_2m), c: j.current.weather_code, day: j.current.is_day, p: j.daily.precipitation_probability_max[0] || 0 }; save(); if (!cur && tab === 'Home') home(); } catch { if (loud) toast('Weather needs internet'); } }
/* gold and silver: live world price in rupees x a local factor (duty and shop margin). Typing your shop's rate corrects the factor. */
const FAC = { gold: 1.073, silver: 1.295 };
async function metal(loud) {
  const r = db.rates; if (!loud && r.at && Date.now() - r.at < 6e5) return;
  const one = async (k, sym) => { const ok = (v) => { if (!(v > 0)) throw 0; return v / 31.1035; }; try { return ok((await (await fetch(`https://api.gold-api.com/price/${sym}/INR`)).json()).price); } catch { const l = sym.toLowerCase(); return ok((await (await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${l}.min.json`)).json())[l].inr); } };
  try {
    const [g, s] = await Promise.all([one('gold', 'XAU'), one('silver', 'XAG')]), d = ymd(); r.spot = { gold: g, silver: s }; r.at = Date.now(); r.log = r.log || {};
    for (const k of ['gold', 'silver']) { r[k] = Math.round(r.spot[k] * ((r.f || {})[k] || FAC[k]) * (k === 'silver' ? 10 : 1)) / (k === 'silver' ? 10 : 1); const p = Object.keys(r.log).filter((x) => x < d).sort().at(-1); r[k + 'Prev'] = p ? r.log[p][k] * ((r.f || {})[k] || FAC[k]) : null; }
    r.log[d] = r.spot; for (const x of Object.keys(r.log).sort().slice(0, -8)) delete r.log[x]; save(); if (!cur && tab === 'Home' && !editing && !busy) home();
  } catch { if (loud) toast('Rates need internet'); }
}
ACT.rates = () => { const r = db.rates; metal(!r.spot); sheet('Today’s rate', [{ type: 'text!', l: `Live world price, brought close to the shop rate, before GST. ${r.at ? 'Updated ' + t12(hm(new Date(r.at))) + '. ' : ''}If your shop says something else, type it here and it stays matched from then on.` }, { k: 'gold', l: 'Gold 22K, 1 gram', type: 'number', v: r.gold || '' }, { k: 'silver', l: 'Silver, 1 gram', type: 'number', v: r.silver || '' }], (v) => { for (const k of ['gold', 'silver']) if (+v[k] && +v[k] !== r[k]) { r[k] = +v[k]; if (r.spot) { r.f = r.f || {}; r.f[k] = r[k] / r.spot[k]; } } save(); home(); }); };

/* alerts while open */
function alertOnce(k, t) { if (db.seen[k]) return; db.seen[k] = Date.now(); for (const x in db.seen) if (Date.now() - db.seen[x] > 6048e5) delete db.seen[x]; save(); toast(t); tick(1700); navigator.vibrate && navigator.vibrate([150, 80, 150]); if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then((r) => r.showNotification('DailyHub', { body: t, icon: 'icon-192.png' })).catch(() => {}); }
function check() { const d = ymd(), h = hm(); db.rem.forEach((r) => { if (!r.ok && r.d === d && r.h <= h) alertOnce('r' + r.id + d, r.n); }); db.meds.forEach((m) => m.h.forEach((x) => { if (x <= h && !db.medlog[mKey(m, x)]) alertOnce('m' + mKey(m, x), `Medicine: ${m.n}`); })); db.bills.forEach((b) => { if (!isPaid(b) && diffD(nextDue(b)) <= 2) alertOnce('b' + b.id + d, `${b.n} bill: ${inr(b.a)}`); }); }

document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) { const f = ACT[b.dataset.a]; if (f) f(b.dataset.v, b); } else if (e.target.id === 'sheet') shut(); });
document.addEventListener('input', (e) => { if (e.target.dataset.c === 'unit') unit(); });
document.addEventListener('change', (e) => { if (e.target.dataset.c === 'lang') { ST[e.target.id === 'trL' ? 'tl' : 'tr'] = e.target.value; } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cur === 'notes') noteKeep(); } else { check(); wx(); metal(); } });
addEventListener('pagehide', () => { if (cur === 'notes') noteKeep(); });

if (!Array.isArray(db.home)) db.home = ['expenses', 'steps', 'water', 'reminders', 'calendar', 'medicine', 'bills', 'savings', 'habits', 'shopping', 'notes', 'workout', 'panchangam', 'fuel']; db.home = db.home.filter((k) => WID[k]);
theme(); navInit(); home(); if (calm()) { if (db.pin) lockApp(); } else { opening = true; $('#lock').hidden = false; stageInit(); intro().catch(() => { db.pin ? lockApp() : $('#lock').hidden = true; }).finally(() => { opening = false; live(); }); } if (calm()) live();
setTimeout(check, 1500); setInterval(check, 20000); setInterval(() => { if (!document.hidden) { wx(); metal(); } }, 9e5);
(async () => { await new Promise((z) => setTimeout(z, 500)); while (opening) await new Promise((z) => setTimeout(z, 150)); stageWarm(); })();
if (window.speechSynthesis) speechSynthesis.getVoices();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

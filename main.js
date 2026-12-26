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
function rate(k) { const r = db.rates, v = r[k], p = r[k + 'Prev'], up = v && p && v > p, dn = v && p && v < p; return `<button class="rate ${up ? 'up' : dn ? 'dn' : ''}" data-a="rates">${coin(k === 'gold', up)}${v ? `<b>${inr(v)}</b> ${up ? '▲' : dn ? '▼' : ''} ${p && v !== p ? Math.abs((v - p) / p * 100).toFixed(1) + '%' : k}` : `Set ${k} rate`}</button>`; }
const togg = () => { const l = db.theme === 'light'; return `<button class="tg g" data-a="theme" role="switch" aria-checked="${!l}" aria-label="Dark mode"><span class="kn">${l ? '<svg viewBox="0 0 24 24" class="ic"><path d="M12 8a4 4 0 1 0 .01 0z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.500 1.500 M17.500 17.500L19 19 M5 19l1.500-1.500 M17.500 6.500L19 5"/></svg>' : '<svg viewBox="0 0 24 24" class="ic"><path d="M19 14a8 8 0 1 1-9-10 6.500 6.500 0 0 0 9 10z"/></svg>'}</span><span class="tx">${l ? 'Light' : 'Dark'}</span></button>`; };

function homeHtml() {
  const B = brief().slice(0, 3), out = sum(within(range('day')), 'out'), st = (db.steps[ymd()] || 0) + run.st, a = drunk(), pin = db.notes.filter((n) => n.pin), last = db.notes.at(-1), nr = remSort(db.rem.filter((r) => !r.ok))[0];
  return `<div class="r" style="align-items:flex-start"><div>${rate('gold')}${rate('silver')}</div><button class="wx" data-a="wx"><span><span class="dp" style="font-size:25px;line-height:1;display:block">${db.wx ? db.wx.t + '°' : '–'}</span><span class="lb">${db.wx ? (db.wx.p >= 50 && WX(db.wx.c) !== 'rain' ? 'Rain likely' : wxName(db.wx.c)[0]) : 'Tap for weather'}</span></span>${wxArt(db.wx)}</button></div>
  <div class="r">${togg()}<button class="nila g" id="nila" data-a="nila" aria-label="Talk to Nila"><span class="orb"></span><span class="t">Nila</span><span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button></div>
  <div class="dp" style="font-size:24px">${greet()}${db.name ? ', ' + esc(db.name) : ''}</div>
  <button class="cd gt" data-a="open" data-v="brief"><div class="r"><span class="dp" style="font-size:22px">Today</span><span>${nice(ymd())}</span></div>${B.length ? B.map((b) => `<div class="r" style="margin-top:9px"><span>${esc(b[1])}</span><b style="flex:none">${b[2]}</b></div>`).join('') : '<p style="margin-top:9px">Nothing pending. Tap + to add your first item.</p>'}</button>
  <div class="bento"><button class="cd tall" data-a="open" data-v="expenses" data-nav="Money"><div><span class="lb">Spent today</span><div class="dp num">${inr(out)}</div></div><svg viewBox="0 0 140 110" aria-hidden="true"><rect x="22" y="8" width="84" height="46" rx="4" fill="#F2A33C" transform="rotate(-8 60 30)"/><rect x="34" y="14" width="84" height="46" rx="4" fill="#B4BAAE"/><circle cx="76" cy="34" r="9" fill="none" stroke="#3C4239" stroke-width="1.500"/><path d="M8 40h118a8 8 0 0 1 8 8v48a10 10 0 0 1-10 10H18A10 10 0 0 1 8 96z" fill="var(--b)"/><path d="M14 46h114" stroke="var(--a)" stroke-dasharray="4 4"/><rect x="104" y="64" width="30" height="20" rx="10" fill="var(--a)"/></svg><span class="lb">${inr(sum(within(range('month')), 'out'))} this month</span></button>
  <button class="cd" data-a="open" data-v="steps"><div class="r"><span class="lb">Steps</span><span style="width:26px;height:36px;margin:-4px 0 -8px">${MAN(st >= db.stepGoal ? '' : 'sit')}</span></div><div class="dp num" style="margin:4px 0 10px">${st.toLocaleString('en-IN')}</div><div class="bar"><i style="width:${Math.min(100, st / db.stepGoal * 100)}%"></i></div></button>
  <button class="cd" data-a="open" data-v="water" style="min-height:124px"><svg class="wt" viewBox="0 0 640 90" preserveAspectRatio="none" style="height:${12 + Math.min(1, a / db.waterGoal) * 50}%" aria-hidden="true"><path d="M0 14q40-16 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V90H0z" fill="#7CCBF2" opacity=".55"/><path d="M0 22q40 14 80 0t80 0 80 0 80 0 80 0 80 0 80 0 80 0V90H0z" fill="#2B8FD0" opacity=".88"/></svg><div style="position:relative"><span class="lb">Water</span><div class="dp num">${(a / 1000).toFixed(1)} L</div></div></button>
  <button class="cd" data-a="open" data-v="reminders"><span class="lb">Next reminder</span><div style="margin-top:4px;overflow:hidden;text-overflow:ellipsis">${nr ? esc(nr.n) : 'None'}</div></button><button class="cd" data-a="open" data-v="medicine"><span class="lb">Medicine</span><div style="margin-top:4px">${(() => { const n = db.meds.flatMap((m) => m.h.filter((h) => !db.medlog[mKey(m, h)])).sort()[0]; return n ? t12(n) : db.meds.length ? 'All taken' : 'Not set'; })()}</div></button></div>
  <div class="g2">${(pin.length ? pin : last ? [last] : [{ t: 'Sticky note', b: 'Pin a note and it shows here.' }]).slice(0, 4).map((n) => `<button class="stick" data-a="open" data-v="notes"><b>${esc(n.t)}</b><div>${esc((n.b || '').slice(0, 70))}</div></button>`).join('')}</div>
  <button class="btn q g" data-a="settings">${ic('gear')}Settings</button>`;
}
const appsHtml = () => `<div class="hd"><h1 class="dp" style="font-size:31px">Everything</h1><span class="lb">${APPS.length} apps</span>${togg()}</div><div class="apps">${APPS.map(([k, n]) => `<button class="app" data-a="open" data-v="${k}"><span class="g">${ic(k)}</span><span>${n}</span></button>`).join('')}</div>`;
const addHtml = () => `<div class="hd"><h1 class="dp" style="font-size:31px">Add new</h1></div><div class="g2">${[['notes', 'Note', 'noteNew'], ['expenses', 'Expense', 'txNew:out'], ['reminders', 'Reminder', 'remNew'], ['water', 'Water', 'wOther'], ['shopping', 'Shopping item', 'shopNew'], ['calendar', 'Event', 'evNew']].map(([k, n, a]) => `<button class="cd" data-a="quick" data-v="${k}|${a}" style="height:112px;display:flex;flex-direction:column;justify-content:space-between"><span class="ac">${ic(k)}</span><b>${n}</b></button>`).join('')}</div><button class="cd gt r" data-a="nila"><span>Or just say it to Nila<br><b>“Spent 200 on petrol”</b></span>${ic('mic')}</button>`;
function home() { const T = $('#tab'), y = T.scrollTop; T.innerHTML = tab === 'Apps' ? appsHtml() : tab === 'Add' ? addHtml() : homeHtml(); T.scrollTop = y; }
function draw() { if (!cur) return home(); const P = $('#page'), y = P.scrollTop, p = PAGES[cur]; if (p.off && P.dataset.k === cur && cur === 'water') p.off(); P.innerHTML = p.html(); P.dataset.k = cur; P.scrollTop = y; p.on && p.on(); }

async function openPage(k, el, silent) {
  if (busy || cur === k || !PAGES[k]) return; busy = true;
  const P = $('#page'), was = cur; if (was) PAGES[was].off && PAGES[was].off();
  rectOf = el ? el.getBoundingClientRect() : null; cur = k; P.hidden = false; P.scrollTop = 0; P.dataset.k = ''; ST.day = ymd(); ST.mon = ymd().slice(0, 7) + '-01'; draw(); navTo(k === 'expenses' ? 'Money' : k === 'vault' ? 'Vault' : 'Apps');
  if (!was && !silent) history.pushState({ p: 1 }, ''); $('#tab').inert = true;
  try { await play(k, rectOf, false); } finally { busy = false; }
}
async function closePage() {
  if (busy || !cur) return; busy = true; const k = cur;
  try { if (BOX[k]) await door(true, k === 'passwords'); PAGES[k].off && PAGES[k].off(); home(); await play(k, rectOf, true); } finally { cur = null; $('#page').hidden = true; $('#page').innerHTML = ''; $('#tab').inert = false; busy = false; home(); navTo(tab); }
}
const pageAnim = (kind, rev) => { if (calm()) return Promise.resolve(); return $('#page').animate(rev ? [{ transform: 'none' }, { transform: 'perspective(1300px) rotateY(55deg) scale(.5)', opacity: 0 }] : [{ transform: 'perspective(1300px) rotateY(75deg) scale(.45)', transformOrigin: 'left center' }, { transform: 'none', transformOrigin: 'left center' }], { duration: rev ? 320 : 560, easing: 'cubic-bezier(.3,.8,.2,1)' }).finished.catch(() => {}); };
ACT.open = (k, el) => openPage(k, el);
ACT.close = () => { if (cur) history.back(); };
ACT.quick = async (v, el) => { const [k, a] = v.split('|'), [n, x] = a.split(':'); await openPage(k, el); ACT[n](x); };
ACT.nav = async (n) => {
  if (busy) return; if (n === 'Money' || n === 'Vault') return openPage(n === 'Money' ? 'expenses' : 'vault', $(`#nav [data-v=${n}]`));
  const same = tab === n; tab = n; $('#tab').scrollTop = 0; if (cur) { navTo(n); home(); return history.back(); } navTo(n); home(); if (!same && !calm()) $('#tab').animate([{ transform: 'perspective(1200px) rotateY(-32deg) scale(.92)', opacity: .3, transformOrigin: 'left center' }, { transform: 'none', opacity: 1, transformOrigin: 'left center' }], { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' });
};
addEventListener('popstate', () => { if (!$('#sheet').hidden) { shut(); if (cur) history.pushState({ p: 1 }, ''); return; } if (cur === 'notes' && ST.note) { history.pushState({ p: 1 }, ''); return ACT.noteSave(); } if (cur) closePage(); });
ACT.shut = shut;

/* theme spreads from the button across the screen */
ACT.theme = (_, el) => {
  const to = db.theme === 'light' ? 'dark' : 'light', r = el.getBoundingClientRect(), k = $('.kn', el).getBoundingClientRect(), x = k.left + k.width / 2, y = k.top + k.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const set = () => { db.theme = to; save(); theme(); home(); };
  if (calm()) return set();
  if (document.startViewTransition) { const v = document.startViewTransition(set); return v.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {}); }
  const A = $('#app').getBoundingClientRect(), d = document.createElement('div'); d.style.cssText = `position:absolute;z-index:11;left:${x - A.left - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;background:${to === 'dark' ? '#13070B' : '#FDF7F6'}`; $('#app').append(d);
  d.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-in', fill: 'both' }).finished.then(() => { set(); return d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'both' }).finished; }).then(() => d.remove());
};
function theme() { document.documentElement.dataset.theme = db.theme; const m = $('meta[name=theme-color]'); if (m) m.content = db.theme === 'light' ? '#FDF7F6' : '#13070B'; }

/* PIN pad: boxes join into one, tick, then the doors part */
function pinPad(el, msg, len, check, done) {
  let v = '', lock = false, fails = 0; const w = len === 6 ? 44 : 58, gap = (300 - w * len) / (len - 1);
  el.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;gap:22px"><div class="pin">${Array.from({ length: len }, (_, i) => `<div class="bx g" style="left:${i * (w + gap)}px;width:${w}px"></div>`).join('')}<div class="tk">${ic('check')}</div><div class="ms" role="status">${msg}</div></div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'x'].map((k) => k === '' ? '<span></span>' : `<button class="g" data-k="${k}" ${k === 'x' ? 'aria-label="Delete"' : ''}>${k === 'x' ? ic('del') : k}</button>`).join('')}</div></div>`;
  const pin = $('.pin', el), ms = $('.ms', el), show = () => $$('.bx', el).forEach((b, i) => { b.classList.toggle('f', i < v.length); b.textContent = i < v.length ? '•' : ''; });
  const put = async (k) => {
    if (lock || !el.isConnected) return; pin.classList.remove('bad');
    if (k === 'x') v = v.slice(0, -1); else if (v.length < len) v += k; show();
    if (v.length < len) return; lock = true; const r = await check(v);
    if (r === 'again') { v = ''; lock = false; ms.textContent = 'Enter it once more'; return show(); }
    if (r === true) { pin.classList.add('ok'); ms.textContent = 'Verified'; tick(1500); await new Promise((z) => setTimeout(z, calm() ? 150 : 1000)); return done(); }
    fails++; pin.classList.add('bad'); navigator.vibrate && navigator.vibrate(120); ms.textContent = 'Wrong PIN, try again'; setTimeout(() => { v = ''; lock = false; pin.classList.remove('bad'); show(); }, fails > 4 ? 5000 : 650);
  };
  el.onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) put(b.dataset.k); };
  el._put = put;
}
addEventListener('keydown', (e) => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const p = !$('#lock').hidden ? $('#lock') : $('#boxPin'); if (p && p._put) { if (/^\d$/.test(e.key)) p._put(e.key); if (e.key === 'Backspace') p._put('x'); } if (e.key === 'Escape' && !$('#sheet').hidden) shut(); });
async function doorsOpen() { const L = $('#lock'); if (!calm()) { const bg = getComputedStyle(L).background; const mk = (c) => { const d = document.createElement('div'); d.className = 'leaf ' + c; d.style.boxShadow = 'inset 0 0 0 2px var(--a)'; L.append(d); return d; }; const a = mk('a'), b = mk('b'); $$(':scope>div:not(.leaf)', L).forEach((x) => { x.style.visibility = 'hidden'; }); L.style.background = 'none'; const o = { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' }; await Promise.all([a.animate([{ transform: 'perspective(1100px) rotateY(0)' }, { transform: 'perspective(1100px) rotateY(-105deg)' }], o).finished, b.animate([{ transform: 'perspective(1100px) rotateY(0)' }, { transform: 'perspective(1100px) rotateY(105deg)' }], o).finished]); } L.hidden = true; L.innerHTML = ''; L.style.background = ''; L._put = null; }
function lockApp() { const L = $('#lock'); L.hidden = false; pinPad(L, 'Enter your PIN', 4, async (p) => await pinHash(p, db.pin.s) === db.pin.h, doorsOpen); }
function setPin() { const L = $('#lock'); let f = null; L.hidden = false; pinPad(L, 'Choose a 4-digit PIN', 4, async (p) => { if (!f) { f = p; return 'again'; } if (f !== p) { f = null; return false; } const s = b64(crypto.getRandomValues(new Uint8Array(16))); db.pin = { s, h: await pinHash(p, s) }; save(); return true; }, doorsOpen); }

/* weather and rates */
ACT.wx = () => { if (!navigator.geolocation) return toast('Location is not available'); toast('Checking the weather…'); navigator.geolocation.getCurrentPosition((p) => { db.at = [+p.coords.latitude.toFixed(2), +p.coords.longitude.toFixed(2)]; wx(true); }, () => toast('Allow location to see the weather'), { timeout: 10000, maximumAge: 6e5 }); };
async function wx(loud) { if (!db.at) return; try { const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${db.at[0]}&longitude=${db.at[1]}&current=temperature_2m,weather_code,is_day&daily=precipitation_probability_max&timezone=auto&forecast_days=1`)).json(); db.wx = { t: Math.round(j.current.temperature_2m), c: j.current.weather_code, day: j.current.is_day, p: j.daily.precipitation_probability_max[0] || 0 }; save(); if (!cur && tab === 'Home') home(); } catch { if (loud) toast('Weather needs internet'); } }
ACT.rates = () => sheet('Today’s rate', [{ k: 'gold', l: 'Gold, 1 gram', type: 'number', v: db.rates.gold || '' }, { k: 'silver', l: 'Silver, 1 gram', type: 'number', v: db.rates.silver || '' }], (v) => { for (const k of ['gold', 'silver']) if (v[k] && v[k] !== db.rates[k]) { db.rates[k + 'Prev'] = db.rates[k]; db.rates[k] = v[k]; } save(); home(); });

/* alerts while open */
function alertOnce(k, t) { if (db.seen[k]) return; db.seen[k] = Date.now(); for (const x in db.seen) if (Date.now() - db.seen[x] > 6048e5) delete db.seen[x]; save(); toast(t); tick(1700); navigator.vibrate && navigator.vibrate([150, 80, 150]); if ('Notification' in window && Notification.permission === 'granted' && navigator.serviceWorker) navigator.serviceWorker.ready.then((r) => r.showNotification('DailyHub', { body: t, icon: 'icon-192.png' })).catch(() => {}); }
function check() { const d = ymd(), h = hm(); db.rem.forEach((r) => { if (!r.ok && r.d === d && r.h <= h) alertOnce('r' + r.id + d, r.n); }); db.meds.forEach((m) => m.h.forEach((x) => { if (x <= h && !db.medlog[mKey(m, x)]) alertOnce('m' + mKey(m, x), `Medicine: ${m.n}`); })); db.bills.forEach((b) => { if (!isPaid(b) && diffD(nextDue(b)) <= 2) alertOnce('b' + b.id + d, `${b.n} bill: ${inr(b.a)}`); }); }

document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) { const f = ACT[b.dataset.a]; if (f) f(b.dataset.v, b); } else if (e.target.id === 'sheet') shut(); });
document.addEventListener('input', (e) => { if (e.target.dataset.c === 'unit') unit(); });
document.addEventListener('change', (e) => { if (e.target.dataset.c === 'lang') { ST[e.target.id === 'trL' ? 'tl' : 'tr'] = e.target.value; } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (cur === 'notes') noteKeep(); } else { check(); wx(); } });
addEventListener('pagehide', () => { if (cur === 'notes') noteKeep(); });

theme(); navInit(); home(); if (db.pin) lockApp();
setTimeout(check, 1500); setInterval(check, 20000); wx();
if (window.speechSynthesis) speechSynthesis.getVoices();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});

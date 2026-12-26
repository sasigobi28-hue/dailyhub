'use strict';
/* Settings: every part can be switched on or off. Fingerprint uses the phone's own passkey check. */

/* ---- fingerprint ---- */
const rnd = (n) => crypto.getRandomValues(new Uint8Array(n));
const fpHas = async () => { try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; } };
async function fpMake() {
  const c = await navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'DailyHub' }, user: { id: rnd(16), name: 'DailyHub', displayName: db.name || 'DailyHub' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'required', requireResidentKey: true }, attestation: 'none', timeout: 60000, extensions: { prf: {} } } });
  const x = c.getClientExtensionResults(); db.fp = { id: b64(c.rawId), prf: !!(x.prf && x.prf.enabled), box: {} }; save();
}
/* returns false, or { secret } when the phone really checked the finger */
async function fpAsk(prf) {
  const c = await navigator.credentials.get({ publicKey: { challenge: rnd(32), allowCredentials: [{ type: 'public-key', id: ub64(db.fp.id), transports: ['internal'] }], userVerification: 'required', timeout: 60000, ...(prf ? { extensions: { prf: { eval: { first: te.encode('dailyhub box v1') } } } } : {}) } });
  if (!c || b64(c.rawId) !== db.fp.id || !(new Uint8Array(c.response.authenticatorData)[32] & 4)) return false;
  const x = c.getClientExtensionResults(); return { secret: x.prf && x.prf.results && x.prf.results.first };
}
const fpKey = (s) => crypto.subtle.importKey('raw', s, 'AES-GCM', false, ['encrypt', 'decrypt']);
/* the box PIN is stored locked with a secret that only the finger check gives out */
async function fpBox(k) { const r = await fpAsk(true); return r && r.secret ? unseal(await fpKey(r.secret), db.fp.box[k]) : null; }
const fpFail = (e) => toast(e && e.name === 'NotAllowedError' ? 'Fingerprint was cancelled' : 'This phone or browser did not allow fingerprint');
async function fpOn() {
  if (!await fpHas()) return toast('Set up a fingerprint and screen lock in your phone settings first');
  if (!db.pin) { toast('First choose a PIN. It is the backup if the finger does not work.'); return setPin(fpOn); }
  try { await fpMake(); toast('Fingerprint is on'); } catch (e) { fpFail(e); } if (cur === 'settings') draw();
}
ACT.fpBoxT = async (k) => {
  if (db.fp.box[k]) { delete db.fp.box[k]; save(); return draw(); }
  const box = await kvGet(k).catch(() => null), name = k === 'vault' ? 'Vault' : 'Passwords'; if (!box) return toast(`Open ${name} once and choose its PIN first`);
  sheet(`${name} with fingerprint`, [{ k: 'p', l: `Your 6-digit ${name} PIN`, type: 'password', req: 1, at: 'inputmode="numeric" maxlength="6" autocomplete="off"' }], async (v) => {
    try { await unseal(await mkKey(v.p, ub64(box.salt)), box); } catch { return toast('Wrong PIN'); }
    try { const r = await fpAsk(true); if (!r) return toast('Fingerprint was not checked'); if (!r.secret) return toast('This phone can use fingerprint for the app lock, but not for ' + name); db.fp.box[k] = await seal(await fpKey(r.secret), rnd(1), v.p); save(); toast(`${name} opens with your fingerprint now`); } catch (e) { fpFail(e); } draw();
  }, 'Next');
};

/* ---- the page ---- */
const swi = (l, sub, v, a, val, i3 = '') => `<button class="li swi" data-a="${a}" data-v="${val}" role="switch" aria-checked="${!!v}">${i3}<div>${l}${sub ? `<div class="lb">${sub}</div>` : ''}</div><i class="em ${v ? 'on' : ''}"><u></u></i></button>`;
const sw = (l, sub, k) => swi(l, sub, on(k), 'swi', k);
const pick = (l, id, v, o) => `<label class="li"><div>${l}</div><select class="inp" data-c="set" data-k="${id}">${o.map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`;
const row = (l, sub, a, v = '') => `<button class="li swi" data-a="${a}" data-v="${v}"><div>${l}${sub ? `<div class="lb">${sub}</div>` : ''}</div>${ic('next')}</button>`;
const SEC = {
  lock: ['Lock and fingerprint', 'shackle', () => db.fp ? 'PIN and fingerprint' : db.pin ? 'PIN on' : 'Off', () => swi('App lock', '4-digit PIN when DailyHub opens', db.pin, 'pinT', '') + (db.pin ? row('Change PIN', '', 'pinNew') + sw('Lock again when I leave', 'After one minute away', 'relock') : '') + swi('Fingerprint', 'Open the lock with your finger', db.fp, 'fpT', '') + (db.fp && db.fp.prf ? swi('Fingerprint for Vault', '', db.fp.box.vault, 'fpBoxT', 'vault') + swi('Fingerprint for Passwords', '', db.fp.box.passwords, 'fpBoxT', 'passwords') : '')],
  look: ['Look and motion', 'moon', () => (db.theme === 'light' ? 'Light' : 'Dark') + ', ' + { full: 'full', fast: 'quick', off: 'no' }[db.anim || 'full'] + ' motion', () => swi('Dark mode', '', db.theme !== 'light', 'setDark', '') + sw('Opening animation', 'The DailyHub mark draws itself', 'intro') + pick('Animations', 'anim', db.anim || 'full', [['full', 'Full'], ['fast', 'Quick'], ['off', 'Off']])],
  sound: ['Sounds', 'bell', () => on('sound') ? { soft: 'Soft', mid: 'Medium', loud: 'Loud' }[db.vol || 'mid'] : 'Off', () => sw('Sound effects', 'All sounds in the app', 'sound') + (on('sound') ? pick('Volume', 'vol', db.vol || 'mid', [['soft', 'Soft'], ['mid', 'Medium'], ['loud', 'Loud']]) + sw('Taps and switches', '', 'sTap') + sw('Opening and closing', 'Each app has its own sound', 'sMove') + sw('PIN keys', 'Water drops', 'sPin') + sw('Alerts', '', 'sAlert') : '') + sw('Vibration', '', 'vib')],
  nila: ['Nila', 'bubbles', () => aiKey() ? 'Smart' : db.lang === 'ta-IN' ? 'தமிழ்' : 'English', () => { const V = nilaVoices(db.lang); return sw('Speak answers aloud', '', 'voice') + sw('Stop when I talk over her', 'Turn off if she hears herself', 'barge') + pick('You speak in', 'lang', db.lang, [['ta-IN', 'தமிழ்'], ['en-IN', 'English']]) + pick('Voice', 'voice', db.voice, [['female', 'Young female'], ['male', 'Young male']]) + (V.length > 1 ? pick('Which one', 'vname', db.vname || '', [['', 'Best one'], ...V.map((v) => [v.name, v.name.replace(/^Microsoft /, '').replace(/ Online \(Natural\).*/, '')])]) : '') + pick('Speed', 'vrate', String(db.vrate || .95), [['0.8', 'Slow'], ['0.95', 'Normal'], ['1.12', 'Fast']]) + row('Hear the voice', V.length ? '' : 'No voice for this language on this device', 'vTest') + row('Smart Nila (AI)', aiKey() ? 'On, with your Gemini key' : 'Off. Understands anything you say', 'brain'); }],
  live: ['Weather and rates', 'sun', () => [on('wx') && 'Weather', on('rates') && 'Rates'].filter(Boolean).join(', ') || 'Off', () => sw('Weather', '', 'wx') + row('Town', esc(db.town || (db.at ? 'Using your location' : 'Not set')), 'setTown') + sw('Gold and silver rates', 'Live, every 15 minutes', 'rates')],
  alerts: ['Alerts', 'siren', () => ['alRem', 'alMed', 'alBill'].filter(on).length + ' of 3 on', () => swi('Phone notifications', 'While DailyHub is open', 'Notification' in window && Notification.permission === 'granted' && on('noti'), 'notiT', '') + sw('Reminders', '', 'alRem') + sw('Medicine', '', 'alMed') + sw('Bills', 'Two days before', 'alBill')],
  apps: ['Apps', 'toolbox', () => `${APPS.filter((a) => !isOff(a[0])).length} of ${APPS.length} on`, () => APPS.map(([k, n]) => swi(n, '', !isOff(k), 'appT', k, `<span class="s3">${icon3(k)}</span>`)).join('')],
  data: ['Your data', 'cloud', () => 'Backup, reset', () => row('Backup', 'Save or bring back everything', 'open', 'backup') + row('All switches back to normal', 'Your saved things stay', 'setReset')]
};
PAGES.settings = { t: 'Settings', html() {
  const s = SEC[ST.sec]; if (s) return head(s[0]) + `<div class="top3">${pic(s[1], 190, 150)}</div><div class="cd grp">${s[3]()}</div>${ST.sec === 'apps' ? '<p class="lb">Turning an app off hides it. Nothing you saved is deleted.</p>' : ''}`;
  return head('Settings') + `<button class="cd gt me" data-a="setName"><i class="em on big"><u></u></i><span><span class="dp">${esc(db.name) || 'Your name'}</span><span class="lb">Tap to change your name</span></span></button><div class="tiles">${Object.entries(SEC).map(([k, [t, o, sub]]) => `<button class="cd tile" data-a="secGo" data-v="${k}">${pic(o, 74, 74)}<b>${t}</b><span class="lb">${sub()}</span></button>`).join('')}</div>`;
}, off() { ST.sec = ''; } };
ACT.secGo = (k) => { ST.sec = k; draw(); $('#page').scrollTop = 0; if (!calm()) $$('#page>:not(.hd)').forEach((e, i) => e.animate([{ transform: 'translateY(34px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })); };
/* draw again, and roll every switch that changed */
const redraw = () => {
  const P = $('#page'), key = (e) => e.dataset.a + '|' + e.dataset.v, was = Object.fromEntries($$('.swi[role=switch]', P).map((e) => [key(e), e.getAttribute('aria-checked')])), y = P.scrollTop; draw(); P.scrollTop = y;
  $$('.swi[role=switch]', P).forEach((e) => { const w = was[key(e)], n = e.getAttribute('aria-checked'); if (w && w !== n) roll($('.em', e), n === 'true'); });
};
function roll(e, up) {
  sfx(up ? 'on' : 'off'); vib(12); const u = $('u', e); if (calm() || !u) return; const t0 = performance.now(), D = 760; const f = (n) => { if (!u.isConnected) return; const p = Math.min(1, (n - t0) / D), i = Math.round(p * 13) + (up ? 0 : 14), x = soft(Math.min(1, p / .78)); u.style.backgroundPositionX = `calc(var(--es) * -${i})`; u.style.transform = `translateX(calc(var(--tr) * ${up ? x : 1 - x})) translateY(${-Math.abs(Math.sin(Math.max(0, (p - .72) / .28) * Math.PI)) * (up ? 7 : 2)}px)`; if (p < 1) requestAnimationFrame(f); else u.style.cssText = ''; }; f(t0); requestAnimationFrame(f);
}
ACT.swi = (k) => { db.set = db.set || {}; db.set[k] = !on(k); save(); redraw(); if (k === 'wx' && on(k)) live(); if (k === 'rates' && on(k)) metal(true); if (k === 'voice' && !on(k)) hush(); };
ACT.appT = (k) => { db.off = db.off || []; db.off = isOff(k) ? db.off.filter((x) => x !== k) : [...db.off, k]; save(); redraw(); };
ACT.setDark = () => { db.theme = db.theme === 'light' ? 'dark' : 'light'; save(); theme(); redraw(); };
ACT.setName = () => sheet('Your name', [{ k: 'n', l: 'Name', v: db.name }], (v) => { db.name = v.n; save(); redraw(); });
ACT.setTown = () => city();
ACT.pinT = () => db.pin ? ask('Turn off the app lock?', 'Turn off', () => { db.pin = null; db.fp = null; save(); redraw(); }) : setPin();
ACT.pinNew = () => setPin();
ACT.fpT = () => db.fp ? ask('Turn off fingerprint? Your PIN still works.', 'Turn off', () => { db.fp = null; save(); redraw(); }) : fpOn();
ACT.notiT = async () => { if (!('Notification' in window)) return toast('This browser has no notifications'); if (Notification.permission === 'granted') return ACT.swi('noti'); const p = await Notification.requestPermission(); toast(p === 'granted' ? 'Notifications are on' : 'Blocked. Allow notifications for this site in Chrome.'); redraw(); };
ACT.vTest = () => speak(db.lang === 'ta-IN' ? 'வணக்கம், நான் நிலா. உங்களுக்கு என்ன உதவி வேணும்?' : 'Hello, I am Nila. How can I help you?', db.lang);
ACT.setReset = () => ask('Put every switch back to normal? Your saved things stay.', 'Yes', () => { db.set = {}; db.off = []; db.anim = 'full'; db.vname = ''; db.vrate = .95; save(); redraw(); });
document.addEventListener('change', (e) => { const t = e.target; if (t.dataset.c !== 'set') return; db[t.dataset.k] = t.dataset.k === 'vrate' ? +t.value : t.value; if (t.dataset.k === 'lang' || t.dataset.k === 'voice') db.vname = ''; save(); redraw(); if (/^(voice|vname|vrate)$/.test(t.dataset.k)) ACT.vTest(); if (t.dataset.k === 'vol') sfx('done'); });

/* a small bar that takes the last delete back */
function undo(t) { toast(t); const b = document.createElement('button'); b.className = 'undo'; b.textContent = 'Undo'; b.onclick = (e) => { e.stopPropagation(); if (before) { Object.assign(db, before); before = null; save(); toast('Brought back'); if (cur) draw(); else home(); } }; $('#toast').append(b); }

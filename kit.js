'use strict';
/* Shared helpers: storage, dates, icons, sheets, files */
const $ = (q, e = document) => e.querySelector(q);
const $$ = (q, e = document) => [...e.querySelectorAll(q)];
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const calm = () => db.anim === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Settings switches: everything is on until it is turned off */
const on = (k) => !db.set || db.set[k] !== false, isOff = (k) => !!(db.off && db.off.includes(k)), pace = () => db.anim === 'fast' ? .5 : 1;
const vib = (p) => { if (on('vib') && navigator.vibrate) navigator.vibrate(p); };
const pad = (n) => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (d = new Date()) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const day = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffD = (s) => Math.round((day(s) - day(ymd())) / 864e5);
const nice = (s) => day(s).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', weekday: 'short' });
const t12 = (t) => { if (!t) return ''; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`; };
const inr = (n) => '₹' + Math.round(n || 0).toLocaleString('en-IN');

/* ---- data: stays in this browser only ---- */
const BLANK = {
  name: '', theme: 'dark', pin: null, voice: 'female', lang: 'ta-IN',
  cats: ['Today work', 'Home', 'Personal'], notes: [], tx: [], bills: [], jars: [], shop: [], rem: [], ev: [],
  water: {}, waterGoal: 3000, meds: [], medlog: {}, habits: [], steps: {}, stepGoal: 10000, act: [], work: [],
  set: {}, off: [], wstyle: {}, anim: 'full', fp: null,
  rates: { gold: null, silver: null, goldPrev: null, silverPrev: null }, fuel: [], sos: [], wx: null, seen: {}
};
let db;
try { db = Object.assign(structuredClone(BLANK), JSON.parse(localStorage.getItem('dailyhub') || '{}')); } catch { db = structuredClone(BLANK); }
const save = () => { try { localStorage.setItem('dailyhub', JSON.stringify(db)); } catch { toast('Storage is full. Take a backup and clear old items.'); } };

/* larger encrypted items live in IndexedDB */
const idb = new Promise((ok, no) => { const r = indexedDB.open('dailyhub', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
idb.catch(() => {});
const kvGet = async (k) => { const d = await idb; return new Promise((ok, no) => { const r = d.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); };
const kvSet = async (k, v) => { const d = await idb; return new Promise((ok, no) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => ok(); t.onerror = () => no(t.error); }); };

/* ---- encryption for Vault and Passwords ---- */
const te = new TextEncoder(), td = new TextDecoder();
const b64 = (u) => { let s = ''; const a = new Uint8Array(u); for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
const ub64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function mkKey(pin, salt) {
  const k = await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function seal(key, salt, obj) { const iv = crypto.getRandomValues(new Uint8Array(12)); return { salt: b64(salt), iv: b64(iv), d: b64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj)))) }; }
async function unseal(key, box) { return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ub64(box.iv) }, key, ub64(box.d)))); }
async function pinHash(pin, salt) { const k = await crypto.subtle.importKey('raw', te.encode(pin), 'PBKDF2', false, ['deriveBits']); return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: ub64(salt), iterations: 310000, hash: 'SHA-256' }, k, 256)); }

/* ---- icons ---- */
const I = {
  fp: 'M12 11v3a9 9 0 0 1-1 5 M8.500 19a12 12 0 0 0 .8-5v-3a2.700 2.700 0 0 1 5.400 0v2a14 14 0 0 1-.8 6 M5.600 16.500a10 10 0 0 0 .4-3V11a6 6 0 0 1 12 0v2a17 17 0 0 1-.5 4 M7 5.500a9 9 0 0 1 10 0',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', apps: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z', add: 'M12 5v14 M5 12h14',
  notes: 'M5 4h14v11l-5 5H5z M14 20v-5h5', calendar: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4', reminders: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4z M10 21h4',
  brief: 'M3 18h18 M7 18a5 5 0 0 1 10 0 M12 5v4 M4 10l2 2 M20 10l-2 2', expenses: 'M3 7h16v12H3z M3 7l12-3v3 M15 13h4', bills: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
  savings: 'M8 3h8v3H8z M7 6h10l2 4v11H5V10z M9 14h6', shopping: 'M5 8h14l-1 13H6z M9 8V6a3 3 0 0 1 6 0v2', steps: 'M3 17h18v-3l-6-2-4-6-3 2H3z M3 14h4',
  workout: 'M3 9v6 M6 6v12 M18 6v12 M21 9v6 M6 12h12', water: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', medicine: 'M5 13l8-8a4.2 4.2 0 0 1 6 6l-8 8a4.2 4.2 0 0 1-6-6z M9 9l6 6',
  habits: 'M4 12l5 5L20 6', vault: 'M4 4h16v15H4z M12 8.5a3 3 0 1 0 .01 0z M7 19v2 M17 19v2', passwords: 'M8 11a4 4 0 1 0 .01 0z M11 12l9-9 M17 6l3 3',
  backup: 'M7 18a4 4 0 0 1 0-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 0 9z M12 17v-5 M10 14l2-2 2 2', tools: 'M3 9h18v11H3z M9 9V5h6v4 M3 14h18', translate: 'M3 5h10v8H7l-4 3z M13 10h8v10l-3-2h-7v-3',
  calculator: 'M6 3h12v18H6z M9 7h6 M9 12h.01 M12 12h.01 M15 12h.01 M9 16h.01 M12 16h.01 M15 16h.01', nearby: 'M12 21c-4-5-7-8-7-11a7 7 0 0 1 14 0c0 3-3 6-7 11z M12 8a2 2 0 1 0 .01 0z',
  fuel: 'M4 21V4h9v17z M4 10h9 M13 13h3v5a2 2 0 0 0 4 0V8l-3-3', panchangam: 'M19 14a8 8 0 1 1-9-10 6.5 6.5 0 0 0 9 10z', news: 'M4 5h13v15H4z M17 9h3v11h-3 M7 9h7 M7 13h7 M7 16h4', sos: 'M12 3l9 17H3z M12 10v4 M12 17h.01',
  back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', x: 'M6 6l12 12 M18 6L6 18', check: 'M4 12l5 5L20 6', down: 'M12 4v12 M7 11l5 5 5-5 M5 20h14', share: 'M12 15V4 M8 8l4-4 4 4 M5 13v7h14v-7', mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M6 11a6 6 0 0 0 12 0 M12 17v4',
  gear: 'M12 9a3 3 0 1 0 .01 0z M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5.600 5.600l2.100 2.100 M16.300 16.300l2.100 2.100 M5.600 18.400l2.100-2.100 M16.300 7.700l2.100-2.100', swap: 'M8 20V5 M4 9l4-4 4 4 M16 4v15 M12 15l4 4 4-4', del: 'M8 5h13v14H8l-6-7z M12 9l5 6 M17 9l-5 6', edit: 'M4 20h4L20 8l-4-4L4 16z', play: 'M7 4l12 8-12 8z', stop: 'M6 6h12v12H6z'
};
const ic = (k, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`;
const APPS = [['notes', 'Notes'], ['calendar', 'Calendar'], ['reminders', 'Reminders'], ['brief', 'Morning brief'], ['expenses', 'Expenses'], ['bills', 'Bills'], ['savings', 'Savings'], ['shopping', 'Shopping'], ['steps', 'Steps'], ['workout', 'Workout'], ['water', 'Water'], ['medicine', 'Medicine'], ['habits', 'Habits'], ['vault', 'Vault'], ['passwords', 'Passwords'], ['backup', 'Backup'], ['tools', 'Tools'], ['translate', 'Translate'], ['calculator', 'Calculator'], ['nearby', 'Nearby'], ['fuel', 'Fuel price'], ['panchangam', 'Panchangam'], ['news', 'News'], ['sos', 'SOS']];

/* ---- toast, sheet ---- */
let tT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tT); tT = setTimeout(() => t.classList.remove('on'), 2800); }
let sheetCb = null;
function sheet(title, fields, cb, ok = 'Save') {
  sheetCb = cb;
  const el = $('#sheet');
  el.innerHTML = `<form novalidate><div class="r"><h2 class="dp">${esc(title)}</h2><button type="button" class="x" data-a="shut" aria-label="Close">${ic('x')}</button></div>${fields.map((f) => {
    const n = `name="${f.k}" id="f_${f.k}"`;
    if (f.type === 'select') return `<label class="f">${esc(f.l)}<select ${n}>${f.o.map((o) => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${v === f.v ? 'selected' : ''}>${esc(t)}</option>`; }).join('')}</select></label>`;
    if (f.type === 'area') return `<label class="f">${esc(f.l)}<textarea ${n}>${esc(f.v)}</textarea></label>`;
    if (f.type === 'text!') return `<p>${esc(f.l)}</p>`;
    return `<label class="f">${esc(f.l)}<input ${n} type="${f.type || 'text'}" value="${esc(f.v ?? '')}" ${f.type === 'number' ? 'inputmode="decimal" step="any" min="0"' : ''} ${f.at || ''}></label>`;
  }).join('')}<button class="btn">${esc(ok)}</button></form>`;
  el.hidden = false;
  $('form', el).onsubmit = (e) => {
    e.preventDefault();
    const v = {};
    for (const f of fields) { if (f.type === 'text!') continue; const i = $(`#f_${f.k}`); v[f.k] = f.type === 'file' ? i.files : f.type === 'number' ? parseFloat(i.value) || 0 : i.value.trim(); if (f.req && !(f.type === 'file' ? i.files.length : v[f.k])) { i.focus(); toast(`Add ${f.l.toLowerCase()}`); return; } }
    const c = sheetCb; shut(); c && c(v);
  };
  const first = $('input:not([type=date]):not([type=time]):not([type=file]),textarea', el); first && first.focus();
}
function shut() {
  const s = $('#sheet'); if (s.hidden) return;
  if (!calm()) { const g = document.createElement('div'); g.className = 'sheetv'; g.inert = true; g.style.animation = 'none'; g.style.pointerEvents = 'none'; while (s.firstChild) g.append(s.firstChild); $('#app').append(g); const f = g.firstElementChild; if (f) f.style.animation = 'none'; g.animate([{ backgroundColor: 'rgba(10,2,5,.55)' }, { backgroundColor: 'rgba(10,2,5,0)' }], { duration: 380, fill: 'both' }); (f || g).animate([{ transform: 'none' }, { transform: 'translateY(105%)' }], { duration: 400, easing: 'cubic-bezier(.5,0,.6,.3)', fill: 'both' }).finished.catch(() => {}).then(() => g.remove()); }
  s.hidden = true; s.innerHTML = '';
}
const ask = (q, ok, cb) => sheet(q, [], cb, ok);

/* ---- files ---- */
function saveFile(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 20000); }
const loadJs = (src) => new Promise((ok, no) => { if ($(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('Could not load ' + src)); }; document.head.append(s); });
const readImg = (f) => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); ok(i); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('That image could not be opened')); }; i.src = u; });
const toCanvas = (img, max = 2000) => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); return c; };
const blobOf = (c, type = 'image/jpeg', q = 0.88) => new Promise((ok) => c.toBlob(ok, type, q));

/* small real .xlsx writer */
function xlsx(sheets) {
  const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
  const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', xe = (s) => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const files = { '[Content_Types].xml': `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
    '_rels/.rels': `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${X}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xe(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>` };
  sheets.forEach((s, i) => { files[`xl/worksheets/sheet${i + 1}.xml`] = `${X}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="6" width="20" customWidth="1"/></cols><sheetData>${s.rows.map((r) => `<row>${r.map((c) => typeof c === 'number' ? `<c><v>${c}</v></c>` : `<c t="inlineStr"><is><t xml:space="preserve">${xe(c)}</t></is></c>`).join('')}</row>`).join('')}</sheetData></worksheet>`; });
  const parts = [], dir = []; let off = 0;
  const hdr = (sig, arr) => { const b = new ArrayBuffer(4 + arr.reduce((n, a) => n + a[1], 0)), v = new DataView(b); v.setUint32(0, sig, true); let p = 4; for (const [x, n] of arr) { n === 2 ? v.setUint16(p, x, true) : v.setUint32(p, x, true); p += n; } return new Uint8Array(b); };
  for (const [n, t] of Object.entries(files)) {
    const nb = te.encode(n), d = te.encode(t), c = crc(d), h = hdr(0x04034b50, [[20, 2], [0x800, 2], [0, 2], [0, 2], [33, 2], [c, 4], [d.length, 4], [d.length, 4], [nb.length, 2], [0, 2]]);
    parts.push(h, nb, d); dir.push(hdr(0x02014b50, [[20, 2], [20, 2], [0x800, 2], [0, 2], [0, 2], [33, 2], [c, 4], [d.length, 4], [d.length, 4], [nb.length, 2], [0, 2], [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]]), nb); off += h.length + nb.length + d.length;
  }
  const dl = dir.reduce((n, x) => n + x.length, 0), N = Object.keys(files).length;
  return new Blob([...parts, ...dir, hdr(0x06054b50, [[0, 2], [0, 2], [N, 2], [N, 2], [dl, 4], [off, 4], [0, 2]])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

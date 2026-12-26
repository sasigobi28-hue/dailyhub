'use strict';
/* Nila: listens, understands simple Tamil and English commands, answers aloud */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
function nilaState(s, t) { const n = $('#nila'); if (!n) return; n.classList.toggle('on', s === 'on'); n.classList.toggle('say', s === 'say'); $('.t', n).textContent = t || 'Nila'; }
function listen(lang, cb) {
  if (!SR) return toast('Voice needs Chrome. You can type instead.');
  if (rec) { rec.abort(); rec = null; }
  speechSynthesis.cancel(); let got = '', alts = [];
  const r = rec = new SR(); r.lang = lang; r.interimResults = true; r.maxAlternatives = 4;
  r.onstart = () => { nilaState('on', 'Listening'); toast('Listening…'); };
  r.onresult = (e) => { const L = [...e.results]; got = L.map((x) => x[0].transcript).join(' '); alts = [1, 2, 3].map((i) => L.map((x) => (x[i] || x[0]).transcript).join(' ')).filter((x, i, a) => x !== got && a.indexOf(x) === i); nilaState('on', got); };
  r.onerror = (e) => { if (e.error === 'not-allowed') toast('Allow the microphone for Nila'); else if (e.error === 'network') toast('Voice needs internet'); };
  r.onend = () => { if (rec === r) rec = null; nilaState(); if (got.trim()) cb(got.trim(), alts); };
  try { r.start(); } catch { toast('Try again'); }
}
function speak(text, lang) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text), V = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').startsWith(lang.slice(0, 2)));
  const male = /male|valluvar|ravi|prabhat|hemant|madhur|-(tac|tad|ene|end)/i, fem = /female|pallavi|heera|neerja|kalpana|swara/i;
  const v = V.find((x) => (db.voice === 'male' ? male.test(x.name) && !/female/i.test(x.name) : fem.test(x.name))) || V[0];
  if (v) u.voice = v; u.lang = lang; u.pitch = db.voice === 'male' ? .85 : 1.18; u.rate = 1.03;
  u.onstart = () => nilaState('say', 'Nila'); u.onend = u.onerror = () => nilaState(); speechSynthesis.speak(u);
}
const say = (t) => { toast(t); speak(t, /[\u0B80-\u0BFF]/.test(t) ? 'ta-IN' : 'en-IN'); };

const OPENERS = [['expenses', /expense|money|wallet|செலவு|பணம்/], ['notes', /notes?|நோட்/], ['calendar', /calendar|கேலண்டர்|காலண்டர்|நாட்காட்டி/], ['water', /water|தண்ணி|தண்ணீர்|வாட்டர்/], ['reminders', /reminder|ரிமைண்டர்|நினைவூட்ட/], ['bills', /bill|பில்/], ['savings', /saving|சேமிப்பு|சேவிங்/], ['shopping', /shopping|ஷாப்பிங்/], ['steps', /step|walk|ஸ்டெப்|நடை/], ['workout', /workout|exercise|ஒர்க்|வொர்க்|உடற்பயிற்சி/], ['medicine', /medicine|tablet|மருந்து|மாத்திரை/], ['habits', /habit|பழக்க/], ['vault', /vault|document|வால்ட்|ஆதார்/], ['passwords', /password|பாஸ்வேர்ட்|கடவுச்சொல்/], ['tools', /tool|pdf|டூல்/], ['translate', /translat|மொழிபெயர்|ட்ரான்ஸ்லேட்/], ['calculator', /calculator|கால்குலேட்டர்/], ['nearby', /near|பக்கத்து/], ['fuel', /fuel|petrol price|பெட்ரோல் விலை/], ['panchangam', /panchang|பஞ்சாங்க|ராகு/], ['news', /news|செய்தி|நியூஸ்/], ['sos', /sos|emergency|அவசர/], ['backup', /backup|பேக்கப்/], ['brief', /brief|today|இன்னைக்கு என்ன|இன்று என்ன/]];
const CATW = [['Petrol', /petrol|diesel|fuel|பெட்ரோ|டீசல/], ['Food', /food|lunch|dinner|tea|coffee|breakfast|hotel|சாப்பா|டீ|காபி|டிபன்|ஹோட்டல்/], ['Groceries', /milk|egg|rice|vegetable|grocer|பால்|பாலு|முட்டை|அரிசி|காய்|மளிகை/], ['Health', /doctor|medicine|hospital|டாக்டர்|மருந்து|மாத்திரை/], ['Travel', /bus|train|auto|taxi|பஸ்|பஸ|ட்ரெயின்|ஆட்டோ/], ['Bills', /bill|recharge|பில்|ரீசார்ஜ|கரண்ட/], ['Shopping', /shirt|dress|shoe|துணி|சட்டை/]];
function whenOf(t) {
  let d = ymd(), h = null;
  if (/day after tomorrow|நாளை மறுநாள்|நாளன்னைக்கு/.test(t)) d = addD(d, 2); else if (/tomorrow|நாளை|நாளைக்கு/.test(t)) d = addD(d, 1); else { const W = [/sunday|ஞாயிறு|ஞாயித்து/, /monday|திங்க/, /tuesday|செவ்வா/, /wednesday|புதன்/, /thursday|வியாழ/, /friday|வெள்ளிக்/, /saturday|சனிக்/].findIndex((x) => x.test(t)); if (W >= 0) d = addD(d, (W - new Date().getDay() + 7) % 7 || 7); }
  let m = /(\d+)\s*(min|நிமிட|நிமிஷ|hour|மணி நேர)/.exec(t);
  if (m) { const x = new Date(Date.now() + m[1] * (/hour|மணி/.test(m[2]) ? 36e5 : 6e4)); return { d: ymd(x), h: hm(x), cut: m[0] }; }
  m = /(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|o'?clock|மணிக்கு|மணி)|(?:\bat|by)\s+(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/.exec(t);
  if (m) { let H = +(m[1] || m[4]); const M = +(m[2] || m[5] || 0), ap = m[3] || m[6] || ''; if (H > 24 || M > 59) return { d, h, cut: '' }; if (/p/.test(ap) || /evening|night|மாலை|சாயங்கால|இரவு|ராத்திரி|மதியம்/.test(t)) { if (H < 12) H += 12; } else if (/a\.?m/.test(ap) || /morning|காலை/.test(t)) { if (H === 12) H = 0; } else if (H < 12 && d === ymd() && H * 60 + M <= new Date().getHours() * 60 + new Date().getMinutes()) H += 12; h = `${pad(H % 24)}:${pad(M)}`; if (d === ymd() && h <= hm() && !/today|இன்னைக்கு|இன்று/.test(t)) d = addD(d, 1); return { d, h, cut: m[0] }; }
  if (/morning|காலை/.test(t)) h = '08:00'; else if (/evening|மாலை|சாயங்கால/.test(t)) h = '18:00'; else if (/night|இரவு|ராத்திரி/.test(t)) h = '20:00';
  return { d, h, cut: '' };
}
/* spoken Tamil numbers: நூறு, இருநூத்தி ஐம்பது, ஆயிரத்து ஐநூறு, அஞ்சரை */
const TN = [['தொள்ளாயிர', 900], ['எண்ணூ', 800], ['எழுநூ', 700], ['அறுநூ', 600], ['ஐநூ', 500], ['ஐந்நூ', 500], ['நானூ', 400], ['முன்னூ', 300], ['முந்நூ', 300], ['இருநூ', 200], ['எரநூ', 200], ['நூத்தி', 100], ['நூற்று', 100], ['நூறு', 100], ['தொண்ணூ', 90], ['எண்பது', 80], ['எண்பத்', 80], ['எழுபது', 70], ['எழுபத்', 70], ['அறுபது', 60], ['அறுபத்', 60], ['ஐம்பது', 50], ['ஐம்பத்', 50], ['அம்பது', 50], ['நாற்பது', 40], ['நாற்பத்', 40], ['நாப்பது', 40], ['முப்பது', 30], ['முப்பத்', 30], ['இருபது', 20], ['இருபத்', 20], ['பத்தொன்பது', 19], ['பதினெட்டு', 18], ['பதினேழு', 17], ['பதினாறு', 16], ['பதினைந்து', 15], ['பதினஞ்சு', 15], ['பதினாலு', 14], ['பதினான்கு', 14], ['பதிமூணு', 13], ['பதிமூன்று', 13], ['பன்னிரண்டு', 12], ['பன்னெண்டு', 12], ['பதினொன்று', 11], ['பதினொண்ணு', 11], ['பத்து', 10], ['ஒன்பது', 9], ['ஒம்பது', 9], ['எட்டு', 8], ['ஏழு', 7], ['ஆறு', 6], ['ஐந்து', 5], ['அஞ்சு', 5], ['நான்கு', 4], ['நாலு', 4], ['மூன்று', 3], ['மூணு', 3], ['இரண்டு', 2], ['ரெண்டு', 2], ['ஒன்று', 1], ['ஒண்ணு', 1]];
const HALF = { ஒன்றரை: 1.5, ஒண்ணரை: 1.5, இரண்டரை: 2.5, ரெண்டரை: 2.5, மூன்றரை: 3.5, மூணரை: 3.5, நாலரை: 4.5, அஞ்சரை: 5.5, ஐந்தரை: 5.5, ஆறரை: 6.5, ஏழரை: 7.5, எட்டரை: 8.5, ஒன்பதரை: 9.5, பத்தரை: 10.5, பதினொன்றரை: 11.5 };
function numWord(w) {
  const h = Object.keys(HALF).find((x) => w.startsWith(x)); if (h) return HALF[h];
  let r = w.replace(/^(இருபத்|முப்பத்|நாற்பத்|ஐம்பத்|அறுபத்|எழுபத்|எண்பத்)(தஞ்சு|தைந்து)/, '$1 அஞ்சு').replace(/^(இருபத்|முப்பத்|நாற்பத்|ஐம்பத்|அறுபத்|எழுபத்|எண்பத்)தி?/, '$1 ').trim(), a = 0, hit = false;
  const th = /^(.*?)ஆ?யிரத?்?(ம்|து|த்து)?/.exec(r); if (th && !/^தொள்ளா/.test(r) && /யிர/.test(r)) { const p = th[1].replace(/ா$/, ''), k = TN.find(([x]) => p && (x.startsWith(p) || p.startsWith(x.slice(0, -2)))); return (k ? k[1] : 1) * 1000; }
  for (const x of r.split(' ')) { const k = TN.find(([y]) => x.startsWith(y)); if (!k || x.length - k[0].length > 5) return hit ? a : null; a += k[1]; hit = true; } return hit ? a : null;
}
function numerals(t) {
  const W = t.split(/\s+/), o = []; let a = null, tail = '';
  const flush = () => { if (a != null) o.push(String(a) + (tail ? ' ' + tail : '')); a = null; tail = ''; };
  for (let i = 0; i < W.length; i++) { let w = W[i]; if (/^ஆயிர/.test(w)) { if (a == null && /^\d+$/.test(o.at(-1) || '')) a = +o.pop(); a = (a || 1) * 1000; continue; } if (/^லட்ச/.test(w)) { if (a == null && /^\d/.test(o.at(-1) || '')) a = +o.pop(); a = (a || 1) * 1e5; continue; }
    if (w === 'ஒரு' && /^(மணி|லிட்டர்|கிளாஸ்|டம்ளர்)/.test(W[i + 1] || '')) { flush(); o.push('1'); continue; } const n = /[\u0B80-\u0BFF]/.test(w) ? numWord(w) : null; if (n == null) { flush(); o.push(w); continue; } if (a != null && a % (n >= 100 ? 1000 : n >= 10 ? 100 : 10) === 0 && a > n) a += n; else { flush(); a = n; } }
  flush(); return o.join(' ').replace(/(\d+)\.5 மணி(?!\s*நேர)/g, '$1:30 மணி');
}
/* every change can be taken back by saying so */
let before = null; const KEEP = ['tx', 'rem', 'notes', 'water', 'shop', 'ev', 'meds', 'medlog'];
const mark = () => { before = structuredClone(Object.fromEntries(KEEP.map((k) => [k, db[k]]))); };
const PRIV = /password|passcode|\bpin\b|\botp\b|cvv|vault|aadha?ar|பாஸ்வேர்ட்|கடவுச்சொல்|வால்ட்|ஆதார்|ஓடிபி/i;
async function nilaDo(raw, alts = []) {
  const ta = /[\u0B80-\u0BFF]/.test(raw), S = (a, b) => { say(ta ? a : b); if (cur) draw(); else home(); };
  if (/^(nila |நிலா )?(undo|cancel that|wrong|that.?s wrong|தப்பு|அது தப்பு|வேண்டாம்|அது வேண்டாம்|கேன்சல்|ரத்து)(\s.{0,14})?[.!]?$/i.test(raw.trim())) { if (!before) return S('திரும்ப எடுக்க எதுவும் இல்லை.', 'Nothing to undo.'); Object.assign(db, before); before = null; save(); return S('சரி, கடைசியா பண்ணதை எடுத்துட்டேன்.', 'Done. I took the last change back.'); }
  if (aiKey() && navigator.onLine && !PRIV.test(raw)) { nilaState('on', 'Thinking'); try { if (await nilaAI(raw, alts, ta)) return; } catch (e) { if (e && e.key) toast('Nila’s AI key is not accepted. Check it in Settings.'); } finally { if ($('#nila.on')) nilaState(); } }
  for (const x of [raw, ...alts]) if (nilaLocal(x) !== false) return;
  S(`“${raw}”னு கேட்டுச்சு. என்ன பண்ணணும்னு புரியல. வேற மாதிரி சொல்லுங்க.`, `I heard “${raw}”, but I am not sure what to do. Try saying it another way.`);
}

/* ---- optional brain: Google Gemini with your own free key. The key stays on this phone and is never in a backup. ---- */
const aiKey = () => { try { return localStorage.getItem('dailyhub-ai') || ''; } catch { return ''; } };
let brains = null, talk = [];
async function models(key) { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key } }); if (r.status === 400 || r.status === 401 || r.status === 403) throw { key: 1 }; const j = await r.json(), v = (n) => parseFloat((/gemini-([\d.]+)/.exec(n) || [0, 0])[1]); const L = (j.models || []).filter((m) => (m.supportedGenerationMethods || []).includes('generateContent')).map((m) => m.name).filter((n) => /gemini-[\d.]+-flash(-lite)?$/.test(n)); return L.sort((a, b) => /lite/.test(b) - /lite/.test(a) || v(b) - v(a)); }
async function nilaAI(raw, alts, ta) {
  const key = aiKey(); brains = brains || await models(key); if (!brains.length) return false;
  const now = new Date(), sys = `You are Nila, the voice helper inside DailyHub, a personal phone app used in India. The person speaks Tamil, English or a mix; the words come from a speech recognizer, so repair mishearings using sense and the other guesses. Now: ${now.toLocaleDateString('en-IN', { weekday: 'long' })} ${ymd()} ${hm()}.
Reply with JSON only: {"actions":[...],"reply":"..."}. Allowed actions:
{"do":"expense","amount":number,"category":one of ${JSON.stringify(CATW.map((x) => x[0]).concat('Other'))},"name":"short","date":"YYYY-MM-DD"}
{"do":"income","amount":number,"name":"short","date":"YYYY-MM-DD"}
{"do":"reminder","name":"what to do","date":"YYYY-MM-DD","time":"HH:MM"}
{"do":"event","name":"","date":"YYYY-MM-DD","time":"HH:MM or empty"}
{"do":"note","text":""} {"do":"water","ml":number} {"do":"shopping","items":[""]}
{"do":"open","app":one of ${JSON.stringify(APPS.map((x) => x[0]))}}
{"do":"spent","range":"day|week|month"} {"do":"weather"} {"do":"rates"} {"do":"brief"} {"do":"time"}
Several actions may be given. Never invent an amount, date or name that was not said; when something needed is missing or unclear, give no action and ask one short question in reply. Use open only when asked to open or show something. For questions or chat give no action and answer in reply in at most two short sentences; if it needs live facts you do not have, say so. Never say something was saved. Write reply, names and notes in the language the person used, spoken style${ta ? ' (everyday Tamil)' : ''}.`;
  const contents = [...talk.slice(-6), { role: 'user', parts: [{ text: raw + (alts.length ? `\n(other guesses: ${alts.join(' | ')})` : '') }] }]; let out = null;
  for (const m of brains.slice(0, 3)) { const c = new AbortController(), t = setTimeout(() => c.abort(), 9000); try { const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/${m}:generateContent`, { method: 'POST', signal: c.signal, headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents, generationConfig: { responseMimeType: 'application/json' } }) }); if (r.status === 401 || r.status === 403) throw { key: 1 }; if (!r.ok) continue; const j = await r.json(); out = JSON.parse(j.candidates[0].content.parts.filter((p) => !p.thought).map((p) => p.text || '').join('').replace(/^```(json)?|```$/g, '')); break; } catch (e) { if (e && e.key) throw e; } finally { clearTimeout(t); } }
  if (!out || typeof out !== 'object') return false;
  const said = nilaRun(Array.isArray(out.actions) ? out.actions.slice(0, 8) : [], ta), text = said.join(' ') || String(out.reply || '').slice(0, 400); if (!text && !said.ran) return false;
  talk.push(contents.at(-1), { role: 'model', parts: [{ text: JSON.stringify({ actions: out.actions || [], reply: text }) }] }); if (text) { say(text); } if (cur) draw(); else home(); return true;
}
/* only checked values reach your data; the spoken answer is built from what was really saved */
function nilaRun(A, ta) {
  const L = [], q = (a, b) => L.push(ta ? a : b), D = (x) => /^\d{4}-\d\d-\d\d$/.test(x) && !isNaN(day(x)) ? x : ymd(), H = (x) => /^([01]\d|2[0-3]):[0-5]\d$/.test(x) ? x : '', N = (x, n = 80) => String(x ?? '').trim().slice(0, n), on = (d) => d === ymd() ? '' : ' ' + nice(d);
  if (A.some((a) => ['expense', 'income', 'reminder', 'event', 'note', 'water', 'shopping'].includes(a.do))) mark();
  for (const a of A) { const n = N(a.name), amt = +a.amount;
    if ((a.do === 'expense' || a.do === 'income') && amt > 0 && amt < 1e9) { const i = a.do === 'income', c = i ? (/salary|சம்பள/i.test(n) ? 'Salary' : 'Other income') : CATW.some((x) => x[0] === a.category) ? a.category : 'Other', d = D(a.date); addTx(i ? 'in' : 'out', amt, c, n, d); q(`${n ? n + ', ' : ''}${amt} ரூபாய் ${i ? 'வரவுல' : 'செலவுல'} சேர்த்துட்டேன்${on(d)}.`, `${inr(amt)} added to ${i ? 'money received' : c.toLowerCase()}${on(d)}.`); }
    else if (a.do === 'reminder' && n) { const d = D(a.date), h = H(a.time) || hm(new Date(Date.now() + 36e5)); db.rem.push({ id: uid(), n, d, h, imp: '' }); q(`${n}, ${nice(d)} ${t12(h)}-க்கு ஞாபகப்படுத்தறேன்.`, `I will remind you: ${n}, ${nice(d)}, ${t12(h)}.`); }
    else if (a.do === 'event' && n) { const d = D(a.date); db.ev.push({ id: uid(), n, d, h: H(a.time), k: '', y: '', ph: '' }); q(`${n}, ${nice(d)}, கேலண்டர்ல போட்டுட்டேன்.`, `${n} is on the calendar for ${nice(d)}.`); }
    else if (a.do === 'note' && N(a.text, 4000)) { const b = N(a.text, 4000); db.notes.push({ id: uid(), t: b.slice(0, 28), b, c: db.cats[0], d: ymd() }); q('நோட்ஸ்ல எழுதிட்டேன்.', 'Saved to notes.'); }
    else if (a.do === 'water' && a.ml > 0) { const w = Math.min(5000, Math.round(a.ml)); addWater(w); q(`${w} மில்லி சேர்த்துட்டேன். இன்று மொத்தம் ${(drunk() / 1000).toFixed(1)} லிட்டர்.`, `Added ${w} ml. ${(drunk() / 1000).toFixed(1)} litres today.`); }
    else if (a.do === 'shopping' && Array.isArray(a.items)) { const I = a.items.map((x) => N(x)).filter(Boolean).slice(0, 30); I.forEach((x) => db.shop.push({ id: uid(), n: x[0].toUpperCase() + x.slice(1) })); if (I.length) q(`${I.join(', ')} லிஸ்ட்ல சேர்த்துட்டேன்.`, `Added ${I.join(', ')} to shopping.`); }
    else if (a.do === 'spent') { const k = ['day', 'week', 'month'].includes(a.range) ? a.range : 'day', x = Math.round(sum(within(range(k)), 'out')); q(`${{ day: 'இன்று', week: 'இந்த வாரம்', month: 'இந்த மாதம்' }[k]} ${x} ரூபாய் செலவு.`, `${inr(x)} spent ${{ day: 'today', week: 'this week', month: 'this month' }[k]}.`); }
    else if (a.do === 'weather') { if (db.wx) q(`இப்போ ${db.wx.t} டிகிரி. மழை வர வாய்ப்பு ${db.wx.p} சதவீதம்.`, `${db.wx.t} degrees now. ${db.wx.p} percent chance of rain today.`); else { ACT.wx(); L.ran = 1; } }
    else if (a.do === 'rates') ratesSay(q); else if (a.do === 'time') q(`இப்போ மணி ${t12(hm())}.`, `It is ${t12(hm())}.`);
    else if (a.do === 'brief') { ACT.readBrief(); L.ran = 1; } else if (a.do === 'open' && APPS.some((x) => x[0] === a.app)) { q('சரி, திறக்கிறேன்.', 'Opening.'); L.ran = 1; setTimeout(() => openPage(a.app), 60); }
  }
  save(); return L;
}
const ratesSay = (q) => db.rates.gold ? q(`தங்கம் 22 கேரட் ஒரு கிராம் சுமார் ${db.rates.gold} ரூபாய். வெள்ளி ஒரு கிராம் சுமார் ${Math.round(db.rates.silver)} ரூபாய்.`, `22 carat gold is about ${inr(db.rates.gold)} a gram. Silver is about ${inr(db.rates.silver)} a gram.`) : (metal(true), q('விலை இன்னும் வரல. கொஞ்ச நேரம் கழிச்சு கேளுங்க.', 'The rates have not loaded yet. Ask again in a moment.'));
ACT.brain = () => { sheet('Smart Nila', [{ type: 'text!', l: 'With a free Google Gemini key, Nila understands anything you say in your own words. The key stays on this phone only. What you say to Nila then goes to Google, and on the free plan Google may use it to improve its products. Vault and password words are never sent.' }, { k: 'key', l: aiKey() ? 'Key saved. Paste a new one to change it, or type off to remove it' : 'Paste your key here', type: 'password', v: '', at: 'autocomplete="off"' }], async (v) => { const k = (v.key || '').trim(); if (!k) return; if (/^off$/i.test(k)) { localStorage.removeItem('dailyhub-ai'); brains = null; return toast('Smart Nila is off'); } toast('Checking the key…'); try { const m = await models(k); if (!m.length) throw 0; localStorage.setItem('dailyhub-ai', k); brains = m; say(db.lang === 'ta-IN' ? 'நிலா ரெடி. இனிமே எப்படி சொன்னாலும் புரிஞ்சுக்குவேன்.' : 'Smart Nila is ready.'); } catch (e) { toast(e && e.key ? 'That key was not accepted. Copy it again.' : 'Could not check the key. Try again.'); } });
  const a = document.createElement('a'); a.href = 'https://aistudio.google.com/apikey'; a.target = '_blank'; a.rel = 'noopener'; a.className = 'btn q'; a.textContent = 'Get a free key from Google'; $('#sheet form p').after(a); };

function nilaLocal(raw) {
  const ta = /[\u0B80-\u0BFF]/.test(raw), t = numerals(raw.toLowerCase().replace(/(\d),(\d)/g, '$1$2').replace(/^(hey |hi |ok )?(nila|நிலா)[, ]*/, '').trim());
  const R = (a, b) => { say(ta ? a : b); if (cur) draw(); else home(); };
  let m;
  if (/remind|ஞாபக|நினைவு|ரிமைண்ட/.test(t) && !/^(open|show)/.test(t)) {
    const w = whenOf(t); let n = t.replace(w.cut, ' ').replace(/remind me( to| that| about)?|set a reminder( to| for)?|day after tomorrow|tomorrow|today|in the (morning|evening)|\b(at|in|by)\b\s*$|ஞாபக\S*|நினைவு\S*|ரிமைண்ட\S*|(ஞாயிற்று|திங்கட்|திங்கள்|செவ்வாய்|புதன்|வியாழக்|வெள்ளிக்|சனிக்)\s?கிழமை\S*|\b(on )?(sun|mon|tues|wednes|thurs|fri|satur)day\b|நாளைக்கு|நாளை|இன்னைக்கு|காலையில|காலை|மாலை|சாயங்காலம்|இரவு|மணிக்கு|மணி|வை$|வெச்சிடு|பண்ணு$/g, ' ').replace(/\b(at|in|by|on)\s*$/, '').replace(/\s+/g, ' ').trim();
    if (!n) return R('எதை ஞாபகப்படுத்தணும்னு சொல்லுங்க.', 'Tell me what to remind you about.');
    n = n[0].toUpperCase() + n.slice(1); mark(); db.rem.push({ id: uid(), n, d: w.d, h: w.h || hm(new Date(Date.now() + 36e5)), imp: '' }); save(); const r = db.rem.at(-1); return R(`சரி. ${n}, ${nice(r.d)} ${t12(r.h)}.`, `Done. ${n}, ${nice(r.d)}, ${t12(r.h)}.`);
  }
  if ((m = /^(?:take a |new |make a |write a )?(?:note|record|நோட்|குறிச்சுக்கோ|ரெக்கார்ட்)\S*(?: down| that| this| பண்ணு| பண்ணிக்கோ)?[:, ]+(.+)/.exec(raw.replace(/^(hey |hi )?(nila|நிலா)[, ]*/i, '').replace(/^\w/, (c) => c.toLowerCase())))) { mark(); db.notes.push({ id: uid(), t: m[1].slice(0, 28), b: m[1], c: db.cats[0], d: ymd() }); save(); return R('நோட்ஸ்ல எழுதிட்டேன்.', 'Saved to notes.'); }
  if (/(water|தண்ணி|தண்ணீர்|வாட்டர்)/.test(t) && (/drank|drink|had|add|குடிச்ச|குடித்த|சேர்/.test(t) || /\d/.test(t))) { m = /([\d.]+)\s*(ml|மில்லி|l\b|lit|லிட்டர்)?/.exec(t); let a = m ? parseFloat(m[1]) : 250; if (m && (/^l|லிட்/.test(m[2] || '') || (!m[2] && a < 10))) a = m[2] ? a * 1000 : a * 250; a = Math.min(5000, Math.round(a)) || 250; mark(); addWater(a); return R(`${a} மில்லி சேர்த்துட்டேன். இன்று மொத்தம் ${(drunk() / 1000).toFixed(1)} லிட்டர்.`, `Added ${a} ml. ${(drunk() / 1000).toFixed(1)} litres today.`); }
  if ((m = /(\d+(?:\.\d+)?)/.exec(t)) && (/spent|spend|paid|expense|bought|rupees|rs\b|₹|செலவு|கொடுத்தேன்|வாங்கினேன்|ரூபாய்|குடுத்தேன்|போச்சு|ஆச்சு|கட்டினேன்|கட்டிட்டேன்|போட்டேன்|received|salary|got|வந்துச்சு|வந்தது|சம்பளம்|வரவு/.test(t) || CATW.some((x) => x[1].test(t)) && !/remind|மணி|\bopen\b|add |buy|சேர்|வாங்க(ணும்|னும்|வேண்டும்)|லிட்டர்|லிட்டருக்கு|\bml\b|[+*\/%]|percent|times/.test(t)) && !/எவ்வளவு|how much/.test(t)) {
    const inc = /received|salary|\bgot\b|வந்துச்சு|வந்தது|சம்பளம்|வரவு/.test(t), a = +m[1], c = inc ? (/salary|சம்பளம்/.test(t) ? 'Salary' : 'Other income') : (CATW.find((x) => x[1].test(t)) || ['Other'])[0];
    const n = t.replace(m[0], ' ').replace(/i |spent|spend|paid|bought|received|rupees|rs\b\.?|₹|\b(on|for|from|as|the|got)\b|செலவு\S*|பண்ணேன்|பண்ணினேன்|கொடுத்தேன்|குடுத்தேன்|கட்டினேன்|கட்டிட்டேன்|போட்டேன்|போச்சு|நேத்து|நேற்று|இன்னைக்கு|yesterday|today|ரூபாய்\S*|ஆச்சு|வந்துச்சு|வந்தது/g, ' ').replace(/\s+/g, ' ').trim(); const yd = /yesterday|நேத்து|நேற்று/.test(t); mark(); addTx(inc ? 'in' : 'out', a, c, n ? n[0].toUpperCase() + n.slice(1) : '', yd ? addD(ymd(), -1) : ymd()); if (cur === 'expenses') setTimeout(() => money(a, !inc), 60);
    return R(`${a} ரூபாய் ${inc ? 'வரவுல' : 'செலவுல'} சேர்த்துட்டேன்.`, `${inr(a)} added to ${inc ? 'money received' : c.toLowerCase()}.`);
  }
  if ((m = /(?:add|buy|வாங்க\S*)\s+(.+?)(?:\s+(?:to|in)\s+(?:the |my )?(?:shopping|list).*)?$/.exec(t)) || (m = /(.+?)\s+(?:சேர்த்துக்கோ|சேர்|ஷாப்பிங்\S*|லிஸ்ட்\S*|வாங்கணும்)/.exec(t))) { const L = m[1].split(/,| and | மற்றும் |\s*&\s*/).map((x) => x.replace(/ஷாப்பிங்\S*|லிஸ்ட்\S*|லிஸ்ட்ல/g, '').trim()).filter(Boolean); mark(); L.forEach((n) => db.shop.push({ id: uid(), n: n[0].toUpperCase() + n.slice(1) })); save(); return R(`${L.join(', ')} லிஸ்ட்ல சேர்த்துட்டேன்.`, `Added ${L.join(', ')} to shopping.`); }
  if (/time|மணி என்ன|டைம்/.test(t) && t.length < 24) return R(`இப்போ மணி ${t12(hm())}.`, `It is ${t12(hm())}.`);
  if (/weather|rain|மழை|வானிலை|வெயில்/.test(t)) return db.wx ? R(`இப்போ ${db.wx.t} டிகிரி. மழை வர வாய்ப்பு ${db.wx.p} சதவீதம்.`, `${db.wx.t} degrees now. ${db.wx.p} percent chance of rain today.`) : ACT.wx();
  if (/gold|silver|தங்க|வெள்ளி(?!க்)|கோல்ட்|சில்வர்/.test(t)) return ratesSay(R);
  if (/how much.*(spent|spend)|எவ்வளவு செலவு/.test(t)) { const k = /month|மாச|மாத/.test(t) ? 'month' : /week|வார/.test(t) ? 'week' : 'day', a = sum(within(range(k)), 'out'); return R(`${{ day: 'இன்று', week: 'இந்த வாரம்', month: 'இந்த மாதம்' }[k]} ${Math.round(a)} ரூபாய் செலவு.`, `${inr(a)} spent this ${k}.`.replace('this day', 'today')); }
  const ex = t.replace(/what is|what's|calculate|எவ்வளவு|எத்தனை/g, '').replace(/plus|கூட்டல்|பிளஸ்/g, '+').replace(/minus|மைனஸ்/g, '-').replace(/times|into|multiplied by|இன்டு|\bx\b/g, '*').replace(/divided by|by/g, '/').replace(/percent of|% of/g, '%*').replace(/percent|சதவீதம்/g, '%').replace(/\?/g, '').trim();
  if (/^[\d\s.+\-*/%()]+$/.test(ex) && /[+\-*/%]/.test(ex)) { try { const v = calc(ex); return R(`${v.toLocaleString('en-IN')}`, `${v.toLocaleString('en-IN')}`); } catch {} }
  const o = OPENERS.find((x) => x[1].test(t)); if (o) { if (o[0] === 'brief') return ACT.readBrief(); say(ta ? 'சரி, திறக்கிறேன்.' : 'Opening.'); return openPage(o[0]); }
  return false;
}
ACT.nila = () => { if (rec) { rec.stop(); return; } if (!SR) return sheet('Ask Nila', [{ k: 't', l: 'Type what you need', req: 1 }], (v) => { nilaDo(v.t); }, 'Ask'); listen(db.lang, nilaDo); };

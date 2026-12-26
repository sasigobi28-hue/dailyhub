'use strict';
/* Nila: listens, understands simple Tamil and English commands, answers aloud */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null;
function nilaState(s, t) { const n = $('#nila'); if (!n) return; n.classList.toggle('on', s === 'on'); n.classList.toggle('say', s === 'say'); $('.t', n).textContent = t || 'Nila'; }
function listen(lang, cb) {
  if (!SR) return toast('Voice needs Chrome. You can type instead.');
  if (rec) { rec.abort(); rec = null; }
  speechSynthesis.cancel(); let got = '';
  const r = rec = new SR(); r.lang = lang; r.interimResults = true; r.maxAlternatives = 1;
  r.onstart = () => { nilaState('on', 'Listening'); toast('Listening…'); };
  r.onresult = (e) => { got = [...e.results].map((x) => x[0].transcript).join(' '); nilaState('on', got); };
  r.onerror = (e) => { if (e.error === 'not-allowed') toast('Allow the microphone for Nila'); else if (e.error === 'network') toast('Voice needs internet'); };
  r.onend = () => { if (rec === r) rec = null; nilaState(); if (got.trim()) cb(got.trim()); };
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
const CATW = [['Petrol', /petrol|diesel|fuel|பெட்ரோல்|டீசல்/], ['Food', /food|lunch|dinner|tea|coffee|breakfast|hotel|சாப்பா|டீ|காபி|டிபன்|ஹோட்டல்/], ['Groceries', /milk|egg|rice|vegetable|grocer|பால்|முட்டை|அரிசி|காய்|மளிகை/], ['Health', /doctor|medicine|hospital|டாக்டர்|மருந்து|மாத்திரை/], ['Travel', /bus|train|auto|taxi|பஸ்|ட்ரெயின்|ஆட்டோ/], ['Bills', /bill|recharge|பில்|ரீசார்ஜ்/], ['Shopping', /shirt|dress|shoe|துணி|சட்டை/]];
function whenOf(t) {
  let d = ymd(), h = null;
  if (/day after tomorrow|நாளை மறுநாள்|நாளன்னைக்கு/.test(t)) d = addD(d, 2); else if (/tomorrow|நாளை|நாளைக்கு/.test(t)) d = addD(d, 1);
  let m = /(\d+)\s*(min|நிமிட|நிமிஷ|hour|மணி நேர)/.exec(t);
  if (m) { const x = new Date(Date.now() + m[1] * (/hour|மணி/.test(m[2]) ? 36e5 : 6e4)); return { d: ymd(x), h: hm(x), cut: m[0] }; }
  m = /(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.|o'?clock|மணிக்கு|மணி)|(?:\bat|by)\s+(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/.exec(t);
  if (m) { let H = +(m[1] || m[4]); const M = +(m[2] || m[5] || 0), ap = m[3] || m[6] || ''; if (H > 24 || M > 59) return { d, h, cut: '' }; if (/p/.test(ap) || /evening|night|மாலை|சாயங்கால|இரவு|ராத்திரி|மதியம்/.test(t)) { if (H < 12) H += 12; } else if (/a\.?m/.test(ap) || /morning|காலை/.test(t)) { if (H === 12) H = 0; } else if (H < 12 && d === ymd() && H * 60 + M <= new Date().getHours() * 60 + new Date().getMinutes()) H += 12; h = `${pad(H % 24)}:${pad(M)}`; return { d, h, cut: m[0] }; }
  if (/morning|காலை/.test(t)) h = '08:00'; else if (/evening|மாலை|சாயங்கால/.test(t)) h = '18:00'; else if (/night|இரவு|ராத்திரி/.test(t)) h = '20:00';
  return { d, h, cut: '' };
}
function nilaDo(raw) {
  const ta = /[\u0B80-\u0BFF]/.test(raw), t = raw.toLowerCase().replace(/(\d),(\d)/g, '$1$2').replace(/^(hey |hi |ok )?(nila|நிலா)[, ]*/, '').trim();
  const R = (a, b) => { say(ta ? a : b); if (cur) draw(); else home(); };
  let m;
  if (/remind|ஞாபக|நினைவு|ரிமைண்ட/.test(t) && !/^(open|show)/.test(t)) {
    const w = whenOf(t); let n = t.replace(w.cut, ' ').replace(/remind me( to| that| about)?|set a reminder( to| for)?|day after tomorrow|tomorrow|today|in the (morning|evening)|\b(at|in|by)\b\s*$|ஞாபக\S*|நினைவு\S*|ரிமைண்ட\S*|நாளைக்கு|நாளை|இன்னைக்கு|காலையில|காலை|மாலை|சாயங்காலம்|இரவு|மணிக்கு|மணி|வை$|வெச்சிடு|பண்ணு$/g, ' ').replace(/\b(at|in|by|on)\s*$/, '').replace(/\s+/g, ' ').trim();
    if (!n) return R('எதை ஞாபகப்படுத்தணும்னு சொல்லுங்க.', 'Tell me what to remind you about.');
    n = n[0].toUpperCase() + n.slice(1); db.rem.push({ id: uid(), n, d: w.d, h: w.h || hm(new Date(Date.now() + 36e5)), imp: '' }); save(); const r = db.rem.at(-1); return R(`சரி. ${n}, ${nice(r.d)} ${t12(r.h)}.`, `Done. ${n}, ${nice(r.d)}, ${t12(r.h)}.`);
  }
  if ((m = /^(?:take a |new |make a |write a )?(?:note|record|நோட்|குறிச்சுக்கோ|ரெக்கார்ட்)\S*(?: down| that| this| பண்ணு| பண்ணிக்கோ)?[:, ]+(.+)/.exec(raw.replace(/^(hey |hi )?(nila|நிலா)[, ]*/i, '').replace(/^\w/, (c) => c.toLowerCase())))) { db.notes.push({ id: uid(), t: m[1].slice(0, 28), b: m[1], c: db.cats[0], d: ymd() }); save(); return R('நோட்ஸ்ல எழுதிட்டேன்.', 'Saved to notes.'); }
  if (/(water|தண்ணி|தண்ணீர்|வாட்டர்)/.test(t) && (/drank|drink|had|add|குடிச்ச|குடித்த|சேர்/.test(t) || /\d/.test(t))) { m = /([\d.]+)\s*(ml|மில்லி|l\b|lit|லிட்டர்)?/.exec(t); let a = m ? parseFloat(m[1]) : 250; if (m && (/^l|லிட்/.test(m[2] || '') || (!m[2] && a < 10))) a = m[2] ? a * 1000 : a * 250; a = Math.min(5000, Math.round(a)) || 250; addWater(a); return R(`${a} மில்லி சேர்த்துட்டேன். இன்று மொத்தம் ${(drunk() / 1000).toFixed(1)} லிட்டர்.`, `Added ${a} ml. ${(drunk() / 1000).toFixed(1)} litres today.`); }
  if ((m = /(\d+(?:\.\d+)?)/.exec(t)) && /spent|spend|paid|expense|bought|rupees|rs\b|₹|செலவு|கொடுத்தேன்|வாங்கினேன்|ரூபாய்|received|salary|got|வந்துச்சு|வந்தது|சம்பளம்|வரவு/.test(t)) {
    const inc = /received|salary|\bgot\b|வந்துச்சு|வந்தது|சம்பளம்|வரவு/.test(t), a = +m[1], c = inc ? (/salary|சம்பளம்/.test(t) ? 'Salary' : 'Other income') : (CATW.find((x) => x[1].test(t)) || ['Other'])[0];
    const n = t.replace(m[0], ' ').replace(/i |spent|spend|paid|bought|received|rupees|rs\b\.?|₹|\b(on|for|from|as|the|got)\b|செலவு\S*|பண்ணேன்|பண்ணினேன்|கொடுத்தேன்|ரூபாய்\S*|ஆச்சு|வந்துச்சு|வந்தது/g, ' ').replace(/\s+/g, ' ').trim(); addTx(inc ? 'in' : 'out', a, c, n ? n[0].toUpperCase() + n.slice(1) : ''); if (cur === 'expenses') setTimeout(() => money(a, !inc), 60);
    return R(`${a} ரூபாய் ${inc ? 'வரவுல' : 'செலவுல'} சேர்த்துட்டேன்.`, `${inr(a)} added to ${inc ? 'money received' : c.toLowerCase()}.`);
  }
  if ((m = /(?:add|buy|வாங்க\S*)\s+(.+?)(?:\s+(?:to|in)\s+(?:the |my )?(?:shopping|list).*)?$/.exec(t)) || (m = /(.+?)\s+(?:சேர்த்துக்கோ|சேர்|ஷாப்பிங்\S*|லிஸ்ட்\S*|வாங்கணும்)/.exec(t))) { const L = m[1].split(/,| and | மற்றும் |\s*&\s*/).map((x) => x.replace(/ஷாப்பிங்\S*|லிஸ்ட்\S*|லிஸ்ட்ல/g, '').trim()).filter(Boolean); L.forEach((n) => db.shop.push({ id: uid(), n: n[0].toUpperCase() + n.slice(1) })); save(); return R(`${L.join(', ')} லிஸ்ட்ல சேர்த்துட்டேன்.`, `Added ${L.join(', ')} to shopping.`); }
  if (/time|மணி என்ன|டைம்/.test(t) && t.length < 24) return R(`இப்போ மணி ${t12(hm())}.`, `It is ${t12(hm())}.`);
  if (/weather|rain|மழை|வானிலை|வெயில்/.test(t)) return db.wx ? R(`இப்போ ${db.wx.t} டிகிரி. மழை வர வாய்ப்பு ${db.wx.p} சதவீதம்.`, `${db.wx.t} degrees now. ${db.wx.p} percent chance of rain today.`) : ACT.wx();
  if (/how much.*(spent|spend)|எவ்வளவு செலவு/.test(t)) { const k = /month|மாச|மாத/.test(t) ? 'month' : /week|வார/.test(t) ? 'week' : 'day', a = sum(within(range(k)), 'out'); return R(`${{ day: 'இன்று', week: 'இந்த வாரம்', month: 'இந்த மாதம்' }[k]} ${Math.round(a)} ரூபாய் செலவு.`, `${inr(a)} spent this ${k}.`.replace('this day', 'today')); }
  const ex = t.replace(/what is|what's|calculate|எவ்வளவு|எத்தனை/g, '').replace(/plus|கூட்டல்|பிளஸ்/g, '+').replace(/minus|மைனஸ்/g, '-').replace(/times|into|multiplied by|இன்டு|\bx\b/g, '*').replace(/divided by|by/g, '/').replace(/percent of|% of/g, '%*').replace(/percent|சதவீதம்/g, '%').replace(/\?/g, '').trim();
  if (/^[\d\s.+\-*/%()]+$/.test(ex) && /[+\-*/%]/.test(ex)) { try { const v = calc(ex); return R(`${v.toLocaleString('en-IN')}`, `${v.toLocaleString('en-IN')}`); } catch {} }
  const o = OPENERS.find((x) => x[1].test(t)); if (o) { if (o[0] === 'brief') return ACT.readBrief(); say(ta ? 'சரி, திறக்கிறேன்.' : 'Opening.'); return openPage(o[0]); }
  R('அது எனக்கு இன்னும் தெரியாது. “200 பெட்ரோல் செலவு” மாதிரி சொல்லிப் பாருங்க.', 'I can’t do that yet. Try “spent 200 on petrol” or “remind me to call the bank at 5”.');
}
ACT.nila = () => { if (rec) { rec.stop(); return; } if (!SR) return sheet('Ask Nila', [{ k: 't', l: 'Type what you need', req: 1 }], (v) => nilaDo(v.t), 'Ask'); listen(db.lang, nilaDo); };

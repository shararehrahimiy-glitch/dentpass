{
'use strict';
const D = window.DATA, Q = D.q, byId = Object.fromEntries(Q.map(q => [q.id, q]));
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KEYS = ['ა', 'ბ', 'გ', 'დ', 'ე'];
const LN = { en: 'English', fa: 'فارسی' };

/* ---------- saved state (this device only) ---------- */
const SK = 'dentres.v1';
const fresh = () => ({ set: { ui: 'en', lang: 'en', exam: '', gt: 'q', gn: 20, theme: 'auto', color: 'fresh', rem: false, rt: '19:00', name: '' }, ans: {}, mist: [], days: {}, daily: {}, medals: {}, quiz: 0, perfect: 0, cleared: 0, intro: 0, nudge: '', rules: '', guest: false, words: {}, stars: {}, wl: '', v: 3 });
let S = fresh();
const adopt = o => { const f = fresh(); S = { ...f, ...o, set: { ...f.set, ...(o.set || {}) }, v: 3 }; S.mist = S.mist.filter(id => byId[id]); S.words = Object.fromEntries(Object.entries(S.words || {}).filter(([w, x]) => D.g[w] && x && Array.isArray(x.q) && x.q.some(i => byId[i])).map(([w, x]) => [w, { t: +x.t || 0, q: x.q.filter(i => byId[i]) }])); S.stars = Object.fromEntries(Object.entries(S.stars || {}).filter(x => byId[x[0]])); if (!o.v && S.set.color === 'navy') S.set.color = 'fresh'; };
try { const v = JSON.parse(localStorage.getItem(SK)); if (v) adopt(v); } catch (e) { }
const save = () => { try { localStorage.setItem(SK, JSON.stringify(S)); } catch (e) { } };

/* ---------- dates ---------- */
const ds = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const at = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const plus = (s, n) => { const d = at(s); d.setDate(d.getDate() + n); return ds(d); };
const left = () => S.set.exam ? Math.round((at(S.set.exam) - at(ds())) / 864e5) : null;
const day = (k = ds()) => S.days[k] || { n: 0, ok: 0, m: 0 };
const touch = f => { const k = ds(), d = { ...day(k) }; f(d); S.days[k] = d; };
const streak = () => { let k = ds(), n = 0; if (!day(k).n) k = plus(k, -1); while (day(k).n) { n++; k = plus(k, -1); } return n; };
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const qotd = () => Q[hash(ds()) % Q.length];
const goalMin = () => S.set.gt === 'h' ? S.set.gn * 60 : S.set.gn;
const goalNow = () => S.set.gt === 'q' ? day().n : Math.floor(day().m);
const goalTxt = () => { const n = S.set.gn; return S.set.gt === 'q' ? `${n} question${n == 1 ? '' : 's'}` : S.set.gt === 'm' ? `${n} minutes` : `${n} hour${n == 1 ? '' : 's'}`; };
const goalPct = () => Math.min(100, Math.round(100 * goalNow() / goalMin()));
const dl = k => (S.daily[ds()] || {})[k];
const mark = k => { const t = ds(); S.daily[t] = { ...(S.daily[t] || {}), [k]: 1 }; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Georgian version ---------- texts: ka.js; explanations and clues: ka-data.js, loaded only when needed */
const ka = () => S.set.ui === 'ka', KU = window.KA_UI;
// Georgian dates are written by hand, because many phones have no Georgian date names
const KM = 'იანვარი თებერვალი მარტი აპრილი მაისი ივნისი ივლისი აგვისტო სექტემბერი ოქტომბერი ნოემბერი დეკემბერი'.split(' '), KD = 'კვი ორშ სამ ოთხ ხუთ პარ შაბ'.split(' ');
const fmt = (d, o) => !ka() ? d.toLocaleString('en-US', o) : [o.weekday && KD[d.getDay()], o.day && `${d.getDate()} ${o.month === 'long' ? KM[d.getMonth()] : KM[d.getMonth()].slice(0, 3)}${o.year ? ' ' + d.getFullYear() : ''}`, o.hour && String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')].filter(Boolean).join(', ');
const tr = s => { if (!ka()) return s; const t = s.trim(); if (!t) return s; let v = KU.T[t]; if (v === undefined) for (const [re, to] of KU.P) { const m = t.match(re); if (m) { const w = typeof to === 'function' ? to(...m) : to.replace(/([$~])(\d)/g, (_, c, n) => c === '$' ? m[n] : tr(m[n])); if (w !== t) { v = w; break; } } } return v === undefined ? s : s.match(/^\s*/)[0] + v + s.match(/\s*$/)[0]; };
const USER = '.pr>b,#ms>div,.geo,[data-user]';  // texts written by people, and the questions, stay as they are
function loc(el) {
  if (!ka() || !el) return; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
  while (n = w.nextNode()) if (/[A-Za-z]/.test(n.data) && !n.parentElement.matches(USER)) { const v = tr(n.data); if (v !== n.data) n.data = v; }
  for (const e of el.querySelectorAll('[aria-label],[placeholder]')) for (const a of ['aria-label', 'placeholder']) if (e.hasAttribute(a)) e.setAttribute(a, tr(e.getAttribute(a)));
}
const kaData = () => { if (!ka() || window.KA || $('#kad')) return; const x = document.createElement('script'); x.id = 'kad'; x.src = 'ka-data.js'; x.onload = () => { if (view === 'card') draw(1); }; x.onerror = () => x.remove(); document.head.append(x); };
const setUi = () => { document.documentElement.lang = S.set.ui; $('#nv').innerHTML = ''; $('nav').setAttribute('aria-label', ka() ? tr('Main') : 'Main'); kaData(); try { window.DentApp?.setLang?.(S.set.ui); } catch (e) { } };

/* ---------- icons ---------- */
const svgIc = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, ic = n => svgIc(window.ICONS[n]);  // drawings: icons.js

/* ---------- shell ---------- */
let view = 'home', timer;
const toast = t => { $('#toast').textContent = tr(t); clearTimeout(timer); timer = setTimeout(() => $('#toast').textContent = '', 2200); };
const nice = (d, o = {}) => fmt(d, { month: 'short', day: 'numeric', year: 'numeric', ...o });
const ago = t => { const n = Math.round((at(ds()) - at(ds(new Date(t)))) / 864e5); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : n + ' days ago'; };
const lastRead = t => t ? `Last read: ${nice(new Date(t))} (${ago(t)})` : 'First time reading';
const head = (t, back) => $('#hd').innerHTML = (back ? `<a class="ic" href="#${back}" aria-label="Back">${ic('back')}</a>` : '') + `<b>${esc(t)}</b>` + (view === 'home' ? `<time datetime="${ds()}">${nice(new Date(), { weekday: 'short' })}</time>` : '');
const NAV = [['home', 'home', 'Home'], ['study', 'cards', 'Study'], ['review', 'review', 'Review'], ['plan', 'plan', 'Plan'], ['more', 'more', 'More']];
const tab = { card: 'study', mistakes: 'review', partners: 'more', prefs: 'more', words: 'study', contact: 'more', support: 'more', sources: 'more', privacy: 'more', medals: 'more', account: 'more', rules: 'more', room: 'more' };
const li = (href, icon, b, s, em = '', cls = '') => `<a class="li ${cls}" href="#${href}">${ic(icon)}<span><b>${b}</b><small>${s}</small></span><em>${em}</em></a>`;
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

const night = matchMedia('(prefers-color-scheme: dark)'), theme = () => { const d = document.documentElement.dataset; d.color = S.set.color; d.theme = S.set.color === 'white' ? 'light' : S.set.theme === 'auto' ? (night.matches ? 'dark' : 'light') : S.set.theme; };
night.addEventListener('change', theme);

/* ---------- dental arch: 32 teeth fill as the bank is studied ---------- */
function arch(p) {
  let s = ''; const full = p * 32;
  for (let i = 0; i < 32; i++) {
    const up = i < 16, k = up ? i : 31 - i, t = Math.PI * (k + .5) / 16, d = Math.min(k, 15 - k);
    const cx = 170 - Math.cos(t) * 138, cy = up ? 158 - Math.sin(t) * 130 : 182 + Math.sin(t) * 130;
    const w = [30, 30, 28, 23, 22, 21, 19, 22][d], h = [30, 30, 30, 26, 25, 24, 22, 22][d], a = (up ? 1 : -1) * (t * 180 / Math.PI - 90);
    const f = Math.max(0, Math.min(1, full - i));
    s += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${a.toFixed(1)})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="8" fill="var(--tooth)" opacity="${(.28 + .72 * f).toFixed(2)}"/>${d < 3 ? `<path d="M${-w / 4} 0H${w / 4}M0 ${-h / 4}V${h / 4}" stroke="var(--hero)" stroke-width="2" stroke-linecap="round" opacity=".6"/>` : ''}</g>`;
  }
  return `<svg viewBox="0 0 340 340" role="img" aria-label="Dental arch, ${Math.round(p * 100)} percent of the available questions studied">${s}</svg>`;
}

const V = {};
/* Web version: how to put it on the Home Screen. Shown before studying starts, because an iPhone keeps the progress of Safari and of the Home Screen icon apart. */
const NEW = 'https://dentpassge.github.io/';  // the first web address only shows this notice (window.DENT_MOVED)
const webHint = () => window.DENT_MOVED ? `<div class="note" style="margin:16px 0"><b>DentPass has a new address</b>1. Copy your progress. 2. Open the new address and add it to your Home Screen. 3. There, go to More, Settings, Restore and paste it.<div class="row" style="margin-top:10px"><button class="b" data-a="copy">Copy my progress</button><a class="b p" href="${NEW}">Open the new address</a></div><div id="bk"></div></div>` : !window.DENT_WEB || S.nohint || matchMedia('(display-mode: standalone)').matches || navigator.standalone ? '' : `<div class="note" id="wh" style="margin:16px 0"><b>First, add DentPass to your Home Screen</b>${/iP(hone|ad|od)/.test(navigator.userAgent) ? 'Open this page in Safari, tap the Share button (it can be inside the \u00b7\u00b7\u00b7 menu), then tap Add to Home Screen. Your progress is saved separately there, so do this before you start.' : 'Open your browser menu and choose Add to Home screen or Install.'}<button class="b w" style="margin-top:10px" data-a="nohint">Not now</button></div>`;
V.home = () => {
  head('DentPass GE');
  const seen = Object.keys(S.ans).length, d = left(), rv = revList().length;
  const items = [
    ['qotd', 'star', 'Question of the day', 'One question, new every day', dl('qotd')],
    ['quiz', 'flag', 'Quick quiz', seen < 5 ? 'Opens after you have read 5 questions' : `${Math.min(15, seen)} random questions you have read before`, dl('quiz'), seen < 5],
    ['practice', 'cards', 'Daily practice', `Goal: ${goalTxt()} · ${goalPct()}% done`, goalPct() >= 100],
    ['rev5', 'clock', 'Review', rv ? 'Up to 10 questions you have read before' : 'Opens after your first questions', dl('review'), !rv]];
  const done = items.filter(x => x[4]).length;
  return `<div class="hero"><div><h1>${S.set.name ? 'Hi, ' + esc(S.set.name) : 'Ready for the residency exam?'}</h1>
  <div class="arch">${arch(seen / Q.length)}<div class="mid">${d === null ? `<a class="pill" href="#prefs">${ic('plan')}Set your exam date</a>` : d > 0 ? `<b>${d}</b>day${d === 1 ? '' : 's'} to exam` : d === 0 ? '<b>Today</b>is the day' : `Exam date passed<a class="pill again" href="#prefs">${ic('plan')}Set a new date</a>`}</div></div>
  <div class="stats"><div><b>${seen}/${Q.length}</b><span>questions read</span></div><div><b>${streak()}</b><span>day streak</span></div><div><b>${S.mist.length}</b><span>mistakes to fix</span></div></div></div></div>
  ${webHint()}<h2>Today's challenge: ${done} of 4</h2>${items.map(x => `<button class="li ${x[4] ? 'done' : x[5] ? 'lock' : ''}" data-go="${x[0]}" ${x[5] && !x[4] ? 'aria-disabled="true"' : ''}>${ic(x[4] ? 'ok' : x[1])}<span><b>${x[2]}</b><small>${x[3]}</small></span><em>${x[4] ? 'Done' : x[5] ? ic('lock') + 'Locked' : 'Start'}</em></button>`).join('')}
  <h2>Keep going</h2>${li('mistakes', 'x', 'Mistakes', 'They stay until you say you know them', S.mist.length || '')}${li('partners', 'people', 'Study partners', 'Find someone to study and chat with')}${li('medals', 'medal', 'Medals', 'Collect all ' + MED.length, Object.keys(S.medals).length + '/' + MED.length)}`;
};
const TI = window.TOPIC_ICONS;
const NREP = Object.keys(D.rep).length, orig = Object.fromEntries(Object.entries(D.rep).map(([a, b]) => [b, +a]));  // D.rep: { question: its repeated bank number }
const inT = (q, k) => q.t.includes(k);
/* ---------- saved words ---------- S.words = { word: { q: [question numbers, up to 5; the first is where it was saved], t: time } } */
const nWords = () => Object.keys(S.words).length, wLang = () => S.wl || S.set.lang, mean = (w, l) => D.g[w]?.[l === 'fa' ? 1 : 0] || '';
let ghost = {};  // words just removed: they stay on the page until you leave it, so a wrong tap can be undone
const starWord = (w, id) => { const x = S.words[w]; if (x) { ghost[w] = x; delete S.words[w]; } else S.words[w] = ghost[w] || { q: [id], t: Date.now() }; save(); toast(x ? 'Removed from Saved words' : 'Added to Saved words'); };
const noteWord = (w, id) => { const x = S.words[w]; if (x && !x.q.includes(id) && x.q.length < 5) { x.q.push(id); save(); } };
const starBtn = (w, c = '') => `<button class="st ${S.words[w] ? 'on' : ''} ${c}" data-star="${w}" aria-pressed="${!!S.words[w]}" aria-label="${S.words[w] ? 'Remove from Saved words' : 'Save this word'}">${ic('star')}</button>`;
let ghostQ = {}, savedTab = 'w';
const nStars = () => Object.keys(S.stars).length, starIds = () => Object.entries(S.stars).sort((a, b) => b[1] - a[1]).map(x => +x[0]);
const starQ = id => { const t = S.stars[id]; if (t) { ghostQ[id] = t; delete S.stars[id]; } else S.stars[id] = ghostQ[id] || Date.now(); save(); toast(t ? 'Removed from Starred questions' : 'Added to Starred questions'); };
const starQBtn = id => `<button class="st ${S.stars[id] ? 'on' : ''}" data-sq="${id}" aria-pressed="${!!S.stars[id]}" aria-label="${S.stars[id] ? 'Remove the star from this question' : 'Star this question'}">${ic('star')}</button>`;
const savedLi = () => li('words', 'star', 'Saved', 'Words and questions you marked with a star', (ka() ? 0 : nWords()) + nStars() || '');
V.words = () => {
  head('Saved', 'study'); if (ka()) return savedQs();
  return `<div class="tabs">${[['w', 'Words', nWords()], ['q', 'Questions', nStars()]].map(([k, t, n]) => `<button data-sv="${k}" class="${savedTab === k ? 'on' : ''}" aria-pressed="${savedTab === k}">${ic('star')}${t} (${n})</button>`).join('')}</div>` + (savedTab === 'w' ? savedWords() : savedQs());
};
const langSeg = (l, t) => `<p class="mut sm" style="margin-top:6px">${t}</p><div class="seg">${['fa', 'en'].map(k => `<button data-wl="${k}" class="${l === k ? 'on' : ''}" aria-pressed="${l === k}">${LN[k]}</button>`).join('')}</div>`;
const savedQs = () => {
  const l = wLang(), L = Object.entries({ ...ghostQ, ...S.stars }).sort((a, b) => b[1] - a[1]).map(x => byId[x[0]]);
  if (!L.length) return `<h1>No starred questions yet</h1><p style="margin:8px 0 16px">Tap the star at the top of a question you want to read again. It appears here.</p><a class="b p w" href="#study">Go to Study</a>`;
  return `<h1>${nStars()} starred question${nStars() === 1 ? '' : 's'}</h1>${nStars() ? '<button class="b p w" style="margin:12px 0" data-go="stars">Study all starred questions</button>' : ''}${ka() ? '' : langSeg(l, 'Show translations in')}
  <div style="margin-top:14px">${L.map(q => `<div class="vw"><button class="vo" data-oq="${q.id}"><b class="geo" lang="ka" style="font-size:16px">${esc(q.g)}</b>${ka() ? '' : `<span class="${l === 'fa' ? 'fa' : ''}" lang="${l}"${l === 'fa' ? ' style="text-align:right"' : ''}>${esc(l === 'fa' ? q.f : q.e)}</span>`}<small class="mut">Question ${q.id} \u00b7 ${lastRead(S.ans[q.id]?.t)}</small></button>${starQBtn(q.id)}</div>`).join('')}</div>`;
};
const savedWords = () => {
  const l = wLang(), W = Object.entries({ ...ghost, ...S.words }).sort((a, b) => b[1].t - a[1].t);
  if (!W.length) return `<h1>No saved words yet</h1><p style="margin:8px 0 16px">In any question, tap a Georgian word to see its meaning, then tap the star next to it. The word appears here with a link to its question.</p><a class="b p w" href="#study">Go to Study</a>`;
  return `<h1>${nWords()} saved word${nWords() === 1 ? '' : 's'}</h1>${langSeg(l, 'Show meanings in')}
  <div style="margin-top:14px">${W.map(([w, x]) => `<div class="vw"><button class="vo" data-word="${w}" data-id="${x.q[0]}"><b class="geo" lang="ka">${w}</b><span class="${l === 'fa' ? 'fa' : ''}" lang="${l}">${esc(mean(w, l))}</span><small class="mut">Question ${x.q[0]}</small></button>${starBtn(w)}${x.q.length > 1 ? `<div class="vq">${x.q.slice(1).map(i => `<button class="b" data-word="${w}" data-id="${i}">Question ${i}</button>`).join('')}</div>` : ''}</div>`).join('')}</div>`;
};
V.study = () => {
  head('Study'); const seen = Q.filter(q => S.ans[q.id]).length;
  return `<h1>Study</h1><button class="li" data-go="all" style="margin-top:14px">${ic('cards')}<span><b>All questions in order</b><small>${seen} of ${Q.length} read</small><div class="bar"><i style="width:${100 * seen / Q.length}%"></i></div></span><em>${seen && seen < Q.length ? 'Continue' : 'Open'}</em></button>
    ${savedLi()}
    <h2>Special lists</h2><p class="mut sm">The official bank has ${(Q.length + NREP).toLocaleString('en-US')} numbers. ${NREP} of them repeat another question, with the same answer, so the app shows each question once.</p>
    ${[['rep', 'rep', 'Repeated questions', 'They appear twice in the official bank'], ['keys', 'key', 'Wrong in the official key', 'Choose the official answer to get the point in the exam']].map(([k, i, t, x]) => { const L = Q.filter(q => k === 'rep' ? D.rep[q.id] : q.sn), n = L.filter(q => S.ans[q.id]).length; return `<button class="li" data-go="${k}">${ic(i)}<span><b>${t}</b><small>${x}</small><small>${n} of ${L.length} read</small></span><em>${L.length}</em></button>`; }).join('')}
    <h2>By topic</h2><p class="mut sm">${Q.length < D.bank ? Q.length + ' of ' + D.bank.toLocaleString('en-US') + ' different official questions are ready.' : 'All ' + D.bank.toLocaleString('en-US') + ' different official questions are here.'} A question that fits several topics appears in each of them.</p>` +
    Object.entries(D.topics).map(([k, t]) => { const l = Q.filter(q => inT(q, k)), n = l.filter(q => S.ans[q.id]).length; return l.length ? `<button class="li k${TI[k][0]}" data-go="topic:${k}">${svgIc(TI[k][1])}<span><b>${esc(t)}</b><small>${n} of ${l.length} read</small><div class="bar"><i style="width:${100 * n / l.length}%"></i></div></span><em>${n && n < l.length ? 'Continue' : 'Open'}</em></button>` : `<button class="li k${TI[k][0]}" disabled>${svgIc(TI[k][1])}<span><b>${esc(t)}</b><small>Coming soon: about ${D.tot[k]} questions</small></span></button>`; }).join('') +
    `<h2>Find a question</h2><input id="find" type="search" aria-label="Search questions" placeholder="Number, Georgian, English or Persian"><div id="res"></div>`;
};
const revTabs = () => `<div class="seg" style="margin:8px 0 20px">${[['review', 'All read'], ['mistakes', `Mistakes (${S.mist.length})`]].map(([k, t]) => `<a href="#${k}" class="${view === k ? 'on' : ''}" ${view === k ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</div>`;
V.review = () => {
  head('Review'); const l = Object.entries(S.ans).filter(x => byId[x[0]]).sort((a, b) => b[1].t - a[1].t);
  if (!l.length) return revTabs() + `<h1>Nothing to review yet</h1><p class="mut" style="margin:8px 0 16px">Every question you answer is kept here, so you can go over it again.</p><button class="b p" data-go="all">Start studying</button>`;
  const g = {}; for (const [id, a] of l) { const k = ds(new Date(a.t)); (g[k] ||= []).push([id, a]); }
  const nm = k => k === ds() ? 'Today' : k === plus(ds(), -1) ? 'Yesterday' : fmt(at(k), { month: 'long', day: 'numeric' });
  return revTabs() + `<h1>${l.length} question${l.length === 1 ? '' : 's'} read</h1><div class="row" style="margin-top:14px"><button class="b p" data-go="rand">${Math.min(10, l.length)} random</button><button class="b" data-go="rev">All, oldest first</button></div>` +
    Object.entries(g).slice(0, 14).map(([k, v]) => `<h2>${nm(k)}</h2>` + v.slice(0, 40).map(([id, a]) => { const q = byId[id]; return `<button class="li" data-go="one:${id}"><span><b class="geo">${esc(q.g)}</b>${ka() ? '' : `<small>${esc(q.e)}</small>`}<small>${lastRead(a.t)}</small></span><em style="color:var(--${a.last ? 'ok' : 'bad'})">${a.last ? 'Right' : 'Wrong'}</em></button>`; }).join('')).join('');
};
V.mistakes = () => {
  head('Review');
  if (!S.mist.length) return revTabs() + `<h1>No mistakes waiting</h1><p class="mut" style="margin:8px 0 16px">When you answer a question wrong, it is saved here until you tell the app you have learned it.</p><button class="b p" data-go="all">Start studying</button>`;
  return revTabs() + `<h1>${S.mist.length} to learn</h1><p class="mut" style="margin:8px 0 14px">After each question the app asks if you need to come back to it. Choose No and it leaves this list.</p><button class="b p w" data-go="mist">Practice my mistakes</button>` + S.mist.map(id => { const q = byId[id]; return q ? `<button class="li" data-go="one:${id}"><span><b class="geo">${esc(q.g)}</b>${ka() ? '' : `<small>${esc(q.e)}</small>`}<small>${lastRead(S.ans[id]?.t)}</small></span></button>` : ''; }).join('');
};
V.plan = () => {
  head('Plan & progress');
  const d = left(), seen = Object.keys(S.ans).length, rem = Q.length - seen, ks = [...Array(7)].map((_, i) => plus(ds(), i - 6)), u = k => S.set.gt === 'q' ? day(k).n : Math.round(day(k).m), mx = Math.max(goalMin(), ...ks.map(u), 1);
  const tot = Object.values(S.ans).reduce((a, x) => [a[0] + x.n, a[1] + x.ok], [0, 0]);
  return `<h1>${d === null ? 'When is your exam?' : d > 0 ? `${d} day${d === 1 ? '' : 's'} to your exam` : d === 0 ? 'Your exam is today' : 'Your exam date has passed'}</h1>
  <p class="mut" style="margin:8px 0">${d > 0 ? (rem ? `${rem} unread questions in the app: about ${Math.ceil(rem / d)} a day.` : 'You have read every question in the app. Keep reviewing.') : 'Set the date to get a daily pace.'}</p><a class="b" href="#prefs">Change date, goal or reminder</a>
  <h2>Today</h2><div class="box" style="margin:0"><b>${goalNow()} of ${goalMin()} ${S.set.gt === 'q' ? 'questions' : 'minutes'}</b><div class="bar"><i style="width:${goalPct()}%"></i></div></div>
  <h2>Last 7 days</h2><div class="box wk">${ks.map(k => `<div>${u(k)}<i style="height:${Math.round(78 * u(k) / mx)}px"></i>${fmt(at(k), { weekday: 'short' })}</div>`).join('')}</div>
  <h2>Progress by topic</h2><div class="box pt">${Object.entries(D.topics).map(([k, t]) => { const l = Q.filter(q => inT(q, k)), n = l.filter(q => S.ans[q.id]?.last).length; return `<div class="${l.length ? '' : 'dim'}"><p>${esc(t)}: <b>${l.length ? `${n} of ${l.length}</b> correct last time` : 'coming soon</b>'}</p><div class="bar"><i style="width:${l.length ? 100 * n / l.length : 0}%"></i></div></div>`; }).join('')}</div>
  <p style="margin-top:18px">Overall accuracy: <b>${tot[0] ? Math.round(100 * tot[1] / tot[0]) + '%' : 'no answers yet'}</b></p>`;
};
let stats = null, asked = 0;
const askStats = async () => { if (!AUTH || !U || Date.now() - asked < 60000) return; asked = Date.now(); try { stats = await rpc('owner_stats'); if (stats && view === 'more') draw(1); } catch (e) { } };
V.more = () => { head('More'); askStats(); return `<h1>More</h1>` + (stats && U ? `<p class="mut sm" id="os" style="margin:4px 0 10px">${stats.users} registered user${stats.users === 1 ? '' : 's'}, ${stats.week} new this week. Only you can see this.</p>` : '') + li('account', 'user', 'Account', U ? esc(U.email) : 'Register with your email') + li('prefs', 'gear', 'Settings', 'Language, exam date, goal, reminder') + li('plan', 'plan', 'Plan & progress', 'Countdown, daily goal, results') + savedLi() + li('medals', 'medal', 'Medals', 'What you have earned') + li('partners', 'people', 'Study partners', 'Find people and chat') + li('sources', 'link', 'Official exam sources', 'Ministry pages and the question bank') + li('contact', 'mail', 'Feedback & contact', 'Report an error or send an idea') + li('support', 'heart', window.DENT_IOS ? 'About DentPass' : 'Support DentPass', window.DENT_IOS ? 'Free for everyone' : 'Free for everyone, kept going by your help') + li('privacy', 'lock', 'Privacy', 'What is stored and where'); };
const seg = (id, v, o) => `<div class="seg" id="${id}">${o.map(([k, t]) => `<button data-set="${id}:${k}" class="${v === k ? 'on' : ''}" aria-pressed="${v === k}">${t}</button>`).join('')}</div>`;
const uiSeg = () => seg('ui', S.set.ui, [['en', 'English'], ['ka', 'ქართული']]);
V.prefs = () => {
  head('Settings', 'more'); const s = S.set;
  return `<h1>Settings</h1><h2>Language</h2><div class="box"><label>App language</label>${uiSeg()}${ka() ? '</div>' : `<label>Default translation language</label>${seg('lang', s.lang, [['en', 'English'], ['fa', 'فارسی']])}<p class="mut sm">Used for the translate button and for word meanings.</p></div>`}
  <h2>You and your exam</h2><div class="box"><label for="f-name">Your name (optional)</label><input id="f-name" data-f="name" maxlength="24" value="${esc(s.name)}"><label for="f-exam">Exam date</label><input id="f-exam" data-f="exam" type="date" value="${esc(s.exam)}">
  <label>Daily goal</label>${seg('gt', s.gt, [['q', 'Questions'], ['m', 'Minutes'], ['h', 'Hours']])}<input id="f-gn" data-f="gn" type="number" inputmode="numeric" min="1" max="500" aria-label="Daily goal amount" value="${s.gn}">
  </div><h2>Reminder</h2><div class="box"><label>Daily reminder</label>${seg('rem', s.rem ? 'on' : 'off', [['on', 'On'], ['off', 'Off']])}<input id="f-rt" data-f="rt" type="time" aria-label="Reminder time" value="${esc(s.rt)}"><p class="mut sm">${window.DentApp ? 'Your phone will remind you every day at this time.' : window.DENT_WEB ? 'Daily notifications are not available in the web version.' : 'Phone notifications work in the phone app. This web preview saves your choice but cannot send them.'}</p></div>
  <h2>Appearance</h2><div class="box"><label>Color</label><div class="sw">${[['fresh', 'Fresh', '#0b72d9,#0aa391 60%,#ffc933 60%'], ['navy', 'Navy blue', '#12305f,#5f8fd6'], ['raspberry', 'Raspberry', '#b81f45,#ff9db3'], ['white', 'White & light', '#ffffff,#cfe0ee']].map(c => `<button data-set="color:${c[0]}" class="${s.color === c[0] ? 'on' : ''}" aria-pressed="${s.color === c[0]}"><i style="background:linear-gradient(90deg,${c[2]})"></i>${c[1]}</button>`).join('')}</div>
  <label>Light or dark</label>${seg('theme', s.theme, [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']])}${s.color === 'white' ? '<p class="mut sm">The white color is always light.</p>' : ''}</div>
  <h2>Backup</h2><div class="row"><button class="b" data-a="copy">Copy my progress</button><button class="b" data-a="restore">Restore</button></div><div id="bk"></div><button class="b w" style="margin-top:10px;color:var(--bad)" data-a="reset">Erase all progress</button>`;
};
V.medals = () => {
  head('Medals', 'more');
  const got = Object.keys(S.medals).length, pc = Math.round(100 * got / MED.length);
  return `<h1>${got} of ${MED.length} medals</h1><div class="bar big" role="progressbar" aria-label="Medals earned" aria-valuemin="0" aria-valuemax="${MED.length}" aria-valuenow="${got}"><i style="width:${pc}%"></i></div><div class="md">${MED.map(m => {
    const on = S.medals[m[0]], [col, art] = m[4], c = on ? col : 'var(--medal)', f = on ? '#fff' : 'var(--medal-ink)';
    return `<div class="${on ? 'on' : ''}"><svg viewBox="0 0 72 84" aria-hidden="true"><path d="M20 0h13l7 28H27zM52 0H39l-7 28h13z" fill="${on ? 'var(--red)' : 'var(--medal-line)'}"/><circle cx="36" cy="52" r="${on ? 31 : 30}" fill="${c}" ${on ? '' : 'stroke="var(--medal-line)" stroke-width="2"'}/><circle cx="36" cy="52" r="26.500" fill="none" stroke="${f}" stroke-opacity="${on ? .45 : .35}" stroke-width="1.500"/>${art.replace(/F/g, f).replace(/B/g, c)}</svg><b>${m[1]}</b><span>${m[2]}</span></div>`;
  }).join('')}</div>`;
};
/* ---------- study partners: private chat and groups of up to 5 ---------- */
const RULES = [
  ['For everyone', ['This section is only for people aged 18 and over.', 'Be respectful. No insults, threats, sexual talk or racism.', 'Text only: no links, photos, videos or ads. Messages with rude words are not sent.', "Use a nickname. Do not share your phone number, address or ID number.", 'If someone bothers you, block and report them. We read the reports and can delete messages or ban a user.', 'Your nickname, exam session, short bio and messages are stored on our server so your partners can see them. You can delete everything at any time.']],
  ['Private chat', ['A chat starts with a request. The other person must accept before you can write more.', 'Anyone can decline a request without giving a reason. Do not keep asking.', 'What someone writes in a private chat stays there. Do not copy it into a group.', 'Either person can delete the chat. It is then deleted for both.', 'If you block someone, your chat is deleted and you no longer see each other.']],
  ['Making a group', ['A group has up to 5 people, including the person who makes it.', 'The person who makes the group is its admin. You can run up to 3 groups.', 'Give the group a clear, polite name, and keep the talk about studying.', 'If the admin leaves, the member who has been there longest becomes admin.']],
  ['Adding someone to a group', ['Only the admin can invite or remove people.', 'Ask the person first. They join only when they accept the invitation.', 'Open invitations count toward the 5 places.', 'Before accepting, an invited person sees the group name and members, but no messages. After accepting, they can also read earlier messages.', 'You cannot invite someone who has blocked you.', 'Everyone can leave a group at any time.']]];
const blank = () => ({ tab: 'find', me: undefined, list: [], rooms: [], blocks: [], err: '', id: '', msgs: [], form: 0, pick: 0 });
let C = blank();
const room = () => C.rooms.find(r => r.id === C.id), rname = r => r.kind === 'group' ? r.name : r.who.find(w => w.id !== U.id)?.name || 'Chat';
const rulesHtml = () => RULES.map(([h, l]) => `<h2>${h}</h2><ul class="rl">${l.map(x => `<li>${x}</li>`).join('')}</ul>`).join('');
async function sync() {
  if (!AUTH || !U || !S.rules) return;
  try { C.me = await rpc('me_get'); if (C.me) [C.list, C.rooms, C.blocks] = await Promise.all([rpc('partners'), rpc('rooms_get'), rpc('blocks_get')]); C.err = ''; } catch (e) { C.err = e.message; }
  const typing = /INPUT|SELECT/.test(document.activeElement?.tagName) || $('#dlg'); if ((view === 'partners' || view === 'room' && !$('#sf')) && !typing) draw(1);
}
async function act(f, ok) { try { await f(); if (ok) toast(ok); } catch (e) { toast(e.message); if (e.why === 'gone') go('partners'); return false; } await sync(); return true; }
V.rules = () => { head('Rules', 'partners'); return `<h1>Rules for study partners</h1>${rulesHtml()}${AUTH && !S.rules ? '<label class="ck"><input type="checkbox" id="r-ok"><span>I am 18 or older and I accept these rules.</span></label><button class="b p w" style="margin-top:14px" data-a="agree">Continue</button>' : ''}`; };
V.partners = () => {
  head('Study partners', 'more');
  if (!AUTH) return `<h1>Study partners</h1><p style="margin-top:8px">Find people preparing for the same exam, chat one-to-one, or make a study group of up to 5 people.</p><div class="note"><b>Works in the phone app</b>This web preview cannot connect to the server, so here you can only read the rules.</div>${rulesHtml()}`;
  if (!S.rules) return V.rules();
  if (C.err && !C.me) return `<h1>Study partners</h1><p role="alert" style="margin:10px 0">${esc(C.err)}</p><button class="b" data-a="resync">Try again</button>`;
  if (C.me === undefined) { sync(); return '<h1>Study partners</h1><p style="margin-top:10px">Connecting...</p>'; }
  if (!C.me || C.form) { const m = C.me || { name: '', exam: '', bio: '', open: true }; return `<h1>Your partner profile</h1><p class="mut" style="margin-top:6px">Do not use your real name. A nickname is enough.</p><label for="p-name">Nickname</label><input id="p-name" maxlength="20" value="${esc(m.name)}"><label for="p-exam">Exam session</label><select id="p-exam">${['Not decided yet', ...sessions()].map(x => `<option value="${x}" ${x === m.exam ? 'selected' : ''}>${x}</option>`).join('')}</select><label for="p-bio">Short bio (optional)</label><input id="p-bio" maxlength="200" placeholder="I study every evening at 9" value="${esc(m.bio)}"><label class="ck"><input type="checkbox" id="p-open" ${m.open ? 'checked' : ''}><span>Show me in the partner list</span></label><button class="b p w" style="margin-top:16px" data-a="saveprof">Save</button>`; }
  const ask = C.rooms.filter(r => r.st === 'ask'), inn = C.rooms.filter(r => r.st === 'in'), T = [['find', 'Partners'], ['dm', 'Chats'], ['group', 'Groups']], cnt = k => C.rooms.filter(r => r.kind === k && (r.st === 'ask' || r.new)).length;
  let h = `<div class="tabs">${T.map(([k, t]) => `<button data-tab="${k}" class="${C.tab === k ? 'on' : ''}">${t}${k !== 'find' && cnt(k) ? ` <span class="n">${cnt(k)}</span>` : ''}</button>`).join('')}</div>`;
  if (C.tab === 'find') h += (C.list.length ? C.list.map(p => { const r = C.rooms.find(r => r.kind === 'dm' && r.who.some(w => w.id === p.id)); return `<div class="pr"><b>${esc(p.name)}</b> <span class="mut sm">${esc(p.exam)}</span><p>${esc(p.bio)}</p><p class="mut sm">Last active: ${nice(at(p.seen))}</p><div class="row">${r ? `<button class="b" data-room="${r.id}">Open chat</button>` : `<button class="b p" data-a="askdm" data-id="${p.id}">Ask to chat</button>`}<button class="b" data-a="pmenu" data-id="${p.id}" data-name="${esc(p.name)}">Block or report</button></div></div>`; }).join('') : '<p style="margin:14px 0">No one is here yet. Send the app to your classmates.</p>') + (C.blocks.length ? `<h2>Blocked</h2>${C.blocks.map(b => `<div class="pr row"><b>${esc(b.name)}</b><button class="b" data-a="unblock" data-id="${b.id}">Unblock</button></div>`).join('')}` : '');
  else {
    const g = C.tab === 'group';
    h += ask.filter(r => r.kind === C.tab).map(r => `<div class="pr"><b>${esc(rname(r))}</b><p>${g ? 'invites you. Members: ' + r.who.filter(w => w.st === 'in').map(w => esc(w.name)).join(', ') : 'wants to chat: ' + esc(r.last || '')}</p><div class="row"><button class="b p" data-a="yes" data-id="${r.id}">Accept</button><button class="b" data-a="no" data-id="${r.id}">Decline</button></div></div>`).join('');
    h += inn.filter(r => r.kind === C.tab).map(r => `<button class="li" data-room="${r.id}">${ic(g ? 'people' : 'user')}<span><b>${esc(rname(r))}${g ? ` (${r.who.filter(w => w.st === 'in').length} of 5)` : ''}</b><small>${!g && r.who.some(w => w.st === 'ask') ? 'Waiting for them to accept' : esc((r.last || 'No messages yet').slice(0, 60))}</small></span>${r.new ? `<span class="n" style="flex:none">${r.new}</span>` : ''}</button>`).join('') || (ask.some(r => r.kind === C.tab) ? '' : `<p style="margin:14px 0">${g ? 'You are not in a group yet.' : 'No chats yet. Find someone under Partners.'}</p>`);
    if (g) h += '<label for="g-new">New group (up to 5 people)</label><input id="g-new" maxlength="30" placeholder="Group name"><button class="b p w" style="margin-top:10px" data-a="newgroup">Make group</button>';
  }
  return h + `<div class="row" style="margin-top:20px"><button class="b" data-a="editprof">My profile</button><a class="b" href="#rules">Rules</a></div>`;
};
const sessions = () => { const d = new Date(), y = d.getFullYear(); return [...(d.getMonth() < 6 ? ['Spring ' + y] : []), ...(d.getMonth() < 11 ? ['Fall ' + y] : []), 'Spring ' + (y + 1), 'Fall ' + (y + 1)]; };
V.room = () => {
  if (!AUTH || !U || !C.id) { setTimeout(() => go('partners')); return ''; }
  const r = room(); if (!r) { head('Chat', 'partners'); return '<p style="margin-top:16px">This chat is no longer available.</p>'; }
  head(rname(r), 'partners'); const g = r.kind === 'group';
  if (C.pick) { const free = 5 - r.who.length; return `<h1>${esc(r.name)}</h1><p class="mut" style="margin-top:6px">${r.who.length} of 5 places used, counting open invitations.</p>${r.who.map(w => `<div class="pr row"><span><b>${esc(w.name)}</b> <span class="mut sm">${w.owner ? 'Admin' : w.st === 'ask' ? 'Invited' : ''}</span></span>${r.mine && !w.owner ? `<button class="b" data-a="kick" data-id="${w.id}" style="flex:none">Remove</button>` : ''}</div>`).join('')}${r.mine ? `<h2>Invite someone</h2>${free > 0 ? C.list.filter(p => !r.who.some(w => w.id === p.id)).map(p => `<div class="pr row"><b>${esc(p.name)}</b><button class="b p" data-a="invite" data-id="${p.id}" style="flex:none">Invite</button></div>`).join('') || '<p>No one else is in the partner list yet.</p>' : '<p>The group is full.</p>'}` : ''}<div class="row" style="margin-top:20px"><button class="b" data-a="members">Back to chat</button><button class="b" style="color:var(--bad)" data-a="leave">Leave group</button></div>`; }
  const wait = !g && r.who.some(w => w.st === 'ask');
  return `<div class="row" style="margin-top:8px">${g ? `<button class="b" id="mc" data-a="members">Members (${r.who.filter(w => w.st === 'in').length} of 5)</button>` : `<button class="b" data-a="pmenu" data-id="${r.who.find(w => w.id !== U.id)?.id}" data-name="${esc(rname(r))}">Block or report</button><button class="b" data-a="leave">Delete chat</button>`}</div>${wait ? '<p class="note">Your request was sent. You can write more when they accept.</p>' : ''}<div id="ms">${msHtml(g)}</div>${wait ? '' : '<form id="sf"><div><input id="mt" maxlength="1000" autocomplete="off" aria-label="Message" placeholder="Message"><button class="b p">Send</button></div></form>'}`;
};
const msHtml = g => C.msgs.map(m => `<div class="${m.uid === U.id ? 'me' : ''}">${g && m.uid !== U.id ? `<small>${esc(m.name)}</small>` : ''}${esc(m.body)}<small>${fmt(new Date(m.at), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} <button data-a="${m.uid === U.id ? 'mdel' : 'mrep'}" data-id="${m.id}">${m.uid === U.id ? 'Delete' : 'Report'}</button></small></div>`).join('') || '<p class="mut">No messages yet. Say hello!</p>';
async function pull() { if (view !== 'room' || !C.id || C.pick) return; const id = C.id; try { const m = await rpc('msgs_get', { p_room: id, p_after: 0 }); if (id !== C.id || view !== 'room' || !$('#ms')) return; const old = C.msgs.map(x => x.id).join(), now = m.map(x => x.id).join(); C.msgs = m; C.rooms = await rpc('rooms_get'); const rm = room(); if ($('#mc') && rm) $('#mc').textContent = tr(`Members (${rm.who.filter(w => w.st === 'in').length} of 5)`); if (old !== now || !m.length) { $('#ms').innerHTML = msHtml(room()?.kind === 'group'); loc($('#ms')); scrollTo(0, document.body.scrollHeight); } } catch (e) { if (e.why === 'gone') { toast(e.message); go('partners'); } } }
const openRoom = id => { C.id = id; C.msgs = []; C.pick = 0; go('room'); pull(); };
const whyDlg = (uid, rm, body, name) => { C.rep = { p_uid: uid, p_room: rm, p_text: body }; dialog(`<h2 id="dt" style="margin:0">Report ${esc(name)}</h2><p>Why are you reporting?</p>${['Insult or harassment', 'Ads or spam', 'Sexual talk', 'Racism or hate', 'Something else'].map(w => `<button class="b w" style="margin-top:6px" data-a="dorep" data-id="${w}">${w}</button>`).join('')}<button class="b w" style="margin-top:14px" data-a="nodel">Cancel</button>`); };
const PAR = {
  agree() { if (!$('#r-ok').checked) return toast('Please tick the box first.'); S.rules = ds(); save(); go('partners'); },
  resync() { C.err = ''; C.me = undefined; draw(); }, editprof() { C.form = 1; draw(); },
  async saveprof() { if (await act(() => rpc('me_save', { p_name: $('#p-name').value, p_exam: $('#p-exam').value, p_bio: $('#p-bio').value, p_open: $('#p-open').checked }), 'Saved')) { C.form = 0; document.activeElement?.blur(); draw(); } },
  askdm(d) { dialog(`<h2 id="dt" style="margin:0">Ask to chat</h2><label for="q-t">Introduce yourself and say when you study.</label><input id="q-t" maxlength="300"><div class="row" style="margin-top:14px"><button class="b p" data-a="sendask" data-id="${d.id}">Send</button><button class="b" data-a="nodel">Cancel</button></div>`); },
  async sendask(d) { if (await act(() => rpc('dm_ask', { p_uid: d.id, p_text: $('#q-t').value }), 'Request sent')) { $('#dlg')?.remove(); draw(1); } },
  yes(d) { act(() => rpc('room_answer', { p_room: d.id, p_yes: true })).then(ok => ok && openRoom(d.id)); }, no(d) { act(() => rpc('room_answer', { p_room: d.id, p_yes: false }), 'Declined'); },
  async newgroup() { let id; if (await act(async () => { id = await rpc('group_new', { p_name: $('#g-new').value }); })) { C.id = id; C.msgs = []; C.pick = 1; go('room'); } },
  members() { C.pick ^= 1; draw(); if (!C.pick) pull(); }, async invite(d) { await act(() => rpc('group_invite', { p_room: C.id, p_uid: d.id }), 'Invitation sent'); draw(1); }, async kick(d) { await act(() => rpc('group_remove', { p_room: C.id, p_uid: d.id }), 'Removed'); draw(1); },
  leave() { const g = room()?.kind === 'group'; dialog(`<h2 id="dt" style="margin:0">${g ? 'Leave this group?' : 'Delete this chat?'}</h2><p>${g ? 'You will need a new invitation to come back.' : 'It is deleted for both of you.'}</p><div class="row"><button class="b p" data-a="nodel">Cancel</button><button class="b" style="color:var(--bad)" data-a="doleave">${g ? 'Leave' : 'Delete'}</button></div>`); },
  async doleave() { $('#dlg').remove(); const id = C.id; C.tab = room()?.kind || 'dm'; C.id = ''; await act(() => rpc('room_leave', { p_room: id })); go('partners'); },
  pmenu(d) { C.who = { id: d.id, name: d.name }; dialog(`<h2 id="dt" style="margin:0">${esc(d.name)}</h2><p>If you block this person, your chat is deleted and you no longer see each other.</p><button class="b w" data-a="block">Block</button><button class="b w" style="margin-top:8px" data-a="repuser">Report</button><button class="b w" style="margin-top:8px" data-a="nodel">Cancel</button>`); },
  async block() { $('#dlg').remove(); await act(() => rpc('block_set', { p_uid: C.who.id, p_on: true }), 'Blocked'); go('partners'); }, unblock(d) { act(() => rpc('block_set', { p_uid: d.id, p_on: false }), 'Unblocked'); },
  repuser() { whyDlg(C.who.id, null, '', C.who.name); }, mrep(d) { const m = C.msgs.find(x => x.id == d.id); whyDlg(m.uid, C.id, m.body, m.name); }, async dorep(d) { $('#dlg').remove(); act(() => rpc('report', { ...C.rep, p_why: d.id }), 'Report sent. Thank you.'); },
  async mdel(d) { await act(() => rpc('msg_del', { p_id: +d.id })); pull(); }
};
document.addEventListener('submit', async e => { if (e.target.id !== 'sf') return; e.preventDefault(); const i = $('#mt'), t = i.value; if (!t.trim()) return; i.value = ''; try { await rpc('msg_send', { p_room: C.id, p_text: t }); } catch (x) { i.value = t; toast(x.message); } pull(); i.focus(); });
setInterval(() => { if (!document.hidden && AUTH && U) view === 'room' ? pull() : view === 'partners' && C.me && sync(); }, 5000);
const ext = (u, b, s, i = 'link') => `<a class="li" href="${u}" target="_blank" rel="noopener">${ic(i)}<span><b>${b}</b><small>${s}</small></span></a>`;
V.sources = () => {
  head('Official exam sources', 'more');
  return `<h1>Official exam sources</h1><h2>Question bank</h2>${ext('https://rama.moh.gov.ge/geo/list/show/436-ertiani-diplomisshemdgomi-sakvalifikatsio-gamotsdis-sadjaro-testebi', 'Public tests of the qualification exam', 'State regulatory agency (RAMA), with the dentistry PDF and answer key')}${ext('https://celestialme.pythonanywhere.com/', 'Celestialme', 'Practice site: open რეზიდენტურა, then სტომატოლოგია')}
  <h2>Exam dates and registration</h2>${ext('https://rama.moh.gov.ge/', 'RAMA news', 'Exam schedule and results')}${ext('http://onlinereg.moh.gov.ge/login.html', 'Online registration and simulator', 'Official registration page')}
  <h2>About the exam</h2><p>The exam has 200 multiple-choice questions. According to a <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12066863/" target="_blank" rel="noopener">2025 study of Georgian graduates</a>, 75-80% come from the public bank. In the <a href="https://www.moh.gov.ge/ka/news/6188/-erTiani-diplomisSemdgomi-sakvalifikacio-da-saxelmwifo-sasertifikacio-gamocdebis-saSemodgomo-sesia-daiwyo" target="_blank" rel="noopener">fall 2021 session</a> candidates had three hours and needed 151 points. Check RAMA for the rules of your session.</p>`;
};
V.contact = () => { head('Feedback & contact', 'more'); return `<h1>Tell us what to fix</h1><p style="margin:8px 0 14px">For an error in a question, include its number.</p><a class="li" href="mailto:beyondcavities@gmail.com?subject=DentPass%20GE">${ic('mail')}<span><b>Email</b><small>beyondcavities@gmail.com</small></span></a><h2>Follow DentPass GE</h2>${ext('https://www.instagram.com/dentpassge/', 'Instagram', '@dentpassge', 'insta')}${ext('https://www.facebook.com/profile.php?id=61598579210684', 'Facebook', 'DentPass GE page', 'fb')}`; };
const LOGO = () => `<svg viewBox="15 27 33 33" width="88" height="88" role="img" aria-label="DentPass GE logo" style="background:#0b72d9;border-radius:22px;display:block;margin-bottom:16px"><defs><clipPath id="lg"><path d="${TOOTH}"/></clipPath></defs><path fill="#fff" d="${TOOTH}"/><g clip-path="url(#lg)"><path fill="#da291c" d="M29.3 30h3.4v28h-3.4zM16 40.1h30v3.4H16zM24.38 35.9h1.24v1.08h1.08v1.24h-1.08v1.08h-1.24v-1.08h-1.08v-1.24h1.08zM36.38 35.9h1.24v1.08h1.08v1.24h-1.08v1.08h-1.24v-1.08h-1.08v-1.24h1.08zM25.08 45.3h1.24v1.08h1.08v1.24h-1.08v1.08h-1.24v-1.08h-1.08v-1.24h1.08zM35.68 45.3h1.24v1.08h1.08v1.24h-1.08v1.08h-1.24v-1.08h-1.08v-1.24h1.08z"/><path d="${TOOTH}" fill="none" stroke="#fff" stroke-width="1.5"/></g></svg>`;
const payUrl = () => /^https:\/\//.test(CFG.support || '') ? CFG.support : '';  // support link: set it in config.js
V.support = () => { head(window.DENT_IOS ? 'About DentPass' : 'Support DentPass', 'more'); const PAY = payUrl(); return LOGO() + `<h1>DentPass GE is free</h1><p style="margin-top:12px">We made this app to help students who are preparing for the Georgian residency exam. Using it costs nothing.</p>` + (window.DENT_IOS ? '' : `<p style="margin-top:12px">If you would like to help, any contribution, however small, helps us improve the app and keeps us motivated.</p>` + (PAY ? `<a class="b p w" style="margin-top:20px" href="${esc(PAY)}" target="_blank" rel="noopener">Support the project</a><p class="mut sm" style="margin-top:12px">The payment page opens in your browser. DentPass never sees your card details.</p>` : `<p class="note" style="margin-top:20px">The support link will be added here soon.</p>`) + `<p class="mut sm" style="margin-top:12px">Contributions are voluntary. They unlock nothing: every question and feature is the same for everyone.</p>`) + `<p style="margin-top:16px">${window.DENT_IOS ? 'Want to help?' : 'No money to spare?'} Telling a classmate about the app or reporting an error ${window.DENT_IOS ? 'makes it better for everyone' : 'helps just as much'}.</p>` + li('contact', 'mail', 'Feedback & contact', 'Report an error or send an idea'); };
V.privacy = () => { head('Privacy', 'more'); return `<h1>Privacy</h1><p style="margin-top:12px">Your answers, mistakes, goal, exam date and name are saved only on this device. The app has no ads and no tracking.</p><p style="margin-top:12px">${AUTH ? 'When you register, your email, your phone number (only if you give it) your news choice and, if you use Study partners, your partner profile and messages are stored on our server. We use them to confirm your account and, if you agreed, to send you news. We do not sell or share them. You can delete your account at any time under More, Account.' : 'This web preview has no registration and sends nothing to a server.'} Questions about your data: beyondcavities@gmail.com.</p><p style="margin-top:12px">You can erase everything in Settings. If you remove the app or clear the browser data, your progress is lost unless you copied a backup.</p><p style="margin-top:12px">This is an independent study aid. It is not made or approved by the Ministry of Health of Georgia, and it is not medical advice.</p>`; };

/* ---------- account: email + 6-digit code (Supabase Auth) ---------- */
const CFG = window.DENT_CONFIG || {}, AUTH = !!(CFG.on && CFG.url && CFG.key), UK = 'dentres.user';
let U = null; try { U = JSON.parse(localStorage.getItem(UK)); } catch (e) { }
let G = { step: 'form', email: '', phone: '', news: false, busy: 0, err: '' };
const setU = u => { U = u; try { u ? localStorage.setItem(UK, JSON.stringify(u)) : localStorage.removeItem(UK); } catch (e) { } };
async function api(path, body, token, method = 'POST') {
  let r; try { r = await fetch(CFG.url + path, { method, headers: { apikey: CFG.key, ...(token ? { Authorization: 'Bearer ' + token } : {}), 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); } catch (e) { throw new Error('No connection. Check your internet and try again.'); }
  if (r.status === 204) return null;
  const j = await r.json().catch(() => null);
  if (!r.ok && path.includes('/rpc/')) throw Object.assign(new Error(WHY[j?.message] || 'That did not work. Please try again.'), { why: j?.message });
  if (!r.ok) throw Object.assign(new Error(r.status === 429 ? 'Too many tries. Wait a minute and try again.' : /expired|invalid/i.test(j?.msg || j?.error_description || '') ? 'This code is wrong or has expired.' : 'That did not work. Please try again.'), { st: r.status });
  return j;
}
const WHY = { link: 'Links, websites and email addresses cannot be sent.', rude: 'This text has a rude word and was not sent.', slow: 'A little slower, please. Try again in a minute.', full: 'This group already has 5 people, counting open invitations.', owner: 'Only the group admin can do this.', already: 'This person is already in the group or invited.', unavailable: 'This person is not available.', taken: 'This nickname is taken. Please choose another.', name: 'The nickname needs 2 to 20 letters.', wait: 'You can write more when they accept your request.', gone: 'This chat is no longer available.', banned: 'Your account was blocked for breaking the rules.', many: 'You can run up to 3 groups.', empty: 'Please write something first.', long: 'This text is too long.' };
const sess = r => ({ at: r.access_token, rt: r.refresh_token, exp: Date.now() + (r.expires_in || 3600) * 1000 });
let fresh1 = null;
const tok = () => U.exp > Date.now() + 30000 ? Promise.resolve(U.at) : fresh1 ||= api('/auth/v1/token?grant_type=refresh_token', { refresh_token: U.rt }).then(r => { setU({ ...U, ...sess(r) }); return U.at; }, e => { if (e.st >= 400 && e.st < 404) { setU(null); route(); throw new Error('Please sign in again.'); } throw e; }).finally(() => fresh1 = null);
const rpc = async (fn, a = {}) => api('/rest/v1/rpc/' + fn, a, await tok());
const GUEST = window.DENT_IOS || window.DENT_WEB;  // iPhone app (Apple's rule) and web version: studying is possible without an account
const gateOn = () => AUTH && !U && !(GUEST && S.guest);
async function busy(f) { G.busy = 1; G.err = ''; draw(1); try { await f(); } catch (e) { G.err = e.message; } G.busy = 0; draw(1); }
V.account = () => {
  const gate = gateOn(); head(gate ? 'DentPass GE' : 'Account', gate ? '' : 'more');
  if (U) return `<h1>Your account</h1><div class="box"><b>${esc(U.email)}</b><p class="mut">${U.phone ? esc(U.phone) : 'No phone number'}</p></div><button class="b w" style="margin-top:12px" data-a="signout">Sign out</button><button class="b w" style="margin-top:10px;color:var(--bad)" data-a="delacc">Delete my account</button>`;
  const err = G.err ? `<p role="alert" style="color:var(--bad);font-weight:600;margin-top:12px">${esc(G.err)}</p>` : '';
  if (G.step === 'code') return `<h1>Check your email</h1><p style="margin-top:8px">We sent a code to <b>${esc(G.email)}</b>. If you do not see it, look in the spam folder.</p><label for="g-code">Code</label><input id="g-code" inputmode="numeric" autocomplete="one-time-code" maxlength="10" style="font-size:28px;letter-spacing:8px;text-align:center">${err}<button class="b p w" style="margin-top:14px" data-a="verify" ${G.busy ? 'disabled' : ''}>${G.busy ? 'Checking...' : 'Confirm'}</button><div class="row" style="margin-top:10px"><button class="b" data-a="chmail">Change email</button><button class="b" data-a="sendcode" ${G.busy ? 'disabled' : ''}>Send a new code</button></div>`;
  return webHint() + (gate ? `<div style="margin-bottom:20px">${uiSeg()}</div>` : '') + `<h1>Register or sign in</h1><p style="margin-top:8px">We send a code to your email to confirm it is yours. No password needed.</p>${AUTH ? '' : '<div class="note"><b>Preview</b>Registration works in the phone app. This web preview cannot connect to the server.</div>'}
  <label for="g-email">Email</label><input id="g-email" type="email" autocomplete="email" inputmode="email" value="${esc(G.email)}"><label for="g-phone">Phone number (optional)</label><input id="g-phone" type="tel" autocomplete="tel" placeholder="+995 ..." value="${esc(G.phone)}">
  <label class="ck"><input type="checkbox" id="g-ok" ${G.ok ? 'checked' : ''}><span>I agree that DentPass GE stores my email, and my phone number if I give it, as described in <a href="#privacy">Privacy</a>.</span></label><label class="ck"><input type="checkbox" id="g-news" ${G.news ? 'checked' : ''}><span>Email me news about the app and the exam (optional).</span></label>${err}<button class="b p w" style="margin-top:16px" data-a="sendcode" ${G.busy ? 'disabled' : ''}>${G.busy ? 'Sending...' : 'Send code'}</button>${gate && GUEST ? '<button class="b w" style="margin-top:10px" data-a="guest">Continue without an account</button><p class="mut sm" style="margin-top:10px">You need an account only for Study partners. You can register later under More.</p>' : ''}`;
};
const grab = () => { if (!$('#g-email')) return; G.email = $('#g-email').value.trim().toLowerCase(); G.phone = $('#g-phone').value.trim(); G.ok = $('#g-ok').checked; G.news = $('#g-news').checked; };
const ACC = {
  sendcode() {
    grab(); const bad = m => { G.err = m; draw(1); };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(G.email)) return bad('Please enter a valid email address.');
    if (G.phone && !/^\+?[\d\s()-]{7,20}$/.test(G.phone)) return bad('Please check the phone number, or leave it empty.');
    if (!G.ok) return bad('Please agree to the privacy terms first.');
    if (!AUTH) return bad('This is a web preview, so no code was sent. Please use the phone app.');
    busy(async () => { await api('/auth/v1/otp', { email: G.email, create_user: true }); G.step = 'code'; });
  },
  verify() {
    const token = $('#g-code').value.replace(/\D/g, ''); if (token.length < 6) { G.err = 'Please enter the whole code.'; return draw(1); }
    busy(async () => {
      const r = await api('/auth/v1/verify', { type: 'email', email: G.email, token });
      await api('/auth/v1/user', { data: { phone: G.phone, news: G.news, agreed: new Date().toISOString() } }, r.access_token, 'PUT').catch(() => { });
      setU({ email: G.email, phone: G.phone, id: r.user?.id, ...sess(r) }); G = { step: 'form', email: '', phone: '' }; toast('Welcome!'); go('home');
    });
  },
  chmail() { G.step = 'form'; G.err = ''; draw(); },
  nohint() { S.nohint = true; save(); $('#wh')?.remove(); },
  guest() { S.guest = true; save(); location.hash = 'home'; route(); },
  signout() { stats = null; asked = 0; setU(null); C = blank(); toast('Signed out'); route(); },
  delacc() {
    dialog(`<h2 id="dt" style="margin:0">Delete your account?</h2><p>Your email and phone number will be erased from our server. This cannot be undone. Study progress on this phone stays.</p><div class="row"><button class="b p" data-a="nodel">Keep account</button><button class="b" style="color:var(--bad)" data-a="dodel">Delete</button></div>`);
  },
  nodel() { $('#dlg').remove(); },
  dodel() { $('#dlg').remove(); busy(async () => { await rpc('delete_me'); C = blank(); setU(null); toast('Account deleted'); route(); }).then(() => G.err && toast(G.err)); }
};

/* ---------- medals ---------- */
const nA = () => Object.values(S.ans).reduce((a, x) => a + x.n, 0);
/* sign of each medal: [color, drawing]; F = sign color, B = medal color */
const num = (n, y = 60, z = 22) => `<text x="36" y="${y}" text-anchor="middle" font-family="Fig,sans-serif" font-weight="800" font-size="${z}" fill="F">${n}</text>`;
const TOOTH = 'M20 36c4-6 8-1 11-1s7-5 11 1c3 6-2 10-3 16-1 5-4 5-5 0-1-4-5-4-6 0-1 5-4 5-5 0-1-6-6-10-3-16z', FLAME = 'M36 28c2 8 13 12 13 25a13 13 0 01-26 0c0-6 3-9 5-12 1 3 2 5 4 6 0-7 0-13 4-19z', STAR = 'M36 31l6.500 13.200 14.500 2.100-10.500 10.200 2.500 14.500-13-6.800-13 6.800 2.500-14.500L15 46.300l14.500-2.100z';
const cards = n => `<rect x="19" y="37" width="34" height="27" rx="5" fill="F" transform="rotate(-8 36 50)" opacity=".5"/><rect x="19" y="38" width="34" height="27" rx="5" fill="F"/><text x="36" y="57" text-anchor="middle" font-family="Fig,sans-serif" font-weight="800" font-size="16" fill="B">${n}</text>`;
const MED = [
  ['a1', 'First bite', 'Answer 1 question', () => nA() >= 1, ['#2f9e8f', `<path d="${TOOTH}" transform="translate(-1 1) scale(1.2)" fill="F"/>`]],
  ['a25', 'Warming up', '25 answers', () => nA() >= 25, ['#b3703a', cards(25)]],
  ['a100', 'Century', '100 answers', () => nA() >= 100, ['#6d7f95', cards(100)]],
  ['a500', 'Marathon', '500 answers', () => nA() >= 500, ['#c8920f', cards(500)]],
  ['s3', 'On a roll', '3-day streak', () => streak() >= 3, ['#e2622b', `<path d="${FLAME}" fill="F"/><text x="36" y="61" text-anchor="middle" font-family="Fig,sans-serif" font-weight="800" font-size="14" fill="B">3</text>`]],
  ['s7', 'Full week', '7-day streak', () => streak() >= 7, ['#d23f5b', `<path d="M20 37a4 4 0 014-4h24a4 4 0 014 4v28a4 4 0 01-4 4H24a4 4 0 01-4-4zM27 28h4v8h-4zM41 28h4v8h-4z" fill="F"/><path d="M20 41h32v2H20z" fill="B"/><text x="36" y="63" text-anchor="middle" font-family="Fig,sans-serif" font-weight="800" font-size="19" fill="B">7</text>`]],
  ['s30', 'Habit', '30-day streak', () => streak() >= 30, ['#8c4bc0', `<path d="M17 40l9 8 10-15 10 15 9-8-4 25H21z" fill="F"/><text x="36" y="62" text-anchor="middle" font-family="Fig,sans-serif" font-weight="800" font-size="12" fill="B">30</text>`]],
  ['qz', 'Quiz taker', 'Finish a quiz', () => S.quiz >= 1, ['#3568c9', '<path d="M22 33h28a4 4 0 014 4v18a4 4 0 01-4 4H37l-9 8v-8h-6a4 4 0 01-4-4V37a4 4 0 014-4z" fill="F"/><path d="M32 42a4.500 4.500 0 117 4c-2 1-3 2-3 4" fill="none" stroke="B" stroke-width="3" stroke-linecap="round"/><circle cx="36" cy="55" r="2" fill="B"/>']],
  ['pf', 'Perfect quiz', 'Every answer right in a quiz', () => S.perfect >= 1, ['#c8920f', `<path d="${STAR}" fill="F"/>`]],
  ['c10', 'Cleaner', 'Clear 10 mistakes', () => S.cleared >= 10, ['#2f9e8f', '<path d="M23 38h17v-6h5a4 4 0 014 4v4h-5v5H23a3.500 3.500 0 010-7z" fill="F"/><path d="M44 45h5v25h-5z" fill="F"/><path d="M24 52l4 4 8-9M24 63l4 4 8-9" fill="none" stroke="F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>']],
  ['ch', 'Challenge met', "Finish today's challenge", () => ['qotd', 'quiz', 'review'].every(dl) && goalPct() >= 100, ['#c4283b', '<circle cx="36" cy="52" r="19" fill="F"/><circle cx="36" cy="52" r="13" fill="B"/><circle cx="36" cy="52" r="7" fill="F"/><path d="M36 52L55 33M50 32l6-1-1 6" fill="none" stroke="F" stroke-width="3" stroke-linecap="round"/>']],
  ['all', 'Full mouth', 'Read every question', () => Object.keys(S.ans).length >= Q.length, ['#12305f', [...Array(16)].map((_, i) => `<rect x="33" y="31" width="6" height="8" rx="2.500" fill="F" transform="rotate(${i * 22.5} 36 52)"/>`).join('') + '<path d="M29 52l5 5 9-10" fill="none" stroke="F" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>']]];
function medals() { for (const m of MED) if (!S.medals[m[0]] && m[3]()) { S.medals[m[0]] = ds(); toast('New medal: ' + m[1]); } }

/* ---------- sessions and the question card ---------- */
let R = null; // {ids, i, mode, score, pick, tr, tb, ex, cl, done}
const revList = () => Object.entries(S.ans).sort((a, b) => a[1].t - b[1].t).map(x => +x[0]).filter(id => byId[id]);
const clean = () => ({ pick: -1, tr: '', tb: 0, ex: 0, cl: 0, asked: 0, was: 0 });
const was = () => { R.was = S.ans[R.ids[R.i]]?.t || 0; };
const dialog = h => { $('#dlg')?.remove(); const d = document.createElement('div'); d.id = 'dlg'; d.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="dt">${h}</div>`; document.body.append(d); loc(d); d.querySelector('button').focus(); };
/* Once a day, before new questions, suggest a look at older ones. */
function start(k) {
  const old = revList().filter(id => ds(new Date(S.ans[id].t)) < ds()).length;
  if (/^(practice|all|topic:)/.test(k) && S.nudge !== ds() && old) {
    S.nudge = ds(); save();
    return dialog(`<h2 id="dt" style="margin:0">Review first?</h2><p>It is better to take a look at a few random questions from before.</p><div class="row"><button class="b p" data-a="nudge" data-then="${k}">OK</button><button class="b" data-a="nope" data-then="${k}">Nope</button></div>`);
  }
  begin(k);
}
function begin(k, then) {
  const [m, a] = k.split(':'); let ids, title, i = 0;
  if (m === 'qotd') ids = [qotd().id], title = 'Question of the day';
  else if (m === 'quiz') { if (revList().length < 5) return toast('Read at least 5 questions first. The quiz is made from them.'); ids = shuffle(revList()).slice(0, 15), title = 'Quick quiz'; }
  else if (m === 'practice') { const un = Q.filter(q => !S.ans[q.id]).map(q => q.id); ids = [...un, ...revList()].slice(0, S.set.gt === 'q' ? Math.max(1, S.set.gn - day().n) : 200); title = 'Daily practice'; }
  else if (m === 'rand') ids = shuffle(revList()).slice(0, 10), title = 'Review';
  else if (m === 'rev5') ids = revList().slice(0, 10), title = 'Review';
  else if (m === 'rev') ids = revList(), title = 'Review';
  else if (m === 'mist') ids = [...S.mist], title = 'Mistakes';
  else if (m === 'one') ids = [+a], title = S.mist.includes(+a) ? 'Mistakes' : 'Question ' + a;
  else if (m === 'stars') ids = starIds(), title = 'Starred questions';
  else if (m === 'keys' || m === 'rep') { ids = Q.filter(q => m === 'keys' ? q.sn : D.rep[q.id]).map(q => q.id); title = m === 'keys' ? 'Wrong in the official key' : 'Repeated questions'; i = Math.max(0, ids.findIndex(id => !S.ans[id])); }
  else { const l = m === 'topic' ? Q.filter(q => inT(q, a)) : Q; ids = l.map(q => q.id); title = m === 'topic' ? D.topics[a] : 'All questions'; i = l.findIndex(q => !S.ans[q.id]); if (i < 0) i = 0; }
  if (!ids.length) return toast('Answer a few questions first, then review them here.');
  R = { ids, i, title, then, mode: m, topic: m === 'topic' ? a : '', back: m === 'stars' ? 'words' : view === 'mistakes' ? view : tab[view] || view, score: 0, n: 0, ...clean() }; was(); go('card');
}
const words = t => ka() ? esc(t) : esc(t).replace(/[ა-ჰ]+(?:-[ა-ჰ]+)*/g, w => D.g[w] ? `<span class="wd${S.words[w] ? ' sv' : ''}${R?.word === w ? ' mk' : ''}" role="button" tabindex="0">${w}</span>` : w);
const trd = (q, o) => { const l = R.tr; if (!l) return ''; const s = o === undefined ? (l === 'fa' ? q.f : q.e) : (l === 'fa' ? q.fo : q.eo)[o]; return `<div class="tr ${l === 'fa' ? 'fa' : ''}" lang="${l}">${esc(s)}</div>`; };
V.card = () => {
  if (!R) { setTimeout(() => go('study')); return ''; }
  head(R.title, R.back);
  if (R.done) return `<h1>${R.mode === 'quiz' ? `${R.score} of ${R.n} correct` : 'Session finished'}</h1><p style="margin:10px 0 18px">${R.mode === 'quiz' ? '' : `${R.score} of ${R.n} correct. `}${S.mist.length ? `${S.mist.length} question${S.mist.length === 1 ? ' is' : 's are'} waiting in Mistakes.` : 'Nothing is waiting in Mistakes.'}</p><div class="row">${R.then ? `<button class="b p" data-go="${R.then}">Continue to new questions</button>` : ''}<a class="b ${R.then ? '' : 'p'}" href="#home">Home</a>${S.mist.length ? '<a class="b" href="#mistakes">Open Mistakes</a>' : ''}</div>`;
  const q = byId[R.ids[R.i]], K = ka() && window.KA?.[q.id], eo = ka() ? q.go : q.eo, a = R.pick >= 0, hit = i => i === q.k || i === q.k2, right = hit(R.pick), inM = S.mist.includes(q.id), L = i => `<span class="geo">${KEYS[i]}</span>`;
  const keyNote = q.sn ? `<div class="note"><b>The official key differs from the science</b>${esc(K?.[2] || q.sn)}<br>Scientifically best option: <b style="display:inline">${KEYS[q.s]}) ${esc(eo[q.s])}</b><br>To get the point in the exam, choose the key's answer: <b style="display:inline">${KEYS[q.k]}) ${esc(eo[q.k])}</b></div>` : '';
  return `<div class="top sm mut"><span>${R.i + 1} of ${R.ids.length}</span>Bank no. ${q.id}</div><div class="bar"><i style="width:${100 * (R.i + (a ? 1 : 0)) / R.ids.length}%"></i></div>
  ${S.intro < 3 && !a ? `<p class="mut sm" style="margin-top:10px">Tap a word for its meaning, then the star to save it. Tap ა ბ გ დ to answer. Hold the translate sign for 1 second to choose the language.</p>` : ''}
  ${R.word ? `<div class="pn wp"><div><b class="geo" lang="ka">${R.word}</b><span class="${wLang() === 'fa' ? 'fa' : ''}" lang="${wLang()}">${esc(mean(R.word, wLang()))}</span></div>${starBtn(R.word)}</div>` : ''}
  <section class="q"><div class="top" style="position:relative"><span class="sm mut">${esc(D.topics[R.topic || q.c])}</span>${starQBtn(q.id)}${ka() ? '' : `<button class="ic ${R.tr ? 'on' : ''}" id="tr" aria-label="Translate. Hold one second to choose the language" aria-pressed="${!!R.tr}">${ic('tr')}</button>`}${R.tb ? `<div id="tb">${['en', 'fa'].map(l => `<button data-tl="${l}" class="${(R.tr || S.set.lang) === l ? 'on' : ''}">${LN[l]}${l === S.set.lang ? '<small>Default</small>' : ''}</button>`).join('')}</div>` : ''}</div>
  <div class="gq" lang="ka">${words(q.g)}</div>${trd(q)}<div class="lr">${ic('clock')}${lastRead(R.was)}</div></section>
  ${q.go.map((o, i) => `<div class="o ${a && hit(i) ? 'ok' : a && i === R.pick ? 'no' : ''}"><button data-pick="${i}" aria-label="Choose option ${KEYS[i]}" ${a ? 'disabled' : ''}>${KEYS[i]}</button><div><span lang="ka" class="geo">${words(o)}</span>${trd(q, i)}${a && hit(i) ? '<div class="tag" style="color:var(--ok)">Correct in the official key</div>' : a && i === R.pick ? '<div class="tag" style="color:var(--bad)">Your answer</div>' : ''}</div></div>`).join('')}
  ${a ? keyNote : ''}
  ${a && inM && (R.mode === 'mist' || R.title === 'Mistakes') && !R.asked ? `<div class="pn"><b>${right ? 'Correct.' : 'Not this time.'} Do you need to come back to this question?</b><div class="row" style="margin-top:8px"><button class="b" data-a="keep">Yes, keep it</button><button class="b p" data-a="learned">No, I know it</button></div></div>` : ''}
  ${a && !right && !(R.mode === 'mist' || R.title === 'Mistakes') ? '<p style="margin-top:10px;font-weight:600">Saved in Mistakes.</p>' : ''}
  ${D.rep[q.id] ? `<p class="mut sm" style="margin-top:10px"><b>Repeated:</b> this question is in the official bank twice, as no. ${q.id} and no. ${D.rep[q.id]}.</p>` : ''}
  ${q.t.length > 1 ? `<p class="mut sm" style="margin-top:10px"><b>Note:</b> this question is also in ${q.t.filter(x => x !== (R.topic || q.c)).map(x => esc(D.topics[x])).join(' and ')}.</p>` : ''}
  <div class="row" style="margin-top:12px"><button class="b" data-a="ex" aria-expanded="${!!R.ex}">${ic('book')}Explanation</button><button class="b" data-a="cl" aria-expanded="${!!R.cl}">${ic('bulb')}Clue</button></div>
  ${R.cl ? `<div class="pn"><b>Clue</b>${esc(K ? K[1] : q.cl)}</div>` : ''}${R.ex ? `<div class="pn"><b>Why ${KEYS[q.k]}) ${esc(eo[q.k])}</b>${esc(K ? K[0] : q.x)}</div>${a ? '' : keyNote}` : ''}
  <div class="row" style="margin-top:12px">${R.i ? '<button class="b" data-a="prev">Previous</button>' : ''}<button class="b ${a ? 'p' : ''}" data-a="next">${R.i + 1 === R.ids.length ? 'Finish' : a ? 'Next' : 'Skip'}</button></div>`;
};
function pick(i) {
  const q = byId[R.ids[R.i]]; if (R.pick >= 0) return; const ok = i === q.k || i === q.k2; R.pick = i; R.n++; if (ok) R.score++;
  const o = S.ans[q.id] || { n: 0, ok: 0 }; S.ans[q.id] = { n: o.n + 1, ok: o.ok + (ok ? 1 : 0), last: ok ? 1 : 0, t: Date.now() };
  touch(d => { d.n++; if (ok) d.ok++; }); S.intro++;
  if (!ok && !S.mist.includes(q.id)) S.mist.unshift(q.id);
  if (R.mode === 'qotd') mark('qotd');
  medals(); save(); draw(1);
}
function step(n) {
  if (R.i + n >= R.ids.length) {
    R.done = 1;
    if (R.mode === 'quiz' && R.n === R.ids.length) { S.quiz++; mark('quiz'); if (R.score === R.ids.length) S.perfect++; }
    if (/^(rev|rand)/.test(R.mode) && R.n) mark('review');
    medals(); save();
  } else { R.i += n; Object.assign(R, clean()); was(); }
  draw();
}

/* ---------- word bubble ---------- */
const unbub = () => { $('#bub')?.remove(); document.querySelectorAll('.wd.on').forEach(e => e.classList.remove('on')); };
function bubble(el) {
  const was = el.classList.contains('on'); unbub(); if (was) return;
  const g = D.g[el.textContent], fa = S.set.lang === 'fa', b = document.createElement('div');
  b.id = 'bub'; b.setAttribute('role', 'status'); b.innerHTML = `<span class="${fa ? 'fa' : ''}">${esc(g[fa ? 1 : 0])}</span>` + starBtn(el.textContent);
  noteWord(el.textContent, R.ids[R.i]);
  document.body.append(b); el.classList.add('on');
  const r = el.getClientRects()[0], c = r.left + r.width / 2, W = document.documentElement.clientWidth, x = Math.max(10, Math.min(W - b.offsetWidth - 10, c - b.offsetWidth / 2));
  // Above the word if it fits between the word and the header (for the question text: and the row with the topic, star and translate sign), otherwise below.
  const row = el.closest('.gq') && $('.q .top'), lim = Math.max($('header').getBoundingClientRect().bottom, row ? row.getBoundingClientRect().bottom : 0), dn = r.top - b.offsetHeight - 10 < lim;
  b.classList.toggle('dn', dn);
  b.style.left = x + 'px'; b.style.top = scrollY + (dn ? r.bottom + 10 : r.top - b.offsetHeight - 10) + 'px'; b.style.setProperty('--x', c - x + 'px');
}

/* ---------- draw and events ---------- */
function draw(stay) {
  unbub(); $('#m').innerHTML = V[view](); const on = tab[view] || view;
  if (!$('#nv').children.length) $('#nv').innerHTML = NAV.map(n => `<a href="#${n[0]}"><span>${ic(n[1])}</span>${n[2]}</a>`).join('');  // built once, so the active pill can move smoothly
  [...$('#nv').children].forEach((a, i) => { const now = on === NAV[i][0]; a.classList.toggle('on', now); now ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  loc($('#hd')); loc($('#m')); loc($('#nv'));
  if (!stay) scrollTo(0, 0);
}
const route = () => { const h = location.hash.slice(1); view = V[h] ? h : 'home'; if (gateOn() ? view !== 'privacy' : AUTH && !U && ['partners', 'room', 'rules'].includes(view)) view = 'account'; $('#dlg')?.remove(); ghost = {}; ghostQ = {}; document.body.classList.toggle('gate', gateOn()); draw(); };
let hold = 0, held = false;
const endHold = () => { clearTimeout(hold); $('#tr')?.classList.remove('h'); };
document.addEventListener('pointerdown', e => { held = false; if (!e.target.closest('#tr')) return; $('#tr').classList.add('h'); hold = setTimeout(() => { held = true; R.tb = 1; draw(1); }, 1000); });
for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, endHold);
document.addEventListener('contextmenu', e => { if (e.target.closest('#tr')) e.preventDefault(); });
let sure = 0;
document.addEventListener('click', e => {
  const w = e.target.closest('.wd'); if (w) return bubble(w);
  const sb = e.target.closest('[data-star]');
  if (sb) { const n = sb.dataset.star; starWord(n, R ? R.ids[R.i] : 0); if (!sb.closest('#bub')) return draw(1); sb.outerHTML = starBtn(n); return document.querySelectorAll('.wd').forEach(x => x.textContent === n && x.classList.toggle('sv', !!S.words[n])); }
  if (e.target.closest('#bub')) return; unbub();
  const qb = e.target.closest('[data-sq]'); if (qb) { starQ(+qb.dataset.sq); return draw(1); }
  if (held) { held = false; return; }
  const b = e.target.closest('button'); if (!b) { if (R?.tb && view === 'card') { R.tb = 0; draw(1); } return; }
  const d = b.dataset;
  if (b.id === 'tr') { R.tb = 0; R.tr = R.tr ? '' : S.set.lang; return draw(1); }
  if (d.tl) { R.tr = d.tl; R.tb = 0; return draw(1); }
  if (d.tab) { C.tab = d.tab; return draw(1); }
  if (d.room) return openRoom(d.room);
  if (d.sv) { savedTab = d.sv; return draw(); }
  if (d.oq) { begin('one:' + d.oq); R.back = 'words'; R.title = 'Starred questions'; return; }
  if (d.word) { begin('one:' + d.id); R.word = d.word; R.back = 'words'; R.title = 'Saved words'; return; }
  if (d.wl) { S.wl = d.wl; save(); return draw(1); }
  if (d.go) return start(d.go);
  if (d.pick) return pick(+d.pick);
  if (d.set) { const [k, v] = d.set.split(':'); S.set[k] = k === 'rem' ? v === 'on' : v; if (k === 'gt') S.set.gn = { q: 20, m: 30, h: 1 }[v]; if (k === 'theme' || k === 'color') { theme(); } if (k === 'ui') { grab(); R = null; setUi(); } save(); remind(); return draw(1); }
  if (ACC[d.a]) return ACC[d.a]();
  if (PAR[d.a]) return PAR[d.a](d);
  const q = R && byId[R.ids[R.i]];
  switch (d.a) {
    case 'nudge': $('#dlg').remove(); return begin('rand', d.then);
    case 'nope': $('#dlg').remove(); return begin(d.then);
    case 'ex': R.ex ^= 1; return draw(1);
    case 'cl': R.cl ^= 1; return draw(1);
    case 'next': return step(1);
    case 'prev': return step(-1);
    case 'keep': R.asked = 1; toast('Kept in Mistakes'); return draw(1);
    case 'learned': R.asked = 1; S.mist = S.mist.filter(x => x !== q.id); S.cleared++; medals(); save(); toast('Removed from Mistakes'); return draw(1);
    case 'copy': { const t = JSON.stringify(S); const show = () => { $('#bk').innerHTML = '<label for="bkt">Copy this text and keep it safe</label><input id="bkt" readonly>'; $('#bkt').value = t; loc($('#bk')); $('#bkt').select(); }; return navigator.clipboard ? navigator.clipboard.writeText(t).then(() => toast('Progress copied'), show) : show(); }
    case 'restore': $('#bk').innerHTML = '<label for="bkt">Paste your saved progress</label><input id="bkt"><button class="b p w" style="margin-top:8px" data-a="dorestore">Restore</button>'; loc($('#bk')); return $('#bkt').focus();
    case 'dorestore': try { const o = JSON.parse($('#bkt').value); if (!o || !o.ans || !Array.isArray(o.mist) || !o.set) throw 0; adopt(o); save(); theme(); setUi(); toast('Progress restored'); draw(); } catch (x) { toast('That text is not a valid backup'); } return;
    case 'reset': if (Date.now() - sure < 4000) { { const u = S.set.ui; S = fresh(); S.set.ui = u; } R = null; save(); theme(); toast('Everything erased'); return draw(); } sure = Date.now(); b.textContent = tr('Tap again to erase everything'); return;
  }
});
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('wd')) { e.preventDefault(); bubble(e.target); } if (e.key === 'Escape') unbub(); });
document.addEventListener('change', e => { const k = e.target.dataset.f; if (!k) return; let v = e.target.value.trim(); if (k === 'gn') e.target.value = v = Math.max(1, Math.min(500, Math.round(+v) || 1)); S.set[k] = v; save(); remind(); toast('Saved'); });
document.addEventListener('input', e => {
  if (e.target.id !== 'find') return; const v = e.target.value.trim().toLowerCase();
  const r = !v ? [] : Q.filter(q => String(q.id) === v || String(D.rep[q.id]) === v || (v.length > 1 && [q.g, q.e, q.f, ...q.go, ...q.eo, ...q.fo].some(t => t.toLowerCase().includes(v)))).slice(0, 20);
  $('#res').innerHTML = r.map(q => `<button class="li" data-go="one:${q.id}"><span><b class="geo">${q.id}. ${esc(q.g)}</b>${ka() ? '' : `<small>${esc(q.e)}</small>`}</span></button>`).join('') || (v ? '<p class="mut" style="margin-top:10px">No question matches.</p>' : ''); loc($('#res'));
});
/* The Android and iPhone apps supply window.DentApp for real notifications; the iPhone app also sets window.DENT_IOS. */
const remind = () => { try { window.DentApp?.setReminder(S.set.rem, S.set.rt, tr('Your goal today: ' + goalTxt())); } catch (e) { } };
let last = Date.now(); for (const t of ['pointerdown', 'keydown', 'scroll']) addEventListener(t, () => last = Date.now(), { passive: true });
setInterval(() => { if (!document.hidden && view === 'card' && R && !R.done && Date.now() - last < 90000) { touch(d => { d.m += .25; }); medals(); save(); } }, 15000);
let today = ds(); const newDay = () => { if (!document.hidden && today !== ds()) { today = ds(); if (view !== 'card' && view !== 'room') draw(1); } }; document.addEventListener('visibilitychange', newDay); setInterval(newDay, 60000);
addEventListener('hashchange', route); addEventListener('resize', unbub);
theme(); setUi(); route(); if (S.set.rem) remind();
}

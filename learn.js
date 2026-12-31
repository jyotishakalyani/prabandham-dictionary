'use strict';
const $ = id => document.getElementById(id);
const KEY = 'prabandham-words', GAPS = [1, 3, 7, 16, 35], PER = 5, NEW = 6, REVIEW = 10;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

// ---- text of the page in both languages; [English, Tamil] ----
const T = {
  learn: ['Learn', 'கற்க'], list: ['Word list', 'சொற்பட்டியல்'],
  title: ['Learn the old words of the Prabandham', 'பிரபந்தத்தின் பழைய சொற்களைக் கற்போம்'],
  sub: ['Flowers, birds and animals as the Alvars named them. Six new words a day.', 'ஆழ்வார்கள் பாடிய மலர்கள், பறவைகள், விலங்குகள். நாள்தோறும் ஆறு புதிய சொற்கள்.'],
  daily: ['Today’s lesson', 'இன்றைய பாடம்'], extra: ['More new words', 'இன்னும் சில புதிய சொற்கள்'],
  review: [n => `Review ${n} ${n === 1 ? 'word' : 'words'}`, n => `${n} சொற்களை மீள்பார்க்க`],
  rest: [n => `You have met every word. The next review is in ${n} ${n === 1 ? 'day' : 'days'}.`, n => `எல்லாச் சொற்களையும் பார்த்துவிட்டீர்கள். அடுத்த மீள்பார்வை ${n} நாளில்.`],
  met: [(n, a) => `${n} of ${a} words met`, (n, a) => `${a} சொற்களில் ${n} பார்த்தவை`],
  tr: ['Show transliteration', 'ஒலிபெயர்ப்பைக் காட்டு'],
  days: ['Your days', 'உங்கள் நாட்கள்'], tdy: ['Today', 'இன்று'],
  none: ['Nothing yet today.', 'இன்று இன்னும் தொடங்கவில்லை.'], old: ['You learned on this day.', 'இந்த நாளில் கற்றீர்கள்.'],
  rec: [r => `${r.n} new, ${r.r} reviewed, ${r.ok} of ${r.q} answers right the first time`, r => `புதியவை ${r.n}, மீள்பார்த்தவை ${r.r}, முதல் முயற்சியில் சரி ${r.ok}/${r.q}`],
  hard: ['Words you miss most', 'அதிகம் தவறும் சொற்கள்'], hard0: ['Words you get wrong will be listed here.', 'தவறிய சொற்கள் இங்கே வரும்.'],
  times: [n => `missed ${n} ${n === 1 ? 'time' : 'times'}`, n => `${n} முறை`],
  prev: ['Previous month', 'முந்தைய மாதம்'], nxt: ['Next month', 'அடுத்த மாதம்'],
  games: ['Games', 'விளையாட்டுகள்'],
  gThen: ['Then and now', 'அன்றும் இன்றும்'], gThen2: ['Words whose meaning has changed', 'பொருள் மாறிய சொற்கள்'],
  gOdd: ['Odd one out', 'சேராதது எது?'], gOdd2: ['Find the word from another group', 'வேறு வகைச் சொல்லைக் கண்டுபிடி'],
  gFam: ['Word families', 'ஒரு பொருள், பல சொற்கள்'], gFam2: ['Collect all the names for one thing', 'ஒன்றின் எல்லாப் பெயர்களையும் சேர்'],
  lock: ['Opens when you have met a few more words', 'இன்னும் சில சொற்களைக் கற்றபின் திறக்கும்'],
  bycat: ['Lessons by category', 'வகைவாரிப் பாடங்கள்'], lesson: [n => `Lesson ${n}`, n => `பாடம் ${n}`],
  save: ['Save progress to a file', 'முன்னேற்றத்தைக் கோப்பாகச் சேமி'], load: ['Load progress', 'சேமித்ததை ஏற்று'],
  only: ['Progress is kept in this browser only.', 'முன்னேற்றம் இந்த உலாவியில் மட்டுமே சேமிக்கப்படுகிறது.'],
  nosave: ['This browser is not letting the page save progress.', 'இந்த உலாவியில் முன்னேற்றத்தைச் சேமிக்க முடியவில்லை.'],
  badfile: ['That file is not a progress file from this page. Nothing was changed.', 'இது இந்தப் பக்கத்தின் கோப்பு அல்ல. எதுவும் மாற்றப்படவில்லை.'],
  replace: ['Replace the progress in this browser with the file?', 'இந்த உலாவியில் உள்ள முன்னேற்றத்துக்குப் பதிலாகக் கோப்பில் உள்ளதை வைக்கவா?'],
  loaded: ['Progress loaded.', 'முன்னேற்றம் ஏற்றப்பட்டது.'],
  close: ['Close', 'மூடு'], leave: ['Leave now? What you did in this round will not be saved.', 'இப்போது வெளியேறவா? இந்தச் சுற்றில் செய்தது சேமிக்கப்படாது.'],
  newword: ['New word', 'புதிய சொல்'], got: ['Got it', 'புரிந்தது'], go: ['Continue', 'தொடர்க'], check: ['Check', 'சரிபார்'], done: ['Done', 'முடிந்தது'],
  dNow: ['Today', 'இன்றைய சொல்'], dShift: ['Now also means', 'இன்றைய வேறு பொருள்'], dIn: ['Found in', 'பாசுரம்'],
  qMean: [() => 'What does this word mean?', w => `“${w}” என்றால் என்ன?`], qWord: ['Which is the old word for this?', 'இதற்கான பழைய சொல் எது?'],
  qThen: ['What did this word mean in the Prabandham?', 'பிரபந்தத்தில் இந்தச் சொல்லின் பொருள் என்ன?'],
  qOdd: ['Three belong to one group. Which one does not?', 'மூன்று ஒரே வகை. சேராதது எது?'],
  qFam: [(x, n) => `Pick the ${n} old words for: ${x}`, (x, n) => `${x}: இதற்கான ${n} பழைய சொற்களைத் தேர்ந்தெடு`],
  qMatch: ['Match each word with its meaning', 'சொல்லையும் பொருளையும் இணை'],
  ok: ['Correct.', 'சரி!'], no: ['Not quite.', 'தவறு.'], back: ['It will come back at the end.', 'இது இறுதியில் மீண்டும் வரும்.'],
  others: [(w, a, b) => `${w}: ${a}. The others: ${b}.`, (w, a, b) => `${w}: ${a}. மற்றவை: ${b}.`],
  nowis: [x => `Today: ${x}.`, x => `இன்று: ${x}.`],
  all: ['All matched.', 'எல்லாம் பொருந்தின.'], notpair: ['Those two do not go together. Try again.', 'இவை இரண்டும் பொருந்தவில்லை. மீண்டும் முயல்க.'],
  fin: ['Well done', 'நன்று!'], score: [(a, b) => `${a} of ${b} right the first time`, (a, b) => `முதல் முயற்சியில் ${b}-இல் ${a} சரி`],
  missed: ['missed', 'தவறியது'], when: ['Words come back for review after 1, 3, 7, 16 and 35 days.', 'சொற்கள் 1, 3, 7, 16, 35 நாட்களுக்குப் பின் மீள்பார்வைக்கு வரும்.'],
  err: ['The lessons could not be loaded. Check your connection and reload the page.', 'பாடங்களை ஏற்ற முடியவில்லை. இணைப்பைச் சரிபார்த்துப் பக்கத்தை மீண்டும் திறக்கவும்.'],
};
const ta = () => st.lang === 'ta';
const t = (k, ...a) => { const v = T[k][+ta()]; return typeof v === 'function' ? v(...a) : v; };
const mean = x => ta() ? x.m : x.e;            // the answer to "what does it mean"
const shift = x => ta() ? x.st : x.shift;      // what it means today
const uname = u => ta() ? u.ta : u.en;

// Words that share a meaning, by the family label in the data. யாளி is lion-like, not a name for the lion.
const FAM = { lotus: ['lotus', 'தாமரை'], lily: ['water-lily', 'ஆம்பல், நெய்தல்'], jasmine: ['jasmine', 'மல்லிகை வகை'], petal: ['petal', 'பூவின் இதழ்'], parrot: ['parrot', 'கிளி'], stork: ['stork, heron', 'நாரை'],
  elephant: ['elephant', 'யானை'], horse: ['horse', 'குதிரை'], lion: ['lion', 'சிங்கம்'], monkey: ['monkey', 'குரங்கு'], deer: ['deer', 'மான்'] };
const inFam = (x, f) => x.f === f && x.w !== 'யாளி';

// ---- progress ----
// words[w] = [box, day it is due]; miss[w] = times missed; log[day] = {n new, r reviewed, q asked, ok right first time, done: daily lesson finished}
const blank = () => ({ v: 1, words: {}, miss: {}, lessons: [], log: {}, tr: true, lang: 'en' });
const count = n => Number.isInteger(n) && n > 0 ? n : 0;
function clean(o) { // accepts anything, keeps only what is well formed
  const s = blank();
  if (!o || o.v !== 1) return null;
  for (const [w, x] of Object.entries(o.words || {})) if (Object.hasOwn(W, w) && Array.isArray(x) && GAPS[x[0]] && Number.isInteger(x[1])) s.words[w] = [x[0], x[1]];
  for (const [w, n] of Object.entries(o.miss || {})) if (Object.hasOwn(W, w) && count(n)) s.miss[w] = n;
  if (Array.isArray(o.lessons)) s.lessons = [...new Set(o.lessons)].filter(id => LS.some(l => l.id === id));
  if (Array.isArray(o.days)) for (const d of o.days) if (count(d)) s.log[d] = { n: 0, r: 0, q: 0, ok: 0, done: false }; // files from the first version
  for (const [d, r] of Object.entries(o.log || {})) if (count(+d) && r) s.log[+d] = { n: count(r.n), r: count(r.r), q: count(r.q), ok: count(r.ok), done: r.done === true };
  s.tr = o.tr !== false; s.lang = o.lang === 'ta' ? 'ta' : 'en';
  return s;
}
let UNITS = [], LS = [], W = {}, ALL = [], st = blank();
function store() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { $('msg').textContent = t('nosave'); } }
const met = x => Object.hasOwn(st.words, x.w);
const due = () => ALL.filter(x => met(x) && st.words[x.w][1] <= today());
const unitOf = x => UNITS.find(u => u.words.includes(x));

// ---- home: /learn/ and /games/ share this script; each page has only its own parts ----
const LEARN = !!$('units');
function home() {
  $('play').hidden = true; $('home').hidden = false;
  document.documentElement.lang = st.lang;
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === st.lang));
  const n = ALL.filter(met).length, d = due().length, left = ALL.length - n, fin = st.log[today()]?.done;
  $('stat').textContent = t('met', n, ALL.length); $('tr').checked = st.tr;
  LEARN ? learnHome(n, d, left, fin) : gamesHome();
}
function learnHome(n, d, left, fin) {
  const main = !fin && (left || d) ? ['daily', daily] : d ? ['review', reviewOnly] : left ? ['extra', daily] : null;
  $('next').hidden = !main; $('next').disabled = false;
  if (main) { $('next').textContent = t(main[0], Math.min(d, REVIEW)); $('next').onclick = main[1]; }
  $('rest').hidden = !!main;
  if (!main) $('rest').textContent = t('rest', Math.min(...ALL.map(x => st.words[x.w][1])) - today());
  month = null; calendar(); dayLine(today());
  const hard = ALL.filter(x => st.miss[x.w]).sort((a, b) => st.miss[b.w] - st.miss[a.w]).slice(0, 5);
  $('hard').innerHTML = hard.map(x => `<li><b lang="ta">${esc(x.w)}</b> ${esc(mean(x))} <span class="dim">(${t('times', st.miss[x.w])})</span></li>`).join('') || `<li class="dim">${t('hard0')}</li>`;
  $('units').innerHTML = UNITS.map(u => `<h3><span lang="ta">${esc(u.ta)}</span>${ta() ? '' : ` <span class="dim">${esc(u.en)}</span>`}</h3><div class="ls">` +
    LS.filter(l => l.u === u).map(l => { const ok = l.words.every(met);
      return `<button data-l="${l.id}" class="${ok ? 'done' : ''}"><b>${t('lesson', l.n)}${ok ? ' ✓' : ''}</b><span lang="ta" class="dim">${l.words.slice(0, 3).map(x => esc(x.w)).join(', ')} …</span></button>`; }).join('') + '</div>').join('');
}
function gamesHome() {
  $('gamelist').innerHTML = Object.entries(GAMES).map(([k, g]) => { const on = g.ready();
    return `<button data-g="${k}" ${on ? '' : 'disabled'}><b>${t(k)}</b><span class="dim">${t(on ? k + '2' : 'lock')}</span></button>`; }).join('');
}
let month = null; // months since year 0, shown in the calendar
const dateOf = d => new Date(d * 864e5), loc = () => ta() ? 'ta-IN' : 'en-GB';
const fmt = (d, o) => dateOf(d).toLocaleDateString(loc(), { timeZone: 'UTC', ...o });
function calendar() {
  const now = dateOf(today()), cur = now.getUTCFullYear() * 12 + now.getUTCMonth();
  month ??= cur;
  const y = Math.floor(month / 12), m = month % 12, first = Date.UTC(y, m, 1) / 864e5, len = Date.UTC(y, m + 1, 1) / 864e5 - first;
  $('mon').textContent = fmt(first, { month: 'long', year: 'numeric' });
  $('mnext').disabled = month >= cur;
  let h = ''; for (let i = 0; i < 7; i++) h += `<i>${fmt(3 + i, { weekday: ta() ? 'narrow' : 'short' })}</i>`; // day 3 was a Sunday
  for (let i = 0; i < dateOf(first).getUTCDay(); i++) h += '<span></span>';
  for (let d = first; d < first + len; d++) h += st.log[d] ? `<button data-d="${d}" aria-label="${esc(fmt(d, { day: 'numeric', month: 'long' }))}">${d - first + 1}</button>` : `<span class="${d === today() ? 'now' : ''}">${d - first + 1}</span>`;
  $('cal').innerHTML = h;
}
function dayLine(d) {
  const r = st.log[d];
  $('day').innerHTML = `<b>${d === today() ? t('tdy') : esc(fmt(d, { day: 'numeric', month: 'long' }))}</b><br>${!r ? t('none') : r.q || r.n ? t('rec', r) : t('old')}`;
  $('cal').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === d));
}
$('tr').onchange = e => { st.tr = e.target.checked; store(); };
document.querySelectorAll('[data-lang]').forEach(b => { b.onclick = () => { st.lang = b.dataset.lang; store(); $('msg').textContent = t('only'); home(); }; });
if (LEARN) {
  $('cal').onclick = e => { const b = e.target.closest('[data-d]'); if (b) dayLine(+b.dataset.d); };
  $('mprev').onclick = () => { month--; calendar(); };
  $('mnext').onclick = () => { month++; calendar(); };
  $('units').onclick = e => { const b = e.target.closest('[data-l]'); if (b) lesson(LS.find(l => l.id === b.dataset.l)); };
  $('save').onclick = () => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st)], { type: 'application/json' }));
    a.download = 'prabandham-words-progress.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('load').onclick = () => $('file').click();
  $('file').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    let s = null; try { s = clean(JSON.parse(await f.text())); } catch { }
    if (!s) { $('msg').textContent = t('badfile'); return; }
    if (Object.keys(st.words).length && !confirm(t('replace'))) return;
    st = s; store(); home(); $('msg').textContent = t('loaded');
  };
} else {
  $('gamelist').onclick = e => { const b = e.target.closest('[data-g]'); if (b) run(GAMES[b.dataset.g].steps(), {}); };
}

// ---- what goes into a round ----
const ask = (k, xs) => shuffle(xs).map(x => ({ k, x }));
const either = xs => shuffle(xs).map(x => ({ k: Math.random() < .5 ? 'mean' : 'word', x }));
const known = extra => ALL.filter(x => met(x) || extra.includes(x));
function newWords() { // two from each category, topped up from the others, different meanings where possible
  const out = [], pools = UNITS.map(u => u.words.filter(x => !met(x)));
  const take = (p, same) => { const x = p.find(y => !out.includes(y) && (same || !out.some(z => z.f === y.f))); if (x) out.push(x); return x; };
  for (const p of pools) for (let i = 0; i < 2; i++) take(p) || take(p, true);
  while (out.length < NEW && pools.some(p => take(p) || take(p, true)));
  return shuffle(out);
}
function daily() {
  const ws = newWords(), rv = shuffle(due()).slice(0, REVIEW), a = ws.slice(0, 3), b = ws.slice(3), k = known(ws);
  const s = [...either(rv)];
  for (const p of [a, b]) s.push(...p.map(x => ({ k: 'meet', x })), ...ask('mean', p));
  if (ws.length > 1) s.push({ k: 'match', ws });
  s.push(...ask('word', ws), ...ask('then', ws.filter(x => x.shift)), ...oddSteps(k, 1), ...famSteps(k, 1, ws));
  run(s, { news: ws, reviews: rv, daily: true });
}
function reviewOnly() { const rv = shuffle(due()).slice(0, REVIEW); run(either(rv), { reviews: rv }); }
function lesson(l) {
  run([...l.words.map(x => ({ k: 'meet', x })), ...ask('mean', l.words), { k: 'match', ws: l.words }, ...ask('word', l.words)], { news: l.words, lesson: l });
}
function oddSteps(pool, n) { // three of one category, one of another; கீசு is a sound, so it is left out
  const by = UNITS.map(u => pool.filter(x => x.w !== 'கீசு' && u.words.includes(x))), out = [];
  for (let i = 0; i < n; i++) {
    const g = shuffle(by).find(p => p.length > 2), o = g && shuffle(by).find(p => p !== g && p.length);
    if (!o) break;
    const x = shuffle(o)[0]; out.push({ k: 'odd', x, opts: shuffle([x, ...shuffle(g).slice(0, 3)]) });
  }
  return out;
}
function famSteps(pool, n, prefer = []) {
  const fs = shuffle(Object.keys(FAM)).map(f => ({ f, ws: pool.filter(x => inFam(x, f)) })).filter(x => x.ws.length > 1);
  fs.sort((a, b) => b.ws.some(x => prefer.includes(x)) - a.ws.some(x => prefer.includes(x)));
  return fs.slice(0, n).map(({ f, ws }) => {
    const rest = shuffle(unitOf(ws[0]).words).filter(x => x.f !== f).sort((a, b) => pool.includes(b) - pool.includes(a));
    return { k: 'fam', f, ws, opts: shuffle([...ws, ...rest.slice(0, Math.max(2, 6 - ws.length))]) };
  });
}
const GAMES = {
  gThen: { ready: () => true, steps: () => ask('then', ALL.filter(x => x.shift)) },
  gOdd: { ready: () => oddSteps(known([]), 1).length > 0, steps: () => oddSteps(known([]), 8) },
  gFam: { ready: () => famSteps(known([]), 1).length > 0, steps: () => famSteps(known([]), 8) },
};

// ---- a round ----
let steps, pos, total, right, missed, round, act;
function run(s, r) {
  steps = s; pos = 0; right = 0; total = 0; missed = new Set(); round = { news: [], reviews: [], ...r };
  $('home').hidden = true; $('play').hidden = false; scrollTo(0, 0); step();
}
$('quit').onclick = () => { if (pos >= steps.length || !pos || confirm(t('leave'))) home(); };
$('go').onclick = () => act();
const tr = x => st.tr ? `<div class="tr">${esc(x.t)}</div>` : '';
const big = x => `<div class="word" lang="ta">${esc(x.w)}</div>${tr(x)}`;
function facts(x) {
  return '<dl>' + (x.now && !(ta() && x.now === x.m) ? `<dt>${t('dNow')}</dt><dd lang="ta">${esc(x.now)}</dd>` : '') +
    (x.shift ? `<dt>${t('dShift')}</dt><dd>${esc(shift(x))}</dd>` : '') + (x.v ? `<dt>${t('dIn')}</dt><dd lang="ta">${esc(x.v)}</dd>` : '') + '</dl>';
}
function show(title, body) {
  $('q').innerHTML = `<h2 tabindex="-1">${esc(title)}</h2>${body}`; $('say').textContent = '';
  $('prog').style.width = `${pos / steps.length * 100}%`; $('q').firstChild.focus({ preventScroll: true }); scrollTo(0, 0);
}
function button(k, f, on = true) { $('go').hidden = !k; $('go').textContent = k ? t(k) : ''; $('go').disabled = !on; act = f; }
const forward = () => { pos++; step(); };
const wordOpt = x => `<span lang="ta">${esc(x.w)}</span>${st.tr ? `<small>${esc(x.t)}</small>` : ''}`;
const verdict = (ok, html) => { $('say').innerHTML = `<b>${t(ok ? 'ok' : 'no')}</b> ${html}`; button('go', forward); $('go').focus(); };
const score = ok => { total++; if (ok) right++; };
function step() {
  const s = steps[pos];
  if (!s) return end();
  if (s.k === 'meet') { show(t('newword'), `${big(s.x)}<div class="en">${esc(mean(s.x))}</div>${photo(s.x.w)}${facts(s.x)}`); return button('got', forward); }
  ({ match, odd, fam })[s.k]?.(s) ?? (['mean', 'word', 'then'].includes(s.k) && choice(s));
}
function pick(title, body, html, good, after) { // one right answer
  show(title, `${body}<div class="opts">${html.map((h, i) => `<button data-i="${i}">${h}</button>`).join('')}</div>`); button('');
  const bs = [...$('q').querySelectorAll('[data-i]')];
  bs.forEach((b, i) => { b.onclick = () => {
    bs.forEach(c => { c.disabled = true; }); bs[good].classList.add('ok'); if (i !== good) b.classList.add('no'); after(i === good);
  }; });
}
function choice(s) {
  const { x, k } = s, used = new Set([x.f]), text = o => typeof o === 'string' ? o : mean(o);
  const wrong = shuffle(unitOf(x).words).filter(y => !used.has(y.f) && used.add(y.f)).slice(0, k === 'then' ? 2 : 3);
  const opts = shuffle([x, ...wrong, ...(k === 'then' ? [shift(x)] : [])]);
  pick(k === 'mean' ? t('qMean', x.w) : t(k === 'word' ? 'qWord' : 'qThen'), k === 'word' ? `<div class="en"><b>${esc(mean(x))}</b></div>` : big(x),
    opts.map(o => k === 'word' ? wordOpt(o) : esc(text(o))), opts.indexOf(x), ok => {
      if (!s.again) score(ok);
      if (!ok) { missed.add(x.w); steps.push({ ...s, again: true }); }
      const more = k === 'then' ? ` ${esc(t('nowis', shift(x)))}` : x.now && x.now !== mean(x) ? ` (<span lang="ta">${esc(x.now)}</span>)` : '';
      verdict(ok, `<span lang="ta">${esc(x.w)}</span>: ${esc(mean(x))}${k === 'then' ? '.' : ''}${more}${ok ? '' : ` <span class="dim">${t('back')}</span>`}`);
    });
}
function odd(s) {
  const o = s.opts.find(y => y !== s.x);
  pick(t('qOdd'), '', s.opts.map(wordOpt), s.opts.indexOf(s.x), ok => { score(ok); verdict(ok, esc(t('others', s.x.w, mean(s.x), uname(unitOf(o))))); });
  return true;
}
function fam(s) { // several right answers
  show(t('qFam', FAM[s.f][+ta()], s.ws.length), `<div class="opts two">${s.opts.map((x, i) => `<button data-i="${i}" aria-pressed="false">${wordOpt(x)}</button>`).join('')}</div>`);
  const bs = [...$('q').querySelectorAll('[data-i]')], on = new Set();
  button('check', () => {
    const ok = s.opts.every((x, i) => s.ws.includes(x) === on.has(i));
    bs.forEach((b, i) => { b.disabled = true; b.classList.remove('sel'); if (s.ws.includes(s.opts[i])) b.classList.add('ok'); else if (on.has(i)) b.classList.add('no'); });
    score(ok); verdict(ok, s.ws.map(x => `<span lang="ta">${esc(x.w)}</span>: ${esc(mean(x))}`).join('; '));
  }, false);
  bs.forEach((b, i) => { b.onclick = () => { on.has(i) ? on.delete(i) : on.add(i); b.classList.toggle('sel', on.has(i)); b.setAttribute('aria-pressed', on.has(i)); $('go').disabled = on.size !== s.ws.length; }; });
  return true;
}
function match(s) {
  const L = shuffle(s.ws), R = shuffle(s.ws); let sel = null, left = L.length;
  show(t('qMatch'), `<div class="opts two">${L.map((x, i) => `<button data-s="0" data-n="${i}" lang="ta" aria-pressed="false">${esc(x.w)}</button><button data-s="1" data-n="${i}" aria-pressed="false">${esc(mean(R[i]))}</button>`).join('')}</div>`);
  button('go', forward, false);
  const of = b => mean((b.dataset.s === '0' ? L : R)[b.dataset.n]); // by meaning, so two words for "lotus" both fit either "lotus"
  const mark = (b, on) => { b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); };
  $('q').querySelector('.opts').onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    $('q').querySelectorAll('.no').forEach(c => c.classList.remove('no'));
    if (sel === b) { mark(b, false); sel = null; return; }
    if (!sel || sel.dataset.s === b.dataset.s) { if (sel) mark(sel, false); mark(b, true); sel = b; return; }
    mark(sel, false);
    if (of(sel) === of(b)) {
      for (const c of [sel, b]) { c.classList.add('ok'); c.disabled = true; }
      if (!--left) { $('say').innerHTML = `<b>${t('all')}</b>`; $('go').disabled = false; $('go').focus(); }
    } else { sel.classList.add('no'); b.classList.add('no'); $('say').textContent = t('notpair'); }
    sel = null;
  };
  return true;
}
function end() {
  const d = today(), log = st.log[d] ||= { n: 0, r: 0, q: 0, ok: 0, done: false };
  for (const x of round.reviews) {
    const box = missed.has(x.w) ? 0 : Math.min((st.words[x.w]?.[0] ?? -1) + 1, GAPS.length - 1);
    st.words[x.w] = [box, d + GAPS[box]]; log.r++;
  }
  for (const x of round.news) if (!met(x)) { st.words[x.w] = [0, d + GAPS[0]]; log.n++; } // doing a lesson again does not move its reviews
  for (const w of missed) st.miss[w] = (st.miss[w] || 0) + 1;
  log.q += total; log.ok += right; if (round.daily) log.done = true;
  if (round.lesson && !st.lessons.includes(round.lesson.id)) st.lessons.push(round.lesson.id);
  store();
  const ws = [...new Set([...round.news, ...round.reviews, ...[...missed].map(w => W[w])])];
  show(t('fin'), `<div class="en"><b>${t('score', right, total)}</b></div><div class="opts">` +
    ws.map(x => `<div><b lang="ta">${esc(x.w)}</b> ${esc(mean(x))}${missed.has(x.w) ? ` <span class="dim">(${t('missed')})</span>` : ''}</div>`).join('') +
    `</div>${round.news.length || round.reviews.length ? `<p class="dim" style="margin-top:20px">${t('when')}</p>` : ''}`);
  $('prog').style.width = '100%'; button('done', home);
}

// Back may bring this page up as it was left; reload so that it does not save old progress over newer
addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
fetch('../data/lessons.json?v=6').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(u => {
  UNITS = u; ALL = u.flatMap(y => y.words);
  for (const x of ALL) W[x.w] = x;
  LS = u.flatMap(y => Array.from({ length: y.words.length / PER }, (_, i) => ({ id: `${y.id}-${i + 1}`, n: i + 1, u: y, words: y.words.slice(i * PER, i * PER + PER) })));
  try { st = clean(JSON.parse(localStorage.getItem(KEY))) || blank(); } catch { }
  home();
}).catch(e => { console.error(e); $(LEARN ? 'units' : 'gamelist').innerHTML = `<p>${t('err')}</p>`; });

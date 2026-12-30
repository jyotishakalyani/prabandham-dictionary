'use strict';
const $ = id => document.getElementById(id), PAGE = 25;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// "alli" finds "aḷḷi": drop the marks from Latin letters only, Tamil vowel signs stay
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
let D, tab, groups = [], flat = [], page = 1, pages = 1; // flat: [group name, word index] in reading order
const more = {};
const letter = w => (w.match(/[\u0B85-\u0BB9]/) || ['#'])[0];

function group() { // [{key, name, idx: [...]}] in reading order
  if (tab === 'category') return D.cats.map(([ta, en], c) => ({ key: String(c), name: `${ta} | ${en}`, idx: D.by[c] }));
  const m = new Map();
  D.words.forEach((w, i) => { const l = letter(w[0]); m.has(l) ? m.get(l).push(i) : m.set(l, [i]); });
  return [...m].map(([l, idx]) => ({ key: l, name: l, idx }));
}
function setTab(t, g = '', p = 1) {
  tab = t === 'alphabet' ? t : 'category';
  for (const b of document.querySelectorAll('[role=tab]')) { const on = b.dataset.t === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) $('list').setAttribute('aria-labelledby', b.id); }
  groups = group();
  $('g').innerHTML = `<option value="">${tab === 'category' ? 'All categories' : 'All letters'}</option>` + groups.map(x => `<option value="${esc(x.key)}">${esc(x.name)} (${x.idx.length.toLocaleString('en')})</option>`).join('');
  $('g').value = groups.some(x => x.key === g) ? g : '';
  draw(p);
}
function draw(p = 1) {
  const q = plain($('s').value.trim()), g = $('g').value, seen = new Set();
  flat = [];
  if (q) { // whole-word matches first; they also stay in their place below
    const hit = [...new Set(groups.filter(x => !g || x.key === g).flatMap(x => x.idx))].filter(i => D.find[i].split('\n').includes(q))
      .sort((a, b) => D.find[b].startsWith(q + '\n') - D.find[a].startsWith(q + '\n')); // the word itself before words that mean it
    for (const i of hit) flat.push(['Exact match', i]);
  }
  for (const x of groups) {
    if (g && x.key !== g) continue;
    const idx = q ? x.idx.filter(i => D.find[i].includes(q)) : x.idx;
    for (const i of idx) { flat.push([x.name, i]); seen.add(i); }
  }
  $('n').textContent = seen.size ? `${seen.size.toLocaleString('en')} ${seen.size === 1 ? 'word' : 'words'}` + (tab === 'category' && !g ? '. A word can be in more than one category.' : '') : 'No words match. Try fewer letters.';
  pages = Math.max(1, Math.ceil(flat.length / PAGE));
  // each page is named by its first and last word, like the top of a dictionary page
  const cut = k => { const w = D.words[flat[k][1]][0]; return w.length > 16 ? w.slice(0, 15) + '…' : w; };
  const opts = pages < 2 ? '' : Array.from({ length: pages }, (_, k) => `<option value="${k + 1}">${k + 1} · ${esc(cut(k * PAGE))} – ${esc(cut(Math.min(flat.length, (k + 1) * PAGE) - 1))}</option>`).join('');
  for (const x of pagers) { x.hidden = pages < 2; x.children[1].innerHTML = opts; }
  show(p);
}
function show(p) {
  page = Math.min(pages, Math.max(1, Math.floor(+p) || 1));
  let last = '';
  // w[5]: the Tamil meaning is Claude's draft, not from the books. No Tamil meaning at all: show the English one
  $('list').innerHTML = flat.slice((page - 1) * PAGE, page * PAGE).map(([name, i]) => {
    const w = D.words[i], head = name === last ? '' : `<h2 lang="ta">${esc(name)}</h2>`; last = name;
    return `${head}<details data-i="${i}"><summary><b lang="ta">${esc(w[0])}</b><i>${esc(w[1])}</i>${w[4] ? `<span lang="ta">${esc(w[4])}${w[5] ? ' <small lang="en">draft</small>' : ''}</span>` : `<span class="dim">${esc(w[2])}</span>`}</summary></details>`;
  }).join('');
  $('of').textContent = pages < 2 ? '' : `Page ${page} of ${pages}`;
  for (const x of pagers) { x.children[0].disabled = page === 1; x.children[1].value = page; x.children[2].disabled = page === pages; }
}
function go(p) { // from the page buttons and menus
  show(p); keep(true);
  $('of').focus({ preventScroll: true }); $('of').scrollIntoView();
}
const pagers = [...document.querySelectorAll('.pager')];
for (const x of pagers) {
  x.innerHTML = '<button class="plain">Previous</button><select aria-label="Page"></select><button class="plain">Next</button>';
  x.children[0].onclick = () => go(page - 1); x.children[2].onclick = () => go(page + 1); x.children[1].onchange = e => go(e.target.value);
}
$('list').addEventListener('toggle', async e => {
  const d = e.target, i = +d.dataset.i; if (!d.open || d.children[1]) return;
  const box = document.createElement('div'); box.className = 'm'; box.textContent = 'Loading…'; d.append(box);
  const k = Math.floor(i / D.shard);
  try {
    more[k] ||= fetch(`../data/more/${k}.json?v=6`).then(r => { if (!r.ok) throw r.status; return r.json(); });
    const [a, b, v] = (await more[k])[i % D.shard], w = D.words[i];
    box.innerHTML = [["Tamil meaning (Claude's draft, not from the books, not yet checked)", w[5] && w[4]], ['English', w[2]], ['Category', w[3].map(c => D.cats[c].join(' | ')).join('\n')], ['Meaning, Balasaranathan', a], ['Meaning and notes, Parthasarathy Iyengar', b], ['Verses (number/line, work, opening words)', v]]
      .filter(x => x[1]).map(([h, t]) => `<h3>${h}</h3><div lang="ta">${esc(t)}</div>`).join('');
  } catch { delete more[k]; box.remove(); d.open = false; $('n').textContent = 'That word’s details could not be loaded. Check your connection and try again.'; }
}, true);
// address: #alphabet/அ/3 = page 3 of அ; a new page is a step for the Back button. A search is not part of the address.
const keep = step => {
  const g = encodeURIComponent($('g').value), n = page > 1 && !$('s').value.trim() ? `/${page}` : '', h = `#${tab}${g || n ? '/' + g : ''}${n}`;
  if (h !== location.hash) history[step ? 'pushState' : 'replaceState'](null, '', h);
};
const tabs = [$('t-cat'), $('t-abc')];
tabs.forEach((b, i) => {
  b.onclick = () => { if (D) { setTab(b.dataset.t); keep(); } };
  b.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { tabs[1 - i].focus(); tabs[1 - i].click(); } };
});
$('g').onchange = () => { draw(); keep(); if ($('list').getBoundingClientRect().top < 0) scrollTo(0, 0); };
let wait; $('s').oninput = () => { clearTimeout(wait); wait = setTimeout(() => { if (D) { draw(); keep(); } }, 150); };
const fromHash = () => { let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch { } const [t, g, p] = h.split('/'); setTab(t, g, p); };
addEventListener('hashchange', () => D && fromHash());
fetch('../data/words.json?v=9').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => {
  d.by = d.cats.map(() => []);
  d.words.forEach((w, i) => w[3].forEach(c => d.by[c].push(i)));
  d.find = d.words.map(w => plain(`${w[0]}\n${w[1]}\n${w[2]}\n${w[4]}`));
  D = d; fromHash();
}).catch(() => { $('n').textContent = 'The word list could not be loaded. Check your connection and reload the page.'; });

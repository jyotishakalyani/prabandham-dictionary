'use strict';
const $ = id => document.getElementById(id), PAGE = 150;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// "alli" finds "aḷḷi": drop the marks from Latin letters only, Tamil vowel signs stay
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').toLowerCase();
let D, tab, groups = [], flat = [], at = 0;
const more = {};
const letter = w => (w.match(/[\u0B85-\u0BB9]/) || ['#'])[0];

function group() { // [{key, name, idx: [...]}] in reading order
  if (tab === 'category') return D.cats.map(([ta, en], c) => ({ key: String(c), name: `${ta} | ${en}`, idx: D.by[c] }));
  const m = new Map();
  D.words.forEach((w, i) => { const l = letter(w[0]); m.has(l) ? m.get(l).push(i) : m.set(l, [i]); });
  return [...m].map(([l, idx]) => ({ key: l, name: l, idx }));
}
function setTab(t, g = '') {
  tab = t === 'alphabet' ? t : 'category';
  for (const b of document.querySelectorAll('[role=tab]')) { const on = b.dataset.t === tab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) $('list').setAttribute('aria-labelledby', b.id); }
  groups = group();
  $('g').innerHTML = `<option value="">${tab === 'category' ? 'All categories' : 'All letters'}</option>` + groups.map(x => `<option value="${esc(x.key)}">${esc(x.name)} (${x.idx.length.toLocaleString('en')})</option>`).join('');
  $('g').value = groups.some(x => x.key === g) ? g : '';
  draw();
}
function draw() {
  const q = plain($('s').value.trim()), g = $('g').value, seen = new Set();
  flat = [];
  if (q) { // whole-word matches first; they also stay in their place below
    const hit = [...new Set(groups.filter(x => !g || x.key === g).flatMap(x => x.idx))].filter(i => D.find[i].split('\n').includes(q));
    if (hit.length) flat.push('Exact match', ...hit);
  }
  for (const x of groups) {
    if (g && x.key !== g) continue;
    const idx = q ? x.idx.filter(i => D.find[i].includes(q)) : x.idx;
    if (!idx.length) continue;
    flat.push(x.name); for (const i of idx) { flat.push(i); seen.add(i); }
  }
  $('n').textContent = seen.size ? `${seen.size.toLocaleString('en')} ${seen.size === 1 ? 'word' : 'words'}` + (tab === 'category' && !g ? '. A word can be in more than one category.' : '') : 'No words match. Try fewer letters.';
  $('list').innerHTML = ''; at = 0; add();
}
function add() {
  if (!D || at >= flat.length) return;
  $('list').insertAdjacentHTML('beforeend', flat.slice(at, at += PAGE).map(i => {
    if (typeof i === 'string') return `<h2 lang="ta">${esc(i)}</h2>`;
    const w = D.words[i];
    return `<details data-i="${i}"><summary><b lang="ta">${esc(w[0])}</b><i>${esc(w[1])}</i><span>${esc(w[2])}${w[4] ? ' <i>(uncertain)</i>' : ''}</span></summary></details>`;
  }).join(''));
  if ($('end').getBoundingClientRect().top < innerHeight + 800) requestAnimationFrame(add);
}
$('list').addEventListener('toggle', async e => {
  const d = e.target, i = +d.dataset.i; if (!d.open || d.children[1]) return;
  const box = document.createElement('div'); box.className = 'm'; box.textContent = 'Loading…'; d.append(box);
  const k = Math.floor(i / D.shard);
  try {
    more[k] ||= fetch(`../data/more/${k}.json?v=5`).then(r => { if (!r.ok) throw r.status; return r.json(); });
    const [a, b, v] = (await more[k])[i % D.shard], w = D.words[i];
    box.innerHTML = [['Category', w[3].map(c => D.cats[c].join(' | ')).join('\n')], ['Meaning, Balasaranathan', a], ['Meaning and notes, Parthasarathy Iyengar', b], ['Verses (number/line, work, opening words)', v]]
      .filter(x => x[1]).map(([h, t]) => `<h3>${h}</h3><div lang="ta">${esc(t)}</div>`).join('');
  } catch { delete more[k]; box.remove(); d.open = false; $('n').textContent = 'That word’s details could not be loaded. Check your connection and try again.'; }
}, true);
const keep = () => history.replaceState(null, '', `#${tab}${$('g').value ? '/' + encodeURIComponent($('g').value) : ''}`);
const tabs = [$('t-cat'), $('t-abc')];
tabs.forEach((b, i) => {
  b.onclick = () => { if (D) { setTab(b.dataset.t); keep(); } };
  b.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { tabs[1 - i].focus(); tabs[1 - i].click(); } };
});
$('g').onchange = () => { draw(); keep(); if ($('list').getBoundingClientRect().top < 0) scrollTo(0, 0); };
let wait; $('s').oninput = () => { clearTimeout(wait); wait = setTimeout(() => D && draw(), 150); };
const fromHash = () => { let h = location.hash.slice(1); try { h = decodeURIComponent(h); } catch { } const [t, g] = h.split('/'); setTab(t, g); };
addEventListener('hashchange', () => D && fromHash());
new IntersectionObserver(es => es[0].isIntersecting && add(), { rootMargin: '800px' }).observe($('end'));
fetch('../data/words.json?v=5').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => {
  d.by = d.cats.map(() => []);
  d.words.forEach((w, i) => w[3].forEach(c => d.by[c].push(i)));
  d.find = d.words.map(w => plain(`${w[0]}\n${w[1]}\n${w[2]}`));
  D = d; fromHash();
}).catch(() => { $('n').textContent = 'The word list could not be loaded. Check your connection and reload the page.'; });

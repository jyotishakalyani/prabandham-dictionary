'use strict';
// photo(word) = the flower's photo with its credit, or '' if the word has none. Used by the word list and the Learn cards.
let FL = { photos: {}, words: {} };
const flowersReady = fetch('../data/flowers.json?v=1').then(r => { if (!r.ok) throw r.status; return r.json(); }).then(d => { FL = d; }).catch(() => { }); // without it the pages work, only without photos
function photo(word) {
  const k = FL.words[word]; if (!k) return '';
  const [ta, bot, by, lic, licurl, page] = FL.photos[k].map(s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`));
  return `<figure><img src="../flowers/${k}.jpg" alt="${ta}" lang="ta"><figcaption><i>${bot}</i> · <a href="${page}">Photo</a>: ${by}, <a href="${licurl}">${lic}</a></figcaption></figure>`;
}

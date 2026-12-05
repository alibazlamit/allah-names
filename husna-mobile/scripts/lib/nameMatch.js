const names = require('../../data/names.json');

const LETTER = /[ء-ي]/;
const MARK = /[ُِ]/;

function key(word) {
  const base = word
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/ٰ/g, '')
    .replace(/ى/g, 'ي');
  let out = '';
  for (const ch of base) if (LETTER.test(ch) || MARK.test(ch)) out += ch;
  return out.replace(/[ُِ]+$/, '');
}

const ARTICLE = /^ال/;
const hasVowels = s => /[َُِ]/.test(s);

const candidates = names
  .filter(n => hasVowels(n.arabic) && !n.arabic.trim().includes(' '))
  .map(n => ({ id: n.id, key: key(n.arabic) }))
  .filter(c => ARTICLE.test(c.key));

function findNames(text) {
  const words = new Set(text.split(/[\s*﴿﴾()\[\]،,.:]+/).map(key).filter(w => ARTICLE.test(w)));
  return candidates.filter(c => words.has(c.key)).map(c => c.id).sort((a, b) => a - b);
}

module.exports = { findNames, key };

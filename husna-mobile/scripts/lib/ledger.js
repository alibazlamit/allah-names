const fs = require('fs');
const path = require('path');
const { isSourced, gradeAccepted } = require('../../utils/contentGate');

const ROOT = path.join(__dirname, '..', '..');
const DATA = path.join(ROOT, 'data');

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const rel = p => path.relative(ROOT, p).split(path.sep).join('/');

function loadLedger() {
  return JSON.parse(fs.readFileSync(path.join(DATA, 'ledger.json'), 'utf8'));
}

function loadSources() {
  return JSON.parse(fs.readFileSync(path.join(DATA, 'sources.json'), 'utf8'));
}

function collectRecords(node, trail, out) {
  if (Array.isArray(node)) {
    node.forEach((v, i) => collectRecords(v, `${trail}[${i}]`, out));
  } else if (node && typeof node === 'object') {
    const hasText = typeof node.text === 'string' || typeof node.arabic === 'string';
    if (hasText || node.source) out.push({ trail, node });
    for (const [k, v] of Object.entries(node)) {
      if (k !== 'source') collectRecords(v, trail ? `${trail}.${k}` : k, out);
    }
  }
  return out;
}

function recordsOf(file) {
  const json = JSON.parse(fs.readFileSync(path.join(ROOT, file), 'utf8'));
  return collectRecords(json.items, 'items', []);
}

// Ali's decision of 2026-12-05: the 99-name list keeps its Daif grading on record
// and is shown only once he signs it. No other weak hadith is allowed.
function isNamesListException(src) {
  return src.grading_exception === 'names-list' && src.source_id === 'tirmidhi' && src.reference === '3507';
}

function validateSource(src, sources) {
  const problems = [];
  if (!isSourced(src)) problems.push('missing source_id, reference or copied_from');
  else {
    const def = sources[src.source_id];
    if (!def) problems.push(`unknown source_id "${src.source_id}"`);
    else if (def.type === 'hadith' && !gradeAccepted(src.grading) && !isNamesListException(src)) {
      problems.push(`hadith grading "${src.grading || ''}" is not sahih or hasan`);
    }
  }
  return problems;
}

module.exports = { ROOT, DATA, walk, rel, loadLedger, loadSources, recordsOf, validateSource };

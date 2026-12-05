const fs = require('fs');
const path = require('path');
const { ROOT, DATA, walk, rel, loadLedger, loadSources, recordsOf, validateSource } = require('./lib/ledger');

const errors = [];
const ledger = loadLedger();
const sources = loadSources();
const listed = new Map(ledger.files.map(f => [f.path, f]));

for (const file of walk(DATA).map(rel)) {
  if (!file.endsWith('.json') || file.startsWith('data/unsourced/')) continue;
  if (!listed.has(file)) errors.push(`${file}: not listed in data/ledger.json`);
}

let sourced = 0, verified = 0, gated = 0, rejected = 0;
for (const entry of ledger.files) {
  if (!fs.existsSync(path.join(ROOT, entry.path))) {
    errors.push(`${entry.path}: listed in the ledger but missing`);
    continue;
  }
  if (entry.kind === 'meta') continue;
  if (entry.kind === 'gated') {
    gated++;
    if (entry.records !== 'data/legacyRecords.json') errors.push(`${entry.path}: gated file must point to data/legacyRecords.json`);
    continue;
  }
  if (entry.kind !== 'items') {
    errors.push(`${entry.path}: unknown kind "${entry.kind}"`);
    continue;
  }
  for (const { trail, node } of recordsOf(entry.path)) {
    if (node.rejected) {
      rejected++;
      if (node.source && node.source.verified_by) errors.push(`${entry.path} ${trail}: a rejected record must not be signed`);
      continue;
    }
    const problems = validateSource(node.source, sources);
    if (problems.length) errors.push(`${entry.path} ${trail}: ${problems.join('; ')}`);
    else {
      sourced++;
      if (node.source.verified_by) verified++;
    }
  }
}

const { build: buildLegacy, OUT: LEGACY_OUT } = require('./build-legacy-records');
const blank = items => JSON.stringify(items.map(r => ({ ...r, source: { ...r.source, verified_by: '' } })));
const current = JSON.parse(fs.readFileSync(LEGACY_OUT, 'utf8')).items;
if (blank(buildLegacy(current).items) !== blank(current)) {
  errors.push('data/legacyRecords.json is out of date: run node scripts/build-legacy-records.js');
}

const CODE_DIRS = ['components', 'utils'];
const codeFiles = [
  ...CODE_DIRS.flatMap(d => walk(path.join(ROOT, d))),
  ...fs.readdirSync(ROOT).filter(f => /\.(js|jsx)$/.test(f)).map(f => path.join(ROOT, f)),
];
for (const file of codeFiles) {
  if (/data\/unsourced/.test(fs.readFileSync(file, 'utf8'))) {
    errors.push(`${rel(file)}: imports retired content from data/unsourced`);
  }
}

console.log(`Sourced records: ${sourced} (verified ${verified}, awaiting review ${sourced - verified})`);
console.log(`Older files gated through per-string records: ${gated}`);
console.log(`Rejected records that are never shown: ${rejected}`);
if (errors.length) {
  console.error(`\nFAILED: ${errors.length} problem(s)`);
  errors.slice(0, 50).forEach(e => console.error(' - ' + e));
  process.exit(1);
}
console.log('OK: every displayed religious string has a source record.');

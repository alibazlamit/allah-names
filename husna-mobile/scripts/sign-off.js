// For Ali to run after checking the text against its source. Never run by the assistant.
// Usage: node scripts/sign-off.js <group|file> "<your name>"
//   groups: names, gloss-en, gloss-ar, ..., dedication
//   files:  adhkar, ayat
const fs = require('fs');
const path = require('path');

const [target, who] = process.argv.slice(2);
if (!target || !who) {
  console.error('Usage: node scripts/sign-off.js <group|file> "<your name>"');
  process.exit(1);
}
const DATA = path.join(__dirname, '..', 'data');
const isFile = ['adhkar', 'ayat'].includes(target);
const file = path.join(DATA, isFile ? `${target}.json` : 'legacyRecords.json');
const json = JSON.parse(fs.readFileSync(file, 'utf8'));
let signed = 0;

const visit = node => {
  if (Array.isArray(node)) return node.forEach(visit);
  if (!node || typeof node !== 'object') return;
  if (node.rejected) return;
  if (node.source && !node.source.verified_by) {
    node.source.verified_by = who;
    signed++;
  }
  Object.entries(node).forEach(([k, v]) => { if (k !== 'source') visit(v); });
};

visit(isFile ? json.items : json.items.filter(r => r.group === target));
fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
console.log(`Signed ${signed} record(s) in ${path.basename(file)} as "${who}".`);

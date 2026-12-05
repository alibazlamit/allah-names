const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const LANGS = ['en', 'ar', 'bs', 'tr', 'ur', 'id', 'bn', 'fa', 'fr'];
const BUNDLES = ['i18nExtra', 'i18nReview', 'i18nAyah', 'i18nSocial', 'i18nNav', 'i18nNotif'];
const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flat(v, `${p}${k}.`) : [`${p}${k}`]));

async function load(name) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'i18n-'));
  const file = path.join(dir, `${name}.mjs`);
  fs.writeFileSync(file, fs.readFileSync(path.join(__dirname, '..', `${name}.js`), 'utf8').replace(/^import .*$/gm, ''));
  return (await import(pathToFileURL(file).href)).default;
}

for (const name of BUNDLES) {
  test(`${name} has the same labels in all 9 languages`, async () => {
    const bundle = await load(name);
    const english = flat(bundle.en).sort();
    assert.ok(english.length > 0);
    for (const lang of LANGS) {
      assert.ok(bundle[lang], `${name} has no ${lang}`);
      assert.deepStrictEqual(flat(bundle[lang]).sort(), english, `${name} ${lang}`);
      for (const key of english) {
        const value = key.split('.').reduce((o, p) => o[p], bundle[lang]);
        assert.ok(typeof value === 'string' && value.trim(), `${name} ${lang} ${key} is empty`);
      }
    }
  });
}

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function loadTranslations() {
  const window = {};
  const $ = () => ({ ready() {}, on() {}, each() {} });
  const localStorage = { getItem: () => null, setItem() {} };
  vm.runInNewContext(read('js/translations.js'), { window, $, localStorage, document: {}, console });
  return window.translations;
}

test('every English phrase has an Afrikaans and isiXhosa version', () => {
  const translations = loadTranslations();
  for (const lang of ['af', 'xh']) {
    const missing = Object.keys(translations.en).filter(key => !(translations[lang][key] || '').trim());
    assert.deepEqual(missing, [], `missing in ${lang}`);
  }
});

test('every phrase used by the page exists in English', () => {
  const { en } = loadTranslations();
  const html = read('index.html');
  const app = read('js/app.js');
  const used = [
    ...html.matchAll(/data-translate="([^"$]+)"/g),
    ...app.matchAll(/data-translate="([^"$]+)"/g),
    ...app.matchAll(/\bt\('([^']+)'\)/g)
  ].map(match => match[1]);
  assert.ok(used.length > 100);
  assert.deepEqual([...new Set(used)].filter(key => !en[key]), []);
});

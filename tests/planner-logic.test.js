const test = require('node:test');
const assert = require('node:assert/strict');
const logic = require('../js/planner-logic.js');

test('groupReadings groups readings by their type', () => {
  const readings = [
    { type: 'First Reading', id: 'first1' },
    { type: 'First Reading', id: 'first2' },
    { type: 'Gospel', id: 'gospel1' }
  ];

  const grouped = logic.groupReadings(readings);
  assert.deepEqual(grouped['First Reading'].map(r => r.id), ['first1', 'first2']);
  assert.deepEqual(grouped.Gospel.map(r => r.id), ['gospel1']);
});

test('analyzeThemes detects expected funeral themes from text', () => {
  const themes = logic.analyzeThemes('Jesus offers comfort and hope through resurrection and eternal life.');
  assert.ok(themes.includes('hope'));
  assert.ok(themes.includes('comfort'));
});

test('getAllThemes returns a sorted list of unique themes', () => {
  const readings = [
    { theme: ['hope', 'comfort'] },
    { theme: ['hope', 'trust'] },
    { theme: ['comfort'] }
  ];

  const themes = logic.getAllThemes(readings);
  assert.deepEqual(themes, ['comfort', 'hope', 'trust']);
});

test('email and phone validators reject invalid values and accept valid ones', () => {
  assert.equal(logic.isValidEmail('name@example.com'), true);
  assert.equal(logic.isValidEmail('bad-email'), false);
  assert.equal(logic.isValidPhone('+27 12 345 6789'), true);
  assert.equal(logic.isValidPhone('abc'), false);
});

test('hymnSearchUrl builds an encoded YouTube search for the hymn title', () => {
  assert.equal(
    logic.hymnSearchUrl({ title: "On Eagle's Wings" }),
    "https://www.youtube.com/results?search_query=On%20Eagle's%20Wings%20hymn"
  );
  assert.equal(
    logic.hymnSearchUrl({ title: 'Abide With Me', search: 'Abide With Me Eventide choir' }),
    'https://www.youtube.com/results?search_query=Abide%20With%20Me%20Eventide%20choir'
  );
  assert.match(logic.hymnSearchUrl({}), /search_query=Catholic%20funeral%20hymn$/);
});

test('hymnWordBlocks returns verses with the refrain once after verse 1', () => {
  const result = logic.hymnWordBlocks({
    firstLine: 'Line one',
    words: { credit: 'Words: Someone (1850)', refrain: 'R', verses: ['V1', 'V2'] }
  });
  assert.equal(result.copyrighted, false);
  assert.deepEqual(result.blocks.map(b => b.kind), ['verse', 'refrain', 'verse']);
  assert.deepEqual(result.blocks.map(b => b.text), ['V1', 'R', 'V2']);
  assert.equal(result.credit, 'Words: Someone (1850)');
});

test('hymnWordBlocks marks hymns without public-domain words as copyrighted', () => {
  const result = logic.hymnWordBlocks({ firstLine: 'Be not afraid', copyright: '© 1975 OCP' });
  assert.equal(result.copyrighted, true);
  assert.deepEqual(result.blocks, []);
  assert.equal(result.credit, '© 1975 OCP');
});

test('every bundled hymn has printable words or a copyright credit', () => {
  global.window = global;
  delete require.cache[require.resolve('../js/hymns.js')];
  require('../js/hymns.js');
  assert.equal(window.hymns.length, 8);
  window.hymns.forEach(hymn => {
    const result = logic.hymnWordBlocks(hymn);
    assert.ok(result.credit, `${hymn.title} needs a credit or copyright line`);
    assert.ok(result.firstLine, `${hymn.title} needs a firstLine`);
    if (!result.copyrighted) {
      result.blocks.forEach(b => assert.ok(!b.text.includes('...'), `${hymn.title} has truncated words`));
    }
  });
});

test('mergeContactInfo keeps saved details when the link has none', () => {
  const saved = { phone: '041 555 0100', email: '', address: '1 Church St' };
  assert.deepEqual(logic.mergeContactInfo(saved, ''), saved);
  assert.deepEqual(logic.mergeContactInfo(saved, '?church_name=St+Test&contact_phone='), saved);
  assert.deepEqual(logic.mergeContactInfo(null, ''), {});
});

test('mergeContactInfo puts details from a parish link over saved ones', () => {
  const merged = logic.mergeContactInfo(
    { phone: 'old', address: '1 Church St' },
    '?contact_phone=041+555+0199&contact_desc=Call+us'
  );
  assert.deepEqual(merged, { phone: '041 555 0199', address: '1 Church St', description: 'Call us' });
});

test('fitWithin keeps the proportions of an image', () => {
  assert.deepEqual(logic.fitWithin(600, 300, 150, 100), { width: 150, height: 75 });
  assert.deepEqual(logic.fitWithin(300, 600, 150, 100), { width: 50, height: 100 });
  assert.deepEqual(logic.fitWithin(undefined, undefined, 150, 100), { width: 150, height: 100 });
});

test('readingBlocks repeats a psalm response after each verse and leaves other readings alone', () => {
  const psalm = logic.readingBlocks({ text: 'One.\n\nTwo.', response: 'Amen.' });
  assert.deepEqual(psalm.map(b => b.text), ['R. Amen.', 'One.', 'R. Amen.', 'Two.', 'R. Amen.']);
  assert.deepEqual(logic.readingBlocks({ text: 'A reading.' }), [{ kind: 'text', text: 'A reading.' }]);
});

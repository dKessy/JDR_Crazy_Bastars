const test = require('node:test');
const assert = require('node:assert');
const { lancer, analyser } = require('../dice');

test('1d20 reste entre 1 et 20', () => {
  for (let i = 0; i < 500; i++) {
    const r = lancer('1d20');
    assert.ok(r.total >= 1 && r.total <= 20);
  }
});

test('expression composée avec modificateurs', () => {
  for (let i = 0; i < 200; i++) {
    const r = lancer('2d6 + 1d4 - 1');
    assert.ok(r.total >= 2 && r.total <= 15, `total ${r.total}`);
  }
});

test('critique et échec détectés sur un d20 seul', () => {
  const vus = new Set();
  for (let i = 0; i < 2000; i++) vus.add(lancer('1d20+2').special);
  assert.ok(vus.has('critique') && vus.has('echec'));
});

test('expressions invalides refusées', () => {
  for (const e of ['', 'abc', '1d7', '99d6', '1d20+', 'd20*2']) {
    assert.throws(() => analyser(e), `devrait refuser "${e}"`);
  }
});

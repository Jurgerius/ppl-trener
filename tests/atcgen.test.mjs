import './setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { _GEN: GEN, _atis: atis } = await import('../js/modules/atcgen.js');
const { checkFree } = await import('../js/modules/radio.js');

test('every generated instruction: model readback passes, listening options are distinct', () => {
  for (const [key, gen] of Object.entries(GEN)) {
    for (const L of ['cs', 'en']) {
      for (let i = 0; i < 200; i++) {
        const rwy = i % 2 ? '11' : '29';
        const it = gen(L, { rwy });
        const r = checkFree(it.rb, it.must);
        assert.ok(r.ok, `${key}/${L}: "${it.rb}" misses ${r.missing}`);
        assert.ok(!checkFree(`ROGER, OKABC`, it.must).ok || key === 'none', `${key}/${L}: a bare ROGER should not pass`);
        assert.ok(it.q && it.ok && it.bad.length >= 2, `${key}/${L}: listening question incomplete`);
        assert.ok(!it.bad.includes(it.ok), `${key}/${L}: wrong option equals the right one (${it.ok})`);
        assert.ok(!/undefined|NaN/.test(it.atc + it.rb + it.ok + it.bad.join()), `${key}/${L}: bad text ${it.atc}`);
      }
    }
  }
});

test('squawk codes avoid emergency and special codes', () => {
  for (let i = 0; i < 2000; i++) {
    const sq = GEN.squawk('cs').ok;
    assert.match(sq, /^[1-7][0-7]{3}$/);
    assert.ok(!['7500', '7600', '7700', '7000', '2000'].includes(sq));
  }
});

test('ATIS text carries the letter and QNH that the first call needs', () => {
  for (let i = 0; i < 100; i++) {
    const a = atis({ rwy: '29' });
    assert.ok(a.must.every((m) => a.atc.toLowerCase().includes(m)), a.atc);
  }
});

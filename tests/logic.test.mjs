import './setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { parseMetar } = await import('../js/modules/metar.js');
const { checkFree } = await import('../js/modules/radio.js');
const { b23wb } = await import('../js/modules/planning.js');
const store = await import('../js/lib/store.js');

test('parseMetar reads wind, visibility, clouds, temperature and QNH', () => {
  const m = parseMetar('METAR LKKV 101230Z 24012G24KT 9999 FEW030 BKN045 08/03 Q1012 NOSIG=');
  assert.equal(m.station, 'LKKV');
  assert.deepEqual(m.wind, { dir: 240, spd: 12, gust: 24 });
  assert.equal(m.vis, 9999);
  assert.equal(m.ceiling, 4500);
  assert.equal(m.temp, 8);
  assert.equal(m.dew, 3);
  assert.equal(m.qnh, 1012);
});

test('parseMetar handles CAVOK, negative temperatures and variable wind', () => {
  const m = parseMetar('LKPR 100600Z VRB03KT CAVOK M02/M05 Q1030');
  assert.equal(m.cavok, true);
  assert.equal(m.wind.dir, null);
  assert.equal(m.temp, -2);
  assert.equal(m.dew, -5);
  assert.equal(m.ceiling, null);
});

test('parseMetar uses vertical visibility as ceiling in fog', () => {
  const m = parseMetar('LKKV 100600Z 00000KT 0200 FG VV001 02/02 Q1021');
  assert.equal(m.vis, 200);
  assert.equal(m.ceiling, 100);
  assert.deepEqual(m.wx, ['FG']);
});

test('checkFree accepts spelled-out numbers and radio digits', () => {
  assert.ok(checkFree('dráha dva čtyři, QNH jedna nula jedna pět, OKABC', ['24', '1015', 'okabc']).ok);
  assert.ok(checkFree('runway two four, QNH one zero one five, OKABC', ['24', '1015', 'okabc']).ok);
  const r = checkFree('rozumím OKABC', ['24', '1015', 'okabc']);
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ['24', '1015']);
});

test('b23wb: typical solo flight is within limits, overload is flagged', () => {
  const ok = b23wb({ emptyKg: 480, emptyArm: 1.70, crew: 160, bagSeat: 5, bagWing: 0, fuelL: 80 });
  assert.equal(ok.issues.length, 0, ok.issues.join('; '));
  assert.ok(Math.abs(ok.fuelKg - 57.6) < 1e-9);
  const heavy = b23wb({ emptyKg: 420, emptyArm: 1.78, crew: 200, bagSeat: 20, bagWing: 40, fuelL: 120 });
  assert.ok(heavy.issues.some((s) => s.includes('MTOW')));
  assert.ok(heavy.issues.some((s) => s.includes('za sedadly')));
});

test('Leitner grading: right answers climb boxes, a wrong one resets', () => {
  const now = Date.UTC(2026, 11, 10);
  store.grade('t1', true, now); store.grade('t1', true, now);
  assert.equal(store.cardState('t1').box, 2);
  assert.equal(store.isDue('t1', now), false);
  store.grade('t1', false, now);
  assert.equal(store.cardState('t1').box, 0);
});

test('checkFree understands spoken callsign, decimals and alternatives', () => {
  assert.ok(checkFree('Praha Information jedna dva šest celá jedna nula nula, oscar kilo alfa bravo charlie', ['praha information', '126.100', 'okabc']).ok);
  assert.ok(checkFree('Praha Information one two six decimal one zero zero OKABC', ['126.100', 'okabc']).ok);
  assert.ok(checkFree('provoz negativ kontakt, OKABC', [['vidím', 'negativ'], 'okabc']).ok);
  assert.deepEqual(checkFree('OKABC', [['vidím', 'negativ']]).missing, ['vidím / negativ']);
});

test('radioSpoken reads numbers the radio way', async () => {
  const { radioSpoken } = await import('../js/lib/speech.js');
  assert.equal(radioSpoken('SQUAWK 4521', 'cs'), 'SQUAWK čtyry pět dva jedna');
  assert.equal(radioSpoken('NEJVÝŠE 3500 STOP', 'cs'), 'NEJVÝŠE tři tisíce pět set STOP');
  // ICAO Annex 10: the two trailing zeros of a six-digit frequency are not sent.
  assert.equal(radioSpoken('CONTACT 126.100', 'en'), 'CONTACT one two six decimal one');
  // ENR 6.1.2.1 examples: whole hundreds and thousands.
  assert.equal(radioSpoken('800 STOP', 'cs'), 'osum set STOP');
  assert.equal(radioSpoken('3 400 STOP', 'cs'), 'tři tisíce čtyry sta STOP');
  assert.equal(radioSpoken('12 000 STOP', 'cs'), 'jeden dva tisíce STOP');
  assert.equal(radioSpoken('1200 METRŮ', 'cs'), 'jeden tisíc dva sta METRŮ');
  assert.equal(radioSpoken('DOHLEDNOST 700', 'cs'), 'DOHLEDNOST sedum set');
  assert.equal(radioSpoken('12000 FEET', 'en'), 'one two thousand FEET');
  assert.equal(radioSpoken('500 FEET ABOVE', 'en'), 'fife hundred FEET ABOVE');
  assert.equal(radioSpoken('SQUAWK 7000', 'cs'), 'SQUAWK sedum tisíc');
  assert.equal(radioSpoken('VARY VĚŽ 121,230', 'cs'), 'VARY VĚŽ jedna dva jedna čárka dva tři nula');
  assert.equal(radioSpoken('OKABC, QNH 1009', 'en'), 'oscar kilo alfa bravo charlie, QNH one zero zero niner');
});

test('importing an old or partial backup fills in defaults', () => {
  store.importJSON('{"settings":{"theme":"light"}}');
  assert.equal(store.settings().aircraft, 'B23');
  assert.equal(store.settings().theme, 'light');
  assert.equal(store.cardState('x').box, 0);
  assert.throws(() => store.importJSON('[1,2]'));
});

test('ps28wb reproduces the POH 6.6 example', async () => {
  const { ps28wb } = await import('../js/modules/planning.js');
  const r = ps28wb({ emptyKg: 387, emptyArmMm: 432.4, pilot: 85, pax: 65, bagRear: 10, bagWing: 10, fuelL: 43 / 0.72 });
  assert.ok(Math.abs(r.tot - 600) < 0.01);
  assert.ok(Math.abs(r.cgMm - 498.6) < 0.1, String(r.cgMm));
  assert.ok(Math.abs(r.cg - 33.2) < 0.05);
  assert.ok(Math.abs(r.zfCgMm - 523.2) < 0.1, String(r.zfCgMm));
  assert.equal(r.issues.length, 0);
  const aft = ps28wb({ emptyKg: 387, emptyArmMm: 432.4, pilot: 85, pax: 65, bagRear: 18, bagWing: 10, fuelL: 20 });
  assert.ok(aft.issues.some((x) => x.includes('bez paliva')), aft.issues.join());
});

test('b23wb checks lateral asymmetry, per-side lockers and minimum mass', () => {
  const base = { emptyKg: 480, emptyArm: 1.70, crew: 160, bagSeat: 5 };
  assert.equal(b23wb({ ...base, wingL: 0, wingR: 0, fuelLeftL: 40, fuelRightL: 40 }).issues.length, 0);
  assert.ok(b23wb({ ...base, wingL: 0, wingR: 0, fuelLeftL: 60, fuelRightL: 20 }).issues.some((x) => x.includes('nesouměrnost')));
  assert.ok(b23wb({ ...base, wingL: 25, wingR: 15, fuelLeftL: 30, fuelRightL: 30 }).issues.some((x) => x.includes('na stranu')));
  assert.ok(b23wb({ emptyKg: 400, emptyArm: 1.70, crew: 60, bagSeat: 0, fuelL: 20 }).issues.some((x) => x.includes('490')));
});

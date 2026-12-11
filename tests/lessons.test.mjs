import './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, LESSON_GROUPS } from '../js/data/lessons.js';
import { WIDGET_IDS } from '../js/modules/widgets.js';
import * as fm from '../js/lib/flightmath.js';

test('lessons are well formed', () => {
  const ids = new Set();
  const groups = new Set(LESSON_GROUPS.map((g) => g.id));
  for (const l of LESSONS) {
    assert.ok(!ids.has(l.id), 'dup lesson ' + l.id); ids.add(l.id);
    assert.ok(groups.has(l.group), l.id);
    assert.ok(l.src && l.src.length, 'sources ' + l.id);
    assert.ok(l.quiz.length >= 1, 'quiz ' + l.id);
    for (const b of l.blocks) if (b.widget) assert.ok(WIDGET_IDS.includes(b.widget), 'widget ' + b.widget);
    for (const q of l.quiz) {
      assert.ok(!ids.has(q.id), 'dup ' + q.id); ids.add(q.id);
      assert.ok(q.a >= 0 && q.a < q.opts.length, q.id);
      assert.equal(new Set(q.opts).size, q.opts.length, 'duplicate option ' + q.id);
      assert.ok(q.ex, 'explanation ' + q.id);
    }
  }
});

test('flight math', () => {
  const c = fm.windComponents(240, 270, 12);
  assert.ok(Math.abs(c.cross - 6) < 1e-9 && c.cross > 0);
  assert.ok(Math.abs(fm.windComponents(240, 60, 10).head + 10) < 1e-9);
  const w = fm.windTriangle(90, 100, 180, 20);
  assert.ok(Math.abs(w.wca - 11.537) < 0.01 && Math.abs(w.gs - 97.98) < 0.01);
  assert.equal(Math.round(fm.windTriangle(0, 100, 0, 20).gs), 80);
  assert.equal(fm.oneInSixty(3, 30, 30).total, 12);
  const d = fm.densityAltitude(1188, 1013, 30);
  assert.ok(Math.abs(d.da - (1188 + 120 * (30 - (15 - 2.376)))) < 1e-6);
  assert.ok(Math.abs(fm.turn(60, 90).n - 2) < 1e-9);
  assert.deepEqual(fm.papi(3), ['W', 'W', 'R', 'R']);
  assert.deepEqual(fm.papi(4), ['W', 'W', 'W', 'W']);
  assert.deepEqual(fm.papi(3.3), ['W', 'W', 'W', 'R']);
  const t1 = fm.taxiControls(45); assert.ok(t1.aileron === 'right' && t1.elevator === 'neutral');
  const t2 = fm.taxiControls(135); assert.ok(t2.aileron === 'left' && t2.elevator === 'forward');
  const t3 = fm.taxiControls(225); assert.ok(t3.aileron === 'right' && t3.elevator === 'forward');
  assert.ok(fm.magCheck(180, 260).ok);
  assert.ok(!fm.magCheck(100, 250).ok);
  assert.ok(!fm.magCheck(310, 250).ok);
  assert.ok(!fm.magCheck(0, 120).ok);
  assert.equal(fm.glideReach(2000, 700, 70) * 60 / 70, 2000 / 700);
});

test('theory decks and exam pools', async () => {
  const { THEORY_DECKS } = await import('../js/data/theory.js');
  const { QUIZ_DECKS } = await import('../js/data/quiz.js');
  const { examPool } = await import('../js/modules/exam.js');
  const { SITUATIONS } = await import('../js/data/situations.js');
  const seen = new Set();
  for (const q of [...QUIZ_DECKS, SITUATIONS, ...THEORY_DECKS].flatMap((d) => d.questions).concat(LESSONS.flatMap((l) => l.quiz))) {
    assert.ok(!seen.has(q.id), 'duplicate id ' + q.id); seen.add(q.id);
  }
  assert.equal(THEORY_DECKS.length, 9);
  for (const d of THEORY_DECKS) {
    assert.ok(d.questions.length >= 10, d.id);
    for (const q of d.questions) {
      assert.ok(q.src && q.src.t && q.src.url, 'source ' + q.id);
      assert.ok(q.a >= 0 && q.a < q.opts.length, q.id);
      assert.equal(new Set(q.opts).size, q.opts.length, 'duplicate option ' + q.id);
    }
    assert.ok(examPool(d.id).length >= d.questions.length);
  }
  assert.ok(examPool('vse').length > 100 && examPool('praxe').length > 40);
});

test('every trainable item id is unique', async () => {
  const { allItems } = await import('../js/modules/training.js');
  const ids = allItems().map((i) => i.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('every theory subject has a cheat-sheet topic', async () => {
  const { THEORY_DECKS } = await import('../js/data/theory.js');
  const { TOPICS } = await import('../js/data/topics.js');
  for (const d of THEORY_DECKS) assert.ok(TOPICS.find((t) => t.id === d.id), 'topic ' + d.id);
});

test('go/no-go uses personal minimums', async () => {
  const { goNoGo, DEFAULT_MINIMA, IMSAFE_ITEMS } = await import('../js/lib/gonogo.js');
  const ok = { ceilingFt: 4000, visKm: 10, windDir: 236, windKt: 8, gustKt: 0, rwyHdg: 236, reserveMin: 60, daysSince: 10, imsafe: Object.fromEntries(IMSAFE_ITEMS.map((k) => [k, true])), notam: true, wb: true, docs: true };
  const r = goNoGo(DEFAULT_MINIMA, ok);
  assert.ok(r.go && r.warn.length === 0);
  assert.ok(!goNoGo(DEFAULT_MINIMA, { ...ok, windDir: 326, windKt: 12 }).go); // 12 kt straight across
  assert.ok(!goNoGo(DEFAULT_MINIMA, { ...ok, reserveMin: 25 }).go);
  assert.ok(!goNoGo(DEFAULT_MINIMA, { ...ok, daysSince: 400 }).go);
  assert.ok(!goNoGo(DEFAULT_MINIMA, { ...ok, imsafe: { ...ok.imsafe, 'jsem odpočatý': false } }).go);
  assert.ok(goNoGo(DEFAULT_MINIMA, { ...ok, windDir: 56, windKt: 6 }).warn.some((w) => /do zad/.test(w)));
});

test('great circle and nav leg', async () => {
  const fm = await import('../js/lib/flightmath.js');
  assert.ok(Math.abs(fm.gcDistNm([50, 14], [51, 14]) - 60) < 0.01);
  assert.ok(Math.abs(fm.gcBearing([50, 14], [51, 14])) < 1e-6);
  assert.ok(Math.abs(fm.gcBearing([50, 14], [50, 15]) - 89.6) < 0.1);
  const l = fm.navLeg(0, 30, 100, 0, 10, 5, 18);
  assert.ok(Math.abs(l.gs - 90) < 1e-9 && Math.abs(l.min - 20) < 1e-9 && Math.abs(l.fuel - 6) < 1e-9 && l.mh === 355);
});

test('carburettor icing risk and rate-one bank', async () => {
  const { relHumidity, carbIceRisk, rateOneBank, turn } = await import('../js/lib/flightmath.js');
  assert.equal(Math.round(relHumidity(20, 20)), 100);
  assert.equal(carbIceRisk(15, relHumidity(15, 13)), 'high');
  assert.equal(carbIceRisk(25, relHumidity(25, 20)), 'possible');
  assert.equal(carbIceRisk(30, relHumidity(30, 5)), 'low');
  const b = rateOneBank(100);
  assert.ok(b > 14 && b < 17);
  assert.ok(Math.abs(turn(b, 100).rateDps - 3) < 1e-9);
});

test('free-text tasks and cloze items are well formed', async () => {
  const { tasksFor } = await import('../js/data/tasks.js');
  const { matchPoints, fold } = await import('../js/lib/keypoints.js');
  const { clozeItems, clozeOk } = await import('../js/modules/cloze.js');
  for (const ac of ['B23', 'PS28']) {
    const tasks = tasksFor(ac);
    assert.ok(tasks.length > 25);
    assert.equal(new Set(tasks.map((t) => t.id)).size, tasks.length, 'task ids unique');
    for (const t of tasks) {
      assert.ok(t.q && t.reference && t.points.length, t.id);
      assert.ok(t.src, t.id + ' has a source');
    }
    const items = clozeItems(ac);
    assert.ok(items.length > 40);
    assert.equal(new Set(items.map((x) => x.id)).size, items.length, 'cloze ids unique');
    for (const x of items) assert.ok(x.answer && (x.before + x.answer + x.after).includes(x.answer));
  }
  assert.deepEqual(matchPoints('Dám plyn na volnoběh, vypnu zapalování a brzdím', ['Plyn – VOLNOBĚH', 'Zapalování – VYPNOUT', 'Brzdy – BRZDIT']), [true, true, true]);
  assert.deepEqual(matchPoints('nevím', ['Plyn – VOLNOBĚH']), [false]);
  assert.ok(clozeOk('  vyckavacim ', 'VYČKÁVACÍM'));
  assert.ok(clozeOk('121,230', '121.230'));
  assert.equal(fold('Čárka 1,5'), 'carka 1.5');
});

test('AI grading request uses the documented shape and handles errors', async () => {
  const mem = {};
  globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
  const ai = await import('../js/lib/ai.js');
  await assert.rejects(ai.gradeAnswer({ task: 'x', reference: 'y', points: ['z'], answer: 'a' }), ai.AiError);
  ai.setAiConfig({ key: 'test-key', model: 'claude-opus-5-5' });
  let sent;
  globalThis.fetch = async (url, init) => {
    sent = { url, init, body: JSON.parse(init.body) };
    return { ok: true, status: 200, json: async () => ({ model: 'claude-opus-5-5', stop_reason: 'end_turn', content: [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify({ score: 140, verdict: 'správně', covered: ['a'], missing: [], errors: [], feedback: 'ok' }) }] }) };
  };
  const r = await ai.gradeAnswer({ task: 't', reference: 'r', points: ['p'], answer: 'a' });
  assert.equal(sent.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(sent.init.headers['x-api-key'], 'test-key');
  assert.equal(sent.init.headers['anthropic-dangerous-direct-browser-access'], 'true');
  assert.equal(sent.body.model, 'claude-opus-5-5');
  assert.equal(sent.body.output_config.format.type, 'json_schema');
  assert.equal(r.score, 100);
  assert.equal(r.verdict, 'správně');
  globalThis.fetch = async () => ({ ok: false, status: 401, json: async () => ({ error: { message: 'invalid x-api-key' } }) });
  await assert.rejects(ai.gradeAnswer({ task: 't', reference: 'r', points: ['p'], answer: 'a' }), /401/);
  ai.clearAi();
  assert.equal(ai.aiReady(), false);
});

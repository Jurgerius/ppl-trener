import './setup.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { QUIZ_DECKS } = await import('../js/data/quiz.js');
const { FLASH_DECKS } = await import('../js/data/flash.js');
const { CHECKLISTS, CHECKLIST_SRC, checklistCards } = await import('../js/data/checklists.js');
const { emergenciesFor, emergencyCards } = await import('../js/data/emergency.js');
const { SCENARIOS, READBACK_DRILL } = await import('../js/data/radio.js');
const { SCENES } = await import('../js/data/drills.js');
const { TOPICS } = await import('../js/data/topics.js');
const { AIRCRAFT } = await import('../js/data/aircraft.js');
const { checkFree } = await import('../js/modules/radio.js');

const unique = (ids, what) => {
  const seen = new Set();
  for (const id of ids) { assert.ok(!seen.has(id), `duplicate ${what} id ${id}`); seen.add(id); }
};
const hasSrc = (s) => s && (Array.isArray(s) ? s.length && s.every((x) => x.t && x.url) : s.t && s.url);

test('quiz questions: unique ids, valid answer index, explanation and source', () => {
  unique(QUIZ_DECKS.map((d) => d.id), 'deck');
  const all = QUIZ_DECKS.flatMap((d) => d.questions);
  unique(all.map((q) => q.id), 'question');
  for (const q of all) {
    assert.ok(Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length, `bad answer index in ${q.id}`);
    assert.equal(new Set(q.opts).size, q.opts.length, `duplicate options in ${q.id}`);
    assert.ok(q.ex, `no explanation in ${q.id}`);
    assert.ok(hasSrc(q.src), `no source in ${q.id}`);
  }
});

test('flash cards have both sides and unique ids', () => {
  const all = FLASH_DECKS.flatMap((d) => d.cards);
  unique(all.map((c) => c.id), 'flash');
  for (const c of all) assert.ok(c.f && c.b, `empty card ${c.id}`);
});

test('every checklist has items and a source, ids are unique', () => {
  for (const ac of Object.keys(AIRCRAFT)) {
    assert.ok(CHECKLISTS[ac]?.length, `no checklists for ${ac}`);
    assert.ok(hasSrc(CHECKLIST_SRC[ac]), `no checklist source for ${ac}`);
    unique(CHECKLISTS[ac].map((c) => c.id), 'checklist');
    for (const cl of CHECKLISTS[ac]) for (const it of cl.items) assert.ok(it.c && it.r, `empty item in ${cl.id}`);
    unique(checklistCards(ac).map((c) => c.id), 'checklist card');
  }
});

test('every emergency has a source and steps; every drill scene exists for a known procedure', () => {
  const ids = new Set();
  for (const ac of Object.keys(AIRCRAFT)) {
    const list = emergenciesFor(ac);
    unique(list.map((e) => e.id), 'emergency');
    for (const e of list) {
      ids.add(e.id);
      assert.ok(hasSrc(e.src), `no source for ${e.id}`);
      assert.ok((e.steps?.length || 0) + (e.mem?.length || 0) > 0, `no steps for ${e.id}`);
    }
    unique(emergencyCards(ac).map((c) => c.id), 'emergency card');
  }
  for (const id of Object.keys(SCENES)) assert.ok(ids.has(id), `drill scene for unknown procedure ${id}`);
});

test('radio scenarios: the model answer passes its own checker, wrong options do not equal it', () => {
  unique(SCENARIOS.map((s) => s.id), 'scenario');
  for (const sc of SCENARIOS) {
    for (const st of sc.steps.filter((x) => x.say)) {
      const r = checkFree(st.say, st.must || []);
      assert.ok(r.ok, `${sc.id}: "${st.say}" misses ${r.missing.join(', ')}`);
      for (const a of st.alts || []) assert.notEqual(a.t, st.say, `${sc.id}: alternative equals answer`);
    }
  }
  for (const it of READBACK_DRILL) assert.ok(it.atc || it.q, 'readback item without text');
});

test('topics have blocks and sources', () => {
  unique(TOPICS.map((t) => t.id), 'topic');
  for (const t of TOPICS) { assert.ok(t.blocks.length); assert.ok(hasSrc(t.src), `no source for topic ${t.id}`); }
});

test('service worker caches every app file', async () => {
  const { readFileSync } = await import('node:fs');
  const { appFiles } = await import('../tools/sw-files.mjs');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const root = new URL('..', import.meta.url).pathname;
  for (const f of appFiles(root)) assert.ok(sw.includes(`'./${f}'`), `sw.js misses ${f}; run node tools/sw-files.mjs`);
});

test('no Cyrillic look-alike letters in the sources', async () => {
  const { readFileSync } = await import('node:fs');
  const { appFiles } = await import('../tools/sw-files.mjs');
  const root = new URL('..', import.meta.url).pathname;
  for (const f of appFiles(root).filter((x) => /\.(js|css|html)$/.test(x))) {
    const m = readFileSync(root + f, 'utf8').match(/.{0,20}[Ѐ-ӿ].{0,20}/);
    assert.equal(m, null, `${f}: ${m}`);
  }
});

test('missions: valid steps, answers, checklist references and radio calls', async () => {
  const { MISSIONS } = await import('../js/data/missions.js');
  const ids = new Set(Object.values(CHECKLISTS).flat().map((c) => c.id));
  unique(MISSIONS.map((m) => m.id), 'mission');
  for (const m of MISSIONS) {
    for (const [i, st] of m.steps.entries()) {
      const where = `${m.id}#${i}`;
      assert.ok(['info', 'atc', 'mc', 'radio', 'order'].includes(st.t), `${where}: unknown type ${st.t}`);
      if (st.t === 'mc') {
        assert.ok(st.a >= 0 && st.a < st.opts.length, `${where}: bad answer index`);
        assert.ok(st.ex && hasSrc(st.src), `${where}: needs explanation and source`);
      }
      if (st.t === 'radio') {
        assert.ok(st.say && st.alts.every((a) => a.t && a.why && a.t !== st.say), `${where}: radio options`);
        assert.ok(hasSrc(st.src), `${where}: radio needs source`);
      }
      if (st.t === 'order') assert.ok(st.items?.length || ids.has(st.cl), `${where}: unknown checklist ${st.cl}`);
      if (st.t === 'atc') assert.ok(['cs', 'en'].includes(st.lang), `${where}: atc language`);
    }
  }
});

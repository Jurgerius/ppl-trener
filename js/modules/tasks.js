// "Co uděláš, když…": the pilot writes or dictates what they would do. Offline, the key points are ticked
// by a keyword estimate the pilot corrects; with an API key, Claude grades the answer against the same
// reference. The result goes into spaced repetition like any other card.
import { h, md, shuffle, toast, sourceLine } from '../lib/dom.js';
import { canListen, listen } from '../lib/speech.js';
import { settings, grade, cardState } from '../lib/store.js';
import { tasksFor } from '../data/tasks.js';
import { matchPoints } from '../lib/keypoints.js';
import { aiReady, aiConfig, gradeAnswer, AI_MODELS } from '../lib/ai.js';

const cardId = (t) => 'ukol:' + t.id;
const PASS = 0.8;

export async function renderList(view) {
  const tasks = tasksFor(settings().aircraft);
  const cats = [...new Set(tasks.map((t) => t.cat))];
  const due = tasks.filter((t) => cardState(cardId(t)).due <= Date.now());
  view.append(
    h('p', {}, 'Popiš vlastními slovy, co uděláš. Píšeš nebo diktuješ, pak porovnáš s postupem z příručky. Tak se to nejlíp dostane do hlavy – jako když se tě instruktor zeptá na zemi.'),
    h('div', { class: 'callout ' + (aiReady() ? 'ok' : '') }, aiReady()
      ? `✓ AI hodnocení zapnuto (${(AI_MODELS.find(([m]) => m === aiConfig().model) || [])[1] || aiConfig().model}).`
      : h('span', {}, 'Hodnotím offline podle klíčových bodů. Chceš, aby odpověď posoudil Claude? ', h('a', { href: '#/nastaveni' }, 'Nastavení → AI hodnocení'), '.')),
    h('div', { class: 'btn-row' },
      h('a', { class: 'btn primary', href: `#/ukoly/${shuffle(due.length ? due : tasks)[0].id}` }, `▶ Náhodná úloha${due.length ? ` (k opakování ${due.length})` : ''}`)),
    cats.map((c) => [h('h3', {}, c), h('div', { class: 'stack' }, tasks.filter((t) => t.cat === c).map((t) => {
      const st = cardState(cardId(t));
      return h('a', { class: 'card', href: `#/ukoly/${t.id}` }, h('div', { class: 'row' }, h('span', {}, t.q.length > 90 ? t.q.slice(0, 88) + '…' : t.q), h('span', { class: 'spacer' }),
        st.seen ? h('span', { class: 'pill ' + (st.box >= 2 ? 'ok' : '') }, st.box >= 2 ? '✓' : `${st.ok}/${st.seen}`) : null));
    }))]),
  );
}

export async function renderOne(view, [id]) {
  const tasks = tasksFor(settings().aircraft);
  const t = tasks.find((x) => x.id === id);
  if (!t) { view.append(h('p', {}, 'Úloha nenalezena.'), h('a', { class: 'btn', href: '#/ukoly' }, 'Zpět na úlohy')); return; }
  const ta = h('textarea', { rows: 6, placeholder: 'Co uděláš? Klidně v bodech: 1) … 2) …' });
  const out = h('div');
  let ctrl = null;

  const mic = canListen() ? h('button', { class: 'btn', onclick: async () => {
    toast('Mluv…');
    try { const s = await listen('cs'); if (s) ta.value = (ta.value ? ta.value + ' ' : '') + s; } catch (e) { toast('Rozpoznávání řeči selhalo: ' + e); }
  } }, '🎙 Diktovat') : null;

  const nextTask = () => { const rest = tasks.filter((x) => x.id !== t.id); location.hash = `#/ukoly/${shuffle(rest)[0].id}`; };

  const showResult = (skipAi = false) => {
    const answer = ta.value.trim();
    if (!answer) { toast('Napiš nebo nadiktuj odpověď.'); return; }
    ta.disabled = true;
    out.innerHTML = '';
    const ticks = matchPoints(answer, t.points);
    const boxes = t.points.map((p, i) => h('input', { type: 'checkbox', checked: ticks[i] }));
    const pct = h('b');
    const upd = () => { const n = boxes.filter((b) => b.checked).length; pct.textContent = `${n} / ${t.points.length}`; };
    boxes.forEach((b) => b.addEventListener('change', upd));
    upd();
    const aiBox = h('div');
    const save = (ok) => {
      grade(cardId(t), ok);
      saveRow.innerHTML = '';
      saveRow.append(h('span', { class: 'pill ' + (ok ? 'ok' : '') }, ok ? 'Uloženo jako zvládnuté' : 'Uloženo k opakování'), h('button', { class: 'btn primary', onclick: nextTask }, 'Další úloha →'));
    };
    const saveRow = h('div', { class: 'btn-row' },
      h('button', { class: 'btn primary', onclick: () => save(boxes.filter((b) => b.checked).length / t.points.length >= PASS) }, 'Uložit hodnocení'),
      h('button', { class: 'btn ghost', onclick: () => { ta.disabled = false; out.innerHTML = ''; ctrl?.abort(); } }, 'Upravit odpověď'));

    out.append(
      h('div', { class: 'card fade-in' },
        h('div', { class: 'row' }, h('h3', { style: { margin: 0 } }, 'Klíčové body'), h('span', { class: 'spacer' }), pct),
        h('p', { class: 'muted', style: { fontSize: '.85rem' } }, 'Zaškrtnuté jsem odhadl podle slov a čísel v tvé odpovědi. Oprav, co nesedí – buď k sobě poctivý.'),
        h('div', { class: 'stack' }, t.points.map((p, i) => h('label', { class: 'row', style: { alignItems: 'flex-start', gap: '.5rem' } }, boxes[i], h('span', {}, p)))),
        h('details', { style: { marginTop: '.6rem' } }, h('summary', {}, 'Celý postup ze zdroje'), h('div', { class: 'mono', style: { whiteSpace: 'pre-wrap', fontSize: '.85rem', marginTop: '.4rem' } }, t.reference)),
        saveRow),
      aiBox,
      sourceLine(Array.isArray(t.src) ? t.src : [t.src]),
    );

    if (aiReady() && !skipAi) {
      ctrl = new AbortController();
      aiBox.append(h('div', { class: 'card muted' }, '🤖 Claude hodnotí odpověď…'));
      gradeAnswer({ task: t.q, reference: t.reference, points: t.points, answer }, { signal: ctrl.signal }).then((r) => {
        aiBox.innerHTML = '';
        aiBox.append(h('div', { class: `card fade-in ${r.verdict === 'správně' ? 'emph' : r.verdict === 'chybně' ? 'danger' : ''}` },
          h('div', { class: 'row' }, h('h3', { style: { margin: 0 } }, `🤖 Claude: ${r.verdict}`), h('span', { class: 'spacer' }), h('b', {}, `${r.score} %`)),
          r.feedback ? h('p', {}, r.feedback) : null,
          r.errors.length ? [h('b', {}, 'Chyby a opravy'), h('ul', { class: 'errs' }, r.errors.map((e) => h('li', {}, e)))] : null,
          r.missing.length ? [h('b', {}, 'Chybí'), h('ul', {}, r.missing.map((e) => h('li', {}, e)))] : null,
          r.covered.length ? h('details', {}, h('summary', {}, `Co jsi měl dobře (${r.covered.length})`), h('ul', {}, r.covered.map((e) => h('li', {}, e)))) : null,
          h('p', { class: 'muted', style: { fontSize: '.8rem' } }, 'Hodnocení vychází jen z uvedeného postupu. AI se může splést – rozhoduje příručka a instruktor.'),
          h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: () => { r.missing.length || r.errors.length || r.score < 80 ? save(false) : save(true); } }, 'Uložit podle Claude'))));
      }).catch((e) => {
        if (e.name === 'AbortError') return;
        aiBox.innerHTML = '';
        aiBox.append(h('div', { class: 'callout warn' }, '🤖 ' + e.message));
      });
    }
  };

  view.append(
    h('div', { class: 'situation', html: md(`**${t.q}**`) }),
    h('div', { style: { height: '.6rem' } }),
    ta,
    h('div', { class: 'btn-row' }, mic, h('button', { class: 'btn ghost', onclick: () => { ta.value = ta.value || '(nevím)'; showResult(true); } }, 'Nevím – ukaž'), h('button', { class: 'btn primary', onclick: () => showResult() }, 'Vyhodnotit')),
    out,
  );
  return () => ctrl?.abort();
}

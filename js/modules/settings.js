import { h, toast } from '../lib/dom.js';
import { settings, setSetting, exportJSON, importJSON, resetAll } from '../lib/store.js';
import { canSpeak, speak } from '../lib/speech.js';
import { AIRCRAFT } from '../data/aircraft.js';
import { aiConfig, setAiConfig, clearAi, gradeAnswer, AI_MODELS } from '../lib/ai.js';

export async function render(view) {
  const s = settings();
  const seg = (key, opts) => {
    const el = h('div', { class: 'seg' });
    for (const [v, label] of opts) {
      el.append(h('button', { class: s[key] === v ? 'on' : '', onclick: () => {
        setSetting(key, v);
        if (key === 'theme') window.dispatchEvent(new Event('ppl:theme'));
        el.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.textContent === label));
      } }, label));
    }
    return el;
  };
  view.append(
    h('h2', {}, 'Letadlo'),
    seg('aircraft', Object.values(AIRCRAFT).map((a) => [a.id, a.short])),
    h('p', { class: 'muted' }, 'Mění checklisty, rychlosti a nouzové postupy.'),
    h('h2', {}, 'Jazyk rádia (výchozí)'),
    seg('lang', [['cs', 'Česky'], ['en', 'English'], ['mix', 'Obojí']]),
    h('h2', {}, 'Vzhled'),
    seg('theme', [['dark', 'Tmavý'], ['light', 'Světlý']]),
    h('h2', {}, 'Hlas věže (předčítání)'),
    canSpeak()
      ? h('div', { class: 'row' }, seg('tts', [[true, 'Zapnuto'], [false, 'Vypnuto']]),
          h('button', { class: 'btn ghost', onclick: () => speak('Líně radio, OK-ABC, dobrý den.', 'cs') }, 'Test CZ'),
          h('button', { class: 'btn ghost', onclick: () => speak('Karlovy Vary Tower, OK-ABC, good morning.', 'en') }, 'Test EN'))
      : h('p', { class: 'muted' }, 'Tento prohlížeč neumí předčítat.'),
    aiSection(),
    h('h2', {}, 'Postup a data'),
    h('p', { class: 'muted' }, 'Pokrok se ukládá jen v tomto zařízení. Záloha se dá přenést do jiného.'),
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn', onclick: async () => {
        const text = exportJSON();
        try { await navigator.clipboard.writeText(text); toast('Záloha zkopírována do schránky'); }
        catch { prompt('Zkopíruj zálohu:', text); }
      } }, 'Zálohovat'),
      h('button', { class: 'btn', onclick: () => {
        const t = prompt('Vlož zálohu:');
        if (!t) return;
        try { importJSON(t); toast('Obnoveno'); } catch { toast('Záloha není platná'); }
      } }, 'Obnovit'),
      h('button', { class: 'btn danger', onclick: () => { if (confirm('Smazat veškerý postup?')) { resetAll(); toast('Smazáno'); } } }, 'Smazat postup'),
    ),
    h('h2', {}, 'Instalace do telefonu'),
    h('p', {}, 'iPhone (Safari): Sdílet → Přidat na plochu. Android (Chrome): menu ⋮ → Přidat na plochu / Instalovat. Pak aplikace funguje i offline.'),
  );
}

// Optional Claude grading for the "Co uděláš, když…" tasks. The key stays in this browser only.
function aiSection() {
  const c = aiConfig();
  const key = h('input', { type: 'password', autocomplete: 'off', spellcheck: false, placeholder: 'sk-ant-…', value: c.key, style: { width: '100%' } });
  const model = h('select', {}, AI_MODELS.map(([m, l]) => h('option', { value: m, selected: m === c.model }, l)));
  const status = h('p', { class: 'muted' }, c.key ? 'Klíč je uložený v tomto prohlížeči.' : 'Klíč není nastavený – úlohy se hodnotí offline.');
  return h('div', {},
    h('h2', {}, 'AI hodnocení (Claude)'),
    h('p', {}, 'Volitelné. V úlohách „Co uděláš, když…“ posoudí tvou odpověď Claude – podle postupu z příručky, který je u úlohy. Bez klíče vše funguje offline.'),
    h('details', {}, h('summary', {}, 'Jak získat klíč a kolik to stojí'),
      h('ul', {},
        h('li', {}, 'API klíč vytvoříš v Claude Console (platform.claude.com) → API Keys. Console je samostatný účet s vlastní platbou; předplatné Claude Pro na API nestačí (plány Max, Ultra a Team obsahují měsíční API kredit).'),
        h('li', {}, 'Platí se za použití. Jedno hodnocení je pár tisíc tokenů: s Opus 5.5 zhruba 1–3 Kč, se Sonnet 5.5 asi polovina, s Haiku 5.5 haléře.'),
        h('li', {}, 'Klíč se ukládá jen v tomto prohlížeči (localStorage), není v záloze ani na GitHubu a posílá se jen přímo na api.anthropic.com. V Console si nastav měsíční limit útraty.'))),
    h('label', {}, 'API klíč', key),
    h('label', { style: { display: 'block', marginTop: '.5rem' } }, 'Model ', model),
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn primary', onclick: () => { setAiConfig({ key: key.value.trim(), model: model.value }); status.textContent = key.value.trim() ? 'Uloženo.' : 'Klíč prázdný – AI hodnocení vypnuto.'; toast('Uloženo'); } }, 'Uložit'),
      h('button', { class: 'btn', onclick: async () => {
        setAiConfig({ key: key.value.trim(), model: model.value });
        status.textContent = 'Zkouším…';
        try {
          const r = await gradeAnswer({ task: 'Vysazení motoru při rozjezdu. Co uděláš?', reference: 'Plyn – volnoběh; zapalování – vypnout; brzdy – brzdit.', points: ['Plyn volnoběh', 'Zapalování vypnout', 'Brzdit'], answer: 'plyn na volnoběh, vypnu zapalování a brzdím' });
          status.textContent = `✓ Funguje (${r.model}): ${r.verdict}, ${r.score} %.`;
        } catch (e) { status.textContent = '✗ ' + e.message; }
      } }, 'Vyzkoušet'),
      h('button', { class: 'btn danger', onclick: () => { clearAi(); key.value = ''; status.textContent = 'Klíč smazán.'; } }, 'Smazat klíč')),
    status);
}

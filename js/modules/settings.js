import { h, toast } from '../lib/dom.js';
import { settings, setSetting, exportJSON, importJSON, resetAll } from '../lib/store.js';
import { canSpeak, speak } from '../lib/speech.js';
import { AIRCRAFT } from '../data/aircraft.js';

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

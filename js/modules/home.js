import { h } from '../lib/dom.js';
import { streak, todayCount, settings } from '../lib/store.js';
import { dueCount, newCount } from './training.js';
import { AIRCRAFT } from '../data/aircraft.js';

export async function render(view) {
  const ac = AIRCRAFT[settings().aircraft] || AIRCRAFT.B23;
  const due = dueCount();
  const fresh = newCount();
  const tiles = [
    ['#/trenink', '★', 'Dnešní trénink', due ? `${due} k opakování` : fresh ? `Začni: ${fresh} nových otázek a kartiček` : 'Vše zopakováno 👌', 'emph'],
    ['#/navrat', '🧭', 'Návrat do vzduchu', 'Plán po pauze, strach, chair flying'],
    ['#/lekce', '🛩', 'Za kniplem', 'Praktické lekce s ukázkami a tipy', 'emph'],
    ['#/mise', '🎬', 'Mise', 'Celé lety: rozhodnutí, rádio, checklisty'],
    ['#/minima', '🚦', 'Go / No-go', 'Osobní minima a rozhodnutí před letem'],
    ['#/priprava', '🗺️', 'Předletová příprava', 'Počasí, NOTAM, palivo, hmotnost'],
    ['#/obchuzka', '🔍', 'Obchůzka letadla', 'Interaktivní walk-around'],
    ['#/checklisty', '☑', 'Checklisty', `${ac.name}: od startu po odstavení`],
    ['#/okruh', '⟲', 'Okruh LKLN', 'Animovaný okruh: úkony a hlášení'],
    ['#/radio', '📻', 'Rádio', 'LKLN, řízená letiště, FIS — CZ i EN'],
    ['#/vary', '🗼', 'Vary VĚŽ', 'Řízené letiště: zpětné čtení i rozhovor hlasem'],
    ['#/ukoly', '✍', 'Co uděláš, když…', 'Popiš postup, porovnej s příručkou (volitelně s AI)'],
    ['#/nouze', '⚠', 'Nouzové postupy', 'Paměťové úkony a drily', 'danger'],
    ['#/nouzove-pristani', '🌾', 'Nouzové přistání', 'Výběr plochy, klouzání, high/low key'],
    ['#/metar', '☁', 'METAR / TAF', 'Dekódování a rozhodnutí go / no-go'],
  ];
  view.append(
    h('div', { class: 'card emph' },
      h('div', { class: 'row' },
        h('div', {}, h('div', { class: 'muted' }, 'Letadlo'), h('b', {}, ac.name)),
        h('div', { class: 'spacer' }),
        h('div', { style: { textAlign: 'right' } }, h('div', { class: 'muted' }, 'Série dní'), h('b', {}, `${streak()} 🔥`)),
        h('div', { style: { textAlign: 'right' } }, h('div', { class: 'muted' }, 'Dnes'), h('b', {}, `${todayCount()} odpovědí`)),
      ),
    ),
    h('p', { class: 'muted' }, 'Krátce a často: 10–15 minut denně udělá víc než jedna dlouhá seance. Začni „Dnešním tréninkem“.'),
    h('div', { class: 'grid' }, tiles.map(([href, icon, t, d, cls]) =>
      h('a', { class: `card ${cls || ''}`, href }, h('div', { class: 'big' }, icon), h('h3', {}, t), h('p', {}, d)))),
    h('div', { class: 'callout warn', style: { marginTop: '1rem' } },
      'Aplikace je opakovací pomůcka. Závazná je vždy letová příručka (POH/AFM) konkrétního letadla, checklist tvé organizace, aktuální AIP/NOTAM a pokyny instruktora. ',
      h('a', { href: '#/zdroje' }, 'Zdroje a ověření')),
  );
}

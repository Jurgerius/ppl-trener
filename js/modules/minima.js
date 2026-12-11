// Personal minimums form and a go/no-go check for today's flight.
import { h, md } from '../lib/dom.js';
import { settings, setSetting } from '../lib/store.js';
import { DEFAULT_MINIMA, IMSAFE_ITEMS, goNoGo } from '../lib/gonogo.js';

const FIELDS = [
  ['ceilingFt', 'Základna nad letištěm (ft)', 500, 5000, 100],
  ['visKm', 'Dohlednost (km)', 1.5, 10, 0.5],
  ['maxWindKt', 'Max. průměrný vítr (kt)', 5, 25, 1],
  ['maxGustKt', 'Max. nárazy (kt)', 5, 30, 1],
  ['maxXwindKt', 'Max. boční složka (kt)', 3, 15, 1],
  ['reserveMin', 'Palivo při přistání (min)', 30, 90, 5],
  ['soloAfterDays', 'Max. dní od posledního letu (jinak s instruktorem)', 30, 365, 15],
];

function numIn(label, value, step, onChange) {
  const inp = h('input', { type: 'number', value, step, inputmode: 'decimal', style: { width: '6.5rem' } });
  inp.addEventListener('input', () => onChange(+inp.value));
  return h('label', { class: 'row', style: { justifyContent: 'space-between', margin: '.35rem 0' } }, h('span', {}, label), inp);
}

export async function render(view) {
  const min = { ...DEFAULT_MINIMA, ...(settings().minima || {}) };
  const save = () => setSetting('minima', { ...min });
  const today = { ceilingFt: 3500, visKm: 10, windDir: 240, windKt: 8, gustKt: 0, rwyHdg: 236, reserveMin: 60, daysSince: 30, imsafe: Object.fromEntries(IMSAFE_ITEMS.map((k) => [k, true])), notam: false, wb: false, docs: false };
  const out = h('div');
  const evaluate = () => {
    const r = goNoGo(min, today);
    out.innerHTML = '';
    out.append(h('div', { class: 'card ' + (r.go ? 'emph' : 'danger') },
      h('h3', { style: { marginTop: 0 } }, r.go ? (r.warn.length ? '🟡 GO – ale pozor' : '🟢 GO') : '🔴 NO-GO'),
      r.stop.length ? h('ul', {}, r.stop.map((x) => h('li', {}, x))) : null,
      r.warn.length ? h('ul', { class: 'muted' }, r.warn.map((x) => h('li', {}, x))) : null,
      h('p', { class: 'muted', style: { fontSize: '.85rem' } }, 'Rozhodnutí „neletím“ je vždy správná odpověď, když váháš. Letadlo i počasí tu budou zítra.')));
  };
  const minBox = h('details', { class: 'acc' }, h('summary', {}, '⚙ Moje osobní minima'),
    h('p', { class: 'muted', html: md('Výchozí hodnoty jsou **konzervativní návrh pro návrat po pauze** (FAA: osobní minima mají být přísnější než předpisy). Uprav je s instruktorem a postupně je uvolňuj.') }),
    FIELDS.map(([k, label, , , step]) => numIn(label, min[k], step, (v) => { min[k] = v; save(); evaluate(); })),
    h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: () => { Object.assign(min, DEFAULT_MINIMA); save(); view.innerHTML = ''; render(view); } }, 'Vrátit návrh')));
  const t = (k, label, step) => numIn(label, today[k], step, (v) => { today[k] = v; evaluate(); });
  const chk = (label, get, set) => { const c = h('input', { type: 'checkbox', checked: get() || null }); c.addEventListener('change', () => { set(c.checked); evaluate(); }); return h('label', { class: 'sw' }, c, label); };
  view.append(
    h('div', { class: 'callout' }, h('b', {}, 'PAVE: '), 'Pilot (já), Aircraft (letadlo), enVironment (počasí, terén, letiště), External pressures (tlak „musím letět“). Vyplň dnešní podmínky z METAR/TAF a podívej se, jestli let sedí do tvých minim.'),
    h('div', { style: { height: '.6rem' } }), minBox,
    h('div', { class: 'section-title' }, 'Dnešní let – počasí (z METAR/TAF)'),
    h('div', { class: 'card' }, t('ceilingFt', 'Základna (ft nad letištěm)', 100), t('visKm', 'Dohlednost (km)', 0.5), t('windDir', 'Vítr odkud (°)', 10), t('windKt', 'Vítr (kt)', 1), t('gustKt', 'Nárazy (kt, 0 = bez)', 1), t('rwyHdg', 'Kurz dráhy (°) – LKLN 056/236, LKKV 108/288', 1)),
    h('div', { class: 'section-title' }, 'Pilot a příprava'),
    h('div', { class: 'card' }, t('reserveMin', 'Plánované palivo při přistání (min)', 5), t('daysSince', 'Dní od posledního letu', 1),
      h('div', { class: 'muted', style: { marginTop: '.5rem' } }, 'IMSAFE – jsem v pořádku:'),
      IMSAFE_ITEMS.map((k) => chk(k, () => today.imsafe[k], (v) => { today.imsafe[k] = v; })),
      chk('NOTAM a aktivita prostorů zkontrolovány', () => today.notam, (v) => { today.notam = v; }),
      chk('Hmotnost a těžiště spočítány', () => today.wb, (v) => { today.wb = v; }),
      chk('Doklady v pořádku', () => today.docs, (v) => { today.docs = v; })),
    h('div', { class: 'section-title' }, 'Výsledek'), out,
    h('div', { class: 'src' }, 'Zdroj: FAA PHAK kap. 2 (PAVE, IMSAFE, osobní minima); Part-NCO NCO.OP.125 (palivo). Hodnoty minim jsou návrh, ne předpis.'));
  evaluate();
}

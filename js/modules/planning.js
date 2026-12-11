// Pre-flight planning: interactive checklist, personal readiness, fuel planner and B23 mass & balance.
import { h, sourceLine, toast } from '../lib/dom.js';
import { settings, markDone } from '../lib/store.js';
import { SRC_B23 } from '../data/aircraft.js';
import { EXTRA_SRC } from '../data/emergency.js';

const PREP = [
  ['Počasí', [
    ['METAR / TAF – odlet, trať, cíl, náhradní', 'Ceiling, dohlednost, vítr a nárazy, trend.'],
    ['Radar a satelit', 'Kde jsou přeháňky a bouřky teď a kam se posouvají.'],
    ['Předpověď pro sportovní létání / GAMET', 'Oblačnost, dohlednost a jevy pro nízké hladiny.'],
    ['Mapa výškového větru', 'Vítr v letové výšce → kurz, čas a palivo.'],
    ['Mapa význačného počasí (SIGWX)', 'Fronty, námraza, turbulence.'],
  ]],
  ['Prostor a omezení', [
    ['NOTAM – letiště odletu, trať, cíl, náhradní', 'Uzavřené dráhy, omezení, akce, jeřáby…'],
    ['AUP / UUP (aup.rlp.cz) a AisView', 'Aktivní TSA/TRA/LKR. Status od FIC platí 15 min.'],
    ['Mapa ICAO 1:500 000 (aktuální AIRAC)', 'CTR, TMA, ATZ, RMZ, zakázané prostory.'],
  ]],
  ['Navigace', [
    ['Navigační štítek', 'Trať, výšky, kurzy, vzdálenosti, časy, frekvence, dráhy, QNH; Praha INFO W 126,1 / E 136,175; VOLMET 125,525.'],
    ['Náhradní letiště a „plán B“', 'NCO.OP.135: při letu mimo okolí letiště musíš mít náhradní postup pro případ, že počasí let neumožní.'],
  ]],
  ['Letadlo', [
    ['Palivo', 'Doba letu + finální rezerva (AMC: 30 min VFR den, 45 min noc) + rezerva na nepředvídané. Rozhodni FRF předem a pamatuj si ji.'],
    ['Výpočet výkonnosti', 'Vzlet a přistání: elevace, teplota, tráva, sklon, vítr, mokro – podle tabulek AFM.'],
    ['Hmotnost a vyvážení', 'Výpočet podle AFM 6.5 a vážního protokolu letadla.'],
    ['Letový plán (je-li třeba)', 'V ČR není nutný pro vnitrostátní VFR v G/E ani do/z CTR třídy D; nutný mj. pro mezinárodní lety mimo Schengen, z/na vojenská letiště, noc VFR.'],
    ['Dokumenty', 'Osobní (průkaz, medical, ID), letadlo (osvědčení, pojištění, rádiová licence, deník), mapy.'],
  ]],
  ['Pilot', [
    ['IMSAFE', 'Illness (nemoc), Medication (léky), Stress, Alcohol, Fatigue (únava), Emotion/Eating.'],
    ['PAVE', 'Pilot, Aircraft (letadlo), enVironment (počasí, terén, letiště), External pressures (časový tlak, cestující).'],
    ['Osobní minima', 'Po pauze si je dočasně zvyš (EASA).'],
  ]],
];

export async function render(view) {
  const ac = settings().aircraft;
  let done = 0;
  const total = PREP.reduce((n, [, items]) => n + items.length, 0);
  const bar = h('i');
  view.append(
    h('p', { class: 'muted' }, 'Podle tvého checklistu předletové přípravy, doplněno o pravidla EASA. Odškrtávej při skutečné přípravě.'),
    h('div', { class: 'bar' }, bar),
    PREP.map(([sec, items]) => [h('div', { class: 'section-title' }, sec), items.map(([c, why]) => {
      const el = h('div', { class: 'cl-item', onclick: () => {
        const on = el.classList.toggle('done');
        el.classList.toggle('open', on);
        el.querySelector('.box').textContent = on ? '✓' : '';
        done += on ? 1 : -1;
        bar.style.width = (done / total) * 100 + '%';
        if (done === total) { markDone('prep'); toast('Příprava kompletní ✓'); }
      } }, h('div', { class: 'box' }), h('div', { class: 't' }, h('div', { class: 'ch' }, c), h('div', { class: 'why', style: { display: 'block' } }, why)));
      return el;
    })]),
    h('h2', {}, 'Kalkulačka paliva'), fuelCalc(),
    ac === 'B23' ? [h('h2', {}, 'Hmotnost a vyvážení – B23'), wbCalc()] : [h('h2', {}, 'Hmotnost a vyvážení – PS-28'), ps28Calc()],
    sourceLine([EXTRA_SRC.NCO, SRC_B23, { t: 'ŘLP ČR VFR Příručka ENR 5.1 (letový plán)', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_5_cz.html' }, { t: 'FAA PHAK kap. 2 (IMSAFE, PAVE)', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf' }]),
  );
}

function num(label, val, unit, step = 1) {
  const i = h('input', { type: 'text', inputmode: 'decimal', value: String(val), style: { maxWidth: '110px' } });
  const row = h('label', { class: 'row', style: { margin: '.35rem 0' } }, h('span', { style: { flex: 1 } }, label), i, h('span', { class: 'muted', style: { width: '40px' } }, unit));
  row.get = () => parseFloat(String(i.value).replace(',', '.')) || 0;
  i.addEventListener('input', () => row.dispatchEvent(new Event('change', { bubbles: true })));
  void step;
  return row;
}

function fuelCalc() {
  const time = num('Doba letu (trať)', 60, 'min');
  const ff = num('Spotřeba (podle příručky/provozovatele)', 20, 'l/h');
  const frf = num('Finální rezerva (AMC VFR den 30 min)', 30, 'min');
  const cont = num('Rezerva na nepředvídané (doporučení)', 15, 'min');
  const extra = num('Pojíždění, motorová zkouška', 3, 'l');
  const onboard = num('Palivo na palubě (využitelné)', 80, 'l');
  const out = h('div', { class: 'explain' });
  const calc = () => {
    const need = (ff.get() * (time.get() + frf.get() + cont.get())) / 60 + extra.get();
    const endurance = Math.max(0, ((onboard.get() - extra.get()) / ff.get()) * 60);
    const ok = onboard.get() >= need;
    out.className = `explain ${ok ? 'ok' : 'bad'}`;
    out.innerHTML = `Potřeba: <b>${need.toFixed(1)} l</b> · na palubě ${onboard.get()} l · výdrž ≈ <b>${Math.floor(endurance / 60)} h ${Math.round(endurance % 60)} min</b><br>${ok ? 'Paliva je dost.' : 'Paliva je málo – dotankuj, nebo zkrať let.'} Finální rezervu (${frf.get()} min ≈ ${((ff.get() * frf.get()) / 60).toFixed(1)} l) si zapamatuj: když na ni klesneš, je to tíseň (NCO.OP.185: „MAYDAY FUEL“).`;
  };
  const box = h('div', { class: 'card', onchange: calc }, time, ff, frf, cont, extra, onboard, out);
  calc();
  return box;
}

// AFM 6.5 arms (m from datum = propeller flange): occupants 2.085, baggage behind seats 2.520, wing lockers 2.025, fuel 1.600 (0.72 kg/l).
// CG %MAC = (X - 1.377) / 1.343 * 100. Envelope (AFM 2.8): 25–34.5 % MAC; at 25 % max 600 kg; at MTOW 750 kg forward limit 31 %;
// aft limit 32 % at the minimum take-off mass 490 kg up to 34.5 % at 750 kg (linear between the AFM points, check the AFM graph).
export function b23wb({ emptyKg, emptyArm, crew, bagSeat, bagUpper = 0, bagWing, wingL, wingR, fuelL, fuelLeftL, fuelRightL }) {
  // Older callers pass totals; split them evenly between the sides.
  wingL ??= (bagWing || 0) / 2; wingR ??= (bagWing || 0) / 2;
  fuelLeftL ??= (fuelL || 0) / 2; fuelRightL ??= (fuelL || 0) / 2;
  const items = [[emptyKg, emptyArm], [crew, 2.085], [bagSeat, 2.52], [bagUpper, 2.8]];
  const zw = items.reduce((s, [m]) => s + m, 0), zwM = items.reduce((s, [m, a]) => s + m * a, 0);
  const fuelKg = (fuelLeftL + fuelRightL) * 0.72, wing = wingL + wingR;
  const tot = zw + wing + fuelKg, totM = zwM + wing * 2.025 + fuelKg * 1.6;
  const pct = (x) => ((x - 1.377) / 1.343) * 100;
  const fwdLimit = (m) => (m <= 600 ? 25 : 25 + ((m - 600) / 150) * 6);
  const aftLimit = (m) => (m <= 490 ? 32 : 32 + ((m - 490) / 260) * 2.5);
  const zwCg = pct(zwM / zw), cg = pct(totM / tot);
  const asym = Math.abs((fuelLeftL * 0.72 + wingL) - (fuelRightL * 0.72 + wingR));
  const issues = [];
  if (tot > 750) issues.push(`hmotnost ${tot.toFixed(0)} kg > MTOW 750 kg`);
  if (tot < 490) issues.push(`hmotnost ${tot.toFixed(0)} kg je pod minimální vzletovou 490 kg`);
  if (zw > 660) issues.push(`hmotnost bez nákladu v křídlech ${zw.toFixed(0)} kg > 660 kg`);
  if (crew < 55) issues.push('osádka pod 55 kg');
  if (bagSeat > 15) issues.push('zavazadla za sedadly dole > 15 kg');
  if (bagUpper > 1) issues.push('horní odkládací prostor > 1 kg');
  if (wingL > 20 || wingR > 20) issues.push('křídelní schránka > 20 kg na stranu');
  if (fuelLeftL > 60 || fuelRightL > 60) issues.push('nádrž má max. 60 l');
  if (asym > 15) issues.push(`boční nesouměrnost ${asym.toFixed(0)} kg > 15 kg (palivo + schránky)`);
  for (const [lab, m, c] of [['vzletová', tot, cg], ['bez paliva a nákladu v křídlech', zw, zwCg]]) {
    if (c < fwdLimit(m)) issues.push(`těžiště (${lab}) ${c.toFixed(1)} % je před přední mezí ${fwdLimit(m).toFixed(1)} %`);
    if (c > aftLimit(m)) issues.push(`těžiště (${lab}) ${c.toFixed(1)} % je za zadní mezí ${aftLimit(m).toFixed(1)} %`);
  }
  return { tot, cg, zw, zwCg, fuelKg, asym, issues };
}

// PS-28 POH 6.3–6.6: datum = wing leading edge (rib 4), arms in mm: occupants 700, baggage compartment 1310,
// wing lockers 600, fuel 180; MAC 1500 mm, CG % = arm / 1500 * 100. Operating CG range 28–35 % MAC (420–525 mm)
// at every mass. MTOW 600 kg, fuel max 82 kg, baggage 18 kg, wing lockers 10 kg each, 55–115 kg per seat.
export function ps28wb({ emptyKg, emptyArmMm, pilot, pax, bagRear, bagWing, fuelL }) {
  const fuelKg = fuelL * 0.72;
  const zf = [[emptyKg, emptyArmMm], [pilot, 700], [pax, 700], [bagRear, 1310], [bagWing, 600]];
  const zfm = zf.reduce((s, [m]) => s + m, 0), zfM = zf.reduce((s, [m, a]) => s + m * a, 0);
  const tot = zfm + fuelKg, totM = zfM + fuelKg * 180;
  const cgMm = totM / tot, zfCgMm = zfM / zfm;
  const pct = (x) => (x / 1500) * 100;
  const issues = [];
  if (tot > 600) issues.push(`hmotnost ${tot.toFixed(0)} kg > MTOW 600 kg`);
  if (fuelKg > 82.1) issues.push('palivo nad 114 l (82 kg)');
  if (bagRear > 18) issues.push('zavazadlový prostor > 18 kg');
  if (bagWing > 20) issues.push('křídelní schránky > 2 × 10 kg');
  if (pilot < 55) issues.push('pilot pod minimální hmotností osádky 55 kg');
  if (pilot > 115 || pax > 115) issues.push('víc než 115 kg na sedadle');
  for (const [lab, c] of [['vzletová', cgMm], ['bez paliva', zfCgMm]]) {
    if (c < 420) issues.push(`těžiště (${lab}) ${pct(c).toFixed(1)} % je před přední mezí 28 %`);
    if (c > 525) issues.push(`těžiště (${lab}) ${pct(c).toFixed(1)} % je za zadní mezí 35 %`);
  }
  return { tot, fuelKg, cgMm, cg: pct(cgMm), zfm, zfCgMm, zfCg: pct(zfCgMm), issues };
}

function ps28Calc() {
  const ek = num('Prázdná hmotnost (vážní protokol)', 387, 'kg');
  const ea = num('Rameno těžiště prázdného letadla', 432.4, 'mm');
  const pi = num('Pilot', 85, 'kg');
  const pa = num('Cestující', 65, 'kg');
  const br = num('Zavazadlový prostor (max 18)', 10, 'kg');
  const bw = num('Křídelní schránky celkem (max 2 × 10)', 10, 'kg');
  const fl = num('Palivo (max 114)', 60, 'l');
  const out = h('div', { class: 'explain' });
  const calc = () => {
    const r = ps28wb({ emptyKg: ek.get(), emptyArmMm: ea.get(), pilot: pi.get(), pax: pa.get(), bagRear: br.get(), bagWing: bw.get(), fuelL: fl.get() });
    out.className = `explain ${r.issues.length ? 'bad' : 'ok'}`;
    out.innerHTML = `Vzletová hmotnost <b>${r.tot.toFixed(0)} kg</b>, těžiště <b>${r.cgMm.toFixed(0)} mm = ${r.cg.toFixed(1)} % SAT</b> · bez paliva ${r.zfm.toFixed(0)} kg / ${r.zfCg.toFixed(1)} %<br>${r.issues.length ? '⚠ ' + r.issues.join('; ') : 'V mezích podle POH 6.3–6.5.'}`;
  };
  const box = h('div', { class: 'card', onchange: calc }, h('p', { class: 'muted' }, 'Výchozí hodnoty jsou příklad z POH 6.6 (vyjde 600 kg a 33,2 %; bez paliva 34,9 % – těsně u zadní meze). Prázdnou hmotnost a rameno vezmi z vážního protokolu konkrétního letadla (POH sekce 9, doplněk 02). Ramena: sedadla 700 mm, zavazadla 1310 mm, křídelní schránky 600 mm, palivo 180 mm od náběžné hrany křídla; 0,72 kg/l.'), ek, ea, pi, pa, br, bw, fl, out,
    h('p', { class: 'muted', style: { fontSize: '.8rem' } }, 'POH 6.6: kontroluj i stav bez paliva – to je nejzadnější těžiště.'));
  calc();
  return box;
}

function wbCalc() {
  const ek = num('Prázdná hmotnost (vážní protokol)', 480, 'kg');
  const ea = num('Rameno těžiště prázdného letadla', 1.70, 'm');
  const crew = num('Pilot + cestující', 160, 'kg');
  const bs = num('Zavazadla za sedadly dole (max 15)', 5, 'kg');
  const bu = num('Horní odkládací prostor (max 1)', 0, 'kg');
  const wl = num('Křídelní schránka levá (max 20)', 0, 'kg');
  const wr = num('Křídelní schránka pravá (max 20)', 0, 'kg');
  const fl = num('Palivo levá nádrž (max 60)', 40, 'l');
  const fr = num('Palivo pravá nádrž (max 60)', 40, 'l');
  const out = h('div', { class: 'explain' });
  const calc = () => {
    const r = b23wb({ emptyKg: ek.get(), emptyArm: ea.get(), crew: crew.get(), bagSeat: bs.get(), bagUpper: bu.get(), wingL: wl.get(), wingR: wr.get(), fuelLeftL: fl.get(), fuelRightL: fr.get() });
    out.className = `explain ${r.issues.length ? 'bad' : 'ok'}`;
    out.innerHTML = `Vzletová hmotnost <b>${r.tot.toFixed(0)} kg</b>, těžiště <b>${r.cg.toFixed(1)} % SAT</b> · bez paliva a nákladu v křídlech ${r.zw.toFixed(0)} kg / ${r.zwCg.toFixed(1)} % · nesouměrnost ${r.asym.toFixed(0)} kg<br>${r.issues.length ? '⚠ ' + r.issues.join('; ') : 'V mezích podle AFM 2.7–2.8.'}`;
  };
  const box = h('div', { class: 'card', onchange: calc }, h('p', { class: 'muted' }, 'Prázdnou hmotnost a rameno vezmi z vážního protokolu konkrétního letadla (AFM 6.4). Ramena podle AFM 6.5: osádka 2,085 m, zavazadla za sedadly 2,520 m (horní prostor 2,800 m), křídelní schránky 2,025 m, palivo 1,600 m (0,72 kg/l). Výchozí čísla jsou jen příklad.'), ek, ea, crew, bs, bu, wl, wr, fl, fr, out,
    h('p', { class: 'muted', style: { fontSize: '.8rem' } }, 'AFM 2.8 dává jen body obálky: přední mez 25 % do 600 kg a 31 % při 750 kg, zadní 32 % při 490 kg a 34,5 % při 750 kg. Meze mezi body jsou zde lineárně interpolované – vždy ověř v grafu obálky v AFM kap. 6.'));
  calc();
  return box;
}

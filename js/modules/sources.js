import { h } from '../lib/dom.js';

const SOURCES = [
  ['Letadla', [
    ['Bristell B23 – Aircraft Flight Manual ADxC-73-001, rev. B4 (zveřejněno KeepFlying, LKLN)', 'https://www.keepflying.cz/bristell-b23'],
    ['PS-28 Cruiser – POH PS-POH-1-1-11 (KeepFlying)', 'https://www.keepflying.cz/cruiser-ps28'],
    ['EASA TCDS EASA.A.642 – Bristell B23', 'https://www.easa.europa.eu/en/downloads/119222/en'],
    ['EASA TCDS EASA.A.546 – PS-28 Cruiser', 'https://www.easa.europa.eu/en/downloads/7086/en'],
    ['EASA TCDS E.121 – Rotax 912/915', 'https://www.easa.europa.eu/en/downloads/7633/en'],
  ]],
  ['Česká republika (ŘLP ČR, AIRAC 10. 12. 2026)', [
    ['VFR Příručka – frazeologie ENR 6 (CZ)', 'https://aim.rlp.cz/vfrmanual/actual/enr_6_cz.html'],
    ['VFR Příručka – frazeologie ENR 6 (EN)', 'https://aim.rlp.cz/vfrmanual/actual/enr_6_en.html'],
    ['VFR Příručka – LKLN Plzeň/Líně', 'https://aim.rlp.cz/vfrmanual/actual/lkln_text_cz.html'],
    ['VFR Příručka – LKKV Karlovy Vary', 'https://aim.rlp.cz/vfrmanual/actual/lkkv_text_cz.html'],
    ['VFR Příručka – LKPR Praha/Ruzyně', 'https://aim.rlp.cz/vfrmanual/actual/lkpr_text_en.html'],
    ['VFR Příručka – pravidla a prostory (ENR 1, 2, 4, 5)', 'https://aim.rlp.cz/vfrmanual/actual/enr_2_cz.html'],
    ['AUP/UUP', 'https://aup.rlp.cz'],
  ]],
  ['EASA', [
    ['Easy Access Rules for Aircrew (Part-FCL: FCL.060, FCL.235, FCL.740)', 'https://www.easa.europa.eu/en/downloads/115485/en'],
    ['Easy Access Rules for Air Operations (Part-NCO)', 'https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-air-operations-regulation-eu-no-9652012'],
    ['Easy Access Rules for SERA', 'https://www.easa.europa.eu/en/downloads/136676/en'],
    ['Flight Examiner Manual – PPL(A)', 'https://www.easa.europa.eu/en/downloads/132056/en'],
    ['EASA Community – návrat k létání po zimní přestávce', 'https://www.easa.europa.eu/community/topics/safely-returning-flying-after-winter-break'],
  ]],
  ['FAA a další', [
    ['FAA Airplane Flying Handbook FAA-H-8083-3C', 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf'],
    ['FAA Pilot’s Handbook of Aeronautical Knowledge FAA-H-8083-25C', 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf'],
    ['FAA – Flight After a Period of Inactivity', 'https://www.faa.gov/sites/faa.gov/files/2022-01/Flight%20After%20a%20Period%20of%20Inactivity.pdf'],
    ['AOPA ASI – The runway behind you (impossible turn)', 'https://www.aopa.org/training-and-safety/online-learning/reality-check/the-runway-behind-you'],
  ]],
];

export async function render(view) {
  view.append(
    h('div', { class: 'callout warn' }, 'Tahle aplikace slouží k opakování. Závazné jsou vždy: letová příručka (AFM/POH) konkrétního letadla, checklist provozovatele, aktuální AIP/VFR Příručka a NOTAM, předpisy a pokyny instruktora. Hodnoty z příruček jsou přeložené a zkrácené – při jakémkoli rozporu platí originál.'),
    h('h2', {}, 'Co je ověřené a co ne'),
    h('ul', {},
      h('li', {}, 'Rychlosti, limity, checklisty a nouzové postupy B23 a PS-28: přímo z letových příruček (uvedena kapitola).'),
      h('li', {}, 'Frekvence, body, okruhy a fráze: VFR Příručka ŘLP platná od 10. 12. 2026. Nové vydání platí od 24. 12. 2026 – zkontroluj změny.'),
      h('li', {}, 'Repliky věží v rádiových scénářích jsou ilustrativní (sestavené z oficiálních frází); ATIS, QNH a kódy jsou smyšlené. Strana okruhu na LKKV v cvičení není ověřená – viz mapa VFRC.'),
      h('li', {}, 'Pomůcky jako FREDA, „5C“, „7S“, výšky high/low key nejsou v textu EASA/FAA – jsou označené jako instruktorská praxe.'),
      h('li', {}, '„OZNÁMÍM …“ (WILCO) je podle VFR Příručky ENR 6.2.3.1. „OPAKUJTE“ (SAY AGAIN) a „NEJVÝŠE … STOP“ jsou běžné, ale v citovaném textu nejsou – závazná je ÚCL L-Frazeologie.'),
    ),
    h('div', {}, SOURCES.map(([sec, list]) => [h('h2', {}, sec), h('ul', {}, list.map(([t, u]) => h('li', { style: { marginBottom: '.35rem' } }, h('a', { href: u, target: '_blank', rel: 'noopener' }, t))))])),
  );
}

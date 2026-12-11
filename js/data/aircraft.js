// Aircraft reference data. Every number is taken from the manufacturer's flight manual named in `src`.
export const SRC_B23 = { t: 'BRM Aero Bristell B23 AFM ADxC-73-001, rev. B4 (KeepFlying, LKLN)', url: 'https://www.keepflying.cz/bristell-b23' };
export const SRC_B23_TCDS = { t: 'EASA TCDS EASA.A.642 (Bristell B23)', url: 'https://www.easa.europa.eu/en/downloads/119222/en' };
export const SRC_PS28 = { t: 'Czech Sport Aircraft PS-28 Cruiser POH PS-POH-1-1-11 (KeepFlying)', url: 'https://www.keepflying.cz/cruiser-ps28' };
export const SRC_PS28_TCDS = { t: 'EASA TCDS EASA.A.546 (PS-28 Cruiser)', url: 'https://www.easa.europa.eu/en/downloads/7086/en' };

export const AIRCRAFT = {
  B23: {
    id: 'B23',
    name: 'Bristell B23',
    short: 'B23',
    engine: 'Rotax 912 S3 (karburátorový, 100 k), vrtule MTV-34 s regulátorem otáček – constant speed (páka vrtule)',
    notes: [
      'Karburátorový motor: ohřev karburátoru je součástí motorové zkoušky, přiblížení i nouzových postupů.',
      'Vrtule s regulátorem otáček: při startu, přiblížení a průletu je páka vrtule plně vpřed (malé stoupání, „fine pitch“).',
      'Zpětné palivo z motoru teče do LEVÉ nádrže: start motoru a vzlet na levou nádrž.',
      'Glass cockpit Garmin + nezávislý EFIS (EFIS je primární), autopilot s tlačítkem LVL, záchranný padák (AEPS), pokud je instalován.',
    ],
    src: [SRC_B23, SRC_B23_TCDS],
    speeds: [
      // [label, KIAS, note]
      ['VS0 (pády, klapky 25°, vodorovně)', 44, 'pádová rychlost v přistávací konfiguraci, MTOW'],
      ['VS (klapky 0°)', 51, 'pád v čisté konfiguraci, MTOW, volnoběh (AFM 5.2.2); ztráta výšky ~260 ft'],
      ['VS klapky 10°', 47, ''],
      ['VS v zatáčce 30° (0° / 10° / 25°)', '55 / 50 / 47', 'AFM 5.2.2'],
      ['Odlepení příďového kola', 40, 'vzlet 4.4.7'],
      ['Odpoutání (lift-off)', 50, ''],
      ['Počáteční stoupání', 64, 'po vzletu, klapky 10°'],
      ['Vx (klapky 0°)', 62, 'nejstrmější stoupání'],
      ['Vx (klapky 10°)', 64, 'krátký vzlet s překážkou'],
      ['Vy (klapky 0°)', 74, 'nejrychlejší stoupání; zatažení klapek při Vy, ne níž než 150 ft AGL'],
      ['Vy (klapky 10°)', 75, 'krátký/měkký vzlet bez překážky'],
      ['Nejlepší klouzání', 67, 'klapky zataženy'],
      ['Restart motoru za letu', 75, 'AFM 3.3'],
      ['Požár při vzletu', 65, 'AFM 3.4.3'],
      ['Průlet (go-around)', 65, 'zrychlit na 65, klapky 10°'],
      ['Konečné přiblížení', 60, 'klapky 25° (AFM 4.4.12)'],
      ['Konečné přiblížení (výkonová tabulka)', 58, 'podmínka tabulky přistávacích vzdáleností AFM 5'],
      ['Klesání (cestovní)', '90–100', '15–17″ Hg, ~500 ft/min'],
      ['VFE (klapky)', 82, 'bílý oblouk 48–82'],
      ['VA (obratová)', 99, 'nad ní žádné plné/prudké výchylky'],
      ['VNO', 136, 'zelený oblouk 55–136, žlutý 136–157'],
      ['VNE', 157, 'červená čára'],
    ],
    limits: [
      ['MTOW / max. přistávací', '750 kg'],
      ['Palivo', '2 × 60 l, využitelné 2 × 59 l (118 l); Natural 95 (EN 228), AVGAS UL91, 100LL'],
      ['Ukazatel paliva', 'nad 45 l v nádrži ukazuje „+45 l“; hlášení CAS „FUEL L/R“ pod 10 l v nádrži; samostatná LED LOW FUEL = cca 6 l v nádrži ≈ 15 min (systémy jsou nezávislé)'],
      ['Střídání nádrží', 'cca 25 min levá / 20 min pravá; při přepnutí palivové čerpadlo ON na cca 1 min'],
      ['Otáčky', 'max. vzletové 5800 (max. 5 min), max. trvalé 5500, volnoběh min. 1400'],
      ['Teplota oleje', 'min. 50 °C (před zatížením motoru), optimum 90–110 °C, max. 130 °C'],
      ['Tlak oleje', 'pod 3500 ot. min. 0,8 bar; nad 3500 ot. 2–5 bar; max. 7 bar při studeném startu'],
      ['Teplota chladiva (CHT/CT)', 'max. 120 °C'],
      ['EGT', 'max. 880 °C'],
      ['Tlak paliva', '0,15–0,5 bar (krátkodobý pokles pod 0,15 bar max. 5 s)'],
      ['Napětí', 'normál 12–15 V; nominálně 13,8 V s ALT-1 i ALT-2'],
      ['Max. demonstrovaný boční vítr', '15 kt'],
      ['Hmotnosti', 'MTOW 750 kg, max. bez nákladu v křídlech 660 kg, min. vzletová 490 kg, min. osádka 55 kg'],
      ['Náklad', 'za sedadly dole 15 kg, nahoře 1 kg; křídelní schránka 20 kg na stranu; boční nesouměrnost (palivo + schránky) max. 15 kg'],
      ['Těžiště', '25–34,5 % SAT (podrobně viz graf obálky AFM 6)'],
      ['Další limity', 'náklon max. 60°, max. výška 14 000 ft, OAT ISA ±20 K'],
      ['Násobky', 'klapky 0°: +4 / −2 g; klapky vysunuté: +2 / 0 g'],
      ['Zakázáno', 'akrobacie, úmyslné vývrtky, lety do námrazy; vzlet/přistání se zapnutým autopilotem'],
      ['Záchranný padák (AEPS)', 'minimální účinná výška 1000 ft AGL; v kritické situaci aktivovat ihned'],
      ['Vzlet (MSL, ISA, 750 kg)', 'rozjezd 365 m, přes 15 m překážku 479 m; tráva ×1,14'],
      ['Přistání (MSL, ISA, 750 kg)', 'dojezd 146 m, z 15 m 391 m; tráva ×1,18, mokro ×1,15'],
    ],
  },
  PS28: {
    id: 'PS28',
    name: 'PS-28 Cruiser',
    short: 'PS-28',
    engine: 'Rotax 912 S2 (karburátorový), vrtule Woodcomp Klassic, pevná (stavitelná na zemi)',
    notes: [
      'Pevná vrtule: žádná páka vrtule, výkon se řídí jen plynem.',
      'Vzletové klapky 12°, přistávací 30°. Přiblížení 60 KIAS s klapkami 12°, na finále 30°.',
      'Při ztrátě motoru po vzletu: zatáčka o 180° stojí cca 400 ft (POH 3.4).',
      'Při otevření překrytu za vzletu: NEZAVÍRAT, pokračovat, normální okruh do max. 75 KIAS, bez skluzů.',
    ],
    src: [SRC_PS28, SRC_PS28_TCDS],
    speeds: [
      ['VS0 (klapky 30°)', 31, ''],
      ['VS1 (klapky 0°)', 37, ''],
      ['Zvednutí příďového kola', '30–34', 'POH 4.4.3'],
      ['Odpoutání', '40–44', ''],
      ['Vx', 55, ''],
      ['Vy', 62, ''],
      ['Nejlepší klouzání', 60, 'klapky 0°'],
      ['Vysazení motoru po vzletu', 60, ''],
      ['Přiblížení', 60, 'klapky 12°, na finále 30°'],
      ['Průlet', 'min. 60', 'klapky 12°, stoupání po 62'],
      ['VFE (klapky)', 75, 'bílý oblouk 31–75'],
      ['VA (600 kg)', 88, ''],
      ['VNO', 108, 'zelený oblouk 37–108'],
      ['VNE', 138, 'červená čára'],
    ],
    limits: [
      ['MTOW', '600 kg'],
      ['Palivo', '2 × 57 l, využitelné 113 l; max. rozdíl v nádržích 30 l; Natural 95 (max. 5 % etanolu) nebo 100LL'],
      ['Minimum paliva (varování POH 2.14)', '6 l ≈ jen asi 15 min letu'],
      ['Otáčky', 'max. 5800 (5 min), trvalé 5500, cestovní 75 % 5000, volnoběh min. 1400'],
      ['Statické otáčky při plném plynu', '5000 ± 100 (bezvětří)'],
      ['Motorová zkouška', '4000 ot., pokles na jednom okruhu max. 300, rozdíl L/R max. 115; ohřev karburátoru pokles max. 100'],
      ['Teplota oleje', 'min. 50 °C, normál 90–110 °C, max. 130 °C'],
      ['Tlak oleje', 'pod 3500 ot. min. 0,8 bar; nad 3500 ot. 2–5 bar; max. 7 bar při studeném startu'],
      ['CHT (teplota hlav válců)', 'max. 135 °C (zelený oblouk 50–135)'],
      ['EGT', 'max. 850 °C (vzlet 880 °C)'],
      ['Max. demonstrovaný boční vítr', '12 kt (čelní 24 kt)'],
      ['Násobky', 'klapky 0°: +4 / −2 g; klapky vysunuté: +2 / 0 g'],
      ['Provoz', 'jen VFR den; zakázány vývrtky a námraza'],
      ['Vzlet (MSL, ISA, 600 kg)', 'beton: rozjezd 141 m / přes 15 m 387 m; tráva: 214 m / 457 m'],
      ['Přistání (MSL, ISA)', 'beton: z 15 m 362 m / dojezd 146 m; tráva: 338 m / 111 m'],
    ],
  },
};

// Flash cards "numbers by heart" generated from the speed and limit tables above.
export function numberCards(ac) {
  const a = AIRCRAFT[ac];
  if (!a) return [];
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
  const src = a.src;
  return [
    ...a.speeds.map(([label, v, note]) => ({ id: `num-${ac}-s-${slug(label)}`, f: `${a.short || a.name}: ${label}?`, b: `**${v}${typeof v === 'number' ? ' KIAS' : ''}**`, ex: note || '', src })),
    ...a.limits.map(([label, v]) => ({ id: `num-${ac}-l-${slug(label)}`, f: `${a.short || a.name}: ${label}?`, b: v, src })),
  ];
}

// Emergency procedures. Aircraft-specific ones follow the flight manual (section 3) word for word in meaning.
// mem: the first actions to know by heart; steps: the full procedure.
import { SRC_B23, SRC_PS28 } from './aircraft.js';

const SERA = { t: 'SERA (EU) 923/2012 – EASA Easy Access Rules', url: 'https://www.easa.europa.eu/en/downloads/136676/en' };
const AFH = { t: 'FAA Airplane Flying Handbook FAA-H-8083-3C', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf' };
const VFRM = { t: 'ŘLP ČR – VFR Příručka, ENR 6 (frazeologie)', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_6_cz.html' };
const NCO = { t: 'EASA Air Ops, Part-NCO (NCO.OP.125, NCO.OP.185)', url: 'https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-air-operations-regulation-eu-no-9652012' };

const B23 = [
  { id: 'b23-efato-rozjezd', cat: 'Motor', sev: 'red', title: 'Vysazení motoru při rozjezdu', ref: 'AFM 3.2.1', src: SRC_B23,
    mem: ['Plyn – VOLNOBĚH', 'Zapalování – VYPNOUT', 'Brzdy – BRZDIT'],
    notes: ['Rozhodnutí přerušit vzlet je okamžité – nikdy se nesnaž „dotáhnout“ vzlet se ztrácejícím se výkonem.'] },
  { id: 'b23-efato', cat: 'Motor', sev: 'red', title: 'Vysazení motoru po vzletu / na trati', ref: 'AFM 3.2.2', src: SRC_B23,
    mem: ['Rychlost – KLOUZÁNÍ 67 KIAS (okamžitě potlačit)', 'Pod 150 ft AGL – přistát ve směru vzletu', 'Nad 150 ft – plocha s malou odchylkou od směru', 'Nad 1000 ft – zvážit obrat k dráze'],
    steps: ['Rychlost – klouzání 67 KIAS', 'Výška: pod 150 ft AGL přistát ve směru vzletu; nad 150 ft zvolit plochu s malou odchylkou od směru; nad 1000 ft AGL zvážit obrat k přistání na dráhu; na trati zvážit restart (3.3)', 'Vítr – zjistit směr a sílu', 'Plocha – volná, bez překážek', 'Klapky – dle potřeby', 'Palivové čerpadlo – OFF', 'Palivový kohout – ZAVŘÍT', 'Zapalování – VYPNOUT', 'Pásy – UTÁHNOUT', 'Master – OFF (VFR den) / ON (VFR noc) – po vypnutí Masteru nejdou ovládat klapky!', 'Přistávací světla – ON v noci', 'Přistát'],
    notes: ['AFM varuje: návrat na dráhu z výšky pod 1000 ft AGL je statisticky hlavní příčinou pádů a vývrtek – „impossible turn“.', 'FAA AFH: v stoupací poloze bez výkonu je křídlo na kritickém úhlu náběhu nebo blízko něj – první reakce je POTLAČIT.'] },
  { id: 'b23-restart', cat: 'Motor', sev: 'amber', title: 'Spouštění motoru za letu', ref: 'AFM 3.3', src: SRC_B23,
    mem: ['Palivové čerpadlo – ON', 'Palivový kohout – nádrž s VÍCE palivem', 'Rychlost – 75 KIAS', 'Zapalování – ZKONTROLOVAT ZAPNUTO', 'Startér – dle potřeby'],
    notes: ['Při vypnutém zapalování se vrtule za letu točí dál i u pádové rychlosti. Stojící vrtule = poškozený motor.', 'Když neznáš příčinu ztráty výkonu, zkus také ohřev karburátoru (3.2.3).'] },
  { id: 'b23-karburator', cat: 'Motor', sev: 'amber', title: 'Námraza karburátoru', ref: 'AFM 3.2.3', src: SRC_B23,
    mem: ['Ohřev karburátoru – VYTÁHNOUT', 'Opustit oblast námrazy, je-li to možné', 'Po 1–2 min – postupně zkontrolovat výkon'],
    notes: ['Příznaky: pokles výkonu a nárůst teplot motoru.', 'Pokud se výkon neobnoví: přistát co nejdříve, případně nouzové přistání 3.6.', 'Ohřev používej při dlouhém klesání v podmínkách možné námrazy; ve teplém suchém vzduchu ne (zbytečně tepelně zatěžuje motor).'] },
  { id: 'b23-pozar-start', cat: 'Požár', sev: 'red', title: 'Požár motoru při spouštění', ref: 'AFM 3.4.1', src: SRC_B23,
    mem: ['Startér – DRŽET', 'Brzdy – BRZDIT', 'Palivový kohout – ZAVŘÍT', 'Plyn – PLNÝ', 'Topení – ZAVŘÍT'],
    steps: ['Startér – držet v poloze START', 'Brzdy – brzdit', 'Palivový kohout – zavřít', 'Plyn – plný výkon', 'Topení – zavřít', 'Zapalování – vypnout, až motor spotřebuje palivo v karburátorech a zastaví se', 'Master – OFF', 'Opustit letadlo', 'Hasicí přístroj (je-li) – použít', 'Přivolat hasiče, pokud oheň neuhasíš'],
    notes: ['Plný plyn při zavřeném kohoutu = motor rychle „vysaje“ palivo z karburátorů.'] },
  { id: 'b23-pozar-zem', cat: 'Požár', sev: 'red', title: 'Požár na zemi s běžícím motorem', ref: 'AFM 3.4.2', src: SRC_B23,
    mem: ['Topení – ZAVŘÍT', 'Brzdy – BRZDIT', 'Palivový kohout – ZAVŘÍT', 'Plyn – PLNÝ'],
    steps: ['Topení – zavřít', 'Brzdy – brzdit', 'Palivový kohout – zavřít', 'Plyn – plný výkon', 'Zapalování – vypnout po spotřebování paliva a zastavení motoru', 'Master – OFF', 'Opustit letadlo', 'Hasicí přístroj – použít dle situace (je před hlavním nosníkem u sedačky pilota, pokud je instalován)', 'Přivolat hasiče'] },
  { id: 'b23-pozar-vzlet', cat: 'Požár', sev: 'red', title: 'Požár motoru při vzletu', ref: 'AFM 3.4.3', src: SRC_B23,
    mem: ['Rychlost – 65 KIAS', 'Topení – ZAVŘÍT', 'Je-li přistání zajištěno NEBO požár kritický: palivový kohout – ZAVŘÍT, plyn – PLNÝ'],
    steps: ['Rychlost – 65 KIAS', 'Topení – zavřít', 'Je-li přistání zajištěno NEBO je požár kritický:', 'Palivový kohout – zavřít', 'Plyn – plný výkon', 'Zapalování – vypnout po spotřebování paliva', 'Master – OFF', 'Přistát a zastavit', 'Opustit letadlo', 'Hasicí přístroj – použít', 'Přivolat hasiče'] },
  { id: 'b23-pozar-let', cat: 'Požár', sev: 'red', title: 'Požár motoru za letu', ref: 'AFM 3.4.4', src: SRC_B23,
    mem: ['Topení – ZAVŘÍT', 'Palivový kohout – ZAVŘÍT', 'Plyn – PLNÝ', 'Zapalování – VYPNOUT po zastavení motoru', 'Nouzové přistání (3.6.1)'],
    notes: ['Od zavření kohoutu do zastavení motoru uplyne asi 30 sekund.', 'Motor znovu NESPOUŠTĚT!'] },
  { id: 'b23-pozar-kabina', cat: 'Požár', sev: 'red', title: 'Požár v kabině (elektrický)', ref: 'AFM 3.4.5', src: SRC_B23,
    mem: ['Master – VYPNOUT', 'Topení – ZAVŘÍT', 'Hasicí přístroj – použít', 'Uhašeno: přistát co nejdříve to bude praktické; neuhašeno: přistát CO NEJDŘÍVE'],
    notes: ['Silný kouř: větrat ventilací a bočními okénky. Krajní možnost: odjistit překryt za letu pod VFE bez skluzu – zadní rám se zvedne o pár cm (neověřeno v celé obálce).'] },
  { id: 'b23-nouzove-pristani', cat: 'Přistání', sev: 'red', title: 'Přistání bez motoru', ref: 'AFM 3.6.1', src: SRC_B23,
    mem: ['Rychlost – 67 KIAS', 'Vrtule – VZLETOVÁ POLOHA', 'Vyvážení', 'Pásy – UTÁHNOUT', 'Přistávací světlo – ON', 'Klapky – dle potřeby'],
    steps: ['Rychlost – optimální klouzání 67 KIAS', 'Vrtule – vzletová poloha', 'Vyvážení – nastavit', 'Pásy – utáhnout', 'Přistávací světlo – ON', 'Klapky – dle potřeby', 'Podle situace: rádio – MAYDAY', 'Odpovídač – 7700', 'Palivový kohout – zavřít', 'Zapalování – vypnout', 'Jen mírné zatáčky', 'Před dosednutím: Master OFF (den) / ON (noc)', 'Přistávací světla ON v noci'],
    notes: ['Nejdřív LETĚT (rychlost, vyvážení), pak plocha, pak checklist a rádio. Řízení letadla má přednost před checklistem (FAA AFH).'] },
  { id: 'b23-preventivni', cat: 'Přistání', sev: 'amber', title: 'Preventivní přistání s motorem', ref: 'AFM 3.6.2', src: SRC_B23,
    steps: ['Rychlost – 67 KIAS', 'Vrtule – vzletová poloha', 'Vyvážení – nastavit', 'Plocha – vybrat s ohledem na vítr', 'Rádio – ohlásit místo přistání', 'Nízký průlet proti větru po PRAVÉ straně plochy s klapkami 10°: důkladně prohlédnout překážky', 'Okruh', 'Přiblížení', 'Klapky – dle potřeby', 'Plyn – volnoběh (pro dosednutí)', 'Po zastavení: všechny vypínače OFF, palivový kohout zavřít, letadlo zamknout, hledat pomoc'],
    notes: ['Důvody: dezorientace, nedostatek paliva, špatné počasí. Plochu sleduj nepřetržitě.', 'Preventivní přistání je obvykle méně nebezpečné než nucené – pokud ho neodkládáš, dokud se z něj nouzové nestane (FAA AFH).'] },
  { id: 'b23-vyvrtka', cat: 'Řízení', sev: 'red', title: 'Neúmyslná vývrtka (PARE)', ref: 'AFM 3.7.2', src: SRC_B23,
    mem: ['Plyn – VOLNOBĚH', 'Křidélka – NEUTRÁL', 'Směrovka – PLNĚ PROTI rotaci (na doraz)', 'Výškovka – POTLAČIT, dokud se rotace nezastaví', 'Klapky – ZATÁHNOUT', 'Po zastavení rotace: směrovka neutrál, citlivě vybrat střemhlavý let'],
    notes: ['Úmyslné vývrtky jsou zakázány. Postup nebyl letově ověřen – vychází z inženýrského odhadu výrobce.'] },
  { id: 'b23-orientace', cat: 'Řízení', sev: 'red', title: 'Ztráta prostorové orientace', ref: 'AFM 3.7.1', src: SRC_B23,
    mem: ['Autopilot – stisknout „LVL“', 'Pokud se ovládání neobnoví – zvážit záchranný systém (AEPS)'],
    notes: ['Vlet do IMC bez přístrojové kvalifikace: FAA uvádí ztrátu ovladatelnosti zhruba do 10 minut. Rozhodni se včas otočit.'] },
  { id: 'b23-tlak-oleje', cat: 'Motor', sev: 'amber', title: 'Ztráta tlaku oleje', ref: 'AFM 3.8.3', src: SRC_B23,
    steps: ['Výkon – snížit na minimum nutné', 'Teplota oleje – zkontrolovat', 'Vysoká: pokračovat na nízký výkon, případně klesat pro lepší chlazení', 'Normální teplota, nebo snížení nepomáhá: přistát co nejdříve to bude praktické'] },
  { id: 'b23-vysoky-tlak-oleje', cat: 'Motor', sev: 'amber', title: 'Vysoký tlak oleje', ref: 'AFM 3.8.4', src: SRC_B23,
    steps: ['Výkon – minimum nutné', 'Otáčky (vrtule) – pod 5000', 'Rychlost – 67 KIAS', 'Přistát co nejdříve to bude praktické (3.6.2)'] },
  { id: 'b23-alternator', cat: 'Elektrika', sev: 'amber', title: 'Porucha alternátoru / záložní baterie', ref: 'AFM 3.8.5', src: SRC_B23,
    mem: ['Vypnout nepotřebné spotřebiče', 'Přistát co nejdříve to bude praktické'],
    steps: ['Pokles pod 11 V: „Low Volt“ na EFIS + kontrolka EMS', 'Při selhání obou alternátorů – záložní baterie (~30 min pro PFD/ADAHRS/EIS):', 'Back-up battery switch – ZAPNOUT', 'Back-up battery CB – VYTÁHNOUT', 'EIS CB – VYTÁHNOUT', 'PFD CB – VYTÁHNOUT', 'ADHRS CB – VYTÁHNOUT', 'DIMMER CB – VYTÁHNOUT', 'EFIS – OFF, ověřit vnitřní baterii', 'USB – odpojit'],
    notes: ['Nefunkční zdroje vypni a vytáhni jejich jističe (riziko přehřátí).', 'Výstraha nízkého paliva a stmívání pak nefungují.'] },
  { id: 'b23-prepeti', cat: 'Elektrika', sev: 'amber', title: 'Přepětí (nad 15 V)', ref: 'AFM 3.8.7', src: SRC_B23,
    steps: ['Snížit otáčky (vrtule i výkon)', 'Alternátory – zkontrolovat ALT-1 a ALT-2, vadný nechat do konce letu vypnutý', 'Pokud nelze udržet kladný nabíjecí proud: zvážit záložní baterii (3.8.5)', 'Přistát co nejdříve to bude praktické'] },
  { id: 'b23-namraza', cat: 'Počasí', sev: 'amber', title: 'Neúmyslný vlet do námrazy', ref: 'AFM 3.8.8', src: SRC_B23,
    mem: ['Ohřev pitotu – ON', 'Opustit námrazu – změna výšky nebo obrat', 'Ohřev karburátoru – ZAP', 'Topení kabiny – ZAP', 'Odmlžení skla – UP'] },
  { id: 'b23-vibrace', cat: 'Motor', sev: 'amber', title: 'Vibrace', ref: 'AFM 3.8.1', src: SRC_B23,
    steps: ['Nastavit výkon, při kterém jsou vibrace nejmenší (při silných vibracích od pohonné jednotky ohrožujících konstrukci motor vypnout)', 'Přistát co nejdříve to bude praktické, nebo nouzové přistání (3.6)'] },
  { id: 'b23-aeps', cat: 'Řízení', sev: 'red', title: 'Záchranný padák (AEPS)', ref: 'AFM 3.9', src: SRC_B23,
    mem: ['V časové tísni: AKTIVOVAT IHNED bez ohledu na výšku', 'Jinak: ohlásit, poučit cestujícího, pásy, ELT, prostor pod sebou, palivo OFF, výkon pryč, Master OFF, ZATÁHNOUT silně za rukojeť, schoulit se'],
    notes: ['Poslední možnost: ztráta řízení, poškození konstrukce, ztráta orientace, nemožnost bezpečně přistát.', 'Minimální účinná výška 1000 ft AGL. Pojistka musí být za letu vyjmutá.', 'Neaktivovat v silném stoupavém proudu, nejprve z něj vyletět.'] },
  { id: 'b23-pneu', cat: 'Přistání', sev: 'amber', title: 'Prasklá pneumatika / poškozený podvozek', ref: 'AFM 3.6.3–3.6.4', src: SRC_B23,
    steps: ['Poškozené kolo držet nad zemí co nejdéle (křidélka / výškovka)', 'Směr na dojezdu udržet směrovkou', 'Poškozený hlavní podvozek: dosednout na nejnižší rychlosti', 'Poškozené příďové kolo: dosednout na nejnižší rychlosti a držet ho nad zemí výškovkou co nejdéle'] },
];

const PS28 = [
  { id: 'ps28-efato-rozjezd', cat: 'Motor', sev: 'red', title: 'Vysazení motoru při rozjezdu', ref: 'POH 3.3', src: SRC_PS28,
    mem: ['Plyn – VOLNOBĚH', 'Brzdy – BRZDIT', 'Zapalování – OFF'] },
  { id: 'ps28-efato', cat: 'Motor', sev: 'red', title: 'Vysazení motoru po vzletu', ref: 'POH 3.4', src: SRC_PS28,
    mem: ['Rychlost – 60 KIAS', 'Klapky – dle potřeby', 'Palivový kohout – OFF', 'Zapalování – OFF', 'MASTER GEN – OFF', 'MASTER BAT – OFF před přistáním', 'Přistát přímo vpřed, zatáčet jen kvůli překážkám'],
    notes: ['Ztráta výšky při zatáčce o 180° je asi 400 ft (POH).'] },
  { id: 'ps28-ztrata-vykonu', cat: 'Motor', sev: 'red', title: 'Ztráta výkonu za letu', ref: 'POH 3.5', src: SRC_PS28,
    mem: ['Rychlost – 60 KIAS', 'Podle výšky: restart (3.6) nebo plocha a nouzové přistání (3.9)'] },
  { id: 'ps28-restart', cat: 'Motor', sev: 'amber', title: 'Spouštění motoru za letu', ref: 'POH 3.6', src: SRC_PS28,
    steps: ['Nepotřebné elektrické spotřebiče – OFF', 'MASTER BAT – ON', 'EMS – ON', 'FUEL P – ON', 'Palivový kohout – nádrž s více palivem (zelená značka)', 'Plyn – VOLNOBĚH', 'Zapalování – držet START, po naskočení BOTH', 'MASTER GEN – ON', 'AVIONICS – ON', 'FUEL P – OFF', 'Ostatní vypínače – dle potřeby'] },
  { id: 'ps28-nouzove-pristani', cat: 'Přistání', sev: 'red', title: 'Nouzové přistání bez motoru', ref: 'POH 3.9', src: SRC_PS28,
    mem: ['Rychlost – 60 KIAS', 'Plocha – vhodná, bez překážek', 'Rádio – poloha a úmysl', 'Zapalování – OFF', 'Palivový kohout – OFF', 'MASTER GEN – OFF', 'Bez strmých zatáček', 'Pásy – utáhnout', 'Klapky – dle potřeby', 'MASTER BAT – OFF před přistáním'] },
  { id: 'ps28-preventivni', cat: 'Přistání', sev: 'amber', title: 'Preventivní přistání s motorem', ref: 'POH 3.10', src: SRC_PS28,
    steps: ['Vybrat plochu, určit vítr', 'Ohlásit úmysl a místo', 'Nízký průlet proti větru po pravé straně plochy s klapkami dle potřeby, prohlédnout plochu', 'Okruh', 'Pásy – utáhnout', 'Přiblížení se zvýšeným volnoběhem, klapky 30°, 60 KIAS', 'Nad začátkem plochy plyn VOLNOBĚH, dosednout na úplném začátku', 'Po zastavení: zapalování OFF, vypínače OFF, palivo OFF, zamknout, hledat pomoc'] },
  { id: 'ps28-pozar-start', cat: 'Požár', sev: 'red', title: 'Požár motoru při spouštění', ref: 'POH 3.11', src: SRC_PS28,
    mem: ['Palivový kohout – OFF', 'Plyn – MAX', 'Zapalování – OFF', 'MASTER BAT & GEN – OFF', 'Opustit letadlo'] },
  { id: 'ps28-pozar-let', cat: 'Požár', sev: 'red', title: 'Požár motoru za letu', ref: 'POH 3.12', src: SRC_PS28,
    mem: ['Palivový kohout – OFF', 'Plyn – MAX', 'Topení – ZATLAČIT (vypnout)', 'Zapalování – OFF po vyčerpání paliva', 'Rychlost – 60 KIAS', 'Nouzové přistání (3.9) co nejdříve'],
    notes: ['Vyčerpání paliva z karburátorů trvá asi 30 s. Motor znovu NESPOUŠTĚT!'] },
  { id: 'ps28-pozar-elektro', cat: 'Požár', sev: 'red', title: 'Elektrický požár za letu', ref: 'POH 3.13', src: SRC_PS28,
    mem: ['MASTER BAT & GEN – OFF', 'Ostatní vypínače – OFF', 'Topení – vypnout', 'Ventilace – otevřít', 'Nouzové přistání co nejdříve'] },
  { id: 'ps28-generator', cat: 'Elektrika', sev: 'amber', title: 'Porucha generátoru', ref: 'POH 3.15', src: SRC_PS28,
    steps: ['Příznaky: GEN „OFF“ červeně bliká, napětí pod 12,5 V, trvale záporný proud', 'MASTER BAT & GEN – ON', 'Otáčky – nad 3000', 'Trvá-li: MASTER GEN – OFF – ON', 'Trvá-li: MASTER GEN – OFF, nepotřebné spotřebiče OFF, sledovat napětí', 'Přistát co nejdříve na nejbližším vhodném letišti'],
    notes: ['Baterie v dobrém stavu vydrží asi 30 min. Motor běží na generátoru nezávisle.'] },
  { id: 'ps28-tlak-oleje', cat: 'Motor', sev: 'amber', title: 'Ztráta tlaku oleje', ref: 'POH 3.7', src: SRC_PS28,
    steps: ['Teplota oleje – zkontrolovat', 'Roste: plyn na minimum pro let, přistát CO NEJDŘÍVE, připravit se na vysazení motoru', 'Normální: sledovat teplotu a tlak, přistát na nejbližším letišti'] },
  { id: 'ps28-vyvrtka', cat: 'Řízení', sev: 'red', title: 'Neúmyslná vývrtka', ref: 'POH 3.17', src: SRC_PS28,
    mem: ['Plyn – VOLNOBĚH', 'Klapky – ZATÁHNOUT', 'Křidélka – NEUTRÁL', 'Směrovka – PLNĚ PROTI rotaci', 'Výškovka – POTLAČIT', 'Po zastavení: směrovka neutrál, citlivě vybrat'] },
  { id: 'ps28-namraza', cat: 'Počasí', sev: 'amber', title: 'Námraza / karburátor', ref: 'POH 3.18–3.19', src: SRC_PS28,
    mem: ['Opustit námrazu (obrat / změna výšky)', 'Ohřev karburátoru – VYTÁHNOUT', 'Topení – ZAP', 'Zvýšit otáčky', 'Pohybovat kormidly'] },
  { id: 'ps28-preklop', cat: 'Řízení', sev: 'amber', title: 'Otevření překrytu při vzletu', ref: 'POH 3.26', src: SRC_PS28,
    mem: ['NEZAVÍRAT překryt!', 'Pokračovat ve vzletu', 'Stoupat na bezpečnou výšku 62 KIAS', 'Normální okruh max. 75 KIAS, bez skluzů', 'Přistát, pak zavřít a zamknout'] },
  { id: 'ps28-rizeni', cat: 'Řízení', sev: 'red', title: 'Ztráta řízení / táhla plynu', ref: 'POH 3.24–3.25', src: SRC_PS28,
    steps: ['Selhání příčného řízení: náklon trimem křidélek a směrovkou, max. 15° náklonu, klapky nevysouvat', 'Selhání podélného řízení: trim výškovky a plyn, bez prudkých manévrů, delší dráha, klapky nevysouvat', 'Nelze nastavit výkon (táhlo plynu): zapalování OFF, 60 KIAS, nouzové přistání 3.9'] },
];

// Procedures that do not depend on the aircraft type.
export const GENERAL = [
  { id: 'mayday', cat: 'Rádio', sev: 'red', title: 'MAYDAY – tíseň', ref: 'SERA.14095, VFR Příručka ENR 6', src: [SERA, VFRM],
    mem: ['MAYDAY MAYDAY MAYDAY', 'Volaná stanice', 'Volací znak', 'Povaha tísně', 'Úmysl pilota', 'Poloha, výška, kurz', '(počet osob, další info)', 'Odpovídač 7700'],
    steps: ['Na právě používané frekvenci; jinak 121,5 MHz', 'Příklad: „MAYDAY MAYDAY MAYDAY, PRAHA INFORMATION, OKABC, BRISTELL B23, VYSAZENÍ MOTORU, NOUZOVÉ PŘISTÁNÍ, 5 KM JIŽNĚ STOD, 2000 STOP, KURZ 090, 2 OSOBY NA PALUBĚ“', 'Česky „STAV NOUZE“ = anglicky „STATE OF EMERGENCY“'],
    notes: ['Nejdřív letět a navigovat, pak komunikovat (Aviate – Navigate – Communicate).', 'Palivo pod finální rezervou při přistání = tíseň: „MAYDAY MAYDAY MAYDAY FUEL“ (NCO.OP.185).'] },
  { id: 'panpan', cat: 'Rádio', sev: 'amber', title: 'PAN PAN – pilnost', ref: 'SERA.14095', src: [SERA, VFRM],
    mem: ['PAN PAN ×3', 'Volaná stanice, volací znak', 'Povaha stavu', 'Úmysl', 'Poloha, výška, kurz'],
    steps: ['Příklad: „PAN PAN, PAN PAN, PAN PAN, VARY VĚŽ, OKABC, NEVOLNOST CESTUJÍCÍHO, ŽÁDÁM PŘEDNOST NA PŘISTÁNÍ, POLOHA ŽLUTICE 3000 STOP“', 'Ztracená orientace, nejistá zásoba paliva, nemocný cestující, technický problém bez bezprostředního ohrožení – PAN PAN zavolej dřív než pozdě.', '„MINIMUM FUEL“ = jsem odkázán na jedno letiště, jakákoli změna může znamenat přistání pod finální rezervou (NCO.OP.185).'] },
  { id: 'radio-selhani', cat: 'Rádio', sev: 'amber', title: 'Selhání spojení (VFR)', ref: 'SERA.14083, SERA.13005', src: [SERA, { t: 'AIP ČR ENR 1.1', url: 'https://aim.rlp.cz/ais_data/aip/data/valid/e1-1.pdf' }],
    mem: ['Odpovídač 7600', 'Zůstat ve VMC', 'Přistát na nejbližším vhodném letišti', 'Ohlásit přistání ATS (telefonem)'],
    steps: ['Zkontrolovat: hlasitost, squelch, frekvenci, sluchátka, jističe, tlačítko PTT, druhou stanici', 'Vysílat naslepo („vysílám naslepo“ / „transmitting blind“) – stanice tě může slyšet', 'V CTR sleduj světelné signály věže (zelená stálá = přistání povoleno, červená stálá = dej přednost, krouž)'],
    notes: ['V ČR jsou pro selhání spojení určena zařízení: Karlovy Vary LL, Praha VOR OKL, Brno VOR BNO, Vodochody LV (AIP ENR 1.1).'] },
  { id: 'ztrata-orientace', cat: 'Navigace', sev: 'amber', title: 'Ztráta orientace', ref: 'FAA PHAK kap. 16', src: { t: 'FAA PHAK FAA-H-8083-25C', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf' },
    mem: ['Stoupat (pozor na mraky a prostory) – lepší výhled, dosah rádia', 'Komunikovat – PRAHA INFORMATION 126,1 / 136,175 nebo 121,5', 'Přiznat si to a říct o pomoc', 'Plnit pokyny', 'Šetřit palivo (ekonomický režim)'],
    notes: ['Pomůcka „5C“ (Climb, Communicate, Confess, Comply, Conserve) je rozšířená, ale ne oficiální – podstatou je včas požádat o pomoc.', 'Když palivo nebo světlo dochází: preventivní přistání dřív, než se z něj stane nouzové.'] },
  { id: 'imc', cat: 'Počasí', sev: 'red', title: 'Neúmyslný vlet do IMC', ref: 'FAA AFH kap. 18', src: AFH,
    mem: ['Přiznat si to – je to nouze', 'Křídla vodorovně, vyvážit, jemně podle přístrojů', 'Zatáčka max. 10° náklonu (zkouška: 180° obrat standardní rychlostí)', 'Vrátit se tam, kde bylo VMC', 'Požádat o pomoc (FIS, radar)', 'B23: tlačítko LVL na autopilotu'],
    notes: ['Pilot bez přístrojového výcviku ztratí podle FAA ovladatelnost zhruba do 10 minut.', 'Prevence: osobní minima, nepouštět se pod mraky „ještě kousek“.'] },
  { id: 'pad', cat: 'Řízení', sev: 'amber', title: 'Pád – vybrání', ref: 'FAA AFH kap. 5', src: AFH,
    mem: ['POTLAČIT, dokud nezmizí varování pádu (zmenšit úhel náběhu)', 'Vyrovnat křídla (proti zatáčení směrovkou)', 'Přidat výkon dle potřeby', 'Vrátit se na požadovanou dráhu letu bez druhotného pádu'],
    notes: ['Klíčem je úhel náběhu, ne výkon ani rychlost.', 'EASA refresher (FCL.740.A): vybírání z pádů v různých scénářích patří do hodiny s instruktorem.'] },
  { id: 'spirala', cat: 'Řízení', sev: 'red', title: 'Spirála (spiral dive)', ref: 'FAA AFH kap. 5', src: AFH,
    mem: ['Plyn – VOLNOBĚH', 'Odlehčit (potlačit k ~1 g)', 'Vyrovnat křídla koordinovaně', 'Plynule zvednout nos', 'Při Vy – stoupací výkon'],
    notes: ['Nikdy současně netoč a netahej – „rolling pull-out“ přetíží konstrukci.', 'Rozdíl od vývrtky: ve spirále rychlost roste, ve vývrtce zůstává nízká.'] },
];

export const EMERGENCIES = { B23, PS28 };
export function emergenciesFor(ac) { return [...(EMERGENCIES[ac] || B23), ...GENERAL]; }

export function emergencyCards(ac) {
  const out = [];
  for (const e of emergenciesFor(ac)) {
    if (!e.mem) continue;
    out.push({ id: `em:${e.id}`, f: `⚠ **${e.title}** – první úkony zpaměti?`, b: e.mem.map((x, i) => `${i + 1}. ${x}`).join('\n'), ex: e.notes?.[0], src: Array.isArray(e.src) ? e.src : { t: `${e.src.t}, ${e.ref}`, url: e.src.url } });
  }
  return out;
}

export const EXTRA_SRC = { NCO, AFH, SERA, VFRM };

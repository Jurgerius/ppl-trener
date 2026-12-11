// Practical "behind the stick" lessons. Each lesson: blocks + optional widget + quiz.
// Block types: { h, p } heading + paragraph, { list: [] }, { tip }, { err: [] } typical mistakes,
// { say } what to say / call out, { num: [[label, value]] } key numbers, { widget: id }.
// Numbers marked AFM come from the Bristell B23 AFM ADxC-73-001 rev. B4; technique comes from the
// FAA Airplane Flying Handbook unless stated. "Orientačně" marks typical values to agree with the instructor.
import { SRC_B23, SRC_PS28 } from './aircraft.js';

const AFH = { t: 'FAA Airplane Flying Handbook FAA-H-8083-3C', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf' };
const PHAK = { t: 'FAA PHAK FAA-H-8083-25C', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf' };
const FEM = { t: 'EASA Flight Examiner Manual PPL(A), AMC1 FCL.235', url: 'https://www.easa.europa.eu/en/downloads/132056/en' };
const VFRM = { t: 'ŘLP ČR VFR Příručka', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_6_cz.html' };
const LKLN = { t: 'VFR Příručka – LKLN', url: 'https://aim.rlp.cz/vfrmanual/actual/lkln_text_cz.html' };
const LKKV = { t: 'VFR Příručka – LKKV', url: 'https://aim.rlp.cz/vfrmanual/actual/lkkv_text_cz.html' };
const SERA = { t: 'SERA (EU) 923/2012', url: 'https://www.easa.europa.eu/en/downloads/136676/en' };

const VFR_ENR1 = { t: 'VFR Příručka ČR, VFR-ENR-1 (prostory, AUP/UUP)', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_1_en.html' };
const VFR_ENR2 = { t: 'VFR Příručka ČR, VFR-ENR-2 (pravidla VFR, meteo podmínky)', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_2_en.html' };
const VFR_ENR5 = { t: 'VFR Příručka ČR, VFR-ENR-5 (letový plán)', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_5_en.html' };
const VFR_GEN7 = { t: 'VFR Příručka ČR, VFR-GEN-7 (meteorologie)', url: 'https://aim.rlp.cz/vfrmanual/actual/gen_7_en.html' };
const VFR_GEN8 = { t: 'VFR Příručka ČR, VFR-GEN-8 (NOTAM, PIB)', url: 'https://aim.rlp.cz/vfrmanual/actual/gen_8_en.html' };

export const LESSON_GROUPS = [
  { id: 'zem', title: 'Na zemi' },
  { id: 'okruh', title: 'Okruh krok za krokem' },
  { id: 'pristani', title: 'Přistání' },
  { id: 'manevry', title: 'Manévry a ovládání' },
  { id: 'trat', title: 'Navigace a trať' },
  { id: 'zkouska', title: 'Instruktor a přezkoušení' },
];

export const LESSONS = [
  // ───────────────────────── NA ZEMI ─────────────────────────
  { id: 'priprava-cr', group: 'zem', icon: '🗂', title: 'Předletová příprava v ČR: počasí, NOTAM, prostory, letový plán', mins: 10, src: [VFR_ENR2, VFR_GEN7, VFR_GEN8, VFR_ENR1, VFR_ENR5],
    blocks: [
      { p: 'Pravidlo z VFR Příručky (VFR-ENR-2.1.1): **před letem se velitel musí seznámit se všemi dostupnými informacemi** pro zamýšlený let. Pro let mimo okolí letiště to znamená aktuální zprávy a předpovědi počasí, palivo a **náhradní plán, když let nepůjde dokončit**. Po pauze je dobrá příprava polovina klidu v kabině.' },
      { h: 'Kde to najdeš (oficiálně)', list: [
        '**ibs.rlp.cz** – IBS ŘLP: self-briefing (meteo, NOTAM/PIB) a podání letového plánu (AIP ENR 1.10).',
        '**meteo.rlp.cz** a web ČHMÚ – zprávy, předpovědi, výstrahy, mapy významného počasí, větru, teploty, námrazy, radar a družice (VFR-GEN-7.1.2).',
        '**VOLMET 125,525 MHz** – METAR/SPECI a SIGMET pro FIR Praha i za letu (VFR-GEN-7.1.3).',
        '**aup.rlp.cz** – AUP/UUP: plánovaná aktivace prostorů (VFR-ENR-1.2.1).',
        '**FIC Praha** – aktuální stav aktivace TSA/TRA/R spravovaných AMC (VFR-ENR-1.2.2), i za letu na frekvenci informace.'] },
      { h: '1. Počasí – co přesně číst', list: [
        '**Celková situace**: fronty, tlakové útvary – co se bude dít během dne, ne jen teď.',
        '**METAR/TAF** letišť na trati a kolem (LKKV, LKPR, LKVO…) – trend dohlednosti a základny, nárazy.',
        '**Vítr ve výšce** letu – dráhový čas, palivo, boční složka na přistání.',
        '**Výstrahy (SIGMET/AIRMET)**, bouřky, námraza, nízká oblačnost, mlhy.',
        '**Porovnej s osobními minimy** – ne s legálními. Legální minima jsou spodní hranice, ne cíl.'] },
      { h: 'VMC minima v ČR (VFR-ENR-1.1.1)', num: [
        ['Prostor C, D, E pod FL100', '5 km, 1500 m vodorovně, 1000 ft svisle od oblaků'],
        ['Prostor G nad 3000 ft AMSL', '5 km, 1500 m vodorovně, 1000 ft svisle'],
        ['Prostor G do 3000 ft AMSL', '1500 m, bez oblaků, země na dohled, rychlost max. 140 KIAS (VFR-ENR-2.2.1.2)'],
        ['Vzlet/přistání v CTR bez zvláštního povolení', 'základna ≥ 1500 ft, dohlednost u země ≥ 5 km (VFR-ENR-2.2.1.3)'],
        ['Zvláštní let VFR v CTR', 'jen ve dne, bez oblaků, země na dohled, ≥ 1500 m, ≤ 140 KIAS; ATC nepovolí pod 600 ft / 1500 m'],
        ['Nad oblaky (bez IFR)', 'max. 4/8 oblačnosti, stálá navigace podle země (VFR-ENR-2.2.1.5)']] },
      { tip: 'Pozor na past: legálních „1500 m bez oblaků“ v prostoru G je pro pilota po pauze **úplně nevhodné**. Nastav si v Go / No-go vlastní minima (třeba 3000 ft a 8 km) a drž se jich.' },
      { link: ['#/minima', '🚦 Go / No-go: osobní minima, IMSAFE, PAVE'] },
      { h: '2. NOTAM a PIB', list: [
        'V ČR série **A/X** (LKPR, LKTB, LKKV, LKMT a tratě ATS) a **B/Y** (ostatní letiště a zbytek). X a Y jsou česky (VFR-GEN-8.1.3.2).',
        'Vyžádej si **PIB po trati** a **PIB letiště** odletu, cíle a náhradních.',
        '**Na VFR letištích se na vydání NOTAM nedá spolehnout** – stav dráhy, akce, uzavření ověř přímo u provozovatele (telefon, web aeroklubu).',
        'Hledej: uzavřené dráhy, nefunkční frekvence, dočasně vyhrazené prostory, letecké dny, výsadky, jeřáby, omezení pro drony v okolí.'] },
      { h: '3. Prostory – AUP/UUP a TSA/TRA', list: [
        '**AUP** vychází před 1400 UTC na dalších 24 h (0600–0600 UTC). Změny přináší **UUP** nejméně 1 h předem (VFR-ENR-1.2.1).',
        'Informace o aktivaci TSA/TRA od stanoviště ATS **platí jen 15 minut** – pak se zeptej znovu, nebo prostor ber jako aktivní (VFR-ENR-1.1.2.5).',
        'Vstup do aktivní **TSA** je zakázán. Do aktivní **TRA** jen výjimečně s povolením.',
        '**TRA GA** (např. kolem letišť v CTR/TMA) se po aktivaci mění na prostor G. Na hranici do CTR/TMA ale zase potřebuješ povolení.',
        'Na trati z LKLN do Varů si ověř CTR a TMA Karlovy Vary a prostory na mapě ICAO 1:500 000 a v ENR 5.'] },
      { h: '4. Letový plán – kdy ano, kdy ne (VFR-ENR-5.1.1)', list: [
        '**Bez letového plánu**: vnitrostátní let (i v Schengenu) v prostorech G a E bez požadavku na pohotovostní službu, **i do/z CTR/TMA třídy D** (tedy i LKLN → LKKV).',
        '**S letovým plánem**: kde to vyžaduje dohoda nebo AIP sousedního státu (konzultuj AIP), lety na vojenská letiště (LKCV, LKKB, LKNA, LKPD), noční VFR na trati.',
        'Doporučení ŘLP: plán podej i tam, kde není povinný – **zajistí ti pohotovostní službu**. „V případě nehody může FPL rozhodnout, zda zraněný pilot přežije.“',
        'Plán podáváš přes **ARO Praha / IBS**. Let s plánem hlásí odlet (VFR-ENR-2.3), po přistání plán **ukonči** – jinak se spustí pátrání.'] },
      { h: '5. Letadlo, hmotnost, palivo, dokumenty', list: [
        '**Hmotnost a vyvážení**: B23 MTOW 750 kg (bez nákladu v křídlech max. 660 kg), PS-28 600 kg – spočítej s posádkou, palivem, zavazadly.',
        '**Výkony**: délka vzletu a přistání podle teploty, výšky a povrchu (mokrá tráva prodlužuje).',
        '**Palivo** (Part-NCO): na trať do cíle + 30 min ve dne; lokální let + 10 min. Osobně si nastav víc (např. 45 min).',
        '**Dokumenty letadla**: OP, osvědčení letové způsobilosti a ARC, pojištění, povolení stanice, letová příručka, deník.',
        '**Tvoje**: průkaz, zdravotní osvědčení, platná kvalifikace (SEP), průkaz totožnosti, jazyková způsobilost pro rádio.'] },
      { h: '6. Plán B a briefing sám se sebou', list: [
        'Náhradní letiště po trati (např. LKKV ↔ LKLN, LKCB Cheb, LKMR Mariánské Lázně – vždy ověř, zda jsou v provozu).',
        '„Bod obratu“: kde se vracím, když základna klesne pod osobní minima.',
        'Odletový briefing nahlas: dráha, vítr, rychlosti, co udělám při poruše motoru (pod 500 ft rovně, nad – podle plánu).'] },
      { link: ['#/priprava', '🧾 Krokový checklist předletové přípravy'] },
      { err: ['Podívat se jen na METAR odletového letiště „teď je hezky“.', 'Neověřit aktivitu prostorů po trati (AUP, FIC).', 'Spolehnout se na NOTAM u malého VFR letiště.', 'Zapomenout ukončit letový plán.', 'Spočítat palivo „na doletění“ bez rezervy.'] },
    ],
    quiz: [
      { id: 'l-ppc-1', q: 'Letíš LKLN → LKKV (vnitrostátně, G/E, do CTR třídy D). Musíš podat letový plán?', opts: ['Ne, není povinný – ale doporučuje se kvůli pohotovostní službě', 'Ano, vždy do CTR', 'Ano, nejméně 60 min předem', 'Jen v angličtině'], a: 0, ex: 'VFR-ENR-5.1.1: výjimka pro vnitrostátní lety v G a E do/z CTR/TMA třídy D.', src: VFR_ENR5 },
      { id: 'l-ppc-2', q: 'FIC ti v 10:00 řekl, že TSA na trati není aktivní. V 10:20 k ní doletíš. Co platí?', opts: ['Informace platí 15 min – zeptej se znovu, nebo ji ber jako aktivní', 'Platí celý den', 'Platí do UUP', 'Platí do přistání'], a: 0, ex: 'VFR-ENR-1.1.2.5.', src: VFR_ENR1 },
      { id: 'l-ppc-3', q: 'Kde najdeš plánovanou aktivaci prostorů na zítřek?', opts: ['AUP na aup.rlp.cz (vychází před 1400 UTC)', 'Jen v METAR', 'V AFM', 'Na VOLMET'], a: 0, ex: 'VFR-ENR-1.2.1.', src: VFR_ENR1 },
      { id: 'l-ppc-4', q: 'Na VFR letišti cíle není žádný NOTAM. Znamená to, že je dráha v pořádku?', opts: ['Ne – vydání NOTAM pro VFR letiště není zaručeno, ověř u provozovatele', 'Ano', 'Ano, pokud je METAR', 'Ano, NOTAM je povinný'], a: 0, ex: 'VFR-GEN-8.1.3.2.', src: VFR_GEN8 },
      { id: 'l-ppc-5', q: 'Jaká frekvence dává METAR/SPECI a SIGMET pro FIR Praha za letu?', opts: ['VOLMET 125,525 MHz', '121,500', '126,100', '118,100'], a: 0, ex: 'VFR-GEN-7.1.3.', src: VFR_GEN7 },
      { id: 'l-ppc-6', q: 'Hlášená základna na LKKV 1200 ft, dohlednost 8 km. Můžeš přistát jako normální VFR bez dalšího?', opts: ['Ne – v CTR je potřeba základna ≥ 1500 ft a dohlednost ≥ 5 km, jinak jen zvláštní VFR s povolením', 'Ano', 'Ano, když vidím dráhu', 'Jen s letovým plánem'], a: 0, ex: 'VFR-ENR-2.2.1.3.', src: VFR_ENR2 },
    ] },

  { id: 'pojizdeni', group: 'zem', icon: '🛞', title: 'Pojíždění a kormidla ve větru', mins: 6, src: [AFH, SRC_B23],
    blocks: [
      { p: 'Pojíždění je první chvíle, kdy instruktor vidí, jestli letadlo „vedeš“. Pomalu, plynule a s rukama na správném místě.' },
      { h: 'Rychlost', list: ['Rychlost chůze až rychlé chůze. Na stojánce a kolem hangárů krokem.', 'Plyn ubírej dřív než brzdíš. Brzdy jen krátce a souměrně – ne pojíždět s nohou na brzdě.', 'Brzdy vyzkoušej hned po rozjetí (krátce přibrzdit), dokud jedeš pomalu.'] },
      { h: 'Kormidla ve větru', p: 'Pravidlo pro příďový podvozek (FAA AFH): **„Do větru čelem – výškovka neutrál/přitažená, křidélko do větru. Vítr zezadu – výškovka potlačená, křidélko od větru.“** Pomůcka: **„Dive away from the wind“** – když fouká zezadu, „uteč střemhlav“ od větru.' },
      { widget: 'taxi-wind' },
      { h: 'Co říká AFM B23 (4.4.5)', list: ['Dokud olej nemá 50 °C, drž otáčky pod 2500. Nejlepší chlazení na zemi je při 2300–2500 ot.', 'Při větru nad 20 kt (10 m/s) pojížděj zvlášť opatrně; knipl drž neutrálně nebo vychýlený proti bočnímu větru.', 'Za pojíždění zkontroluj řízení příďového kola, brzdy a údaje polohy a kurzu na PFD/MFD.'] },
      { tip: 'Než se rozjedeš: „Vrtule volná, kolem letadla nikdo, brzdy“. Pojíždění na stojánce si nahlas komentuj – instruktor slyší, že myslíš dopředu.' },
      { err: ['Pojíždění moc rychle a pak brzdění „na zub“.', 'Ruka mimo knipl – v nárazu větru se zvedne křídlo.', 'Zatáčení brzdami místo řízení příďovým kolem (opotřebení, smyk).', 'Na vyčkávacím místě letadlo napříč nebo zády k větru při zkoušce motoru.'] },
    ],
    quiz: [
      { id: 'l-poj-1', q: 'Vítr fouká zleva zezadu. Jak držíš knipl?', opts: ['Potlačený a vpravo (křidélko od větru)', 'Přitažený a vlevo', 'Neutrál', 'Potlačený a vlevo'], a: 0, ex: 'Vítr zezadu: výškovka dolů (potlačit), křidélko od větru – levé křidélko nahoru, tedy knipl vpravo. „Dive away from the wind.“' },
      { id: 'l-poj-2', q: 'Vítr zprava zepředu. Knipl?', opts: ['Vpravo (do větru), výškovka neutrál/mírně přitažená', 'Vlevo a potlačit', 'Potlačit', 'Vpravo a potlačit'], a: 0, ex: 'Vítr zepředu: křidélko do větru (pravé křidélko nahoru, knipl doprava), výškovka neutrál nebo přitažená.' },
      { id: 'l-poj-3', q: 'Kdy první zkouška brzd?', opts: ['Hned po rozjetí, pomalu', 'Na vyčkávacím místě', 'Až před dráhou', 'Nikdy, jsou zkontrolované'], a: 0, ex: 'Brzdy zkus hned po rozjetí, kdy máš ještě prostor a malou rychlost.' },
    ] },

  { id: 'motorovka', group: 'zem', icon: '🔧', title: 'Motorová zkouška a příprava kabiny bez stresu', mins: 6, src: [SRC_B23],
    blocks: [
      { p: 'Motorová zkouška je místo, kde se hodně lidí po pauze zasekne. Nespěchej – stojíš na zemi, nikdo tě nehoní. Na RADIO letišti počkej, až budeš hotov, na řízeném letišti klidně řekni „OKABC, potřebuji ještě dvě minuty“.' },
      { h: 'Postup B23 (AFM 4.4.6) – co a proč', list: [
        '**Postavit proti větru**, ne na štěrk (vrtule).',
        '**Olej min. 50 °C** – jinak počkej a zahřívej.',
        '**Páka vrtule plně vpřed**, **čerpadlo OFF**, **parkovací brzda**.',
        '**Plyn 4000 ot.** – jen po dobu zkoušky (EGT).',
        '**Zapalování L, BOTH, R, BOTH**: pokles max. **300 ot.**, rozdíl max. **115 ot.** Mezi okruhy vždy zpátky na BOTH a nech otáčky ustálit.',
        '**Ohřev karburátoru**: pokles min. **150 ot.**, po vypnutí zpět na 4000.',
        '**Vrtule**: protočit min. 4× celým rozsahem, pokles min. 200 ot. (s teplým motorem lze vynechat).',
        '**Plný výkon**: rychlá akcelerace, min. **5500 ot.**, parametry v zelené → volnoběh.',
        '**Čerpadlo ON**, tlak paliva; **nádrž LEVÁ**.'] },
      { h: 'Příprava kabiny – pomůcka', p: 'Mnoho škol používá zkratku typu **„CIGAR TIP“** nebo vlastní flow (Controls, Instruments, Gas, Attitude/trim, Run-up, Takeoff briefing, Interior, Passenger). Pro B23 ale vždy platí checklist z AFM a školy – pomůcka je jen pojistka.' },
      { tip: 'Při zkoušce zapalování koukej na otáčkoměr, ne na vrtuli. Čti si čísla nahlas: „Levé 4000 na 3860, minus 140. Obě. Pravé minus 120. Rozdíl 20, v pořádku.“' },
      { err: ['Zkouška zapalování bez návratu na BOTH mezi L a R.', 'Zapomenutý ohřev karburátoru zapnutý na vzletu (ztráta výkonu).', 'Neutažený nebo nezamčený překryt (B23 checklist: ZAVŘEN A ZAMČEN).', 'Nevyjmutá pojistka záchranného padáku.'] },
      { widget: 'magcheck' },
    ],
    quiz: [
      { id: 'l-mot-1', q: 'L pokles 180, R pokles 260. Jdeš letět?', opts: ['Ano: oba ≤ 300, rozdíl 80 ≤ 115', 'Ne, R pokles je moc velký', 'Ne, rozdíl je moc velký', 'Jen s instruktorem'], a: 0, ex: 'AFM B23: pokles max. 300 ot., rozdíl max. 115 ot.' },
      { id: 'l-mot-2', q: 'Při zkoušce zapalování otáčky vůbec neklesnou. Co to znamená?', opts: ['Podezření na vadné uzemnění okruhu (živé zapalování) – nelétat, technik', 'Výborný motor', 'Málo paliva', 'Studený olej'], a: 0, ex: 'Žádný pokles při přepnutí na jeden okruh naznačuje, že se okruh nevypíná (P-lead). Vrtule pak může „chytit“ i s vypnutým zapalováním – nebezpečné na zemi (FAA PHAK).' },
      { id: 'l-mot-3', q: 'Na kterou nádrž vzlétáš v B23?', opts: ['Levou', 'Pravou', 'Plnější', 'Je to jedno'], a: 0, ex: 'Zpětné palivo z motoru se vrací jen do levé nádrže (AFM 7.10) – start a vzlet na levé.' },
    ] },

  // ───────────────────────── OKRUH ─────────────────────────
  { id: 'okruh-prehled', group: 'okruh', icon: '⟲', title: 'Okruh LKLN: mapa, výšky, body', mins: 7, src: [LKLN, AFH],
    blocks: [
      { p: 'Okruh je základ všeho. Když máš okruh „v těle“, zbyde ti hlava na rádio, provoz a vítr. Na LKLN jsou **obě dráhy levé okruhy ve 2200 ft AMSL** (letiště 1188 ft → ~1000 ft nad zemí).' },
      { widget: 'circuit-map' },
      { h: 'Úseky a co se kde děje', list: [
        '**Vzlet a stoupání po vzletu** (upwind): Vy 74, klapky zatáhnout při 74 / nad 150 ft, na ose dráhy.',
        '**1. zatáčka** do polohy boční (crosswind): obvykle ne dřív než ~500 ft nad zemí a za koncem dráhy (dle školy).',
        '**Boční**: dostoupat na 2200 ft, ohlédnout se po provozu.',
        '**2. zatáčka** do polohy **po větru**: vyrovnat ve 2200 ft, výkon na cestovní, rychlost.',
        '**Po větru**: hlášení, checklist před přistáním, odstup od dráhy kontroluj (dráha „na konci křídla“ / ve třetině křídla – dle typu).',
        '**3. zatáčka** do polohy **před poslední zatáčkou** (base): když je práh dráhy ~45° za tebou.',
        '**Před poslední zatáčkou**: ubrat, klesání, klapky.',
        '**4. zatáčka** na **finále**: v ~500 ft nad zemí nebo výš, max. náklon 30°, nepřetáčet osu.',
        '**Finále**: klapky 25°, **60 KIAS**, stabilizace, rozhodnutí „přistávám / průlet“.'] },
      { h: 'Omezení hluku LKLN', p: 'Pod 2200 ft AMSL nepřelétávat obce Dobřany, Vodní Újezd, Chotěšov, Zbůch, Líně, Sulkov a Lhota (VFR Příručka LKLN 1.4). Okruh tedy plánuj tak, aby je míjel.' },
      { tip: 'Opěrné body na zemi si najdi při prvním okruhu s instruktorem (vesnice, silnice, les). Na LKLN se vyplatí znát, nad čím otáčíš z polohy po větru – pak máš okruh stále stejně velký a přiblížení stejné.' },
      { h: 'Okruh v číslech (B23)', num: [['Výška okruhu LKLN', '2200 ft AMSL (~1000 ft AGL)'], ['Stoupání Vy', '74 KIAS (AFM), ~690 ft/min'], ['Klapky po vzletu', 'zatáhnout při 74 KIAS, ne níž než 150 ft'], ['Finále', 'klapky 25°, 60 KIAS (AFM 4.4.12)'], ['Výkon na finále', 'asi 7″ Hg, otáčky > 2600 (AFM)'], ['Průlet', 'plný plyn, 65 KIAS, klapky 10° (AFM 4.4.13)']] },
      { err: ['Moc velký okruh („cestovní let kolem letiště“).', 'Moc blízko na po větru → strmé, rychlé finále.', 'Pozdní 3. zatáčka → dlouhé ploché finále s velkým výkonem.', 'Přetočení osy na finále a „S-ka“ – zvlášť s větrem do zad v poslední zatáčce.'] },
    ],
    quiz: [
      { id: 'l-okp-1', q: 'Jaký okruh a výška na LKLN?', opts: ['Obě dráhy levý, 2200 ft AMSL', 'RWY 24 levý, RWY 06 pravý, 2000 ft', 'Pravý, 1000 ft AMSL', 'Levý, 3000 ft'], a: 0, ex: 'VFR Příručka LKLN.', src: LKLN },
      { id: 'l-okp-2', q: 'Kdy točíš z polohy po větru do polohy před poslední zatáčkou?', opts: ['Když je práh dráhy zhruba 45° za tebou', 'Hned na úrovni prahu', 'Až 3 NM za letištěm', 'Až po checklistu, kdykoli'], a: 0, ex: 'Běžné vodítko (FAA AFH): práh ~45° za křídlem. Ve větru do zad na finále točíš dřív, s větrem proti později.', src: AFH },
      { id: 'l-okp-3', q: 'V poslední zatáčce se blížíš k ose rychle a hrozí přetočení. Co NEDĚLAT?', opts: ['Zvětšit náklon nad 30° a dotáhnout to', 'Přetočit osu a vrátit se mírnou zatáčkou', 'Průlet', 'Nechat letět rovně a srovnat se'], a: 0, ex: 'Strmá zatáčka nízko a pomalu + přitažení = riziko pádu v zatáčce (base-to-final stall-spin). Raději přetočit nebo průlet (FAA AFH).', src: AFH },
    ] },

  { id: 'okruh-vzlet', group: 'okruh', icon: '🛫', title: 'Vzlet a prvních 60 sekund', mins: 8, src: [SRC_B23, AFH],
    blocks: [
      { p: 'Prvních 60 sekund po vzletu je nejvytíženější a nejkritičtější fáze. Proto se všechno důležité rozhoduje **na zemi** (vzletový briefing) a ve vzduchu jen vykonáváš.' },
      { h: 'Vzletový briefing (příklad, nahlas – výšky domluv se školou)', say: 'Vzlet z dráhy 24. Rozjezd: rychloměr žije, motor v zelené, jinak přerušuji. Do 150 ft porucha: přistávám přímo před sebe. Nad 150 ft: plocha s malou odchylkou, 67 uzlů. Nad 1000 ft: zvážím návrat. Po vzletu levá zatáčka po větru ve 2200.' },
      { h: 'Rozjezd', list: ['Plyn plynule na plný (ne rychle – motor, směr).', 'Nohama drž osu – vrtule má sklon táhnout letadlo do strany, hlavně při zvedání příďového kola.', 'Kontrola: **„rychloměr žije“**, otáčky, tlak oleje.', 'B23: klapky **10°** (příprava kabiny AFM 4.4.6), příďové kolo ve **40**, odpoutání **50**, počáteční stoupání **64 KIAS** (AFM 4.4.7).'] },
      { h: 'Po odpoutání – co přesně dělat', list: ['**Poloha** – nos na horizont do stoupací polohy, ne podle rychloměru „škubáním“.', '**Rychlost** – 64, pak zrychlit na **Vy 74**.', '**Klapky** zatáhnout při 74, ne níž než 150 ft.', '**Vyvážit** – po každé změně klapek a výkonu se síla v kniplu změní; vyvaž, ať knipl nedrží tvoje ruka.', '**Čerpadlo** ON do vyrovnání, pak OFF (AFM doporučuje po vyrovnání).', '**Kontrola motoru** v 500 ft: teploty, tlaky.'] },
      { h: 'Boční vítr při vzletu', p: 'Křidélka **plně do větru** na začátku rozjezdu, s rostoucí rychlostí je postupně povoluj. Po odpoutání vyrovnej snos (kurz do větru, tzv. „krab“). B23 má demonstrovaný boční vítr **15 kt** – to není zákonný limit, ale vodítko.' },
      { widget: 'xwind' },
      { tip: 'Po vzletu se nesnaž hned točit nebo mluvit. Nejdřív: poloha – rychlost – klapky – vyvážení. Rádio až když letadlo letí samo. **Aviate – Navigate – Communicate.**' },
      { err: ['Rychloměr nezkontrolovaný v rozjezdu (zalepené pitot).', 'Příliš strmé stoupání pod Vy – vyšší teploty motoru a riziko pádu při poruše.', 'Zatahování klapek moc brzy a nízko → propad.', 'Zapomenutý ohřev karburátoru – AFM: na vzletu VYPNUT.'] },
    ],
    quiz: [
      { id: 'l-vzl-1', q: 'B23: odpoutání a počáteční stoupání?', opts: ['50 a 64 KIAS', '40 a 74', '55 a 60', '60 a 80'], a: 0, ex: 'AFM 4.4.7: příďové kolo 40, odpoutání 50, počáteční stoupání 64.' },
      { id: 'l-vzl-2', q: 'V rozjezdu rychloměr ukazuje 0 i při 30 kt (podle pocitu). Co uděláš?', opts: ['Přerušit vzlet', 'Pokračovat podle GPS', 'Vzlétnout a zjistit to ve vzduchu', 'Zvednout příď a uvidíme'], a: 0, ex: '„Rychloměr žije“ je jedno z hlavních kritérií pro pokračování vzletu. Bez rychlosti nemáš jak létat okruh bezpečně.' },
      { id: 'l-vzl-3', q: 'Boční vítr zleva při vzletu. Křidélka na začátku rozjezdu?', opts: ['Plně vlevo (do větru), postupně povolovat', 'Plně vpravo', 'Neutrál', 'Až po odpoutání'], a: 0, ex: 'FAA AFH: na začátku plná výchylka do větru, s rostoucí rychlostí méně.' },
      { id: 'l-vzl-4', q: 'Jaký je demonstrovaný boční vítr B23?', opts: ['15 kt', '25 kt', '10 kt', '20 kt'], a: 0, ex: 'AFM 5.3.6.' },
    ] },

  { id: 'okruh-povetru', group: 'okruh', icon: '➡', title: 'Poloha po větru: hlášení, checklist, odstup', mins: 6, src: [SRC_B23, AFH, VFRM],
    blocks: [
      { p: 'Po větru je „kancelář“ okruhu: máš chvíli čas, ale je toho hodně. Rozdělit si to do pevného pořadí je tajemství klidu.' },
      { h: 'Pořadí, které funguje (orientačně, domluv s instruktorem)', list: ['1. **Vyrovnat** ve 2200 ft, výkon nastavit, **vyvážit**.', '2. **Odstup** od dráhy zkontrolovat a opravit.', '3. **Hlášení**: „LÍNĚ RADIO OKABC, POLOHA PO VĚTRU DRÁHY 24“ (+ úmysl: plné přistání / letmé).', '4. **Checklist před přistáním** (AFM 4.4.12): pásy, kabina, AP odpojen, plyn dle potřeby, **čerpadlo ON**, **světlo ON**, **ohřev karburátoru** při OAT < 10 °C nebo dle potřeby.', '5. **Provoz** – kde je ten, kdo je přede mnou? Kde budu točit?'] },
      { h: 'Rychlost a výkon', p: 'AFM pro okruh konkrétní výkon neuvádí. Po větru se obvykle letí sníženou cestovní rychlostí, aby zbyl čas. Konkrétní otáčky/plnicí tlak si domluv s instruktorem a pak je dodržuj **vždy stejně** – stejný okruh = stejné přiblížení.' },
      { say: 'LÍNĚ RADIO OKABC, POLOHA PO VĚTRU DRÁHY 24, PLNÉ PŘISTÁNÍ' },
      { tip: 'Kdo létá po pauze, nejčastěji nestíhá po větru. Řešení: jedna věc v jednu chvíli a nebát se prodloužit polohu po větru – na RADIO letišti to stačí ohlásit.' },
      { err: ['Checklist až v poslední zatáčce.', 'Zapomenuté čerpadlo ON.', 'Ohřev karburátoru zapnutý až na krátkém finále.', 'Nesledování provozu – „přistávám za tím, koho nevidím“.'] },
    ],
    quiz: [
      { id: 'l-pov-1', q: 'Kdy podle AFM B23 zapnout ohřev karburátoru před přistáním?', opts: ['Při OAT pod 10 °C nebo dle potřeby', 'Vždy', 'Nikdy', 'Jen v zimě nad 0 °C'], a: 0, ex: 'AFM 4.4.12: Carburettor heat ON at <10 °C OAT or as required. V teplém vzduchu ne – zbytečně zatěžuje motor.' },
      { id: 'l-pov-2', q: 'Co z toho NENÍ v checklistu B23 před přistáním?', opts: ['Záchranný padák zajistit', 'Autopilot odpojit', 'Palivové čerpadlo ON', 'Přistávací světlo ON'], a: 0, ex: 'AFM 4.4.12: pásy, kabina, AP odpojit, plyn, čerpadlo ON, světlo ON, ohřev karburátoru; na finále klapky 25°, 60 KIAS, vyvážení, vrtule MAX, plyn ~7″.' },
    ] },

  { id: 'okruh-base', group: 'okruh', icon: '↩', title: 'Před poslední zatáčkou a finále: energie pod kontrolou', mins: 8, src: [SRC_B23, AFH],
    blocks: [
      { p: '**Poloha (nos) řídí rychlost, výkon řídí sestup** – tak to učí FAA pro přiblížení. Když jsi pomalý: potlač. Když jsi nízko: přidej výkon. Obojí najednou se pak doladí.' },
      { widget: 'energy' },
      { h: 'Před poslední zatáčkou', list: ['Ubrat výkon, začít klesat.', 'Klapky postupně (B23: plné přistávací klapky **25°** se dávají na finále, AFM).', 'Odhadni: jsem vysoko/nízko? Podle toho buď dřív, nebo později točit na finále.'] },
      { h: 'Finále (AFM B23 4.4.12)', num: [['Klapky', '25°'], ['Rychlost', '60 KIAS'], ['Vrtule', 'MAX (plně vpřed)'], ['Plyn', 'asi 7″ Hg, otáčky > 2600'], ['Nárazy', '+ polovina gust factoru (FAA AFH)']] },
      { h: 'Stabilizované přiblížení – „brána“', p: 'Nejpozději ve **300 ft nad zemí** (doporučení řady škol; FAA uvádí kritéria stabilizace) musí být: na ose, na sestupu, přistávací konfigurace, rychlost **−5 / +10 kt**, rozumné klesání. Pokud ne: **průlet**. Bez debaty, bez studu.' },
      { widget: 'sight-picture' },
      { tip: 'Zaměřovací bod (aiming point) na dráze: když se v okně posouvá **nahoru**, nedoletíš (jsi nízko). Když **dolů** (mizí pod nos), přeletíš (jsi vysoko). Když stojí – letíš na něj.' },
      { err: ['Honění rychlosti plynem a sestupu výškovkou současně bez plánu.', 'Pozdní klapky → vysoko a rychle.', 'Nízké a ploché přiblížení „na výkon“ – při poruše nedoletíš.', 'Sledování rychloměru místo okna na krátkém finále.'] },
    ],
    quiz: [
      { id: 'l-fin-1', q: 'Na finále: rychlost 60 správně, ale zaměřovací bod se v okně posouvá nahoru. Co uděláš?', opts: ['Přidám výkon (jsem nízko), nos podrží rychlost', 'Přitáhnu', 'Uberu výkon', 'Vysunu klapky'], a: 0, ex: 'Bod jde nahoru = nedoletím = jsem nízko. Výkon přidat; přitažením bez výkonu jen ztratíš rychlost.' },
      { id: 'l-fin-2', q: 'Jsi vysoko a rychle ve 600 ft. Co pomůže nejdřív?', opts: ['Výkon na volnoběh, klapky (pod VFE), nos udrží rychlost; když to ve 300 ft nesedí – průlet', 'Potlačit', 'Strmá zatáčka', 'Přistát dlouze'], a: 0, ex: 'Ubrat výkon a zvýšit odpor klapkami. Potlačení jen zvýší rychlost.' },
      { id: 'l-fin-3', q: 'Vítr 15 kt, nárazy 25 kt. Rychlost na finále B23?', opts: ['60 + 5 = 65 KIAS', '60', '85', '75'], a: 0, ex: 'Gust factor 10 kt, přidej polovinu = 5 kt.' },
      { id: 'l-fin-4', q: 'Kdy na B23 dáváš klapky 25°?', opts: ['Na finále (AFM: In final approach – flaps 25°)', 'Po větru', 'Na začátku rozjezdu', 'Až po dosednutí'], a: 0, ex: 'AFM 4.4.12.' },
    ] },

  { id: 'prilet-odlet', group: 'okruh', icon: '🛬', title: 'Přílet do okruhu a odlet z LKLN', mins: 7, src: [LKLN, AFH, VFRM],
    blocks: [
      { p: 'Na neřízeném letišti nikdo neřídí, kdo kdy přistane. Bezpečnost stojí na tom, že **všichni dělají okruh stejně a hlásí se**. Proto přílet do okruhu musí být předvídatelný.' },
      { h: 'Před ATZ (asi 5–10 min předem)', list: ['Poslechni si frekvenci **Líně RADIO 129,005** – kdo je v okruhu, jaká dráha.', 'Nastav QNH, zkontroluj palivo (nádrž), světla, výšku.', 'První volání před vstupem do ATZ: **stanice, volací znak, typ, poloha, výška, úmysl**.', 'Naplánuj, odkud se připojíš do okruhu podle dráhy v používání.'] },
      { say: 'LÍNĚ RADIO, OKABC, BRISTELL B23, MINUL DOBŘANY, 3000 STOP, VSTUPUJI DO ATZ, POKRAČUJI DO POLOHY PO VĚTRU LEVÉHO OKRUHU DRÁHY 24, PLNÉ PŘISTÁNÍ' },
      { h: 'Připojení do okruhu', list: ['Nejčastěji do polohy **po větru**, plynule (např. pod úhlem ~45° k poloze po větru) a **už ve výšce okruhu 2200 ft**.', 'Nesestupuj do okruhu shora na hlavu jiného letadla a nepřilétávej rovnou na dlouhé finále, pokud to místní postupy nedovolují.', 'Přesný postup připojení není v příručce LKLN popsán – zeptej se instruktora na místní zvyklosti (body, směr).', 'Pozor na **seskoky padákem** na LKLN – poslouchej hlášení o výsadku.'] },
      { h: 'Odlet z okruhu', list: ['Hlásit zahájení pojíždění a úmysl (kam letíš).', 'Po vzletu pokračuj v okruhu nebo z něj vyleť podle domluvy/místních zvyklostí; nezatáčej nízko proti provozu v okruhu.', 'Ohlas opuštění okruhu a směr: „OKABC OPOUŠTÍM OKRUH SMĚREM …“.', 'Mimo ATZ přejdi na FIS (PRAHA INFORMATION), pokud ho chceš.'] },
      { tip: 'Kdo se do okruhu připojuje „stejně jako ostatní“, je nejlépe vidět. Kdo vymýšlí zkratky, je nejméně čitelný – i pro ty, kdo nemají rádio.' },
      { err: ['Vstup do ATZ bez poslechu frekvence.', 'Klesání do okruhu přímo nad letištěm bez rozhledu.', 'Hlášení bez polohy a výšky.', 'Zapomenuté QNH Líně po letu s jiným nastavením.'] },
    ],
    quiz: [
      { id: 'l-pri-1', q: 'Co musí obsahovat první volání Líně RADIO před vstupem do ATZ?', opts: ['Stanici, volací znak, typ, polohu, výšku, úmysl', 'Jen volací znak', 'Volací znak a „přistávám“', 'Žádost o povolení k přistání'], a: 0, ex: 'RADIO povolení nedává, ale potřebuje vědět, kde jsi, aby tě ostatní našli.' },
      { id: 'l-pri-2', q: 'V jaké výšce se připojíš do okruhu na LKLN?', opts: ['Ve výšce okruhu 2200 ft AMSL', 'Ve 3000 ft a pak klesnu na finále', 'V 1000 ft AMSL', 'Libovolně'], a: 0, ex: 'Výška okruhu LKLN je 2200 ft AMSL (VFR Příručka).', src: LKLN },
      { id: 'l-pri-3', q: 'Délka a šířka RWY 06/24 na LKLN?', opts: ['1450 × 60 m', '900 × 30 m', '2000 × 45 m', '1200 × 20 m'], a: 0, ex: 'VFR Příručka LKLN.', src: LKLN },
    ] },

  // ───────────────────────── PŘISTÁNÍ ─────────────────────────
  { id: 'podrovnani', group: 'pristani', icon: '🛬', title: 'Podrovnání a dosednutí', mins: 8, src: [AFH, SRC_B23],
    blocks: [
      { p: 'Přistání je tam, kde se po pauze ztratí nejvíc jistoty. Dobrá zpráva: **dobré přistání je výsledek dobrého přiblížení**. Když je finále stabilní, přistání je „jen“ podrovnání.' },
      { h: 'Kam koukat', p: '**Na konec dráhy**, ne před nos. Periferní vidění ti řekne výšku, pohled do dálky polohu. Kdo kouká těsně před letadlo, podrovná pozdě nebo „spadne“.' },
      { h: 'Sekvence', list: ['Krátké finále: zaměřovací bod, rychlost 60.', 'Nad prahem (cca 10–20 ft, technika dle FAA AFH a instruktora): **plyn zavřít** (AFM 4.4.14: Throttle – close).', 'Podrovnání: plynule zvedat nos tak, aby letadlo letělo vodorovně těsně nad dráhou.', 'Vydržet (hold-off): dál pomalu přitahovat, jak klesá rychlost – letadlo „usedne“ samo.', 'Dosednout **na hlavní kola** (AFM), příďové kolo nechat dosednout jemně.', 'Dojezd: držet osu nohama, knipl k sobě (odlehčit příď), brzdy dle potřeby, **klapky zatáhnout** až na dojezdu/po uvolnění.'] },
      { widget: 'flare' },
      { h: 'Když to nevyjde', list: ['**Vysoké podrovnání** (letadlo „visí“ vysoko): drž polohu, trochu výkonu, nebo průlet. Nepotlačovat!', '**Balónování** (po přitažení stoupá): drž polohu, nech klesnout, případně výkon; velké balónování = průlet.', '**Odskok**: malý → výkon a znovu přistávací poloha; velký → průlet. Nikdy nepotlačovat k zemi (porpoising).', '**Plovoucí let** (moc rychle): nenutit k zemi, počkat; když dochází dráha → průlet.'] },
      { tip: 'Průlet je vždy legitimní odpověď. Rozhodnutí „průlet“ uděláš dřív, když si ho předem řekneš: „Pokud nebudu stabilní ve 300 ft nebo nedosednu v první třetině – průlet.“' },
      { err: ['Pohled těsně před nos.', 'Podrovnání moc brzy a „vyčerpání“ výšky.', 'Potlačení při odskoku.', 'Dosednutí na příďové kolo (rychlé přistání).', 'Brzdění s přitaženým kniplem v boku.'] },
    ],
    quiz: [
      { id: 'l-pod-1', q: 'Po dosednutí letadlo odskočí asi 1 m. Co uděláš?', opts: ['Udržím polohu, přidám trochu výkonu a nechám znovu dosednout; při velkém odskoku průlet', 'Potlačím k zemi', 'Prudce přitáhnu', 'Zavřu plyn a brzdím'], a: 0, ex: 'FAA AFH: potlačení vede k nárazu na příďové kolo a „porpoisingu“.' },
      { id: 'l-pod-2', q: 'Kam se díváš při podrovnání?', opts: ['Na konec dráhy / do dálky', 'Těsně před nos', 'Na rychloměr', 'Na zaměřovací bod pod sebou'], a: 0, ex: 'Pohled do dálky dává polohu, periferie výšku.' },
      { id: 'l-pod-3', q: 'B23: kdy obvykle zavřít plyn při normálním přistání?', opts: ['Kolem začátku podrovnání nad prahem', 'Na finále v 500 ft', 'Až po dosednutí', 'Nikdy'], a: 0, ex: 'AFM 4.4.14 uvádí „Throttle – close“; načasování je technika (FAA AFH). U krátkého přistání AFM 4.4.14.1: úplně zavřít před podrovnáním. Na finále je plyn ~7″.' },
    ] },

  { id: 'bocni-vitr', group: 'pristani', icon: '🌬', title: 'Přistání s bočním větrem', mins: 8, src: [AFH, SRC_B23],
    blocks: [
      { p: 'Boční vítr je druhý největší strašák. Postup je přitom jednoduchý a dá se natrénovat.' },
      { widget: 'xwind' },
      { h: 'Dvě metody (FAA AFH)', list: ['**Krab (crab)**: na finále drž kurz proti větru, letadlo letí po ose „bokem“. Těsně před dosednutím směrovkou srovnat podélnou osu s dráhou a křidélky zabránit snosu.', '**Skluz (wing-low / sideslip)**: křídlo do větru dolů (křidélka), směrovkou udržet podélnou osu rovnoběžně s dráhou. Na dosednutí kolo **na straně větru první**.'] },
      { p: 'Většina instruktorů učí kombinaci: krab na finále, skluz od krátkého finále do dosednutí. Na dojezdu **křidélka postupně plně do větru**.' },
      { h: 'Limity', p: 'B23 demonstrovaný boční vítr **15 kt** (AFM 5.3.6). Pro první lety po pauze si dej **osobní limit nižší** – třeba 8–10 kt – a zvyšuj ho s instruktorem.' },
      { tip: 'Rychlý odhad boční složky: úhel 30° → polovina větru, 45° → ~0,7×, 60° → ~0,9×. (sin 30° = 0,5; sin 45° ≈ 0,7; sin 60° ≈ 0,87).' },
      { err: ['Dosednutí v krabu (boční zatížení podvozku).', 'Povolení křidélek po dosednutí – vítr zvedne křídlo.', 'Moc velký skluz bez korekce směrovkou – letadlo zatáčí.'] },
    ],
    quiz: [
      { id: 'l-bv-1', q: 'Vítr 30° od osy, 12 kt. Boční složka?', opts: ['6 kt', '12 kt', '10 kt', '3 kt'], a: 0, ex: '12 × sin 30° = 6 kt.' },
      { id: 'l-bv-2', q: 'Vítr 60° od osy, 14 kt. Boční složka (zhruba)?', opts: ['12 kt', '7 kt', '14 kt', '4 kt'], a: 0, ex: '14 × 0,87 ≈ 12 kt.' },
      { id: 'l-bv-3', q: 'Při metodě skluzu: které kolo dosedne první?', opts: ['Hlavní kolo na straně větru', 'Příďové', 'Na straně od větru', 'Všechna najednou'], a: 0, ex: 'Křídlo do větru je níž, kolo pod ním dosedne první.' },
      { id: 'l-bv-4', q: 'Po dosednutí s bočním větrem zprava, křidélka?', opts: ['Postupně plně doprava (do větru)', 'Neutrál', 'Doleva', 'Nezáleží'], a: 0, ex: 'Jak klesá rychlost, potřebuješ víc výchylky, aby vítr nezvedl návětrné křídlo.' },
    ] },

  { id: 'prulet', group: 'pristani', icon: '↗', title: 'Průlet (go-around) – nejlepší kamarád', mins: 5, src: [SRC_B23, AFH, VFRM],
    blocks: [
      { p: 'Průlet je normální manévr, ne selhání. Instruktoři i zkoušející hodnotí, jestli ho uděláš **včas a čistě**. Kdo po pauze udělá průlet, ukazuje dobrý úsudek.' },
      { h: 'B23 (AFM 4.4.13)', list: ['**Plyn plně vpřed**', '**Ohřev karburátoru VYP**', '**Zrychlit na 65 KIAS**', '**Klapky 10°**', '**Vyvážit**', '**Klapky zatáhnout** při Vy 74 nebo ve 150 ft', 'Dál normální stoupání'] },
      { h: 'Co hlídat', list: ['S plným výkonem a vyváženým letadlem na přiblížení se nos zvedá výrazně – **drž ho tlakem na knipl** a hned vyvaž.', 'Klapky postupně, ne naráz – jinak propad.', 'Při průletu uhni mírně stranou (k straně okruhu), ať vidíš na dráhu a provoz pod sebou, pokud tak určí škola nebo ATC.'] },
      { say: 'OKABC PROVÁDÍM PRŮLET' },
      { tip: 'Natrénuj „průletové ruce“ na židli: ruka plyn vpřed – pohled ven – rychlost – klapky – vyvážit. Po 10 opakováních to jde samo.' },
    ],
    quiz: [
      { id: 'l-pru-1', q: 'Průlet B23 – pořadí prvních tří kroků?', opts: ['Plyn plně, ohřev karburátoru VYP, rychlost 65', 'Klapky 0, plyn, rychlost', 'Rádio, plyn, klapky', 'Rychlost 74, klapky 0, plyn'], a: 0, ex: 'AFM 4.4.13.' },
      { id: 'l-pru-2', q: 'Proč klapky z 25° nejdřív jen na 10°?', opts: ['Aby letadlo nepropadlo – klapky 10° dávají vztlak a přijatelný odpor', 'Kvůli rádiu', 'Kvůli palivu', 'Je to jedno'], a: 0, ex: 'Rychlé zatažení všech klapek nízko nad zemí = ztráta vztlaku a propad.' },
    ] },

  { id: 'kratka-mekka', group: 'pristani', icon: '📏', title: 'Krátká a měkká plocha', mins: 5, src: [SRC_B23, AFH],
    blocks: [
      { h: 'Krátký vzlet (AFM 4.4.8)', list: ['Celá délka dráhy, klapky 10°, brzdy držet, plný plyn, uvolnit po nárůstu otáček.', 'Odlehčit příďové kolo co nejdřív.', 'Po odpoutání v přízemním efektu zrychlit na **64 KIAS (s překážkou)** / **75 KIAS (bez překážky)**.', 'Klapky zatáhnout při 74 nebo ve 150 ft.'] },
      { h: 'Krátké přistání (AFM 4.4.14.1)', list: ['Plyn **úplně zavřít před podrovnáním**.', 'Dosednout na hlavní kola, minimální plování.', 'Po dosednutí **povolit knipl**, maximální brzdění, zatáhnout klapky.'] },
      { h: 'Měkké přistání (AFM 4.4.14.2)', list: ['Dosednout na hlavní kola; počítat s velkým třením.', 'Před dosednutím **přidat trochu výkonu**, aby výškovka zůstala účinná a příď nepadla.', 'Po dosednutí plyn na volnoběh a **postupně přitahovat**, příď držet nahoře; **nebrzdit**.'] },
      { tip: 'Tráva prodlužuje: AFM B23 dává pro vzlet z trávy ×1,14 a pro přistání na trávě ×1,18 (mokro ×1,15). Počítej s tím při plánování.' },
    ],
    quiz: [
      { id: 'l-km-1', q: 'Měkké přistání: brzdy na dojezdu?', opts: ['Nebrzdit, příď držet nahoře', 'Maximálně', 'Jen levou', 'Hned po dosednutí'], a: 0, ex: 'AFM 4.4.14.2: Avoid braking during roll out.' },
      { id: 'l-km-2', q: 'Krátké přistání: kdy zavřít plyn?', opts: ['Úplně před podrovnáním', 'Po dosednutí', 'V 500 ft', 'Nezavírat'], a: 0, ex: 'AFM 4.4.14.1.' },
    ] },

  // ───────────────────────── MANÉVRY ─────────────────────────
  { id: 'poloha-vykon', group: 'manevry', icon: '🎚', title: 'Poloha + výkon = výkonnost (pitch & power)', mins: 6, src: [AFH, SRC_B23],
    blocks: [
      { p: 'Nejdůležitější dovednost: nastavit **polohu** (nos vůči horizontu) a **výkon**, **vyvážit** a nechat letadlo letět. Neletět podle ručiček, ale podle okna – ručičky jen kontroluješ.' },
      { h: 'Pořadí při změně režimu (běžná výuka)', list: ['**Do stoupání**: poloha (nos nahoru) → výkon → vyvážení.', '**Vyrovnání ze stoupání**: poloha (nos na horizont) → nech zrychlit → výkon → vyvážení.', '**Do klesání**: výkon → poloha → vyvážení.', 'Vždy končí **vyvážením** – pak letadlo letí samo.'] },
      { h: 'B23 v číslech (AFM 7.9.3 a 4.4.11)', num: [['Stoupání Vy', 'plný plyn, 5500 ot., 74 KIAS (~690 ft/min)'], ['Traťové stoupání', 'plný plyn, 5400 ot., 80 KIAS'], ['Cestovní 65 %', '26″ Hg, 4800 ot.'], ['Cestovní 75 %', '26″ Hg, 5000 ot.'], ['Klesání', '15–17″ Hg, 4500 ot., 90–100 KIAS ≈ 500 ft/min'], ['Max. trvalý ve vodorovném letu', '27″ Hg, 5500 ot.']] },
      { tip: 'Konstantní rychlost vrtule: **přidávej nejdřív otáčky, pak plnicí tlak; ubírej nejdřív plnicí tlak, pak otáčky** – motor tak nepracuje s vysokým tlakem na nízkých otáčkách. AFM 4.4.9 v poznámce doporučuje zvážit včasné snížení „nejdřív otáček, pak plnicího tlaku“ po vzletu kvůli hluku a namáhání motoru – drž se postupu školy.' },
      { widget: 'pitch-power' },
      { err: ['Honění ručiček (vario, výškoměr) – vždy se zpožděním.', 'Neletět vyvážený – ruka unavená, let nepřesný.', 'Zapomenout na rozhlížení – 80 % pozornosti venku.'] },
    ],
    quiz: [
      { id: 'l-pp-1', q: 'B23: nastavení pro klesání podle AFM?', opts: ['15–17″, 4500 ot., 90–100 KIAS (~500 ft/min)', 'Volnoběh, 5800 ot.', '26″, 5000 ot.', '7″, 2600 ot.'], a: 0, ex: 'AFM 4.4.11. Neubírat plyn úplně z velké výšky – motor vychladne.' },
      { id: 'l-pp-2', q: 'Cestovní 75 % výkonu B23?', opts: ['26″ Hg, 5000 ot.', '29″, 5800', '20″, 4000', '15″, 4500'], a: 0, ex: 'AFM 7.9.3.' },
      { id: 'l-pp-3', q: 'Při zvyšování výkonu s vrtulí se stálými otáčkami nejdřív…', opts: ['Otáčky (páka vrtule), pak plyn', 'Plyn, pak otáčky', 'Obojí najednou', 'Jen plyn'], a: 0, ex: 'Pravidlo „otáčky nahoru první, dolů poslední“ chrání motor před vysokým plnicím tlakem při nízkých otáčkách (FAA PHAK). Rotax limity: při 29″ min. 5200 ot. (AFM 5.3.1).' },
    ] },

  { id: 'zatacky', group: 'manevry', icon: '↻', title: 'Zatáčky, strmé zatáčky a rozhlížení', mins: 6, src: [AFH, FEM],
    blocks: [
      { h: 'Normální zatáčka', list: ['Rozhlédnout se (nejdřív na stranu zatáčky, pak i za sebe).', 'Křidélka + směrovka současně (kulička uprostřed).', 'Při náklonu přitáhnout, aby neklesal nos.', 'Vyrovnání o ~polovinu náklonu dřív před cílovým kurzem.'] },
      { h: 'Strmá zatáčka 45° (zkouška)', list: ['Rychlost pod VA (B23 VA 99 KIAS).', 'Při náklonu přidat výkon a přitáhnout – vztlak musí být větší (násobek ~1,4 g při 45°).', 'Drž polohu nosu vůči horizontu, výšku ±150 ft (tolerance zkoušky).', 'Vyrovnat plynule, ubrat výkon a uvolnit přitažení – jinak stoupáš.'] },
      { widget: 'bank' },
      { tip: 'Rychlost pádu roste s náklonem: při 30° asi ×1,07, při 45° ×1,19, při 60° ×1,41. B23 AFM: pád v zatáčce 30° s klapkami 0° je 55 KIAS (vodorovně 51).' },
      { err: ['Ztráta výšky v zatáčce (málo přitažení).', 'Stoupání po vyrovnání.', 'Zatáčení „jen křidélky“ – kulička mimo střed.', 'Strmá zatáčka nízko u země.'] },
    ],
    quiz: [
      { id: 'l-zat-1', q: 'Násobek zatížení ve vodorovné zatáčce 60°?', opts: ['2 g', '1,4 g', '1,15 g', '3 g'], a: 0, ex: 'n = 1/cos 60° = 2.' },
      { id: 'l-zat-2', q: 'Tolerance výšky při zkoušce PPL (manévry)?', opts: ['±150 ft', '±50 ft', '±300 ft', '±500 ft'], a: 0, ex: 'AMC1 FCL.235 (zkouška PPL): výška ±150 ft, kurz ±10°, rychlost ±15 kt (při vzletu a přiblížení +15/−5 kt).', src: FEM },
      { id: 'l-zat-3', q: 'Pádová rychlost B23 v zatáčce 30°, klapky 0°?', opts: ['55 KIAS', '51', '44', '62'], a: 0, ex: 'AFM 5.2.2.', src: SRC_B23 },
    ] },

  { id: 'pady', group: 'manevry', icon: '⚠', title: 'Pomalý let a pády – bez strachu', mins: 7, src: [AFH, SRC_B23],
    blocks: [
      { p: 'Pády jsou pro hodně lidí strašák. Pomáhá vědět, že pád je jen **překročení kritického úhlu náběhu** – a lék je vždy stejný: **zmenšit úhel náběhu (potlačit)**.' },
      { h: 'Vybrání pádu (FAA AFH)', list: ['**Potlačit**, dokud nezmizí varování / třesení.', '**Křídla vyrovnat** (s menším úhlem náběhu jsou křidélka zase účinná; padající křídlo hlídat směrovkou).', '**Výkon** přidat (plný plyn, ohřev karburátoru vyp.).', '**Vybrat** do stoupání nebo vodorovného letu bez druhotného pádu.'] },
      { h: 'B23 – pádové rychlosti (AFM, MTOW)', num: [['Klapky 0°', '51 KIAS'], ['Klapky 10°', '47 KIAS'], ['Klapky 25°', '44 KIAS'], ['Zatáčka 30° (0°/10°/25°)', '55 / 50 / 47 KIAS'], ['Ztráta výšky při vybírání', '260 ft (klapky 0°), 280 ft (10°/25°), v zatáčce 30° 220 ft (AFM 5.2.2)']] },
      { h: 'Kde hrozí nejvíc', list: ['Poslední zatáčka (base → finále) s přetočením osy a přitahováním.', 'Průlet s plnými klapkami a strmou polohou.', 'Porucha motoru po vzletu se stoupací polohou.', 'Vysoké podrovnání.'] },
      { tip: 'Na prvních letech po pauze si s instruktorem pády zopakuj ve výšce. Ruka si vzpomene rychle a strach se zmenší.' },
    ],
    quiz: [
      { id: 'l-pad-1', q: 'Co je první krok při vybírání pádu?', opts: ['Zmenšit úhel náběhu (potlačit)', 'Plný plyn', 'Křidélka proti padajícímu křídlu', 'Klapky zatáhnout'], a: 0, ex: 'FAA AFH. Křidélka proti padajícímu křídlu v pádu mohou situaci zhoršit.' },
      { id: 'l-pad-2', q: 'B23 pádová rychlost s klapkami 25°?', opts: ['44 KIAS', '51', '47', '55'], a: 0, ex: 'AFM 5.2.2.' },
    ] },

  { id: 'nouzove-simulace', group: 'manevry', icon: '🌾', title: 'Simulovaná porucha motoru (high/low key)', mins: 7, src: [AFH, SRC_B23, FEM],
    blocks: [
      { p: 'Při přezkoušení a na kontrolním letu instruktor stáhne plyn a řekne „porucha motoru“. Cílem je ukázat **správné pořadí** a rozumný výběr plochy – ne dokonalé přistání.' },
      { h: 'A–E (pomůcka mnoha škol)', list: ['**A** – Airspeed: rychlost klouzání **67 KIAS**, vyvážit.', '**B** – Best field: nejlepší plocha v dosahu, nejlépe proti větru.', '**C** – Checklist / Cause: příčina (palivo – kohout, čerpadlo, ohřev karburátoru, zapalování), restart dle 3.3 ve výšce.', '**D** – Declare: MAYDAY, 7700.', '**E** – Execute: příprava na přistání (palivo OFF, zapalování OFF, pásy, Master OFF až po klapkách).'] },
      { h: 'Plánování plochy', list: ['Vyber plochu **pod sebou nebo kousek před sebou** – snazší než doletět daleko.', 'Plán okruhu kolem plochy: „high key“ (nad koncem plochy), „low key“ (na úrovni prahu bokem), finále. Výšky key bodů jsou praxe instruktorů, ne předpis.', 'Klapky až když máš plochu jistě „v kapse“. Raději vysoko a pak klapky/skluz než nízko.'] },
      { widget: 'glide' },
      { tip: 'Klouzavost B23 AFM přímo neuvádí. Pro odhad používej pozorování z letu s instruktorem (kolik ft/min klesáš při 67 KIAS s volnoběhem) a počítej s rezervou – AFM 3.5 upozorňuje, že při poruše motoru nebo regulátoru vrtule může nastat netestovaný stav a klouzavost se může dál zhoršit.' },
    ],
    quiz: [
      { id: 'l-ns-1', q: 'První věc po „poruše motoru“?', opts: ['Rychlost klouzání 67 KIAS a vyvážit', 'MAYDAY', 'Hledat příčinu', 'Klapky 25°'], a: 0, ex: 'Aviate first.' },
      { id: 'l-ns-2', q: 'Plocha je jistá, ale jsi vysoko. Co uděláš?', opts: ['Klapky, případně skluz; okruh kolem plochy prodloužit', 'Potlačit a zrychlit', 'Vybrat vzdálenější plochu', 'Zapnout motor'], a: 0, ex: 'Vysoko se dá opravit, nízko ne.' },
    ] },

  { id: 'preventivni', group: 'manevry', icon: '🔎', title: 'Preventivní přistání (s motorem)', mins: 6, src: [SRC_B23, AFH],
    blocks: [
      { p: 'Preventivní přistání je přistání **s fungujícím motorem** mimo letiště nebo na neznámé ploše – když jsi ztratil orientaci, dochází palivo, zhoršuje se počasí nebo se něco děje s letadlem. Výhoda: máš čas plochu prohlédnout. Rozhodnout se **včas** je víc než polovina úspěchu.' },
      { h: 'B23 – AFM 3.6.2', list: ['**Rychlost 67 KIAS**', '**Vrtule** – vzletová poloha (plně vpřed)', '**Vyvážit**', '**Plocha** – vybrat (zohlednit vítr)', '**Rádio** – ohlásit místo přistání', '**Nízký průlet** proti větru po pravé straně plochy s klapkami **10°**, důkladně prohlédnout překážky', '**Okruh**', '**Přiblížení**', '**Klapky** dle potřeby', '**Plyn** – volnoběh při dosednutí', 'Po zastavení vše vypnout, palivo zavřít, letadlo zamknout, hledat pomoc.'] },
      { h: 'Na co se při průletu dívat', list: ['Dráty a sloupy (hlavně v příčném směru – nejsou vidět, dívej se po sloupech).', 'Sklon a povrch: oranice, výška porostu, kameny, voda.', 'Délka s rezervou: AFM přistání přes 50 ft překážku 391 m (suchá zpevněná, MTOW) – tráva ×1,18, mokro ×1,15, a k tomu bezpečnostní rezerva.', 'Příletová trajektorie: stromy, domy, terén.', 'Lidé a zvířata.'] },
      { tip: 'Nejlepší preventivní přistání je to, které nemusíš udělat. Ale pokud rozhoduješ mezi „ještě zkusím doletět“ a „přistanu na dobrém poli, dokud mám palivo a světlo“ – pole je skoro vždy bezpečnější.' },
      { err: ['Odkládání rozhodnutí, dokud nedojde palivo nebo světlo.', 'Průlet příliš nízko a pomalu nad plochou s překážkami.', 'Zapomenuté hlášení polohy.', 'Ztráta plochy z očí během okruhu (AFM: sleduj plochu nepřetržitě).'] },
    ],
    quiz: [
      { id: 'l-pre-1', q: 'B23: s jakou konfigurací prohlížíš plochu při preventivním přistání?', opts: ['Nízký průlet proti větru vpravo podél plochy, klapky 10°', 'Ve 2000 ft, klapky 0°', 'Klapky 25°, 50 KIAS', 'Bez průletu'], a: 0, ex: 'AFM B23 3.6.2.', src: SRC_B23 },
      { id: 'l-pre-2', q: 'Proč projíždět vpravo od plochy?', opts: ['Pilot sedí vlevo – plochu má dobře na očích po levé straně', 'Kvůli větru', 'Kvůli rádiu', 'Je to náhoda'], a: 0, ex: 'Plocha je pak na straně pilota.' },
      { id: 'l-pre-3', q: 'Kdy je dobrá chvíle na preventivní přistání?', opts: ['Dokud mám palivo, světlo a výšku – ne až v poslední minutě', 'Až motor vysadí', 'Až po setmění', 'Nikdy, vždy doletět'], a: 0, ex: 'Rozhodnutí včas je klíčové (FAA AFH kap. 18).', src: AFH },
    ] },

  // ───────────────────────── TRAŤ ─────────────────────────
  { id: 'namraza-karburatoru', group: 'trat', icon: '🧊', title: 'Námraza karburátoru: poznat, použít ohřev, nepanikařit', mins: 7, src: [SRC_B23, SRC_PS28, PHAK],
    blocks: [
      { p: 'Rotax 912 v B23 i PS-28 má karburátory. V karburátoru se vzduch rozpínáním a odpařováním paliva prudce ochladí, takže **led se může tvořit i v létě a za jasného nebe**. FAA PHAK: nejpravděpodobnější je **pod 21 °C a při vlhkosti nad 80 %**, ale může nastat **i při 38 °C a 50 %**.' },
      { widget: 'carb-ice' },
      { h: 'Jak ji poznáš', list: [
        '**B23 (stavitelná vrtule)**: otáčky drží regulátor vrtule, takže první příznak je **pokles plnicího tlaku** (FAA PHAK) a výkonu. AFM B23 3.2.3: pokles výkonu a **růst teplot motoru**.',
        '**PS-28 (pevná vrtule)**: první příznak je **pokles otáček** bez pohnutí plynem, později nepravidelný chod.',
        'Letadlo pomalu ztrácí rychlost nebo výšku a ty pořád „přidáváš“, aniž bys věděl proč.'] },
      { h: 'Postup B23 (AFM 3.2.3)', list: ['**Ohřev karburátoru – ZAPNOUT (vytáhnout)**.', 'Pokud to jde, **opustit oblast** námrazy.', 'Po **1–2 minutách** zkontrolovat výkon, postupně až na cestovní.', 'Když se výkon neobnoví: **přistát, jakmile je to prakticky možné**, případně nouzové přistání (AFM 3.6).'] },
      { h: 'Postup PS-28 (POH 3.18)', list: ['Opustit oblast: otočit se, nebo změnit výšku do teplejšího vzduchu.', '**CARBURETOR AIR – PULL HOT**.', 'Topení kabiny ON, zvýšit otáčky.', 'Když se výkon neobnoví: nejbližší letiště, preventivní nebo nouzové přistání.'] },
      { h: 'Co se stane po zapnutí ohřevu', p: 'Teplý vzduch je řidší, takže **výkon nejdřív ještě trochu klesne** (otáčky / plnicí tlak). Pokud led byl, motor může chvíli **běžet nepravidelně**, jak taje voda – **nevypínej ohřev**. Pak se výkon zvedne nad původní hodnotu (FAA PHAK). Kdyby ohřev nic nezměnil a vypnul jsi ho po pár sekundách, led se dál tvoří.' },
      { h: 'Kdy ohřev preventivně', list: ['**Dlouhé klesání se sníženým výkonem** – oba manuály to doporučují (B23 AFM: v podmínkách možné námrazy; PS-28 POH: při delším klesání).', '**Před přistáním** v B23 podle checklistu při OAT < 10 °C nebo podle potřeby (AFM 4.4.12) – v teplém vzduchu ne.', 'Ve **viditelné vlhkosti** (mlha, déšť, pod oblaky) pravidelná kontrola (AFM B23).', 'Na **vzlet** ohřev **vypnutý** – plný výkon (AFM).'] },
      { tip: 'Na motorové zkoušce si zapamatuj pokles při zapnutí ohřevu (B23 min. 150 ot., PS-28 max. 100 ot.). Za letu pak víš, jak „normální“ reakce vypadá.' },
      { err: ['Ohřev zapnout jen na pár sekund a při prvním zhoršení chodu ho vypnout.', 'Ohřev zapnutý na vzletu (ztráta výkonu).', 'Ohřev v horku „pro jistotu“ celou dobu – AFM B23: zbytečně tepelně zatěžuje motor.', 'Hledat poruchu všude jinde, jen ne v karburátoru.'] },
    ],
    quiz: [
      { id: 'l-nk-1', q: 'B23 v cestovním letu: plnicí tlak pomalu klesá, otáčky stejné, plyn jsi neměnil. Nejpravděpodobnější příčina?', opts: ['Námraza karburátoru – ohřev zapnout', 'Vadná vrtule', 'Prázdná nádrž', 'Chyba přístroje, nic nedělat'], a: 0, ex: 'Se stavitelnou vrtulí drží otáčky regulátor, námraza se projeví poklesem plnicího tlaku (FAA PHAK).', src: PHAK },
      { id: 'l-nk-2', q: 'Zapneš ohřev a motor chvíli běží hůř. Co uděláš?', opts: ['Nechám ohřev zapnutý – taje led, po chvíli se výkon zvedne', 'Ohřev hned vypnu', 'Vypnu zapalování', 'Přidám plnou páku sytiče'], a: 0, ex: 'Nepravidelný chod je voda z tajícího ledu. Ohřev nechat (FAA PHAK, AFM B23 3.2.3: kontrola po 1–2 min).', src: PHAK },
      { id: 'l-nk-3', q: 'OAT 25 °C, rosný bod 20 °C. Je námraza karburátoru možná?', opts: ['Ano – i při vyšších teplotách s vlhkostí nad 50 %', 'Ne, nad 20 °C nikdy', 'Jen pod nulou', 'Jen v oblacích'], a: 0, ex: 'Vlhkost ~74 %, teplota pod 38 °C → možná (FAA PHAK).', src: PHAK },
      { id: 'l-nk-4', q: 'PS-28: jaký je typický první příznak námrazy karburátoru?', opts: ['Pokles otáček', 'Pokles plnicího tlaku při stálých otáčkách', 'Růst otáček', 'Rozsvícení ALT'], a: 0, ex: 'Pevná vrtule: otáčky klesají (FAA PHAK).', src: PHAK },
    ] },

  { id: 'vlet-do-imc', group: 'trat', icon: '☁', title: 'Zhoršené počasí a nechtěný vlet do mraku: obrat o 180°', mins: 8, src: [AFH, PHAK, SRC_B23],
    blocks: [
      { p: 'Pokračování VFR letu do zhoršeného počasí patří mezi **nejsmrtelnější** nehody všeobecného letectví (FAA PHAK, AFH). Pilot bez přístrojové praxe ztratí prostorovou orientaci během desítek sekund. Nejlepší postup je **nevletět**: otočit se včas, dokud vidíš zem a horizont.' },
      { h: 'Než to přijde: hranice předem', list: ['Na zemi si stanov **bod obratu**: „Když základna klesne pod X ft nad terénem nebo dohlednost pod Y km, otáčím.“', 'Sleduj **trend**, ne jen stav: tmavne, mrholí, kopce se ztrácejí → otáčej teď.', 'Plán B: kam se vrátím, kde přistanu preventivně.', 'Řekni to nahlas: „Otáčím, počasí.“ Je to rozhodnutí velitele, ne prohra.'] },
      { link: ['#/minima', '🚦 Nastav si osobní minima'] },
      { h: 'Když už jsi v mraku (FAA AFH, kap. o nouzových postupech)', list: [
        '**1. Věř přístrojům**, ne pocitu. Pocit zatáčky lže (vestibulární iluze).',
        '**2. Křídla vodorovně** podle umělého horizontu. Ruce lehce na kniplu.',
        '**3. Drž výšku a výkon** – žádné prudké změny. Rychlost v cestovním rozsahu.',
        '**4. Mírná zatáčka o 180°**: náklon nejvýš na standardní rychlost (asi 15° při 100 kt), raději jen **10°**. Plynule a koordinovaně. Standardní rychlostí trvá **1 minutu**, při 10° asi o polovinu déle.',
        '**5. Vyrovnat** na opačném kurzu a letět ven z mraku. Pak klesat jen tam, kde víš, že je terén nízko.',
        '**6. Mluv**: PRAHA INFORMATION nebo 121,5 – pomoc s kurzem a terénem. Squawk 7700 v nouzi.'] },
      { widget: 'rate-one' },
      { h: 'Spirála smrti – jak ji poznáš a vybereš', p: 'Křídlo pomalu klesne, nos jde dolů, **rychlost a otáčky rostou**, výškoměr klesá a přitažení jen utahuje zatáčku. Výběr (FAA AFH): **ubrat výkon, srovnat křídla podle horizontu, pak teprve plynule vybrat** do vodorovného letu. Nikdy nepřitahovat v náklonu.' },
      { h: 'B23: pomůcky v kabině', list: ['Garmin s umělým horizontem a záložní EFIS – v případě rozporu platí podle AFM 3.8.9 EFIS.', '**AFM 3.7.1: při ztrátě prostorové orientace stiskni „LVL“ na autopilotu** – autopilot převezme řízení a srovná letadlo do vodorovného letu. Když řízení nezískáš zpět, zvaž záchranný padák (je-li instalován).', 'Kde je tlačítko LVL a jak se pak autopilot odpojuje, si ukaž s instruktorem na zemi a vyzkoušej za VMC.', 'AFM B23: letadlo je schválené **jen pro VMC**; let do známé námrazy je zakázán.'] },
      { tip: 'Natrénuj si s instruktorem „180° pod kapucí“ – je to součást přezkoušení (oddíl 3: obrat o 180° podle přístrojů). Jedna hodina s instruktorem na tohle je nejlepší pojistka, jakou si koupíš.' },
      { err: ['„Ještě kousek, za kopcem bude líp.“', 'Klesat pod základnu nad kopcovitým terénem.', 'Strmá zatáčka v mraku → spirála.', 'Dívat se ven a uvnitř střídavě v mraku – vede k dezorientaci.', 'Nic neříct FIC, protože „je to trapné“.'] },
    ],
    quiz: [
      { id: 'l-imc-1', q: 'Vletěl jsi do mraku. Co je první?', opts: ['Křídla vodorovně podle umělého horizontu, držet výšku (v B23 případně LVL na autopilotu)', 'Ostrá zatáčka zpět', 'Klesat, dokud neuvidím zem', 'Stoupat plným výkonem'], a: 0, ex: 'FAA AFH: řízení podle přístrojů, nejdřív vodorovný let, pak plynulá mírná zatáčka. AFM B23 3.7.1: při ztrátě orientace tlačítko LVL.', src: AFH },
      { id: 'l-imc-2', q: 'Jak dlouho trvá obrat o 180° standardní zatáčkou?', opts: ['1 minutu', '30 sekund', '2 minuty', '3 minuty'], a: 0, ex: 'Standardní zatáčka = 3 °/s → 180° za 60 s.' },
      { id: 'l-imc-3', q: 'Rychlost roste, výška klesá, letadlo je v náklonu. Jak vybereš?', opts: ['Ubrat výkon, srovnat křídla, pak plynule vybrat', 'Přitáhnout', 'Přidat výkon a přitáhnout', 'Vysunout klapky'], a: 0, ex: 'Spirála: přitažení v náklonu jen utahuje zatáčku (FAA AFH).', src: AFH },
      { id: 'l-imc-4', q: 'Jaký náklon dává standardní zatáčku při 100 kt?', opts: ['Asi 15°', '45°', '5°', '30°'], a: 0, ex: 'tan φ = v·ω/g → ~15° (pravidlo TAS/10 + 7 ≈ 17°).' },
    ] },

  { id: 'navigace', group: 'trat', icon: '🧭', title: 'Navigace v praxi: vítr, čas, 1:60', mins: 9, src: [PHAK],
    blocks: [
      { p: 'Na trati po pauze nejvíc pomáhá jednoduchost: kurz, čas, výrazné body a pravidlo 1 : 60. GPS je výborná pomůcka, ale **mapa a hodinky** musí fungovat i bez ní.' },
      { h: 'Vítr a kurz', p: 'Opravu na vítr odhadneš: **max. úhel opravy (°) ≈ vítr (kt) × 60 / TAS (kt)**. Při TAS 100 kt a větru 20 kt přímo z boku je to ~12°. Ze šikma menší (× sin úhlu).' },
      { widget: 'wind-triangle' },
      { h: 'Pravidlo 1 : 60', p: '1 NM stranou na 60 NM = 1°. Když po 20 NM jsi 2 NM vpravo od tratě, odchylka je 2 × 60 / 20 = **6°**. Pro návrat na **cíl** (zbývá 40 NM) přidej ještě 2 × 60 / 40 = 3°, celkem **9° vlevo**.' },
      { widget: 'one-in-sixty' },
      { h: 'Cvičný plán', p: 'Než poletíš do Karlových Varů, spočítej si plán ručně. Pak změň vítr a sleduj, co se stane s kurzem, časem a palivem.' },
      { widget: 'navlog' },
      { h: 'Ztráta orientace – 5C (pomůcka)', list: ['**Climb** – stoupat (lepší výhled, spojení), pokud to počasí dovolí.', '**Communicate** – PRAHA INFORMATION, případně 121,5.', '**Confess** – přiznat si to včas.', '**Comply** – řídit se radami.', '**Conserve** – šetřit palivo (ekonomický režim).'] },
      { tip: 'Na trati si každých 10 minut udělej „FREDA“ (Fuel, Radio, Engine, Direction-indicator/kompas, Altimeter) – pomůcka z výcviku, ne předpis. Rychle a pravidelně.' },
    ],
    quiz: [
      { id: 'l-nav-1', q: 'TAS 100 kt, vítr 20 kt přímo z boku. Max. oprava?', opts: ['~12°', '~20°', '~5°', '~30°'], a: 0, ex: '20 × 60 / 100 = 12°.' },
      { id: 'l-nav-2', q: 'Po 30 NM jsi 3 NM vlevo od tratě, do cíle zbývá 30 NM. O kolik opravíš kurz na cíl?', opts: ['12° vpravo', '6° vpravo', '3° vpravo', '12° vlevo'], a: 0, ex: '3 × 60/30 = 6° (odchylka) + 3 × 60/30 = 6° (návrat) = 12° vpravo.' },
      { id: 'l-nav-3', q: 'GS 90 kt, vzdálenost 30 NM. Čas?', opts: ['20 min', '30 min', '15 min', '33 min'], a: 0, ex: '30 / 90 × 60 = 20 min.' },
      { id: 'l-nav-4', q: 'Spotřeba 18 l/h, let 1 h 20 min + rezerva 30 min. Minimum paliva?', opts: ['33 l', '24 l', '18 l', '40 l'], a: 0, ex: '1 h 50 min × 18 l/h = 33 l (bez pojíždění a nepředvídaného).' },
    ] },

  { id: 'rizene', group: 'trat', icon: '🗼', title: 'Řízené letiště v praxi: Karlovy Vary', mins: 9, src: [LKKV, SERA],
    blocks: [
      { p: 'Na řízeném letišti se rozdíl proti Líním dá shrnout jednou větou: **bez povolení nikam** – do CTR, na dráhu, přes dráhu ani ke vzletu. Řídící ti pomůže, ale potřebuje od tebe stručné a přesné hlášení. Dobrá zpráva: fráze se opakují, takže se dají natrénovat.' },
      { h: 'LKKV v číslech', num: [['Letiště', '1989 ft AMSL, RWY 11/29 (108°/288°), 2150 × 30 m'], ['ATIS', '127,640 (anglicky)'], ['Vary VĚŽ / TOWER', '121,230'], ['PRAHA RADAR', '118,650 / 124,050'], ['Vstupní body', 'NOVEMBER (Velká Nejda), ECHO (hráz Žlutice), SIERRA (Bečov), WHISKEY (Loket)'], ['Příletové tratě', 'NOVEMBER 1: N → ALFA · ECHO/SIERRA/WHISKEY 1: → BRAVO (Stanovice)']] },
      { h: 'Kdy volat', list: ['Do **3500 ft AMSL včetně**: spojení s **VARY VĚŽ 121,230** nejméně **3 minuty před vstupem do CTR**.', 'Nad 3500 ft: **PRAHA RADAR 118,650** nejméně 3 minuty před vstupem do TMA.', 'Mimo provozní dobu věže se CTR a TMA neuplatňuje (prostor E a G) – info dává ATIS. **Bez informace považuj CTR za aktivní.**'] },
      { h: 'Příprava, než zmáčkneš tlačítko', list: ['**ATIS** si poslechni dřív – zapiš písmeno, dráhu, QNH.', 'Na kolenní podložku si napiš kostru hlášení: kdo, typ, odkud–kam, poloha, výška, vstupní bod + čas, informace, QNH, žádost.', 'Připrav si místo na zápis: **trasa / výška / squawk / QNH** – to ti řídící dá.', 'Poslouchej frekvenci aspoň chvíli, ať neskočíš do cizí výměny.'] },
      { say: 'VARY VĚŽ, OKABC, BRISTELL B23, Z LÍNĚ BEZ LETOVÉHO PLÁNU DO KARLOVÝCH VAR, POLOHA MANĚTÍN 3000 STOP, VSTUPNÍ BOD ECHO VYPOČÍTANÝ ČAS 35, INFORMACE DELTA, QNH 1016, ŽÁDÁM VSTUP DO CTR' },
      { h: 'Zpětné čtení – co vždy', list: ['Tratě a body („ECHO 1, BRAVO“), výšky („NEJVÝŠE 3500 STOP“), **squawk**, **QNH**, **dráhu**, povolení ke vstupu na dráhu, vzletu, přistání, přeletu dráhy, frekvence.', 'Volací znak na **konec** zpětného čtení.', 'Když nerozumíš: **„OPAKUJTE“ / „SAY AGAIN“**. Když nemůžeš vyhovět: **„NEJSEM SCHOPEN …“ / „UNABLE …“** + důvod (VFR Příručka ENR 6).', 'Jen ROGER nestačí u povolení – ty musíš zopakovat.'] },
      { h: 'Když něco nejde podle plánu', list: ['Nemáš povolení ke vstupu? **Vyčkávej mimo CTR** (kruh u vstupního bodu) a znovu se ozvi.', 'Řídící neodpovídá? Zkus znovu, zkontroluj frekvenci a hlasitost; pak zvaž ztrátu spojení (7600, SERA.14083).', 'Dostaneš něco nečekaného (např. „VYČKÁVEJTE NAD BRAVO“)? Nejdřív letět, pak zopakovat.', 'Pokyn, že po TWY A máš vzlétat z křižovatky RWY 29: když to tvoje letadlo nezvládne, **řekni to před pojížděním** (místní pravidlo LKKV).'] },
      { h: 'Okruh na LKKV', p: 'V okruhu nepřelétávat obydlená území obcí Olšová Vrata, Kolová a Pila (je-li to proveditelné) a sledovat okruhy podle mapy VFRC – vždy podle pokynů věže. Stranu okruhu pro každou dráhu si ověř na mapě VFRC.' },
      { tip: 'Nejčastější chyba po pauze není špatná fráze, ale **dlouhé váhání** před tlačítkem. Řekni to, co máš na papíře, i když to není dokonalé. Řídící raději slyší krátké nedokonalé hlášení než nic.' },
      { link: ['#/vary', '🗼 Trénuj zpětné čtení s nekonečným trenažérem Vary VĚŽ'] },
      { link: ['#/mise/vary', '🎬 Mise: celý let Líně → Karlovy Vary'] },
    ],
    quiz: [
      { id: 'l-riz-1', q: 'Letíš ve 3000 ft k LKKV. Kdy a s kým navážeš spojení?', opts: ['Vary VĚŽ 121,230 nejméně 3 min před vstupem do CTR', 'PRAHA RADAR 1 min před TMA', 'Až nad vstupním bodem', 'Karlovy Vary ATIS'], a: 0, ex: 'VFR Příručka LKKV.', src: LKKV },
      { id: 'l-riz-2', q: 'Nedostal jsi povolení ke vstupu do CTR a blížíš se k ECHO. Co uděláš?', opts: ['Vyčkávám mimo CTR a znovu se ozvu', 'Vletím, vždyť jsem volal', 'Klesnu pod CTR', 'Vypnu odpovídač'], a: 0, ex: 'Do prostoru D bez povolení nesmíš (SERA.6001, VFR Příručka).', src: SERA },
      { id: 'l-riz-3', q: 'Kam patří tvůj volací znak ve zpětném čtení?', opts: ['Na konec', 'Na začátek', 'Nikam', 'Doprostřed'], a: 0, ex: 'ICAO Doc 9432 / SERA.8015(e).' },
      { id: 'l-riz-4', q: 'Přes který bod vede přílet ECHO 1?', opts: ['ECHO → BRAVO', 'ECHO → ALFA', 'ECHO → NOVEMBER', 'Přímo na finále'], a: 0, ex: 'VFR Příručka LKKV: ECHO 1 = ECHO – BRAVO (Stanovice).', src: LKKV },
      { id: 'l-riz-5', q: 'Věž je mimo provozní dobu a ATIS nevíš. Jak se k CTR chovat?', opts: ['Považovat ji za aktivní', 'Jako by neexistovala', 'Jako prostor G', 'Jako prostor C'], a: 0, ex: 'VFR Příručka LKKV 1.1.', src: LKKV },
    ] },
  { id: 'vypocty', group: 'trat', icon: '🧮', title: 'Rychlé počty v hlavě', mins: 5, src: [PHAK],
    blocks: [
      { h: 'Užitečné převody', num: [['1 NM', '1,852 km'], ['1 kt', '1,852 km/h'], ['1 m', '3,28 ft'], ['1 ft', '0,305 m'], ['1 hPa', '~27–30 ft výšky u země'], ['1 USG', '3,785 l'], ['Palivo', '0,72 kg/l (AVGAS/autobenzín, AFM B23)']] },
      { h: 'Sestup', p: '**Sestup 3°** ≈ 300 ft na 1 NM. Klesací rychlost (ft/min) ≈ **GS × 5** (např. 90 kt → 450 ft/min). Kdy začít klesat: výška k ztrátě (ft) / 300 = NM před bodem.' },
      { h: 'Výškoměr', p: '**„High to low – look out below“**: když letíš z tlakové výše do níže a nepřenastavíš QNH, výškoměr ukazuje víc, než ve skutečnosti máš – jsi níž, než si myslíš.' },
      { h: 'Teplota a hustota', p: 'Hustotní výška roste s teplotou: zhruba **120 ft na každý 1 °C nad ISA**. V létě na letišti ve 1200 ft při 30 °C (ISA by bylo ~13 °C) je hustotní výška asi 1200 + 17 × 120 ≈ 3200 ft – delší rozjezd, horší stoupání.' },
      { widget: 'density-alt' },
    ],
    quiz: [
      { id: 'l-poc-1', q: 'Kolik ft/min klesáš na 3° sestupu při GS 80 kt?', opts: ['~400', '~800', '~200', '~600'], a: 0, ex: 'GS × 5 = 400 ft/min.' },
      { id: 'l-poc-2', q: 'Máš klesnout 3000 ft do bodu na 3° sestupu. Kolik NM předem?', opts: ['10 NM', '3 NM', '30 NM', '5 NM'], a: 0, ex: '3000 / 300 = 10 NM.' },
      { id: 'l-poc-3', q: 'Letíš z výše do níže bez přenastavení QNH. Skutečná výška je…', opts: ['Nižší než ukazuje výškoměr', 'Vyšší', 'Stejná', 'Nedá se říct'], a: 0, ex: '„High to low – look out below“ (FAA PHAK).' },
    ] },

  // ───────────────────────── INSTRUKTOR ─────────────────────────
  { id: 'prvni-let', group: 'zkouska', icon: '🤝', title: 'První let s instruktorem po roce', mins: 6, src: [AFH],
    blocks: [
      { p: 'Instruktor není zkoušející. Jeho cílem je, abys odletěl bezpečně – a ty mu v tom můžeš hodně pomoct tím, že řekneš, co potřebuješ.' },
      { h: 'Před letem – řekni to nahlas', list: ['„Neletěl jsem od srpna, mám 45 hodin, chci si zopakovat okruhy, přistání a nouzové postupy.“', '„Pády a průlety bych si rád udělal ve výšce.“', '„Když něco budu dělat špatně, řekněte mi to klidně hned – učím se rychleji.“', '„Domluvme si předání řízení: ,Mám řízení‘ – ,Máš řízení‘ – ,Mám řízení‘.“'] },
      { h: 'Plán prvního letu (návrh)', list: ['Obchůzka a příprava společně, ty komentuješ.', 'Okruh 1: ty letíš, instruktor jen sleduje.', 'Okruh 2–3: zlepšení podle debriefingu.', 'Ve výšce: pomalý let, pád, strmé zatáčky.', 'Simulovaná porucha motoru v okruhu.', 'Průlet z krátkého finále.', '2–3 přistání do plného zastavení.'] },
      { h: 'Když to nejde', p: 'Je normální, že první okruh bude „cizí“. Zjednoduš si to: pomalejší tempo, delší poloha po větru, checklist nahlas. **Nehodnoť se podle prvního okruhu, ale podle třetího.**' },
      { h: 'Debriefing – zeptej se', list: ['Co bylo bezpečné a co ne?', 'Jednu věc, kterou mám příště udělat jinak?', 'Mohu příště letět sám, nebo ještě jeden let spolu?'] },
      { tip: 'Strach je informace, ne slabost. Když si nejsi jistý, řekni „nevím, ukažte mi to“. Pilot, který se ptá, je bezpečnější než pilot, který předstírá.' },
    ],
    quiz: [
      { id: 'l-ins-1', q: 'Jak správně předat řízení?', opts: ['„Máš řízení“ – „Mám řízení“ – (potvrzení) „Máš řízení“', 'Pustit knipl', 'Kývnout', 'Říct „teď ty“'], a: 0, ex: 'Trojí potvrzení zabrání situaci, kdy neřídí nikdo.' },
    ] },

  { id: 'ps28-rozdily', group: 'zkouska', icon: '🛩', title: 'Přesedám na PS-28 Cruiser: rozdíly proti B23', mins: 6, src: [SRC_PS28, SRC_B23],
    blocks: [
      { p: 'Oba letouny mají Rotax 912 a vypadají podobně, ale **čísla a postupy se liší**. Nejnebezpečnější je přenést zvyk z jednoho na druhý – hlavně rychlosti a klapky.' },
      { h: 'Rozdíly v číslech', num: [['Vrtule', 'PS-28: pevná · B23: stavitelná (constant speed)'], ['Klapky na vzlet', 'PS-28: **12°** · B23: **10°**'], ['Klapky na přistání', 'PS-28: **30°** · B23: **25°**'], ['VFE', 'PS-28: **75 KIAS** · B23: 82 KIAS'], ['Zvednutí příďového kola / odpoutání', 'PS-28: 30–34 / 40–44 KIAS · B23: 40 / 50'], ['Vx / Vy', 'PS-28: **55 / 62** · B23: 62 / 74'], ['Klouzání', 'PS-28: **60 KIAS** · B23: 67'], ['Přiblížení / finále', 'PS-28: 60 KIAS (klapky 12°, pak 30°) · B23: 60 (klapky 25° na finále)'], ['Průlet', 'PS-28: min. 60, klapky 12°, stoupat od 62 · B23: 65, klapky 10°'], ['Pádová rychlost (0° / plné)', 'PS-28: 37 / 31 KIAS · B23: 51 / 44'], ['Demonstrovaný boční vítr', 'PS-28: **12 kt** · B23: 15 kt'], ['Palivo', 'PS-28: 114 l (113 využitelných), volič LEFT/RIGHT']] },
      { h: 'Postupy, které se liší', list: ['**Vzlet PS-28**: plný plyn, kontrola otáček **5000 ±100** (bezvětří) – u pevné vrtule je to kontrola výkonu motoru.', '**Přiblížení PS-28**: POH varuje před stažením plynu úplně na volnoběh z velké výšky a na finále – motor podchladí. Klesat se zvýšeným volnoběhem (asi 3000 ot.) a 60–75 KIAS.', '**Čekání na zemi PS-28**: otáčky 2000–2200.', '**Motorová zkouška PS-28**: plný plyn 5000 ±100 ot.; zapalování při 4000 ot. (pokles max. 300, rozdíl 115); ohřev karburátoru – pokles **max. 100 ot.** (B23: **min. 150**).', '**BRS PS-28**: pojistku vyjmout před spuštěním, vložit po odstavení (checklist).', '**B23**: páka vrtule – vzlet, průlet a finále **plně vpřed**; výkon nastavuješ plynem i otáčkami.'] },
      { tip: 'Před letem na jiném typu si **nahlas** projdi rychlosti a klapky: „Vzlet 12, finále 30, Vy 62, klouzání 60.“ A nalep si je do kabiny, pokud to škola dovoluje.' },
      { err: ['Na PS-28 dávat klapky 30° nad 75 KIAS (zvyk z B23 s VFE 82).', 'Na B23 létat Vy 62 (zvyk z PS-28) – zbytečně strmě a pomalu.', 'Na B23 zapomenout páku vrtule vpřed před průletem.'] },
    ],
    quiz: [
      { id: 'l-ps-1', q: 'PS-28: klapky na vzlet a na přistání?', opts: ['12° a 30°', '10° a 25°', '0° a 30°', '15° a 40°'], a: 0, ex: 'POH PS-28 4.4.2 a 4.11.1.', src: SRC_PS28 },
      { id: 'l-ps-2', q: 'PS-28: Vy a rychlost klouzání?', opts: ['62 a 60 KIAS', '74 a 67 KIAS', '55 a 60 KIAS', '62 a 75 KIAS'], a: 0, ex: 'POH PS-28 4.7 a 4.9.', src: SRC_PS28 },
      { id: 'l-ps-3', q: 'PS-28: VFE?', opts: ['75 KIAS', '82 KIAS', '90 KIAS', '65 KIAS'], a: 0, ex: 'POH PS-28 4.4.3 (max. rychlost s klapkami 75 KIAS).', src: SRC_PS28 },
      { id: 'l-ps-4', q: 'PS-28: proč neklesat dlouho na úplném volnoběhu?', opts: ['Motor se podchladí a může ztratit výkon', 'Kvůli hluku', 'Kvůli rádiu', 'Kvůli palivoměru'], a: 0, ex: 'POH PS-28 4.10 CAUTION: klesat se zvýšeným volnoběhem ~3000 ot.', src: SRC_PS28 },
      { id: 'l-ps-5', q: 'Demonstrovaný boční vítr PS-28?', opts: ['12 kt', '15 kt', '20 kt', '8 kt'], a: 0, ex: 'POH PS-28 5.7.', src: SRC_PS28 },
    ] },
  { id: 'zkouska-kriteria', group: 'zkouska', icon: '🎓', title: 'Co hodnotí zkoušející (a instruktor)', mins: 5, src: [FEM],
    blocks: [
      { p: 'Přezkoušení odbornosti (prodloužení SEP) i kontrolní let hodnotí podobné věci jako zkouška PPL. Níže jsou tolerance **zkoušky PPL** (AMC1 FCL.235). U přezkoušení odbornosti pro kvalifikaci (Part-FCL Dodatek 9) může zkoušející uplatnit přísnější kritéria – zeptej se ho předem.' },
      { num: [['Výška (normální let)', '±150 ft'], ['Výška (simulovaná vážná nouze)', '±200 ft'], ['Kurz / tratě (normálně)', '±10°'], ['Kurz / tratě (simulovaná nouze)', '±15°'], ['Rychlost – vzlet a přiblížení', '+15 / −5 kt'], ['Rychlost – ostatní fáze', '±15 kt']] },
      { h: 'Co se cení', list: ['Rozhlížení a vyhýbání se provozu.', 'Checklisty a správné pořadí.', 'Rozhodování (průlet, změna plánu).', 'Rádio stručně a správně.', 'Ovládání letadla plynule, vyváženě.', 'Řízení zdrojů (palivo, čas, počasí).'] },
      { tip: 'Zkoušející nehledá chyby, ale jestli je **opravíš**. Když se odchýlíš o 100 ft a hned to opravíš, je to v pořádku. Když si toho nevšimneš, je to problém.' },
    ],
    quiz: [
      { id: 'l-zk-1', q: 'Tolerance rychlosti při přiblížení (zkouška, jednomotorové)?', opts: ['+15 / −5 kt', '±5 kt', '±20 kt', '+5 / −15 kt'], a: 0, ex: 'AMC1 FCL.235.' },
      { id: 'l-zk-2', q: 'Tolerance výšky při simulované poruše motoru?', opts: ['±200 ft', '±150 ft', '±100 ft', '±300 ft'], a: 0, ex: 'AMC1 FCL.235: ±150 ft normálně, ±200 ft se simulovanou poruchou.' },
    ] },
];

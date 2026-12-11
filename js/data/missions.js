// Missions: whole flights as a sequence of steps. Step types:
//   info  { text }                                    – narration, sets the scene
//   atc   { text, lang }                              – a station speaks (TTS)
//   mc    { q, opts, a, ex, src }                     – a decision; a = index of the right option
//   radio { task, lang, say, alts: [{t, why}], ex? }   – pick the right transmission
//   order { cl, n? }                                  – put the first n items of a checklist in order
// Optional on any step: hud { ias, alt, rpm, phase } updates the instrument strip.
import { SRC_B23 } from './aircraft.js';

const AFH = { t: 'FAA Airplane Flying Handbook FAA-H-8083-3C', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf' };
const PHAK = { t: 'FAA PHAK FAA-H-8083-25C', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf' };
const VFRM = { t: 'ŘLP ČR VFR Příručka ENR 6', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_6_cz.html' };
const LKKV = { t: 'VFR Příručka – LKKV', url: 'https://aim.rlp.cz/vfrmanual/actual/lkkv_text_cz.html' };
const LKLN = { t: 'VFR Příručka – LKLN', url: 'https://aim.rlp.cz/vfrmanual/actual/lkln_text_cz.html' };
const NCO = { t: 'EASA Part-NCO a AMC', url: 'https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-air-operations-regulation-eu-no-9652012' };
const SERA = { t: 'SERA (EU) 923/2012', url: 'https://www.easa.europa.eu/en/downloads/136676/en' };
const AOPA = { t: 'AOPA ASI – The runway behind you', url: 'https://www.aopa.org/training-and-safety/online-learning/reality-check/the-runway-behind-you' };

export const MISSIONS = [
  {
    id: 'okruhy', icon: '⟲', title: 'První let po pauze: okruhy na LKLN', ac: 'B23', mins: 10,
    desc: 'Kontrolní let s instruktorem: rozhodnutí před letem, motorová zkouška, okruh, nestabilizované přiblížení a průlet.',
    steps: [
      { t: 'info', text: 'Je sobota ráno. Domluvil ses s instruktorem na **kontrolním letu** v B23 na LKLN: tři okruhy na dráhu 24. Po půl roce pauzy je to přesně správný první krok – nikdo od tebe nečeká dokonalost.', hud: { phase: 'Doma', ias: 0, alt: 1188, rpm: 0 } },
      { t: 'mc', q: 'Večer před letem: spal jsi 5 hodin, máš rýmu a ucpané uši. Co s tím?', opts: ['Let přeložit – ucpané uši a dutiny hrozí barotraumatem při klesání, a únava zhoršuje úsudek', 'Vzít lék na rýmu a letět', 'Letět, okruhy jsou nízko, tlak se skoro nemění', 'Letět, instruktor to zvládne za mě'], a: 0,
        ex: 'Osobní kontrola I’M SAFE (nemoc, léky, stres, alkohol, únava, jídlo). Ucpané Eustachovy trubice nevyrovnají tlak při klesání – bolest i poškození ucha. Řada léků na rýmu tlumí. Odložit let je dobré rozhodnutí, ne selhání.', src: PHAK },
      { t: 'info', text: 'O týden později. Vyspalý, zdravý. Kontroluješ počasí. Nejbližší METAR: **LKKV 260 14G26KT 9999 SCT035 12/04 Q1013**.' },
      { t: 'mc', q: 'Jaký je gust factor a o kolik zvýšíš rychlost na přiblížení (B23 normálně 60 KIAS)?', opts: ['Gust factor 12 kt → +6 kt, tedy ~66 KIAS', 'Gust factor 26 kt → +26 kt', 'Gust factor 14 kt → +14 kt', 'Nijak, nárazy se ignorují'], a: 0,
        ex: 'Gust factor = nárazy − průměr = 26 − 14 = 12 kt. FAA AFH: k přibližovací rychlosti přidej polovinu gust factoru. Pro první let po pauze ale tohle počasí není ideální – zvaž osobní minima.', src: AFH },
      { t: 'mc', q: 'Po pauze si nastavíš osobní minima přísnější než zákonná. Co je rozumné pro první lety?', opts: ['Slabý vítr bez nárazů, malá boční složka, dobrá dohlednost a vysoká základna', 'Stejná jako zákonná VFR minima', 'Žádná, instruktor rozhodne', 'Jen „když ostatní létají, můžu taky“'], a: 0,
        ex: 'FAA doporučuje osobní minima (PAVE checklist) a jejich postupné rozšiřování se zkušeností. Po pauze začni klidným dnem – tvůj mozek se bude soustředit na létání, ne na boj s větrem.', src: PHAK },
      { t: 'info', text: 'Další sobota: **vítr 240° 6 kt, CAVOK**. Ideální. Obchůzka hotová, motor spuštěn a zahřátý. Jsi na místě motorové zkoušky.', hud: { phase: 'Motorová zkouška', ias: 0, alt: 1188, rpm: 4000 } },
      { t: 'mc', q: 'Zkouška zapalování na 4000 ot.: L pokles 120 ot., R pokles 260 ot. Co uděláš?', opts: ['Nevzlétat: oba poklesy jsou do 300 ot., ale rozdíl 140 ot. překračuje povolených 115 ot.', 'Vzlétnout, oba poklesy jsou pod 300', 'Zkusit to na vzletu, motor se protočí', 'Vzlétnout a sledovat'], a: 0,
        ex: 'AFM B23 4.4.6: pokles max. 300 ot. a rozdíl mezi okruhy max. 115 ot. Někdy pomůže krátce „vypálit“ svíčky na vyšších otáčkách a zkoušku zopakovat; když to nepomůže, technik.', src: SRC_B23 },
      { t: 'info', text: 'Zkouška zopakovaná: L −110, R −150 ot., rozdíl 40 ot. V pořádku. Ohřev karburátoru ukázal pokles 180 ot. Připravuješ kabinu.' },
      { t: 'order', cl: 'b23-pred-vzletem', n: 6 },
      { t: 'mc', q: 'Vzletový briefing pro sebe: motor vysadí ve 400 ft AGL po vzletu z 24. Co uděláš?', opts: ['Okamžitě potlačit na 67 KIAS a přistát v ploše s malou odchylkou od směru vzletu', 'Zatočit zpátky na dráhu', 'Zkusit nejdřív restart a pak se rozhodnout', 'Udržet stoupací polohu a volat MAYDAY'], a: 0,
        ex: 'AFM B23 3.2.2: nad 150 ft AGL zvolit plochu s malou odchylkou od směru, obrat k dráze až nad 1000 ft. Návrat z malé výšky („impossible turn“) je častou příčinou smrtelných nehod.', src: [SRC_B23, AOPA] },
      { t: 'radio', task: 'Ohlas zahájení pojíždění na LKLN (Líně RADIO 129,005). Letíš okruhy s instruktorem.', lang: 'cs',
        say: 'LÍNĚ RADIO, OKABC, BRISTELL B23, PŘED HANGÁREM, VÝCVIKOVÝ LET, DRÁHA 24 LEVÉ OKRUHY, POJÍŽDÍM NA VYČKÁVACÍ MÍSTO DRÁHY 24',
        alts: [{ t: 'LÍNĚ VĚŽ, OKABC, ŽÁDÁM POJÍŽDĚNÍ NA DRÁHU 24', why: 'LKLN není řízené – stanice je RADIO a o pojíždění nežádáš, ohlašuješ ho.' }, { t: 'OKABC, JEDU NA DRÁHU', why: 'Chybí volaná stanice, typ, poloha a úmysl (VFR Příručka 6.2.2.2).' }],
        ex: 'Vzor podle VFR Příručky ENR 6.2.2.3: „KOLÍN RADIO, OK ABC, CESSNA 172, PŘED HANGÁREM, VÝCVIKOVÝ LET, DRÁHA 06 LEVÉ OKRUHY, POJÍŽDÍM NA VYČKÁVACÍ MÍSTO DRÁHY 06.“', src: VFRM },
      { t: 'atc', lang: 'cs', text: 'OKABC, LÍNĚ RADIO, DRÁHA V POUŽÍVÁNÍ 24, QNH 1018, PROVOZ NEHLÁŠEN' },
      { t: 'radio', task: 'Potvrď informace.', lang: 'cs', say: 'DRÁHA 24, QNH 1018, OKABC',
        alts: [{ t: 'ROZUMÍM, OKABC', why: 'Dráhu v používání a QNH musíš vždy zopakovat (VFR Příručka 6.1).' }, { t: 'QNH 1018', why: 'Chybí dráha a volací znak na konci.' }], src: VFRM },
      { t: 'info', text: 'Vzlet. Rychloměr žije, příďové kolo ve 40, odpoutání v 50, počáteční stoupání 64 KIAS.', hud: { phase: 'Vzlet', ias: 64, alt: 1350, rpm: 5600 } },
      { t: 'mc', q: 'Kdy zatáhneš klapky?', opts: ['Při Vy 74 KIAS, ne níž než 150 ft AGL', 'Hned po odpoutání', 'Až v poloze po větru', 'Při 55 KIAS'], a: 0, ex: 'AFM B23 4.4.7.', src: SRC_B23, hud: { phase: 'Stoupání', ias: 74, alt: 1700, rpm: 5500 } },
      { t: 'info', text: 'Okruh ve 2200 ft. Poloha po větru, checklist před přistáním, klesání před poslední zatáčkou. Na finále tě překvapí, že jsi **vysoko a rychle**: ve 300 ft AGL máš **72 KIAS** a jsi nad sestupovou rovinou.', hud: { phase: 'Finále', ias: 72, alt: 1490, rpm: 3000 } },
      { t: 'mc', q: 'Co teď?', opts: ['Průlet – přiblížení není stabilizované', 'Potlačit, ubrat a dorovnat to u země', 'Strmý skluz až do podrovnání', 'Přistát dlouze, dráha je dost dlouhá'], a: 0,
        ex: 'FAA AFH: stabilizované = rychlost +10/−5 kt od přibližovací, na ose, přistávací konfigurace, rozumné klesání. 72 při cílové 60 je +12 kt a jsi vysoko → průlet. Průlet je normální manévr, ne selhání.', src: AFH },
      { t: 'order', cl: 'b23-prulet', n: 4 },
      { t: 'radio', task: 'Ohlas průlet.', lang: 'cs', say: 'LÍNĚ RADIO OKABC, PROVÁDÍM PRŮLET', alts: [{ t: 'OKABC, PŘERUŠUJI', why: 'Standardní fráze je „PROVÁDÍM PRŮLET“ (VFR Příručka ENR 6.2.3).' }, { t: 'OKABC, GO AROUND', why: 'Česky „PROVÁDÍM PRŮLET“, anglicky „GOING AROUND“ – ne „GO AROUND“ (to je pokyn řídicího).' }], src: VFRM, hud: { phase: 'Průlet', ias: 65, alt: 1600, rpm: 5600 } },
      { t: 'info', text: 'Druhý okruh. Tentokrát dřív ubíráš na poloze po větru a na finále máš 60 KIAS, klapky 25°, na ose. Podrovnání… dosednutí trochu tvrdší a letadlo **odskočí** asi o metr.', hud: { phase: 'Přistání', ias: 52, alt: 1191, rpm: 1800 } },
      { t: 'mc', q: 'Mírné odskočení. Co uděláš?', opts: ['Přidat trochu výkonu, udržet přistávací polohu a nechat letadlo znovu dosednout – při velkém odskoku průlet', 'Rychle potlačit k zemi', 'Prudce přitáhnout', 'Vypnout motor'], a: 0, ex: 'FAA AFH: potlačení při odskoku vede k nárazu na příďové kolo (porpoising). Výkon změkčí další dosednutí; když je odskok velký nebo si nejsi jistý, průlet.', src: AFH },
      { t: 'radio', task: 'Po přistání uvolníš dráhu. Ohlas to.', lang: 'cs', say: 'LÍNĚ RADIO OKABC, UVOLNIL DRÁHU', alts: [{ t: 'OKABC, PŘISTÁL JSEM', why: 'Ostatní potřebují vědět, že je dráha volná: „UVOLNIL DRÁHU“ (VFR Příručka 6.2.2.3).' }], src: VFRM, hud: { phase: 'Pojíždění', ias: 0, alt: 1188, rpm: 1800 } },
      { t: 'info', text: 'Instruktor: „Průlet byl správné rozhodnutí a byl čistý. Příště dřív ubrat na poloze po větru.“ **Tohle je přesně ono** – chyba se poznala a vyřešila. Tak vypadá dobrý pilot.' },
    ],
  },
  {
    id: 'vary', icon: '🗼', title: 'Let do Karlových Varů (řízené letiště)', ac: 'B23', mins: 12,
    desc: 'Příprava, ATIS v angličtině, první volání na věž, povolení do CTR, vyčkávání nad BRAVO, přistání.',
    steps: [
      { t: 'info', text: 'Letíš z LKLN na LKKV a zpět, sám. Vzdálenost asi 75 km. Doma připravuješ let.', hud: { phase: 'Příprava', ias: 0, alt: 1188, rpm: 0 } },
      { t: 'mc', q: 'Kolik paliva musíš mít navíc pro let VFR ve dne (letoun, Part-NCO)?', opts: ['Na let na letiště určení + rezervu na 30 minut letu', '10 minut', '45 minut', 'Stačí plné nádrže, rezerva se nepočítá'], a: 0, ex: 'Part-NCO (NCO.OP.125): VFR den 30 minut navíc (10 minut jen pro lety v dohledu letiště, 45 minut v noci). Po pauze si dej rezervu větší – a k tomu palivo na odlet na náhradní letiště.', src: NCO },
      { t: 'mc', q: 'Co musíš před letem do CTR Karlovy Vary zkontrolovat kromě počasí?', opts: ['NOTAM, aktivitu prostorů (AUP/UUP), VFR Příručku LKKV (body, tratě, frekvence)', 'Jen počasí, zbytek řekne věž', 'Jen NOTAM pro LKLN', 'Nic, VFR let nepotřebuje přípravu'], a: 0, ex: 'Part-NCO (příprava letu): před letem se seznam se všemi dostupnými informacemi pro zamýšlený let. Tratě a body LKKV jsou ve VFR Příručce.', src: [NCO, LKKV] },
      { t: 'mc', q: 'Kterými body se vstupuje do CTR Karlovy Vary?', opts: ['NOVEMBER, ECHO, SIERRA, WHISKEY', 'ALFA a BRAVO', 'Jen ECHO', 'Libovolně, kde se hodí'], a: 0, ex: 'VFR Příručka LKKV: vstupní/výstupní body NOVEMBER (Velká Nejda), ECHO (přehrada Žlutice), SIERRA (Bečov), WHISKEY (Loket). ALFA a BRAVO jsou vyčkávací body.', src: LKKV },
      { t: 'info', text: 'Odlétáš z LKLN, opouštíš okruh směrem na sever. Letíš ve 3000 ft přes Manětín na ECHO (hráz přehrady Žlutice).', hud: { phase: 'Trať', ias: 105, alt: 3000, rpm: 5000 } },
      { t: 'radio', task: 'Ohlas opuštění okruhu na Líně RADIO.', lang: 'cs', say: 'LÍNĚ RADIO OKABC, OPOUŠTÍM OKRUH SEVERNÍM SMĚREM, 2200 STOP, NA KARLOVY VARY', alts: [{ t: 'OKABC KONČÍM', why: 'Řekni, co děláš a kam – ostatní provoz potřebuje vědět, kde jsi.' }], src: VFRM },
      { t: 'info', text: 'Asi 10 minut před CTR si poslechneš **ATIS 127,640**. Je jen anglicky.' },
      { t: 'atc', lang: 'en', text: 'KARLOVY VARY INFORMATION GOLF, RUNWAY IN USE 29, WIND 270 DEGREES 8 KNOTS, VISIBILITY 10 KILOMETRES OR MORE, FEW 4000 FEET, TEMPERATURE 14, DEW POINT 6, QNH 1012, ACKNOWLEDGE INFORMATION GOLF ON FIRST CONTACT' },
      { t: 'mc', q: 'Co sis z ATIS zapsal?', opts: ['Informace GOLF, dráha 29, QNH 1012', 'Informace GOLF, dráha 27, QNH 1014', 'Informace DELTA, dráha 29, QNH 1012', 'Informace GOLF, dráha 11, QNH 1021'], a: 0, ex: 'Při prvním volání potvrdíš písmeno ATIS a zopakuješ QNH. Zapisuj si to – ve stresu se čísla pletou.', src: LKKV },
      { t: 'radio', task: 'Jsi nad Manětínem, ve 3000 ft, asi 4 minuty před ECHO (12 km). Volat musíš nejméně 3 minuty před vstupem do CTR. První volání na VARY VĚŽ 121,230.', lang: 'cs',
        say: 'VARY VĚŽ, OKABC, BRISTELL B23, Z LÍNĚ BEZ LETOVÉHO PLÁNU DO KARLOVÝCH VAR, POLOHA MANĚTÍN 3000 STOP, VSTUPNÍ BOD ECHO VYPOČÍTANÝ ČAS 35, INFORMACE GOLF, QNH 1012, ŽÁDÁM VSTUP DO CTR',
        alts: [{ t: 'VARY VĚŽ, OKABC, ŽÁDÁM PŘISTÁNÍ', why: 'Chybí typ, odkud–kam, poloha, výška, vstupní bod, ATIS a QNH. Řídicí se tě bude muset na všechno doptávat.' }, { t: 'VARY VĚŽ, OKABC, VSTUPUJI DO CTR PŘES ECHO', why: 'Do CTR třídy D nesmíš bez povolení. Žádáš o vstup, neohlašuješ ho.' }],
        ex: 'Struktura podle VFR Příručky ENR 6.2.3.1: stanice – volací znak – typ – (odkud, bez letového plánu, kam) – poloha a výška – vstupní bod a vypočítaný čas – informace + QNH – žádost.', src: [VFRM, LKKV] },
      { t: 'atc', lang: 'cs', text: 'OKABC, VARY VĚŽ, VSTUP DO CTR POVOLEN TRATÍ ECHO 1, NEJVÝŠE 3500 STOP, SQUAWK 4631, QNH 1012, DRÁHA 29, HLASTE BRAVO' },
      { t: 'radio', task: 'Zopakuj povolení.', lang: 'cs', say: 'VSTUP DO CTR POVOLEN TRATÍ ECHO 1, NEJVÝŠE 3500 STOP, SQUAWK 4631, QNH 1012, DRÁHA 29, OZNÁMÍM BRAVO, OKABC',
        alts: [{ t: 'ROZUMÍM, SQUAWK 4631, OKABC', why: 'Povolení, výšku, QNH a dráhu musíš zopakovat.' }, { t: 'ECHO 1, 3500, 4631, OKABC', why: 'Výšku řekni celou s jednotkou a nezapomeň QNH a dráhu.' }], src: VFRM, hud: { phase: 'CTR', ias: 100, alt: 3000, rpm: 5000 } },
      { t: 'mc', q: 'Kam letíš po trati ECHO 1?', opts: ['Na BRAVO (přehrada Stanovice)', 'Na ALFA (hotel Hubertus)', 'Přímo na finále 29', 'Na NOVEMBER'], a: 0, ex: 'VFR Příručka LKKV: příletové tratě ECHO 1, SIERRA 1 a WHISKEY 1 vedou na BRAVO, NOVEMBER 1 na ALFA; nejvýše 3500 ft AMSL.', src: LKKV },
      { t: 'radio', task: 'Jsi nad BRAVO.', lang: 'cs', say: 'OKABC BRAVO, 3500 STOP', alts: [{ t: 'VARY VĚŽ, OKABC, JSEM NAD PŘEHRADOU A ŽÁDÁM PŘISTÁNÍ', why: 'Stručně: volací znak, bod, výška. Řídicí ví, co chceš.' }], src: VFRM },
      { t: 'atc', lang: 'cs', text: 'OKABC, VYČKÁVEJTE NAD BRAVO, PROVOZ NA FINÁLE' },
      { t: 'info', text: 'Podle VFR Příručky LKKV se u BRAVO vyčkává **jižně od bodu** (u ALFA severně). Krouží se mírnými zatáčkami a hlídá výška max. 3500 ft.' },
      { t: 'radio', task: 'Odpověz.', lang: 'cs', say: 'VYČKÁVÁM NAD BRAVO, OKABC', alts: [{ t: 'ROZUMÍM, OKABC', why: 'Pokyn k vyčkávání potvrď jednoznačně: „VYČKÁVÁM NAD BRAVO“ (VFR Příručka).' }], src: VFRM },
      { t: 'mc', q: 'Během kroužení nad BRAVO náhle nic neslyšíš. Co zkontroluješ jako první?', opts: ['Hlasitost, squelch, frekvenci, sluchátka, jističe, PTT – a pak případně 7600', 'Rovnou squawk 7700', 'Hned přistát bez povolení', 'Odletět z CTR a nic nehlásit'], a: 0, ex: 'Nejčastější „selhání spojení“ je chyba obsluhy. Když se spojení neobnoví: 7600, zůstat ve VMC, vysílat naslepo, sledovat světelné signály věže a přistát na nejbližším vhodném letišti (SERA.14083).', src: SERA },
      { t: 'info', text: 'Ukázalo se, že ses loktem dotkl hlasitosti. Spojení je zpátky.' },
      { t: 'atc', lang: 'cs', text: 'OKABC, VSTUPTE DO POLOHY PO VĚTRU DRÁHY 29, HLASTE FINÁLE' },
      { t: 'radio', task: 'Zopakuj.', lang: 'cs', say: 'VSTUPUJI DO POLOHY PO VĚTRU DRÁHY 29, OZNÁMÍM FINÁLE, OKABC', alts: [{ t: 'OZNÁMÍM FINÁLE, OKABC', why: 'Pokyn k zařazení do okruhu s dráhou zopakuj.' }], src: VFRM, hud: { phase: 'Okruh', ias: 85, alt: 3000, rpm: 4400 } },
      { t: 'radio', task: 'Jsi na finále.', lang: 'cs', say: 'OKABC FINÁLE DRÁHY 29', alts: [{ t: 'OKABC, ŽÁDÁM PŘISTÁNÍ', why: 'Ohlas polohu, kterou máš hlásit: „FINÁLE DRÁHY 29“.' }], src: VFRM, hud: { phase: 'Finále', ias: 60, alt: 2400, rpm: 3000 } },
      { t: 'atc', lang: 'cs', text: 'OKABC, DRÁHA 29, VÍTR 280 STUPŇŮ 7 UZLŮ, PŘISTÁNÍ POVOLENO' },
      { t: 'radio', task: 'Zopakuj povolení.', lang: 'cs', say: 'PŘISTÁNÍ POVOLENO DRÁHA 29, OKABC', alts: [{ t: 'ROZUMÍM, OKABC', why: 'Povolení k přistání musíš zopakovat s dráhou.' }, { t: 'PŘISTÁVÁM, OKABC', why: 'Bez dráhy nevíš jistě, že jsi slyšel správně.' }], src: VFRM },
      { t: 'mc', q: 'Ve 200 ft nad prahem: na dráhu vjíždí auto letištní služby. Věž mlčí. Co uděláš?', opts: ['Průlet a ohlásit ho', 'Přistát, auto stihne odjet', 'Snížit rychlost a čekat', 'Zeptat se věže a pokračovat'], a: 0, ex: 'Povolení k přistání neznamená, že je dráha volná – odpovědnost za vyhnutí se překážce máš ty (SERA). Průlet je vždy možnost.', src: [SERA, AFH] },
      { t: 'radio', task: 'Ohlas průlet.', lang: 'cs', say: 'OKABC PROVÁDÍM PRŮLET', alts: [{ t: 'OKABC, NA DRÁZE JE AUTO', why: 'Nejdřív ohlas, co děláš: „PROVÁDÍM PRŮLET“. Důvod můžeš doplnit.' }], src: VFRM, hud: { phase: 'Průlet', ias: 65, alt: 2300, rpm: 5600 } },
      { t: 'info', text: 'Věž se omluví, auto odjede, druhé přiblížení je klidné. Přistál jsi na řízeném letišti, zvládl jsi vyčkávání, výpadek spojení i průlet. **To je hodně práce, kterou jsi udělal dobře.**', hud: { phase: 'Na zemi', ias: 0, alt: 1989, rpm: 1800 } },
    ],
  },
  {
    id: 'efato', icon: '⚠', title: 'Vysazení motoru po vzletu', ac: 'B23', mins: 5,
    desc: 'Rozhodování v sekundách: rychlost, plocha, proč se nevracet, MAYDAY a postup před dosednutím.',
    steps: [
      { t: 'info', text: 'LKLN, dráha 24, sám v B23. Vzlet proběhl normálně, stoupáš 74 KIAS, klapky zatažené.', hud: { phase: 'Stoupání', ias: 74, alt: 1600, rpm: 5500 } },
      { t: 'info', text: 'Ve **400 ft AGL** motor zakašle a utichne. Vrtule se jen protáčí. Nos je pořád ve stoupací poloze a rychlost padá: 68… 64…', hud: { phase: 'PORUCHA', ias: 62, alt: 1590, rpm: 0 } },
      { t: 'mc', q: 'Úplně první pohyb?', opts: ['Potlačit – nastavit klouzání 67 KIAS', 'Zkontrolovat palivový kohout', 'Volat MAYDAY', 'Zatočit k dráze'], a: 0, ex: 'V stoupací poloze bez výkonu se křídlo rychle blíží kritickému úhlu náběhu (FAA AFH). AFM B23 3.2.2 začíná rychlostí klouzání 67 KIAS.', src: [SRC_B23, AFH], hud: { phase: 'Klouzání', ias: 67, alt: 1560, rpm: 0 } },
      { t: 'mc', q: 'Kam přistaneš?', opts: ['Do plochy s malou odchylkou od směru vzletu', 'Zpátky na dráhu 06 – obratem o 180°', 'Na nejbližší silnici za lesem vlevo', 'Rovně do lesa, přestože 20° vpravo je volné pole'], a: 0, ex: 'AFM B23: nad 150 ft AGL plocha s malou odchylkou od směru, obrat zpět až nad 1000 ft AGL. Obrat zpět ze 400 ft vyžaduje strmou zatáčku blízko pádové rychlosti – typický scénář smrtelné vývrtky. Mírná zatáčka k volné ploše je v pořádku; a kdyby žádná nebyla, řízené přistání do stromů minimální rychlostí je pořád mnohem lepší než ztráta kontroly (FAA AFH).', src: [SRC_B23, AOPA] },
      { t: 'mc', q: 'Zbývá asi 30 sekund. Co stihneš z checklistu?', opts: ['Palivo OFF, zapalování OFF, pásy, klapky dle potřeby, Master OFF až po vysunutí klapek – ale letět má přednost', 'Celý restart motoru podle 3.3', 'Nic, jen MAYDAY', 'Zjistit příčinu poruchy'], a: 0, ex: 'AFM 3.2.2: palivové čerpadlo OFF, kohout ZAVŘÍT, zapalování VYPNOUT, pásy, Master OFF (den) – po vypnutí Masteru nejdou ovládat elektrické klapky. Restart v této výšce nestihneš.', src: SRC_B23 },
      { t: 'radio', task: 'Pokud je čas, krátké tísňové volání na Líně RADIO.', lang: 'cs', say: 'MAYDAY MAYDAY MAYDAY, LÍNĚ RADIO, OKABC, VYSAZENÍ MOTORU, PŘISTÁVÁM DO POLE ZA DRÁHOU 24, 1 OSOBA NA PALUBĚ',
        alts: [{ t: 'PAN PAN, OKABC, MÁM PROBLÉM S MOTOREM', why: 'Vysazení motoru s nouzovým přistáním je tíseň – MAYDAY, ne PAN PAN.' }, { t: 'LÍNĚ RADIO, OKABC, ASI BUDU MUSET PŘISTÁT', why: 'Jasně řekni MAYDAY ×3, co se stalo a kde přistáváš. Ale jen pokud to nebrání létání.' }],
        ex: 'SERA.14095: MAYDAY ×3, stanice, volací znak, povaha tísně, úmysl, poloha. Pravidlo: Aviate – Navigate – Communicate.', src: [SERA, VFRM] },
      { t: 'info', text: 'Plocha je obilné pole přímo za koncem dráhy, mírně vpravo. Klapky 25°, Master OFF, podrovnání co nejpomaleji. Dosednutí, letadlo zastaví.', hud: { phase: 'Na zemi', ias: 0, alt: 1150, rpm: 0 } },
      { t: 'mc', q: 'Po zastavení?', opts: ['Opustit letadlo a vzdálit se – riziko úniku paliva a požáru; pak volat pomoc', 'Zůstat v kabině a čekat', 'Zkusit nastartovat a odjet', 'Nejdřív vyfotit škody'], a: 0, ex: 'Po nouzovém přistání hrozí únik paliva a požár; AFM B23 3.6.5 výslovně požaduje co nejrychlejší opuštění letadla po převrácení. Stejná zásada platí po každém tvrdém nouzovém přistání.', src: SRC_B23 },
      { t: 'info', text: 'Tohle je scénář, který chceš mít „v rukou“, ne v hlavě. Projdi si ho na židli (Návrat → Létání na židli) před každým letem: **„Pod 150 ft rovně. Nad 150 ft malá odchylka. Nad 1000 ft možná obrat.“**' },
    ],
  },
  {
    id: 'pocasi', icon: '🌧', title: 'Počasí se kazí na trati', ac: 'B23', mins: 6,
    desc: 'Klesající základna, obrat o 180°, požádání o pomoc a preventivní přistání s motorem.',
    steps: [
      { t: 'info', text: 'Letíš z Varů zpět na LKLN ve 3000 ft. Předpověď slibovala základnu 3500 ft, ale před tebou je šedo, začíná mrholit a dohlednost klesá. Pod tebou kopce kolem 2000 ft.', hud: { phase: 'Trať', ias: 105, alt: 3000, rpm: 5000 } },
      { t: 'mc', q: 'Co je nejlepší udělat teď?', opts: ['Včas se otočit o 180° zpátky do dobrého počasí a rozhodnout dál', 'Klesnout pod mraky a pokračovat', 'Prolétnout to, za kopcem bude líp', 'Vystoupat nad mraky'], a: 0, ex: 'FAA AFH (kap. 18): klíčem je nenechat se vtáhnout. Pokračování „ještě kousek“ pod klesající základnou je klasická past, končící vletem do mraků nebo nárazem do terénu.', src: AFH },
      { t: 'info', text: 'Otočil jsi se. Jenže i za tebou se mezitím zhoršilo. Jsi mezi přeháňkami, základna asi 2800 ft, dohlednost 3–4 km.', hud: { phase: 'Obrat', ias: 95, alt: 2700, rpm: 4800 } },
      { t: 'mc', q: 'Jak si nejlépe pomůžeš?', opts: ['Kontaktovat PRAHA INFORMATION a požádat o pomoc (nejbližší letiště, počasí)', 'Nikomu nic neříkat, abych neměl problém', 'Squawk 7500', 'Vypnout transpondér'], a: 0, ex: 'FIS ti může dát počasí na letištích kolem a navést tě. Požádat o pomoc včas je známka dobrého pilota. 7500 je kód pro nezákonné ovládnutí letadla!', src: SERA },
      { t: 'radio', task: 'Požádej FIS o pomoc s pilností (PAN PAN). Jsi 10 km jižně od Karlových Varů.', lang: 'cs',
        say: 'PAN PAN, PAN PAN, PAN PAN, PRAHA INFORMATION, OKABC, BRISTELL B23, ZHORŠENÉ POČASÍ, 10 KM JIŽNĚ KARLOVY VARY, 2700 STOP, ŽÁDÁM POMOC S NAVEDENÍM NA NEJBLIŽŠÍ LETIŠTĚ',
        alts: [{ t: 'MAYDAY MAYDAY MAYDAY, OKABC, PRŠÍ', why: 'Zatím nejsi v bezprostředním nebezpečí – PAN PAN (pilnost) je přesnější. MAYDAY je na místě, pokud ztratíš vidění země nebo ovladatelnost.' }, { t: 'PRAHA INFORMATION, OKABC, KDE JSEM?', why: 'Řekni, kde si myslíš, že jsi, výšku, problém a co potřebuješ.' }],
        ex: 'SERA.14095: PAN PAN ×3, stanice, volací znak, povaha problému, úmysl, poloha a výška.', src: [SERA, VFRM] },
      { t: 'info', text: 'FIS ti dá kurz na Karlovy Vary, kde je základna 2500 ft. Jenže se rychle stmívá přeháňkou, která leží přímo na trati. Pod tebou je velká posekaná louka.', hud: { phase: 'Rozhodnutí', ias: 90, alt: 2600, rpm: 4600 } },
      { t: 'mc', q: 'Rozhodl ses pro preventivní přistání s motorem. Jak začneš?', opts: ['Rychlost 67, plocha s ohledem na vítr, ohlásit místo, nízký průlet proti větru vpravo od plochy s klapkami 10° a prohlédnout ji', 'Rovnou přistát bez prohlídky', 'Kroužit, dokud se počasí nezlepší', 'Vypnout motor a přistát jako bez motoru'], a: 0, ex: 'AFM B23 3.6.2: rychlost 67 KIAS, vrtule vzletová poloha, vyvážení, plocha podle větru, ohlásit místo, nízký průlet proti větru po pravé straně plochy s klapkami 10°, pak okruh a přiblížení.', src: SRC_B23 },
      { t: 'order', cl: null, items: ['Rychlost 67 KIAS, vrtule vzletová poloha, vyvážit', 'Vybrat plochu s ohledem na vítr', 'Ohlásit místo přistání rádiem', 'Nízký průlet proti větru po pravé straně plochy, klapky 10°', 'Okruh a přiblížení', 'Klapky dle potřeby, plyn volnoběh, dosednutí', 'Po zastavení: vše OFF, kohout zavřít, hledat pomoc'], title: 'Preventivní přistání (AFM 3.6.2)' },
      { t: 'mc', q: 'Proč je preventivní přistání lepší řešení než čekat?', opts: ['Přistáváš s motorem, sám si vybereš plochu a máš čas ji prohlédnout – z nouzového přistání bez motoru už nic z toho mít nemusíš', 'Není lepší, vždycky je lepší letět dál', 'Protože je to levnější', 'Protože to chce předpis'], a: 0, ex: 'FAA AFH: preventivní přistání je obvykle méně nebezpečné, pokud ho pilot neodkládá, dokud se z něj nestane nouzové.', src: AFH },
      { t: 'info', text: 'Přistání na louce bylo klidné. Zavolal jsi FIS a pak domů. Druhý den, za dobrého počasí, letadlo po kontrole odletí. **Žádný instruktor ti za tohle rozhodnutí nevynadá – naopak.**', hud: { phase: 'Na zemi', ias: 0, alt: 1700, rpm: 0 } },
    ],
  },
];

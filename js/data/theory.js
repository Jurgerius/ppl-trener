// PPL(A) theory review: the nine EASA subjects (Part-FCL, AMC1 FCL.210 / FCL.215 syllabus).
// a = index of the correct option. Every question names its source.
import { SRC_B23 } from './aircraft.js';

const SERA = { t: 'SERA (EU) 923/2012', url: 'https://www.easa.europa.eu/en/downloads/136676/en' };
const FCL = { t: 'EASA Part-FCL (EU) 1178/2011', url: 'https://www.easa.europa.eu/en/downloads/115485/en' };
const MED = { t: 'EASA Part-MED', url: 'https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-aircrew-regulation-eu-no-11782011' };
const NCO = { t: 'EASA Part-NCO', url: 'https://www.easa.europa.eu/en/document-library/easy-access-rules/easy-access-rules-air-operations-regulation-eu-no-9652012' };
const VFRM = { t: 'ŘLP ČR VFR Příručka', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_1_cz.html' };
const PHAK = { t: 'FAA PHAK FAA-H-8083-25C', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf' };
const AFH = { t: 'FAA Airplane Flying Handbook FAA-H-8083-3C', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf' };
const AIM = { t: 'FAA Aeronautical Information Manual', url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/' };
const AWH = { t: 'FAA Aviation Weather Handbook FAA-H-8083-28', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-28' };
const WMO = { t: 'WMO No. 306 / ICAO Annex 3 (METAR, TAF)', url: 'https://library.wmo.int/idurl/4/35713' };
const RTF = { t: 'ICAO Doc 9432 Manual of Radiotelephony', url: 'https://www.icao.int/publications/pages/publication.aspx?docnum=9432' };
const UKSS7 = { t: 'UK CAA Safety Sense 7 – Aeroplane Performance', url: 'https://www.caa.co.uk/media/fl0bclwm/ss07-aeroplane-performance.pdf' };
const ROTAX = { t: 'Rotax 912 Operators Manual', url: 'https://www.flyrotax.com/services/technical-documentation' };
const A12 = { t: 'ICAO Annex 12 – pátrání a záchrana', url: 'https://www.icao.int/safety/ism/ICAO%20Annexes/Annex%2012.pdf' };

export const THEORY_DECKS = [
  { id: 'th-pravo', code: '010', title: 'Letecké právo', icon: '⚖', desc: 'Průkazy, pravidla létání, prostory, signály', questions: [
    { id: 't-pr1', q: 'Smí držitel PPL(A) (bez osvědčení instruktora) létat za úplatu?', opts: ['Ne; smí jen sdílet přímé náklady letu s cestujícími', 'Vozit cestující za peníze', 'Létat vyhlídkové lety pro aerolinku', 'Vlekat kluzáky za odměnu bez omezení'], a: 0, ex: 'FCL.205.A: bez odměny (výjimka: držitel osvědčení instruktora/zkoušejícího za výcvik). Sdílení přímých nákladů povoluje nařízení (EU) 965/2012 čl. 6.', src: FCL },
    { id: 't-pr2', q: 'Podmínka pro let s cestujícími (recency)?', opts: ['3 vzlety, přiblížení a přistání v posledních 90 dnech', '5 přistání za 30 dní', '1 let za rok', '3 hodiny za 6 měsíců'], a: 0, ex: 'FCL.060(b)(1). V noci navíc aspoň 1 vzlet a přistání v noci, pokud nemáš IR.', src: FCL },
    { id: 't-pr3', q: 'Platnost kvalifikace SEP(land)?', opts: ['24 měsíců', '12 měsíců', '36 měsíců', 'Neomezená'], a: 0, ex: 'FCL.740(a); prodloužení řeší FCL.740.A.', src: FCL },
    { id: 't-pr4', q: 'Prodloužení SEP zkušeností – co je potřeba během 12 měsíců před koncem platnosti?', opts: ['12 h letu (z toho 6 h PIC), 12 vzletů a přistání a výcvikový let aspoň 1 h s instruktorem', '6 h letu a přezkoušení', '10 přistání', 'Jen lékařská prohlídka'], a: 0, ex: 'FCL.740.A(b)(1)(ii). Jinak přezkoušení odbornosti se zkoušejícím.', src: FCL },
    { id: 't-pr5', q: 'Platnost medicíny třídy 2 pro pilota mladšího 40 let?', opts: ['60 měsíců', '24 měsíců', '12 měsíců', '48 měsíců'], a: 0, ex: 'MED.A.045: do 40 let 60 měsíců (ale nejdéle do 42. narozenin), 40–50 let 24 měsíců, nad 50 let 12 měsíců.', src: MED },
    { id: 't-pr6', q: 'Dvě letadla se sbíhají ve stejné výšce. Kdo dává přednost?', opts: ['Ten, kdo má druhé letadlo po své pravé straně', 'Ten, kdo má druhé letadlo vlevo', 'Rychlejší', 'Výše letící'], a: 0, ex: 'SERA.3210(c)(2): přednost má letadlo zprava.', src: SERA },
    { id: 't-pr7', q: 'Dvě letadla letí proti sobě. Co udělají?', opts: ['Obě uhnou doprava', 'Obě uhnou doleva', 'Výše letící stoupá', 'Pomalejší uhne'], a: 0, ex: 'SERA.3210(c)(1).', src: SERA },
    { id: 't-pr8', q: 'Předjíždíš pomalejší letadlo. Jak?', opts: ['Uhnutím doprava; předjížděný má přednost', 'Uhnutím doleva', 'Podletem', 'Přeletem nad ním'], a: 0, ex: 'SERA.3210(c)(3).', src: SERA },
    { id: 't-pr9', q: 'Minimální výška VFR nad hustě zastavěnou oblastí?', opts: ['1000 ft nad nejvyšší překážkou v okruhu 600 m', '500 ft nad zemí', '1500 ft AMSL', '300 m nad zemí'], a: 0, ex: 'SERA.5005(f)(1). Jinde 500 ft nad zemí nebo vodou (SERA.5005(f)(2)).', src: SERA },
    { id: 't-pr10', q: 'Zvláštní let VFR (SVFR) v CTR – minimální dohlednost a základna?', opts: ['1500 m a 600 ft', '5 km a 1500 ft', '800 m a 500 ft', '3 km a 1000 ft'], a: 0, ex: 'SERA.5010: dohlednost u země aspoň 1500 m, základna aspoň 600 ft, rychlost do 140 kt.', src: SERA },
    { id: 't-pr11', q: 'VFR cestovní hladina při magnetickém traťovém úhlu 090° (nad 3000 ft AGL)?', opts: ['Liché tisíce + 500 ft (např. FL 055)', 'Sudé tisíce + 500 ft', 'Liché tisíce', 'Jakákoli'], a: 0, ex: 'SERA Dodatek 3: 000–179° liché + 500 ft, 180–359° sudé + 500 ft.', src: SERA },
    { id: 't-pr12', q: 'Převodní nadmořská výška (TA) v ČR?', opts: ['5000 ft AMSL', '3000 ft AMSL', '6000 ft AMSL', 'FL 100'], a: 0, ex: 'AIP ČR / VFR Příručka.', src: VFRM },
    { id: 't-pr13', q: 'Světelný signál: nepřerušované zelené světlo letadlu ve vzduchu znamená…', opts: ['Povoleno přistát', 'Vrať se na přistání', 'Dej přednost a krouži', 'Letiště nebezpečné'], a: 0, ex: 'SERA Dodatek 1: zelené stálé = povoleno přistát; zelené přerušované = vrať se na přistání.', src: SERA },
    { id: 't-pr14', q: 'Přerušované červené světlo letadlu ve vzduchu?', opts: ['Letiště nebezpečné, nepřistávej', 'Povoleno přistát', 'Pokračuj v okruhu, dej přednost', 'Vrať se na stání'], a: 0, ex: 'Stálé červené = dej přednost a pokračuj v kroužení; přerušované červené = nepřistávej.', src: SERA },
    { id: 't-pr15', q: 'Na zemi: přerušované bílé světlo znamená…', opts: ['Vrať se na výchozí místo na letišti', 'Povoleno pojíždět', 'Stůj', 'Uvolni přistávací plochu'], a: 0, ex: 'SERA Dodatek 1. Na zemi: zelené stálé = vzlet, zelené přerušované = pojíždění, červené stálé = stůj, červené přerušované = uvolni plochu.', src: SERA },
    { id: 't-pr16', q: 'Tě zachytí vojenské letadlo a kývá křídly před tebou. Co uděláš?', opts: ['Zakývám křídly, následuji ho, 121,5 MHz, odpovídač 7700 (není-li jinak určeno)', 'Uletím pryč', 'Ignoruji', 'Nastavím 7500'], a: 0, ex: 'SERA.11015 a Dodatek 1: rozumím, poslechnu.', src: SERA },
    { id: 't-pr17', q: 'Jazyková způsobilost úrovně 4 platí…', opts: ['4 roky', '6 let', 'Neomezeně', '2 roky'], a: 0, ex: 'FCL.055: úroveň 4 – 4 roky, úroveň 5 – 6 let, úroveň 6 – bez omezení.', src: FCL },
    { id: 't-pr18', q: 'Kdo odpovídá za to, že let proběhne podle pravidel, i když ATC dalo povolení?', opts: ['Velitel letadla', 'Řídící', 'Provozovatel letiště', 'Instruktor na zemi'], a: 0, ex: 'SERA.2010: velitel letadla odpovídá za provoz letadla, i když řídí letadlo jiný.', src: SERA },
  ] },

  { id: 'th-clovek', code: '040', title: 'Lidská výkonnost', icon: '🧠', desc: 'Fyziologie, iluze, rozhodování, stres', questions: [
    { id: 't-hp1', q: 'Kdy musí pilot podle Part-NCO používat kyslík (nepřetlaková kabina)?', opts: ['Nad 10 000 ft déle než 30 min a vždy nad 13 000 ft', 'Vždy nad 8000 ft', 'Jen nad FL 150', 'Nikdy, je to doporučení'], a: 0, ex: 'NCO.OP.190.', src: NCO },
    { id: 't-hp2', q: 'Nejzrádnější na hypoxii je, že…', opts: ['Pilot ji sám nepozná – cítí se dobře, úsudek slábne', 'Vždy bolí hlava', 'Projeví se jen v noci', 'Projeví se až nad 20 000 ft'], a: 0, ex: 'FAA PHAK kap. 17: příznaky jsou plíživé (euforie, zhoršený úsudek).', src: PHAK },
    { id: 't-hp3', q: 'Ucítíš výfukové plyny a bolí tě hlava. Co uděláš?', opts: ['Topení vypnout, větrání otevřít, přistát co nejdřív', 'Topení naplno', 'Stoupat výš', 'Pokračovat, to přejde'], a: 0, ex: 'Podezření na CO (FAA PHAK). CO se váže na hemoglobin mnohem silněji než kyslík.', src: PHAK },
    { id: 't-hp4', q: 'Brnění rtů a prstů, závrať, rychlé dýchání ve stresu. Co to je a co pomůže?', opts: ['Hyperventilace – zpomalit dýchání, mluvit nahlas', 'Hypoxie – stoupat', 'Otrava CO – topení', 'Únava – kafe'], a: 0, ex: 'FAA PHAK kap. 17.', src: PHAK },
    { id: 't-hp5', q: 'Jak dlouho nelétat po potápění s přístrojem bez dekompresních zastávek?', opts: ['Aspoň 12 h (s dekompresí 24 h)', '2 h', '1 h', 'Není omezení'], a: 0, ex: 'FAA AIM 8-1-2 (do 8000 ft výšky kabiny).', src: AIM },
    { id: 't-hp6', q: 'Úzká dráha v porovnání s obvyklou vytváří dojem, že jsi…', opts: ['Výš, než ve skutečnosti – hrozí nízké přiblížení', 'Níž, než ve skutečnosti', 'Rychlejší', 'Na sestupu'], a: 0, ex: 'FAA PHAK kap. 17: úzká/dlouhá dráha → pocit vysoko → pilot letí nízko. Široká → opačně.', src: PHAK },
    { id: 't-hp7', q: 'Dráha stoupá směrem od tebe (upslope). Jaký dojem?', opts: ['Že jsi vysoko – tendence letět nízko', 'Že jsi nízko', 'Žádný', 'Že jsi rychlý'], a: 0, ex: 'FAA PHAK kap. 17.', src: PHAK },
    { id: 't-hp8', q: 'Při silném zrychlení v mracích má pilot pocit…', opts: ['Stoupání (nos nahoru) – somatogravická iluze', 'Klesání', 'Zatáčky vlevo', 'Žádný'], a: 0, ex: 'Pilot pak potlačí a může narazit do terénu (FAA PHAK).', src: PHAK },
    { id: 't-hp9', q: 'Letadlo na kolizním kurzu se v okně…', opts: ['Nehýbe a jen se zvětšuje', 'Rychle pohybuje do strany', 'Vždy bliká', 'Hýbe nahoru'], a: 0, ex: 'FAA PHAK / AIM: stálá poloha v zorném poli = kolizní kurz.', src: PHAK },
    { id: 't-hp10', q: 'Doporučená technika rozhlížení?', opts: ['Krátké pohyby očí po úsecích max. ~10°, každý aspoň 1 s', 'Plynulé přejíždění pohledem', 'Dívat se jen dopředu', 'Jen při zatáčkách'], a: 0, ex: 'FAA PHAK kap. 17 / AIM 8-1-6.', src: PHAK },
    { id: 't-hp11', q: '„To se mi nemůže stát.“ Která nebezpečná postoj to je a protilék?', opts: ['Nezranitelnost – „Může se to stát i mně“', 'Machismus – „Riskovat je hloupé“', 'Rezignace – „Nejsem bezmocný“', 'Impulzivita – „Ne tak rychle“'], a: 0, ex: 'FAA PHAK kap. 2: pět nebezpečných postojů a jejich protilátky.', src: PHAK },
    { id: 't-hp12', q: 'Co je „get-there-itis“?', opts: ['Tlak doletět do cíle navzdory zhoršujícím se podmínkám', 'Strach z letu', 'Nemoc z výšky', 'Únava po letu'], a: 0, ex: 'Plan continuation bias – hlavní faktor nehod VFR do IMC (FAA PHAK).', src: PHAK },
    { id: 't-hp13', q: 'IMSAFE je kontrola…', opts: ['Pilota: nemoc, léky, stres, alkohol, únava, jídlo/emoce', 'Letadla', 'Počasí', 'Paliva'], a: 0, ex: 'FAA PHAK kap. 2.', src: PHAK },
    { id: 't-hp14', q: 'Proč se v noci nedívat přímo na slabé světlo?', opts: ['Střed sítnice (čípky) vidí ve tmě špatně, lépe periferií (tyčinky)', 'Oslní tě', 'Nemá to vliv', 'Kvůli brýlím'], a: 0, ex: 'FAA PHAK kap. 17: noční vidění – dívat se kousek vedle.', src: PHAK },
    { id: 't-hp15', q: 'Rýma a let: hlavní riziko?', opts: ['Bolest/poškození ucha a dutin při klesání (nevyrovnaný tlak)', 'Hypoxie', 'Hyperventilace', 'Žádné'], a: 0, ex: 'FAA PHAK kap. 17. Při klesání je vyrovnání nejtěžší.', src: PHAK },
  ] },

  { id: 'th-meteo', code: '050', title: 'Meteorologie', icon: '☁', desc: 'Atmosféra, vítr, oblaky, fronty, námraza, METAR/TAF', questions: [
    { id: 't-me1', q: 'Mezinárodní standardní atmosféra u hladiny moře?', opts: ['15 °C, 1013,25 hPa, pokles ~2 °C/1000 ft', '20 °C, 1000 hPa', '0 °C, 1013 hPa', '15 °C, 1020 hPa, pokles 3 °C/1000 ft'], a: 0, ex: 'ICAO ISA (FAA PHAK kap. 4).', src: PHAK },
    { id: 't-me2', q: 'Odhad základny kupovité oblačnosti z teploty a rosného bodu?', opts: ['(T − Td) × 400 ft', '(T − Td) × 100 ft', '(T + Td) × 400 ft', 'T × 1000 ft'], a: 0, ex: 'Např. 18 °C a 8 °C → 10 × 400 = 4000 ft nad zemí (FAA AWH).', src: AWH },
    { id: 't-me3', q: 'Radiační mlha vzniká hlavně…', opts: ['Za jasné noci se slabým větrem a vlhkým vzduchem', 'Při silném větru', 'Odpoledne v létě', 'Při přechodu studené fronty'], a: 0, ex: 'FAA AWH.', src: AWH },
    { id: 't-me4', q: 'Advekční mlha vzniká, když…', opts: ['Teplý vlhký vzduch proudí nad studený povrch', 'Za bezvětří v noci', 'Vzduch stoupá po svahu', 'Prší ze studené fronty'], a: 0, ex: 'FAA AWH. Na rozdíl od radiační se drží i při větru.', src: AWH },
    { id: 't-me5', q: 'Typické počasí při přechodu studené fronty?', opts: ['Kupovitá oblačnost, přeháňky, bouřky, nárazovitý vítr, po přechodu lepší dohlednost', 'Dlouhý trvalý déšť a nízká vrstevnatá oblačnost', 'Mlha', 'Jasno a bezvětří'], a: 0, ex: 'FAA AWH. Trvalý déšť s vrstevnatou oblačností je typický pro teplou frontu.', src: AWH },
    { id: 't-me6', q: 'Na severní polokouli stojíš zády k větru. Kde je tlaková níže?', opts: ['Vlevo', 'Vpravo', 'Před tebou', 'Za tebou'], a: 0, ex: 'Buys-Ballotův zákon.', src: PHAK },
    { id: 't-me7', q: 'Jak se mění vítr se stoupáním od země (severní polokoule)?', opts: ['Stáčí se doprava (vpravo) a zesiluje', 'Stáčí se doleva a slábne', 'Nemění se', 'Vždy slábne'], a: 0, ex: 'U země tření zpomaluje a stáčí vítr doleva (k níži); výš to mizí.', src: AWH },
    { id: 't-me8', q: 'Karburátorová námraza může vzniknout…', opts: ['I při teplotách kolem +25 °C a víc při vysoké vlhkosti, hlavně při sníženém výkonu', 'Jen pod 0 °C', 'Jen v mracích', 'Jen při plném výkonu'], a: 0, ex: 'FAA PHAK kap. 7: až do ~38 °C a vlhkosti od 50 %.', src: PHAK },
    { id: 't-me9', q: 'Od silné bouřky (CB) se drž aspoň…', opts: ['~20 NM', '2 NM', '500 m', 'Pod základnou je to bezpečné'], a: 0, ex: 'FAA AWH / AC 00-24: krupobití a turbulence i daleko od CB; pod základnou hrozí střih větru a downbursty.', src: AWH },
    { id: 't-me10', q: 'Tři stádia bouřky?', opts: ['Kumulové, zralé, rozpadové', 'Teplé, studené, okluzní', 'Ranní, polední, večerní', 'Vznik, mlha, déšť'], a: 0, ex: 'FAA AWH. Zralé stádium = srážky a sestupné proudy.', src: AWH },
    { id: 't-me11', q: 'CAVOK znamená…', opts: ['Dohlednost ≥ 10 km, žádná oblačnost pod 5000 ft (nebo MSA), žádné CB/TCU, žádné význačné počasí', 'Jasno bez oblaků', 'Dohlednost nad 5 km', 'Bezvětří'], a: 0, ex: 'ICAO Annex 3 / WMO.', src: WMO },
    { id: 't-me12', q: 'V TAF: TEMPO 1214/1218 4000 SHRA znamená…', opts: ['Dočasně (méně než hodinu a dohromady méně než polovinu období) 4 km v přeháňkách', 'Trvale od 12:14', 'Postupná změna', 'Pravděpodobnost 40 %'], a: 0, ex: 'WMO No. 306: TEMPO = dočasné kolísání.', src: WMO },
    { id: 't-me13', q: 'Inverze je…', opts: ['Vrstva, kde teplota s výškou roste – stabilní, drží zákal a mlhu', 'Vrstva s bouřkami', 'Silný vítr', 'Pokles tlaku'], a: 0, ex: 'FAA AWH.', src: AWH },
    { id: 't-me14', q: 'Kde hledat rotor u horské vlny?', opts: ['Na závětrné straně hřebene, pod hřebeny vln', 'Na návětrné straně', 'Nad vrcholy kupy', 'Nikde, je to mýtus'], a: 0, ex: 'FAA AWH: silná turbulence v rotoru, často s oblakem rotoru.', src: AWH },
    { id: 't-me15', q: 'METAR LKKV 241020Z 25012G25KT… Co znamená G25?', opts: ['Nárazy do 25 kt', 'Dohlednost 25 km', 'Teplota 25 °C', 'Vítr z 250°'], a: 0, ex: 'WMO No. 306.', src: WMO },
    { id: 't-me16', q: 'Teplota 4 °C, rosný bod 3 °C, večer, slábne vítr. Co čekat?', opts: ['Mlhu nebo nízkou oblačnost', 'Bouřky', 'Výbornou dohlednost', 'Silný vítr'], a: 0, ex: 'Malý rozdíl T−Td a ochlazování = nasycení (FAA AWH).', src: AWH },
  ] },

  { id: 'th-komunikace', code: '090', title: 'Komunikace', icon: '📡', desc: 'Postupy RT, tíseň, ztráta spojení', questions: [
    { id: 't-co1', q: 'Co musíš vždy zopakovat (readback)?', opts: ['Dráhu, QNH, kód odpovídače, kurzy, výšky/hladiny, povolení, frekvence', 'Jen pozdrav', 'Vítr a teplotu', 'Nic, stačí ROGER'], a: 0, ex: 'SERA.8015(e) / ICAO Doc 9432.', src: SERA },
    { id: 't-co2', q: 'WILCO znamená…', opts: ['Rozuměl jsem a vyhovím', 'Opakujte', 'Přijal jsem (jen příjem)', 'Konec spojení'], a: 0, ex: 'ROGER = přijal jsem; WILCO = rozumím a vyhovím (Doc 9432).', src: RTF },
    { id: 't-co3', q: 'Tísňové volání začíná…', opts: ['MAYDAY MAYDAY MAYDAY', 'PAN PAN PAN PAN', 'SECURITÉ ×3', 'HELP'], a: 0, ex: 'Naléhavost = PAN PAN ×3. Doc 9432 / SERA.14095.', src: RTF },
    { id: 't-co4', q: 'Co obsahuje tísňová zpráva (po MAYDAY)?', opts: ['Volaná stanice, volací znak, povaha nouze, úmysl, poloha, výška, kurz, další', 'Jen volací znak', 'Počasí a QNH', 'Číslo licence'], a: 0, ex: 'SERA.14095 / Doc 9432.', src: SERA },
    { id: 't-co5', q: 'Nouzová kmitočet?', opts: ['121,500 MHz', '123,450 MHz', '118,000 MHz', '122,800 MHz'], a: 0, ex: 'ICAO Annex 10.', src: RTF },
    { id: 't-co6', q: 'Kód odpovídače při ztrátě spojení?', opts: ['7600', '7700', '7500', '7000'], a: 0, ex: '7500 = protiprávní čin, 7700 = nouze (SERA.13005 / Annex 10).', src: SERA },
    { id: 't-co7', q: 'Stupnice čitelnosti „slyším vás 3“ znamená…', opts: ['Čitelné s obtížemi', 'Nečitelné', 'Dokonale čitelné', 'Čitelné občas'], a: 0, ex: '1 nečitelné, 2 občas čitelné, 3 s obtížemi, 4 čitelné, 5 dokonale (Doc 9432).', src: RTF },
    { id: 't-co8', q: 'Ztráta spojení VFR v řízeném prostoru – základní postup?', opts: ['7600, pokračovat VMC, přistát na nejbližším vhodném letišti, ohlásit příletem; vysílat naslepo', 'Pokračovat v CTR bez povolení', 'Kroužit až do obnovení spojení', 'Vypnout odpovídač'], a: 0, ex: 'SERA.14083.', src: SERA },
    { id: 't-co9', q: 'Co znamená „STANDBY“?', opts: ['Počkejte, zavolám vám', 'Pokračujte', 'Opakujte', 'Ano'], a: 0, ex: 'Doc 9432.', src: RTF },
    { id: 't-co10', q: 'Jak se v RT řekne číslo 3500 ft (anglicky)?', opts: ['TREE TOUSAND FIFE HUNDRED FEET', 'THIRTY FIVE HUNDRED', 'THREE FIVE ZERO ZERO', 'THREE POINT FIVE'], a: 0, ex: 'Doc 9432: tisíce a stovky.', src: RTF },
    { id: 't-co11', q: 'Kdy smíš na řízeném letišti vstoupit na dráhu?', opts: ['Až po výslovném povolení (a jeho zopakování)', 'Když je dráha volná', 'Po hlášení „připraven“', 'Když se nikdo neozývá'], a: 0, ex: 'Pravidla letištního provozu (SERA, VFR Příručka) a ICAO Doc 9432.', src: SERA },
    { id: 't-co12', q: 'Na letišti bez ATS (jen stanice RADIO, bez ATC i AFIS) „povolení k přistání“…', opts: ['Nedostaneš – dostaneš informace, rozhoduješ sám', 'Dostaneš od RADIO', 'Musíš si vyžádat', 'Dává ho FIS'], a: 0, ex: 'Stanice RADIO poskytuje jen informace (VFR Příručka).', src: VFRM },
  ] },

  { id: 'th-aerodynamika', code: '080', title: 'Základy letu', icon: '🪽', desc: 'Vztlak, odpor, pády, stabilita, zatáčky', questions: [
    { id: 't-ae1', q: 'Zdvojnásobíš rychlost při stejném úhlu náběhu. Vztlak…', opts: ['Vzroste 4×', 'Vzroste 2×', 'Nezmění se', 'Klesne'], a: 0, ex: 'L = ½ρv²SCL – roste s druhou mocninou rychlosti (FAA PHAK kap. 5).', src: PHAK },
    { id: 't-ae2', q: 'Pád nastane, když…', opts: ['Překročíš kritický úhel náběhu – při jakékoli rychlosti a poloze', 'Klesne rychlost pod VS', 'Nos je moc vysoko', 'Vysadí motor'], a: 0, ex: 'FAA PHAK kap. 5 / AFH kap. 5.', src: PHAK },
    { id: 't-ae3', q: 'Co zvyšuje pádovou rychlost?', opts: ['Větší hmotnost, větší násobek (náklon), přední těžiště, námraza', 'Klapky', 'Nižší hmotnost', 'Zadní těžiště'], a: 0, ex: 'FAA PHAK kap. 5. Klapky pádovou rychlost snižují.', src: PHAK },
    { id: 't-ae4', q: 'Zadní poloha těžiště způsobí…', opts: ['Menší podélnou stabilitu, lehčí výškovku, horší vybírání z pádu/vývrtky', 'Větší stabilitu', 'Vyšší pádovou rychlost', 'Nic'], a: 0, ex: 'FAA PHAK kap. 10. Proto obálka těžiště.', src: PHAK },
    { id: 't-ae5', q: 'Indukovaný odpor s rostoucí rychlostí…', opts: ['Klesá', 'Roste', 'Je stálý', 'Roste se čtvercem rychlosti'], a: 0, ex: 'Indukovaný klesá, škodlivý roste; minimum celkového odporu = nejlepší klouzání (FAA PHAK kap. 5).', src: PHAK },
    { id: 't-ae6', q: 'Těžší letadlo při nejlepší klouzavé rychlosti (pro svou hmotnost) doletí…', opts: ['Stejně daleko, jen rychleji', 'Dál', 'Kratší vzdálenost', 'Nedoletí'], a: 0, ex: 'Klouzavost závisí na poměru L/D, ne na hmotnosti (FAA PHAK).', src: PHAK },
    { id: 't-ae7', q: 'Přízemní efekt…', opts: ['Snižuje indukovaný odpor do ~1 rozpětí nad zemí – letadlo „plave“', 'Zvyšuje odpor', 'Působí jen u velkých letadel', 'Zhoršuje vztlak'], a: 0, ex: 'FAA PHAK kap. 5.', src: PHAK },
    { id: 't-ae8', q: 'Opačné zatáčení (adverse yaw) způsobuje…', opts: ['Větší odpor křidélka vychýleného dolů – nos stáčí opačně, korigovat směrovkou', 'Vrtule', 'Klapky', 'Výškovka'], a: 0, ex: 'FAA PHAK kap. 5/6.', src: PHAK },
    { id: 't-ae9', q: 'Násobek zatížení v koordinované zatáčce 45°?', opts: ['~1,4 g', '2 g', '1,1 g', '3 g'], a: 0, ex: 'n = 1/cos 45° ≈ 1,41.', src: PHAK },
    { id: 't-ae10', q: 'Vybírání vývrtky (PARE) – pořadí?', opts: ['Plyn volnoběh, křidélka neutrál, směrovka proti rotaci, výškovka vpřed', 'Plný plyn, přitáhnout', 'Křidélka proti rotaci', 'Klapky ven'], a: 0, ex: 'AFM B23 3.7.2 (úmyslné vývrtky zakázány).', src: SRC_B23 },
    { id: 't-ae11', q: 'Jak se mění VA (obratová rychlost) s nižší hmotností?', opts: ['Klesá', 'Roste', 'Nemění se', 'Zdvojnásobí se'], a: 0, ex: 'Lehčí letadlo dosáhne limitního násobku při nižší rychlosti (FAA PHAK).', src: PHAK },
    { id: 't-ae12', q: 'Úplavová turbulence je nejsilnější za letadlem…', opts: ['Těžkým, čistým (bez klapek) a pomalým', 'Lehkým a rychlým', 'Při přistání s plnými klapkami', 'Vždy stejná'], a: 0, ex: 'FAA AIM 7-4. Víry klesají a unášejí se větrem.', src: AIM },
    { id: 't-ae13', q: 'Přistáváš za velkým letadlem. Jak se vyhnout víru?', opts: ['Drž se nad jeho sestupem a dosedni až za jeho bodem dosednutí', 'Leť pod jeho sestupem', 'Dosedni před ním', 'Na tom nezáleží'], a: 0, ex: 'FAA AIM 7-4-6.', src: AIM },
    { id: 't-ae14', q: 'Klapky při stejné rychlosti…', opts: ['Zvětší vztlak i odpor a sníží pádovou rychlost', 'Jen zvětší odpor', 'Zvýší pádovou rychlost', 'Nic nezmění'], a: 0, ex: 'FAA PHAK kap. 6.', src: PHAK },
  ] },

  { id: 'th-provoz', code: '070', title: 'Provozní postupy', icon: '📋', desc: 'Nouzové situace, SAR, úplav, kontaminace', questions: [
    { id: 't-op1', q: 'Signál ze země „V“ (pozemní znak) znamená…', opts: ['Potřebuji pomoc', 'Potřebuji lékařskou pomoc', 'Ano', 'Ne'], a: 0, ex: 'V = pomoc, X = lékařská pomoc, Y = ano, N = ne, šipka = jdu tímto směrem (ICAO Annex 12).', src: A12 },
    { id: 't-op2', q: 'Odběr vzorku paliva (sump) děláš proto, abys…', opts: ['Odhalil vodu a nečistoty v palivu', 'Zjistil množství', 'Snížil tlak', 'Ochladil palivo'], a: 0, ex: 'Voda je těžší a usadí se dole (FAA PHAK kap. 7).', src: PHAK },
    { id: 't-op3', q: 'Požár motoru za letu – první kroky obecně?', opts: ['Topení zavřít, palivo uzavřít, plný plyn (vyčerpat palivo), zapalování vyp., nouzové přistání', 'Zvýšit otáčky a stoupat', 'Otevřít okna', 'Pokračovat k letišti'], a: 0, ex: 'AFM B23 3.4.4. Od uzavření paliva do zastavení motoru asi 30 s. Motor znovu nespouštět!', src: SRC_B23 },
    { id: 't-op4', q: 'Ztráta orientace VFR – co nejdřív?', opts: ['Přiznat si to, udržet bezpečný let, kontaktovat FIS/121,5, šetřit palivo', 'Klesnout co nejníž', 'Točit kruhy až do tmy', 'Vypnout rádio'], a: 0, ex: 'Viz lekce Navigace (5C). SERA, FAA PHAK.', src: PHAK },
    { id: 't-op5', q: 'Vzlet za těžkým letadlem – kdy odpoutat?', opts: ['Před jeho bodem odpoutání a stoupat nad jeho trajektorií', 'Za jeho bodem odpoutání', 'Kdykoli', 'Až po 30 s'], a: 0, ex: 'FAA AIM 7-4-6.', src: AIM },
    { id: 't-op6', q: 'Nouzový vysílač ELT pracuje na…', opts: ['406 MHz (a 121,5 MHz pro zaměření)', '118,0 MHz', '7700', '1090 MHz'], a: 0, ex: 'ICAO Annex 10 / Cospas-Sarsat.', src: A12 },
    { id: 't-op7', q: 'Mokrá tráva při přistání znamená…', opts: ['Výrazně delší dojezd (horší brzdění)', 'Kratší dojezd', 'Žádný rozdíl', 'Jen horší výhled'], a: 0, ex: 'AFM B23 5.2.5: tráva ×1,18, mokro ×1,15; UK CAA SS7 uvádí pro mokrou krátkou trávu ještě víc.', src: UKSS7 },
    { id: 't-op8', q: 'Kouř v kabině z elektrické instalace – co obecně?', opts: ['Master/elektrika vypnout (dle AFM), větrat, přistát co nejdřív', 'Nic', 'Zvýšit výkon', 'Topení zapnout'], a: 0, ex: 'AFM B23 3.4.5 (požár v kabině): Master vyp., topení zavřít, hasicí přístroj, přistát.', src: SRC_B23 },
    { id: 't-op9', q: 'Kde hledat střih větru (windshear) nízko?', opts: ['U bouřek, za frontou, v závětří překážek, při inverzi', 'Jen ve FL 300', 'Jen nad mořem', 'Nikde v Evropě'], a: 0, ex: 'FAA AWH. Reakce: plný výkon, průlet.', src: AWH },
    { id: 't-op10', q: 'Před letem musíš podle Part-NCO mimo jiné zjistit…', opts: ['Počasí, NOTAM, palivo, výkony, alternativy – vše relevantní pro let', 'Jen počasí', 'Jen NOTAM', 'Nic, je-li let místní'], a: 0, ex: 'NCO.OP.135 / NCO.GEN.', src: NCO },
  ] },

  { id: 'th-vykonnost', code: '030', title: 'Výkonnost a plánování', icon: '📐', desc: 'Hmotnost a těžiště, výkony, palivo', questions: [
    { id: 't-vy1', q: 'Jak spočítáš polohu těžiště?', opts: ['Celkový moment / celková hmotnost', 'Součet ramen', 'Hmotnost / rameno', 'Průměr ramen'], a: 0, ex: 'Moment = hmotnost × rameno (FAA PHAK kap. 10).', src: PHAK },
    { id: 't-vy2', q: 'Co prodlužuje vzletovou dráhu?', opts: ['Vyšší hmotnost, výška, teplota, vítr do zad, tráva, stoupání dráhy', 'Vítr proti', 'Nízká teplota', 'Nižší hmotnost'], a: 0, ex: 'AFM B23 5.2.4: tráva ×1,14, každý 1 % stoupání ×1,05, každých 5 kt větru do zad +20 %.', src: SRC_B23 },
    { id: 't-vy3', q: 'Doporučený bezpečnostní koeficient na vzletovou vzdálenost z AFM (UK CAA)?', opts: ['× 1,33', '× 1,0', '× 2', '× 1,1'], a: 0, ex: 'UK CAA Safety Sense 7: vzlet ×1,33, přistání ×1,43.', src: UKSS7 },
    { id: 't-vy4', q: 'B23: o kolik se změní vzletová vzdálenost s větrem 10 kt proti?', opts: ['Kratší o ~30 % (15 % na 5 kt)', 'Delší o 30 %', 'Beze změny', 'Kratší o 10 %'], a: 0, ex: 'AFM B23 5.2.4.', src: SRC_B23 },
    { id: 't-vy5', q: 'Stoupavost s rostoucí výškou a teplotou…', opts: ['Klesá', 'Roste', 'Je stálá', 'Roste jen v létě'], a: 0, ex: 'Nižší hustota = menší výkon motoru i vrtule (FAA PHAK kap. 11).', src: PHAK },
    { id: 't-vy6', q: 'Pro maximální vytrvalost (nejdéle ve vzduchu) poletíš…', opts: ['Pomaleji – rychlostí minimálního potřebného výkonu', 'Maximální rychlostí', 'Nejlepší klouzavou rychlostí přesně', 'VNE'], a: 0, ex: 'Max. dolet ≈ rychlost nejlepšího L/D, max. vytrvalost pomaleji (FAA PHAK kap. 11).', src: PHAK },
    { id: 't-vy7', q: 'Hustota paliva pro výpočty B23 podle AFM?', opts: ['0,72 kg/l', '1 kg/l', '0,5 kg/l', '0,9 kg/l'], a: 0, ex: 'AFM B23 6.', src: SRC_B23 },
    { id: 't-vy8', q: 'Minimální palivo pro let VFR ve dne letounem (Part-NCO)?', opts: ['Do cíle + 30 min (místní let v dohledu letiště: + 10 min)', 'Jen do cíle', 'Do cíle + 45 min a na náhradní letiště', 'Do cíle + 5 min'], a: 0, ex: 'NCO.OP.125. Rozumný plán navíc počítá s pojížděním a nepředvídanými okolnostmi.', src: NCO },
    { id: 't-vy9', q: 'Překročení MTOW znamená…', opts: ['Let mimo osvědčení: delší vzlet, horší stoupání, vyšší pádová rychlost, přetížená konstrukce', 'Jen vyšší spotřebu', 'Nic, je to rezerva', 'Kratší přistání'], a: 0, ex: 'FAA PHAK kap. 10.', src: PHAK },
    { id: 't-vy10', q: 'Těžiště za zadní hranicí obálky – hlavní nebezpečí?', opts: ['Nestabilita v podélném směru, nemožnost vybrat pád/vývrtku', 'Těžká výškovka', 'Delší vzlet', 'Žádné'], a: 0, ex: 'FAA PHAK kap. 10.', src: PHAK },
  ] },

  { id: 'th-letadlo', code: '020', title: 'Letadlo obecně', icon: '🔩', desc: 'Motor, palivo, přístroje, elektrika', questions: [
    { id: 't-le1', q: 'Proč má motor dvě zapalování?', opts: ['Redundance a lepší spalování (dvě svíčky ve válci)', 'Pro start', 'Kvůli rádiu', 'Kvůli palivu'], a: 0, ex: 'FAA PHAK kap. 7. Zapalování nezávisí na elektrické soustavě letadla.', src: PHAK },
    { id: 't-le2', q: 'Zapnutí ohřevu karburátoru způsobí…', opts: ['Pokles otáček/výkonu (teplejší, řidší vzduch, bohatší směs)', 'Zvýšení výkonu', 'Nic', 'Vypnutí motoru'], a: 0, ex: 'FAA PHAK kap. 7. Pokles a pak vzestup otáček = byla tam námraza.', src: PHAK },
    { id: 't-le3', q: 'Ucpaný statický otvor ve stoupání – rychloměr ukazuje…', opts: ['Méně, než je skutečnost; výškoměr stojí, variometr 0', 'Víc', 'Správně', 'Nulu'], a: 0, ex: 'FAA PHAK kap. 8.', src: PHAK },
    { id: 't-le4', q: 'Ucpaná Pitotova trubice (i odvodnění) ve stoupání – rychloměr…', opts: ['Ukazuje víc (chová se jako výškoměr)', 'Ukazuje méně', 'Ukazuje správně', 'Ukazuje nulu vždy'], a: 0, ex: 'FAA PHAK kap. 8.', src: PHAK },
    { id: 't-le5', q: 'Chyba kompasu při zrychlení na východním kurzu (severní polokoule)?', opts: ['Ukazuje zatáčku k severu (ANDS)', 'K jihu', 'Žádná', 'Otočí se o 180°'], a: 0, ex: 'Accelerate North, Decelerate South (FAA PHAK kap. 8).', src: PHAK },
    { id: 't-le6', q: 'Zatáčka na sever podle kompasu (severní polokoule) – kdy vyrovnat?', opts: ['Dřív (kompas se opožďuje) – UNOS: undershoot north', 'Později', 'Přesně na údaji', 'Kompas při zatáčce neplatí'], a: 0, ex: 'UNOS: Undershoot North, Overshoot South (FAA PHAK kap. 8).', src: PHAK },
    { id: 't-le7', q: 'Jaká paliva uvádí AFM B23?', opts: ['Automobilový benzín EN 228 (RON 95), AVGAS UL91 a AVGAS 100LL (dlouhodobé užívání 100LL se nedoporučuje)', 'Jen AVGAS 100LL', 'Naftu', 'Jet A-1'], a: 0, ex: 'AFM B23 2.13 a 7.9.1. 100LL obsahuje olovo – dlouhodobé užívání se nedoporučuje.', src: SRC_B23 },
    { id: 't-le8', q: 'Vrtule se stálými otáčkami: co ovládá páka plynu a co páka vrtule?', opts: ['Plyn = plnicí tlak, páka vrtule = otáčky (regulátor)', 'Plyn = otáčky', 'Obě totéž', 'Plyn = úhel listu'], a: 0, ex: 'FAA PHAK kap. 7.', src: PHAK },
    { id: 't-le9', q: 'Kontrola oleje u Rotaxu 912 (suchá kliková skříň) – správný postup?', opts: ['Se zapalováním VYP protočit vrtulí, až olej „probublá“ do nádrže, pak měřit', 'Měřit hned po zastavení bez protočení', 'Protáčet se zapalováním ZAP', 'Neměřit, je v nádrži vždy'], a: 0, ex: 'Rotax 912 Operators Manual (bezpečnost vrtule!).', src: ROTAX },
    { id: 't-le10', q: 'Porucha alternátoru za letu – co obecně?', opts: ['Snížit odběr (nepotřebné spotřebiče), přistát, baterie vydrží jen omezeně', 'Nic, letí se dál', 'Vypnout motor', 'Zapnout všechno'], a: 0, ex: 'AFM B23 3.8.5.', src: SRC_B23 },
    { id: 't-le11', q: 'Gyroskopický ukazatel kurzu (DI) je potřeba…', opts: ['Pravidelně srovnávat s kompasem (např. každých 15 min)', 'Nikdy nastavovat', 'Nastavit jen na zemi', 'Nastavit podle GPS rychlosti'], a: 0, ex: 'Precese (FAA PHAK kap. 8).', src: PHAK },
  ] },

  { id: 'th-navigace', code: '060', title: 'Navigace', icon: '🗺', desc: 'Mapy, kurzy, vítr, rádio a GNSS', questions: [
    { id: 't-na1', q: '1 minuta zeměpisné šířky = …', opts: ['1 NM', '1 km', '1 SM', '60 NM'], a: 0, ex: 'FAA PHAK kap. 16.', src: PHAK },
    { id: 't-na2', q: 'Mapa ICAO 1 : 500 000 – kolik je 1 cm?', opts: ['5 km', '50 km', '500 m', '0,5 km'], a: 0, ex: '500 000 cm = 5 km.', src: PHAK },
    { id: 't-na3', q: 'Deklinace 5° E, zeměpisný kurz 100°. Magnetický kurz?', opts: ['095°', '105°', '100°', '085°'], a: 0, ex: '„East is least, west is best“ – východní odečíst (FAA PHAK kap. 16).', src: PHAK },
    { id: 't-na4', q: 'Pořadí převodu kurzů?', opts: ['TT → (vítr) TH → (deklinace) MH → (deviace) CH', 'MH → TH → CH', 'CH → TT → MH', 'TH → CH → MH'], a: 0, ex: 'FAA PHAK kap. 16.', src: PHAK },
    { id: 't-na5', q: 'Radiál VOR 090 znamená…', opts: ['Magnetický směr OD stanice 090° (jsi východně)', 'Směr K stanici 090°', 'Zeměpisný směr', 'Vzdálenost 90 NM'], a: 0, ex: 'Chceš-li k VOR po radiálu 090, letíš kurzem ~270° (FAA PHAK kap. 16).', src: PHAK },
    { id: 't-na6', q: 'DME ukazuje…', opts: ['Šikmou vzdálenost ke stanici', 'Vodorovnou vzdálenost přesně', 'Kurz', 'Výšku'], a: 0, ex: 'Nad stanicí ukazuje tvoji výšku v NM (FAA PHAK).', src: PHAK },
    { id: 't-na7', q: 'Kolik satelitů GNSS je potřeba pro 3D polohu?', opts: ['4 (pro RAIM 5)', '2', '3', '10'], a: 0, ex: 'FAA PHAK kap. 16.', src: PHAK },
    { id: 't-na8', q: 'Letní čas v ČR (SELČ) = …', opts: ['UTC + 2 h', 'UTC + 1 h', 'UTC', 'UTC − 1 h'], a: 0, ex: 'Zimní (SEČ) = UTC + 1 h. V letectví vždy UTC.', src: VFRM },
    { id: 't-na9', q: 'Definice noci v SERA?', opts: ['Od konce večerního občanského soumraku do začátku ranního', 'Od západu do východu slunce', 'Od 20:00 do 6:00', 'Když je tma'], a: 0, ex: 'SERA / (EU) 923/2012 čl. 2.', src: SERA },
    { id: 't-na10', q: 'TAS 100 kt, GS 80 kt. Co platí?', opts: ['Vítr proti asi 20 kt', 'Vítr do zad 20 kt', 'Bezvětří', 'Chyba rychloměru'], a: 0, ex: 'GS = TAS ± složka větru.', src: PHAK },
    { id: 't-na11', q: 'Odhad TAS z IAS: +2 % na každých 1000 ft. IAS 100 kt ve 5000 ft?', opts: ['~110 kt', '~100 kt', '~120 kt', '~105 kt'], a: 0, ex: 'Pravidlo palce (FAA PHAK).', src: PHAK },
    { id: 't-na12', q: 'Izogony jsou čáry…', opts: ['Stejné magnetické deklinace', 'Stejné výšky', 'Stejného tlaku', 'Stejné teploty'], a: 0, ex: 'FAA PHAK kap. 16. Agona = nulová deklinace.', src: PHAK },
  ] },
];

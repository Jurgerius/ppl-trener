// "Co uděláš, když…" – free-text tasks. The pilot describes what they would do; the answer is checked
// against the key points (offline, by keywords, then corrected by hand) or graded by Claude when the user
// has set an API key. Every reference below restates content that the lessons and emergency cards
// already cite (AFM B23, POH PS-28, VFR Příručka ŘLP ČR, FAA AFH/PHAK); no new figures are introduced.
import { SRC_B23 } from './aircraft.js';
import { emergenciesFor } from './emergency.js';

const AFH = { t: 'FAA Airplane Flying Handbook FAA-H-8083-3C', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf' };
const PHAK = { t: 'FAA PHAK FAA-H-8083-25C', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf' };
const VFRM = { t: 'ŘLP ČR – VFR Příručka', url: 'https://aim.rlp.cz/vfrmanual/actual/enr_6_cz.html' };
const LKKV = { t: 'VFR Příručka – LKKV', url: 'https://aim.rlp.cz/vfrmanual/actual/lkkv_text_cz.html' };

// Judgement tasks written for this app. points = what a complete answer contains.
export const JUDGEMENT = [
  { id: 'u-finale-vysoko', cat: 'Přistání', q: 'B23, finále na LKLN. Ve 300 ft nad zemí jsi vysoko a máš 75 KIAS místo 60. Co uděláš a co řekneš do rádia?',
    points: ['Přiblížení není stabilizované → průlet (nepokoušet se to „dotlačit“)', 'Plyn plně vpřed', 'Ohřev karburátoru VYP', 'Zrychlit na 65 KIAS a držet nos (tlak na knipl), vyvážit', 'Klapky 10°, zatáhnout při Vy 74 KIAS nebo ve 150 ft', 'Hlášení: „LÍNĚ RADIO OKABC, PROVÁDÍM PRŮLET“ až po stabilizaci letadla'],
    reference: 'FAA AFH: stabilizované přiblížení = rychlost +10/−5 kt od přibližovací, na ose, přistávací konfigurace, rozumné klesání; jinak průlet. AFM B23 4.4.13 průlet: plyn plně vpřed, ohřev karburátoru VYP, zrychlit na 65 KIAS, klapky 10°, vyvážit, klapky zatáhnout při Vy 74 KIAS nebo ve 150 ft. Nejdřív letět, pak hlásit „PROVÁDÍM PRŮLET“ (VFR Příručka ENR 6).',
    src: [SRC_B23, AFH, VFRM] },
  { id: 'u-pocasi-trat', cat: 'Počasí', q: 'Letíš z Varů na Líně ve 3000 ft. Základna klesá, začíná mrholit, kopce před tebou mizí. Co uděláš?',
    points: ['Včas se otočit o 180° do lepšího počasí, dokud vidíš zem', 'Nepokračovat „ještě kousek“ a neklesat pod základnu nad kopci', 'Zvolit náhradní letiště nebo preventivní přistání', 'Požádat o pomoc PRAHA INFORMATION (FIS)', 'Kdyby došlo k vletu do mraku: křídla vodorovně podle horizontu, mírná zatáčka, v B23 tlačítko LVL (AFM 3.7.1)'],
    reference: 'FAA PHAK/AFH: pokračování VFR do zhoršeného počasí je jedna z nejsmrtelnějších nehod; otočit se včas, mít bod obratu a náhradní plán. Při neúmyslném vletu do IMC: věřit přístrojům, křídla vodorovně, mírná zatáčka nejvýš standardní rychlostí (raději ~10°), vrátit se do VMC, požádat o pomoc. AFM B23 3.7.1: při ztrátě prostorové orientace stisknout LVL na autopilotu.',
    src: [AFH, PHAK, SRC_B23] },
  { id: 'u-karburator-b23', cat: 'Motor', q: 'B23 v cestovním letu, vlhko, 12 °C. Plnicí tlak pomalu klesá a teploty motoru rostou, plynem jsi nehýbal. Co se děje a co uděláš?',
    points: ['Pravděpodobně námraza karburátoru (stavitelná vrtule drží otáčky, klesá plnicí tlak)', 'Ohřev karburátoru ZAPNOUT (vytáhnout)', 'Pokud to jde, opustit oblast námrazy', 'Ohřev nechat zapnutý, i když motor chvíli běží hůř', 'Po 1–2 minutách zkontrolovat výkon, postupně na cestovní', 'Když se výkon neobnoví: přistát, jakmile je to prakticky možné'],
    reference: 'AFM B23 3.2.3: námraza karburátoru = pokles výkonu a růst teplot motoru. Postup: ohřev karburátoru PULL, pokud možno opustit oblast námrazy, po 1–2 minutách zkontrolovat výkon postupně až na cestovní; když se výkon neobnoví, přistát co nejdříve prakticky možné, případně nouzové přistání (3.6). FAA PHAK: se stavitelnou vrtulí se námraza projeví poklesem plnicího tlaku; po zapnutí ohřevu výkon nejdřív mírně klesne a motor může běžet nepravidelně, jak taje led.',
    src: [SRC_B23, PHAK] },
  { id: 'u-motorovka', cat: 'Na zemi', q: 'B23, motorová zkouška při 4000 ot.: levé zapalování pokles 320 ot., pravé 150 ot. Letíš?',
    points: ['Ne – levé překračuje max. pokles 300 ot.', 'Rozdíl 170 ot. je navíc přes max. 115 ot.', 'Mezi okruhy vždy zpět na BOTH a nechat otáčky ustálit', 'Nelétat, řešit s technikem (lze zkusit vyčistit svíčky jen podle postupu školy)'],
    reference: 'AFM B23 4.4.6: zkouška zapalování při 4000 ot.: pokles na jednom okruhu max. 300 ot., rozdíl mezi okruhy max. 115 ot.; mezi L a R vždy zpět na BOTH. Mimo limity se neletí.',
    src: [SRC_B23] },
  { id: 'u-rychlomer', cat: 'Vzlet', q: 'Rozjezd na LKLN, B23. Podle pocitu už jedeš rychle, ale rychloměr pořád ukazuje nulu. Co uděláš?',
    points: ['Přerušit vzlet', 'Plyn VOLNOBĚH, brzdit, udržet osu', 'Ohlásit přerušení vzletu a uvolnit dráhu', 'Nevzlétat podle GPS ani „uvidíme ve vzduchu“'],
    reference: 'Živý rychloměr je jedno z hlavních kritérií pro pokračování vzletu; bez údaje rychlosti nelze bezpečně letět okruh. Přerušení vzletu: plyn na volnoběh, brzdit, udržet osu (AFM B23 3.2.1 obdobně pro vysazení motoru při rozjezdu: plyn volnoběh, zapalování vypnout, brzdit).',
    src: [SRC_B23, AFH] },
  { id: 'u-bocni-vitr', cat: 'Přistání', q: 'Přistáváš na RWY 24 v B23, vítr 270° 12 kt. Jak velká je boční složka a jak poletíš finále a dosednutí?',
    points: ['Úhel 30° → boční složka asi 6 kt (polovina)', 'Je pod demonstrovanými 15 kt (AFM 5.3.6)', 'Na finále krab (kurz proti větru) nebo skluz', 'Od krátkého finále skluz: křídlo do větru (zprava) dolů, směrovkou osa rovnoběžně s dráhou', 'Dosednout na kolo na straně větru jako první, nedosedat v krabu', 'Na dojezdu křidélka postupně plně do větru'],
    reference: 'Boční složka = vítr × sin úhlu; 30° → 0,5 × 12 = 6 kt. AFM B23 5.3.6: demonstrovaný boční vítr 15 kt. FAA AFH: krab nebo skluz (wing-low), běžně kombinace; dosednout na kolo na návětrné straně, nedosedat v krabu, na dojezdu křidélka plně do větru.',
    src: [AFH, SRC_B23] },
  { id: 'u-vary-prvni-volani', cat: 'Rádio', q: 'Letíš z Líně do Karlových Varů bez letového plánu, ve 3000 ft nad Manětínem, asi 4 minuty před ECHO. ATIS DELTA, QNH 1016. Co a kdy řekneš?',
    points: ['Volat Vary VĚŽ 121,230 nejméně 3 minuty před vstupem do CTR', 'Stanice a celý volací znak, typ letadla', 'Odkud kam, bez letového plánu', 'Poloha a výška (Manětín, 3000 stop)', 'Vstupní bod ECHO a vypočítaný čas', 'Informace DELTA, QNH 1016', 'ŽÁDÁM VSTUP DO CTR'],
    reference: 'VFR Příručka LKKV: spojení s Vary VĚŽ 121,230 navázat nejméně 3 minuty před vstupem do CTR. VFR Příručka ENR 6.2.3.1 – žádost VFR přilétávajícího letadla: stanice – volací znak – typ – (odkud, bez letového plánu, kam) – poloha a výška – vstupní bod a vypočítaný čas – informace ATIS a QNH – ŽÁDÁM VSTUP DO CTR. Vzor: „VARY VĚŽ, OKABC, BRISTELL B23, Z LÍNĚ BEZ LETOVÉHO PLÁNU DO KARLOVÝCH VAR, POLOHA MANĚTÍN 3000 STOP, VSTUPNÍ BOD ECHO VYPOČÍTANÝ ČAS 35, INFORMACE DELTA, QNH 1016, ŽÁDÁM VSTUP DO CTR“.',
    src: [LKKV, VFRM] },
  { id: 'u-priprava', cat: 'Příprava', q: 'Zítra chceš letět LKLN → LKKV a zpět. Co všechno připravíš a zkontroluješ před letem?',
    points: ['Počasí po trati a v cíli (situace, METAR/TAF, vítr ve výšce, výstrahy) a porovnání s osobními minimy', 'NOTAM/PIB po trati a letišť; u VFR letišť ověřit u provozovatele', 'Aktivita prostorů: AUP/UUP (aup.rlp.cz), za letu FIC', 'Letový plán není povinný (G/E do CTR třídy D), ale doporučený kvůli pohotovostní službě', 'Navigace: trať, body ECHO/BRAVO, frekvence, vypočtené časy', 'Hmotnost a vyvážení, výkony, palivo s rezervou (min. 30 min ve dne na trati)', 'Dokumenty letadla i pilota, náhradní letiště a plán B'],
    reference: 'VFR Příručka VFR-ENR-2.1.1: seznámit se se všemi dostupnými informacemi, počasí, palivo, náhradní postup. VFR-GEN-7: meteo na ibs.rlp.cz a meteo.rlp.cz. VFR-GEN-8: NOTAM a PIB; na VFR letištích není vydání NOTAM zaručeno, ověřit u provozovatele. VFR-ENR-1.2: AUP/UUP na aup.rlp.cz, aktuální aktivace od FIC Praha. VFR-ENR-5.1.1: letový plán se nepodává pro vnitrostátní lety v G a E do/z CTR třídy D; doporučuje se kvůli pohotovostní službě. Part-NCO: palivo na trať do cíle + 30 min ve dne. Hmotnost a vyvážení, výkony, dokumenty.',
    src: [VFRM] },
  { id: 'u-odskok', cat: 'Přistání', q: 'Při přistání B23 letadlo po dosednutí odskočí asi metr nad dráhu. Co uděláš? A co když odskočí výrazně?',
    points: ['Mírné odskočení: udržet přistávací polohu, případně přidat trochu výkonu a nechat znovu dosednout', 'Nepotlačovat na příďové kolo (nebezpečí „delfína“)', 'Výrazné odskočení nebo ztráta rychlosti: průlet', 'Průlet podle AFM: plný plyn, 65 KIAS, klapky 10°'],
    reference: 'FAA AFH: při mírném odskočení udržet přistávací polohu, případně přidat výkon a nechat letadlo znovu dosednout; nepotlačovat – vede k nárazu na příďové kolo a k zakmitávání (porpoising). Při velkém odskočení nebo nejistotě okamžitě průlet. AFM B23 4.4.13 průlet: plyn plně vpřed, ohřev VYP, 65 KIAS, klapky 10°.',
    src: [AFH, SRC_B23] },
  { id: 'u-posledni-zatacka', cat: 'Okruh', q: 'V poslední zatáčce na finále vidíš, že přetočíš osu dráhy. Co neuděláš a co uděláš?',
    points: ['Nezvětšovat náklon nad 30° a nepřitahovat (riziko pádu v zatáčce)', 'Nezatáčet směrovkou (skluz/výkluz nízko a pomalu)', 'Klidně osu přetočit a vrátit se mírnou zatáčkou', 'Když to nesedí, průlet', 'Příště dřív zatočit z polohy před poslední zatáčkou (zvlášť s větrem do zad v base)'],
    reference: 'FAA AFH: strmá zatáčka nízko a pomalu s přitažením = riziko pádu a vývrtky (base-to-final stall-spin); nezatáčet směrovkou (zkřížené řízení). Raději přetočit osu a opravit mírnou zatáčkou, nebo průlet.',
    src: [AFH] },
];

const acLabel = (ac) => (ac === 'PS28' ? 'PS-28' : 'B23');

// Emergency cards become tasks too: the memory items are the key points.
function emergencyTasks(ac) {
  return emergenciesFor(ac).filter((e) => e.mem?.length).map((e) => ({
    id: 'u-' + e.id,
    cat: e.cat,
    q: `${e.title}${/^(b23|ps28)-/.test(e.id) ? ` (${acLabel(ac)})` : ''}. Co uděláš? Popiš postup.`,
    points: e.mem,
    reference: [`${e.title} – ${e.ref}`, 'Zpaměti: ' + e.mem.join('; '), ...(e.steps ? ['Postup: ' + e.steps.join('; ')] : []), ...(e.notes || [])].join('\n'),
    src: e.src,
    emergency: true,
  }));
}

export function tasksFor(ac) { return [...JUDGEMENT, ...emergencyTasks(ac)]; }

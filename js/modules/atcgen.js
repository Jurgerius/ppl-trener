// Endless controlled-aerodrome trainer (Karlovy Vary TWR): random ATC instructions,
// readback by typing or speaking, or listening comprehension with the text hidden.
import { h, md, shuffle, toast, sourceLine } from '../lib/dom.js';
import { speak, canListen, listen, stopSpeech } from '../lib/speech.js';
import { grade } from '../lib/store.js';
import { checkFree } from './radio.js';
import { RADIO_SRC } from '../data/radio.js';

const CS = 'OKABC';
const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (a) => a[r(0, a.length - 1)];

// LKKV data from the ŘLP VFR Manual (AD LKKV): entry routes end at ALFA (from NOVEMBER) or BRAVO.
const ROUTES = [['NOVEMBER 1', 'ALFA'], ['ECHO 1', 'BRAVO'], ['SIERRA 1', 'BRAVO'], ['WHISKEY 1', 'BRAVO']];
const EXITS = ['NOVEMBER', 'ECHO', 'SIERRA', 'WHISKEY'];
const TYPES = ['CESSNA 172', 'PIPER 28', 'ZLÍN 142', 'DIAMOND 40', 'SPORTSTAR'];

function squawk() {
  for (;;) {
    const c = Array.from({ length: 4 }, () => r(0, 7)).join('');
    if (!['7000', '7500', '7600', '7700', '2000', '0000'].includes(c) && c[0] !== '0') return c;
  }
}
const qnh = () => String(r(995, 1032));
const wind = (rwy) => {
  const hdg = rwy === '29' ? 290 : 110;
  return { dir: String(((hdg + r(-6, 6) * 10 + 360) % 360) || 360).padStart(3, '0'), spd: r(3, 14) };
};
// Plausible wrong QNH values: off by one or ten, or two digits swapped.
function nearQnh(q, n = 3) {
  const v = +q;
  const swap = +(q.slice(0, 2) + q[3] + q[2]);
  const c = [v + 1, v - 1, v + 10, v - 10, swap].filter((x) => x !== v && x >= 980 && x <= 1045);
  return shuffle([...new Set(c)]).slice(0, n).map(String);
}
// Wrong options for listening questions: swapped or changed digits (octal for squawk codes).
function nearNumbers(v, n = 3, base = 10) {
  const out = new Set();
  const s = String(v);
  let guard = 0;
  while (out.size < n && guard++ < 50) {
    const a = [...s];
    const k = r(0, a.length - 1);
    if (Math.random() < 0.5 && k < a.length - 1) [a[k], a[k + 1]] = [a[k + 1], a[k]];
    else a[k] = String((+a[k] + pick([1, 2, base - 2, base - 1])) % base);
    const x = a.join('');
    if (x !== s) out.add(x);
  }
  return [...out];
}

// Each generator returns { atc, rb, must, why, q?, ok?, bad? } for language L.
const GEN = {
  squawk: (L) => {
    const sq = squawk();
    return { atc: `${CS}, SQUAWK ${sq}`, rb: `SQUAWK ${sq}, ${CS}`, must: [sq, 'okabc'],
      why: L === 'cs' ? 'Kód odpovídače se vždy opakuje doslovně (VFR Příručka ENR 6.1).' : 'Squawk codes are always read back in full.',
      q: 'Jaký kód nastavíš?', ok: sq, bad: nearNumbers(sq, 3, 8) };
  },
  qnh: (L) => {
    const q = qnh();
    return { atc: `${CS}, QNH ${q}`, rb: `QNH ${q}, ${CS}`, must: [q, 'okabc'],
      why: L === 'cs' ? 'Nastavení výškoměru se vždy opakuje.' : 'Altimeter settings are always read back.',
      q: 'Jaké QNH nastavíš?', ok: q, bad: nearQnh(q) };
  },
  vstup: (L, c) => {
    const [route, hold] = pick(ROUTES), sq = squawk(), q = qnh();
    if (L === 'cs') {
      return { atc: `${CS}, VARY VĚŽ, VSTUP DO CTR POVOLEN TRATÍ ${route}, NEJVÝŠE 3500 STOP, SQUAWK ${sq}, QNH ${q}, DRÁHA ${c.rwy}, HLASTE ${hold}`,
        rb: `VSTUP DO CTR POVOLEN TRATÍ ${route}, NEJVÝŠE 3500 STOP, SQUAWK ${sq}, QNH ${q}, DRÁHA ${c.rwy}, OZNÁMÍM ${hold}, ${CS}`,
        must: [route.toLowerCase(), '3500', sq, q, c.rwy, 'okabc'],
        why: 'Povolení opakuj celé: trať, výškové omezení, kód, QNH a dráhu. „Hlaste…“ stačí potvrdit.',
        q: 'Který bod máš hlásit?', ok: hold, bad: ['ALFA', 'BRAVO', 'NOVEMBER', 'ECHO'].filter((x) => x !== hold).slice(0, 3) };
    }
    return { atc: `${CS}, VARY TOWER, CLEARED TO ENTER CONTROL ZONE VIA ${route}, NOT ABOVE 3500 FEET, SQUAWK ${sq}, QNH ${q}, RUNWAY ${c.rwy}, REPORT ${hold}`,
      rb: `CLEARED TO ENTER CONTROL ZONE VIA ${route}, NOT ABOVE 3500 FEET, SQUAWK ${sq}, QNH ${q}, RUNWAY ${c.rwy}, WILCO, ${CS}`,
      must: [route.toLowerCase(), '3500', sq, q, c.rwy, 'okabc'],
      why: 'Read back the route, the altitude restriction, squawk, QNH and runway. A “report” instruction only needs WILCO.',
      q: 'Jaký je výškový limit?', ok: 'NOT ABOVE 3500 FT', bad: ['NOT BELOW 3500 FT', 'NOT ABOVE 2500 FT', 'NOT ABOVE 5000 FT'] };
  },
  vyckej: (L) => {
    const p = pick(['ALFA', 'BRAVO']);
    return L === 'cs'
      ? { atc: `${CS}, VYČKÁVEJTE NAD ${p}`, rb: `VYČKÁVÁM NAD ${p}, ${CS}`, must: ['vyčkávám', p.toLowerCase(), 'okabc'],
        why: 'VFR Příručka ENR 6.2.3: „VYČKÁVÁM NAD …“. Na LKKV se vyčkává severně od ALFA a jižně od BRAVO (VFR Příručka LKKV 1.13.3), dokud tě věž nepošle dál.', q: 'Kde máš vyčkávat?', ok: p, bad: ['ECHO', 'NOVEMBER', p === 'ALFA' ? 'BRAVO' : 'ALFA'] }
      : { atc: `${CS}, HOLD OVER ${p}`, rb: `HOLDING OVER ${p}, ${CS}`, must: ['holding', p.toLowerCase(), 'okabc'],
        why: 'Confirm the holding point clearly.', q: 'Kde máš vyčkávat?', ok: p, bad: ['ECHO', 'NOVEMBER', p === 'ALFA' ? 'BRAVO' : 'ALFA'] };
  },
  okruh: (L, c) => (L === 'cs'
    ? { atc: `${CS}, VSTUPTE DO POLOHY PO VĚTRU DRÁHY ${c.rwy}, HLASTE FINÁLE`, rb: `VSTUPUJI DO POLOHY PO VĚTRU DRÁHY ${c.rwy}, OZNÁMÍM FINÁLE, ${CS}`,
      must: ['po větru', c.rwy, 'okabc'], why: 'Pokyn k zařazení do okruhu s dráhou zopakuj. Finále pak ohlas, až na něm budeš.', q: 'Co máš ohlásit?', ok: 'FINÁLE', bad: ['POLOHA PO VĚTRU', 'PŘED POSLEDNÍ ZATÁČKOU', 'DRÁHA UVOLNĚNA'] }
    : { atc: `${CS}, JOIN DOWNWIND RUNWAY ${c.rwy}, REPORT FINAL`, rb: `JOINING DOWNWIND RUNWAY ${c.rwy}, WILCO, ${CS}`,
      must: ['downwind', c.rwy, 'okabc'], why: 'Read back the circuit joining instruction with the runway.', q: 'Co máš ohlásit?', ok: 'FINAL', bad: ['DOWNWIND', 'BASE', 'RUNWAY VACATED'] }),
  poradi: (L) => {
    const t = pick(TYPES), n = r(2, 3);
    return L === 'cs'
      ? { atc: `${CS}, POŘADÍ NA PŘISTÁNÍ ${n}, ZA ${t} NA FINÁLE`, rb: `POŘADÍ NA PŘISTÁNÍ ${n}, PROVOZ VIDÍM, ${CS}`, must: ['pořadí', String(n), ['vidím', 'negativ'], 'okabc'],
        why: 'VFR Příručka: „POŘADÍ NA PŘISTÁNÍ DVA (PROVOZ … V DOHLEDU)“. Řekni, jestli letadlo před sebou vidíš; když ne, „NEGATIV KONTAKT“.', q: 'Kolikátý jsi na přistání?', ok: String(n), bad: ['1', '4', n === 2 ? '3' : '2'] }
      : { atc: `${CS}, NUMBER ${n}, FOLLOW ${t} ON FINAL`, rb: `NUMBER ${n}, TRAFFIC IN SIGHT, ${CS}`, must: ['number', String(n), ['in sight', 'negative contact'], 'okabc'],
        why: 'Say whether you see the traffic you must follow: TRAFFIC IN SIGHT / NEGATIVE CONTACT.', q: 'Kolikátý jsi na přistání?', ok: String(n), bad: ['1', '4', n === 2 ? '3' : '2'] };
  },
  pristani: (L, c) => {
    const w = wind(c.rwy);
    return L === 'cs'
      ? { atc: `${CS}, DRÁHA ${c.rwy}, VÍTR ${w.dir} STUPŇŮ ${w.spd} UZLŮ, PŘISTÁNÍ POVOLENO`, rb: `PŘISTÁNÍ POVOLENO DRÁHA ${c.rwy}, ${CS}`, must: ['přistání povoleno', c.rwy, 'okabc'],
        why: 'Povolení k přistání se opakuje s dráhou. Vítr opakovat nemusíš.', q: 'Jaký je vítr?', ok: `${w.dir}° / ${w.spd} kt`, bad: [`${w.dir}° / ${w.spd + 10} kt`, `${String((+w.dir + 180) % 360 || 360).padStart(3, '0')}° / ${w.spd} kt`] }
      : { atc: `${CS}, RUNWAY ${c.rwy}, WIND ${w.dir} DEGREES ${w.spd} KNOTS, CLEARED TO LAND`, rb: `RUNWAY ${c.rwy}, CLEARED TO LAND, ${CS}`, must: ['cleared to land', c.rwy, 'okabc'],
        why: 'Landing clearance is read back with the runway; the wind is not.', q: 'Jaký je vítr?', ok: `${w.dir}° / ${w.spd} kt`, bad: [`${w.dir}° / ${w.spd + 10} kt`, `${String((+w.dir + 180) % 360 || 360).padStart(3, '0')}° / ${w.spd} kt`] };
  },
  prulet: (L) => (L === 'cs'
    ? { atc: `${CS}, PROVEĎTE PRŮLET, OPAKUJI, PROVEĎTE PRŮLET`, rb: `PROVÁDÍM PRŮLET, ${CS}`, must: ['průlet', 'okabc'], why: 'Okamžitě: plný výkon, poloha pro stoupání, klapky postupně – a pak teprve rádio. Odpověď: „PROVÁDÍM PRŮLET“.', q: 'Co máš udělat?', ok: 'Průlet (go-around)', bad: ['Přistát', 'Vyčkávat nad BRAVO', 'Uvolnit dráhu'] }
    : { atc: `${CS}, GO AROUND, I SAY AGAIN, GO AROUND`, rb: `GOING AROUND, ${CS}`, must: ['going around', 'okabc'], why: 'Fly first (full power, climb attitude, flaps in stages), then reply GOING AROUND.', q: 'Co máš udělat?', ok: 'Průlet (go-around)', bad: ['Přistát', 'Vyčkávat nad BRAVO', 'Uvolnit dráhu'] }),
  predDrahou: (L, c) => (L === 'cs'
    ? { atc: `${CS}, VYČKEJTE V BLÍZKOSTI DRÁHY ${c.rwy}`, rb: `VYČKÁVÁM V BLÍZKOSTI DRÁHY ${c.rwy}, ${CS}`, must: ['vyčkávám', c.rwy, 'okabc'], why: 'Pokyn vyčkat (v blízkosti dráhy) se opakuje vždy – je to ochrana proti vjetí na dráhu. VFR Příručka: „VYČKÁVÁM“ nebo „VYČKÁVÁM V BLÍZKOSTI …“.', q: 'Smíš vjet na dráhu?', ok: 'Ne, vyčkat před ní', bad: ['Ano, vstoupit a čekat', 'Ano, vzlétnout'] }
    : { atc: `${CS}, HOLD SHORT OF RUNWAY ${c.rwy}`, rb: `HOLDING SHORT OF RUNWAY ${c.rwy}, ${CS}`, must: ['holding short', c.rwy, 'okabc'], why: 'Hold short instructions are always read back.', q: 'Smíš vjet na dráhu?', ok: 'Ne, vyčkat před ní', bad: ['Ano, vstoupit a čekat', 'Ano, vzlétnout'] }),
  vstupNaDrahu: (L, c) => (L === 'cs'
    ? { atc: `${CS}, VSTUPTE NA DRÁHU ${c.rwy} A ČEKEJTE`, rb: `VSTOUPIT NA DRÁHU ${c.rwy} A ČEKAT, ${CS}`, must: [['vstupuji', 'vstoupit'], c.rwy, ['čekám', 'čekat'], 'okabc'], why: 'Vstup na dráhu NENÍ povolení ke vzletu. VFR Příručka uvádí odpověď „VSTOUPIT NA DRÁHU … A ČEKAT“.', q: 'Smíš vzlétnout?', ok: 'Ne, jen vstoupit a čekat', bad: ['Ano', 'Ne, vyčkat před dráhou'] }
    : { atc: `${CS}, RUNWAY ${c.rwy}, LINE UP AND WAIT`, rb: `LINE UP RUNWAY ${c.rwy} AND WAIT, ${CS}`, must: [['lining up', 'line up'], c.rwy, 'okabc'], why: 'Line up and wait is not a take-off clearance. VFR Manual ENR 6 shows the readback “LINE UP RUNWAY … AND WAIT”.', q: 'Smíš vzlétnout?', ok: 'Ne, jen vstoupit a čekat', bad: ['Ano', 'Ne, vyčkat před dráhou'] }),
  vzlet: (L, c) => {
    const w = wind(c.rwy);
    return L === 'cs'
      ? { atc: `${CS}, DRÁHA ${c.rwy}, VÍTR ${w.dir} STUPŇŮ ${w.spd} UZLŮ, VZLET POVOLEN`, rb: `DRÁHA ${c.rwy}, VZLET POVOLEN, ${CS}`, must: [c.rwy, 'vzlet povolen', 'okabc'], why: 'Povolení ke vzletu se opakuje s dráhou (VFR Příručka: „DRÁHA TŘI JEDNA – VZLET POVOLEN“).', q: 'Ze které dráhy vzlétáš?', ok: c.rwy, bad: [c.rwy === '29' ? '11' : '29', c.rwy === '29' ? '24' : '06'] }
      : { atc: `${CS}, RUNWAY ${c.rwy}, WIND ${w.dir} DEGREES ${w.spd} KNOTS, CLEARED FOR TAKE-OFF`, rb: `RUNWAY ${c.rwy}, CLEARED FOR TAKE-OFF, ${CS}`, must: [c.rwy, 'cleared for take', 'okabc'], why: 'Take-off clearance is read back with the runway.', q: 'Ze které dráhy vzlétáš?', ok: c.rwy, bad: [c.rwy === '29' ? '11' : '29', c.rwy === '29' ? '24' : '06'] };
  },
  zrusVzlet: (L) => (L === 'cs'
    ? { atc: `${CS}, ZRUŠTE VZLET, OPAKUJI, ZRUŠTE VZLET`, rb: `ZASTAVUJI, ${CS}`, must: [['zastavuji', 'stojím'], 'okabc'], why: 'Plyn na volnoběh, brzdit, udržet osu. Odpověď „ZASTAVUJI“ nebo „STOJÍM“ (VFR Příručka).', q: 'Co uděláš?', ok: 'Přerušit vzlet a zastavit', bad: ['Pokračovat ve vzletu', 'Vzlétnout a pak hlásit'] }
    : { atc: `${CS}, CANCEL TAKE-OFF, I SAY AGAIN, CANCEL TAKE-OFF`, rb: `STOPPING, ${CS}`, must: ['stopping', 'okabc'], why: 'Reject the take-off: throttle idle, brake, keep the centreline. Reply STOPPING (or HOLDING POSITION if not yet rolling).', q: 'Co uděláš?', ok: 'Přerušit vzlet a zastavit', bad: ['Pokračovat ve vzletu', 'Vzlétnout a pak hlásit'] }),
  odlet: (L, c) => {
    const x = pick(EXITS);
    // VFR Manual LKKV departures: RWY 11 left to NOVEMBER, right to the others; RWY 29 the opposite.
    const left = (c.rwy === '11') === (x === 'NOVEMBER');
    return L === 'cs'
      ? { atc: `${CS}, PO VZLETU TOČTE ${left ? 'DOLEVA' : 'DOPRAVA'} NA ${x}, NEJVÝŠE 3500 STOP, HLASTE ${x}`, rb: `PO VZLETU TOČIT ${left ? 'DOLEVA' : 'DOPRAVA'} NA ${x}, NEJVÝŠE 3500 STOP, OZNÁMÍM ${x}, ${CS}`, must: [left ? 'doleva' : 'doprava', x.toLowerCase(), '3500', 'okabc'], why: 'Odletový pokyn se směrem zatáčky, bodem a výškou se opakuje (VFR Příručka: „PO VZLETU TOČIT DOPRAVA NA NOVEMBER – STOUPAT…“). Na LKKV: z 11 vlevo na NOVEMBER, vpravo na ostatní; z 29 obráceně.', q: 'Přes který bod opouštíš CTR?', ok: x, bad: EXITS.filter((e) => e !== x).slice(0, 3) }
      : { atc: `${CS}, AFTER DEPARTURE TURN ${left ? 'LEFT' : 'RIGHT'} TO ${x}, NOT ABOVE 3500 FEET, REPORT ${x}`, rb: `AFTER DEPARTURE TURN ${left ? 'LEFT' : 'RIGHT'} TO ${x}, NOT ABOVE 3500 FEET, WILCO, ${CS}`, must: [left ? 'left' : 'right', x.toLowerCase(), '3500', 'okabc'], why: 'Read back the turn, exit point and altitude restriction.', q: 'Přes který bod opouštíš CTR?', ok: x, bad: EXITS.filter((e) => e !== x).slice(0, 3) };
  },
  frekvence: (L) => {
    const f = pick([['PRAHA INFORMATION', '126.100'], ['PRAHA RADAR', '118.650'], ['PRAHA INFORMATION', '136.175']]);
    const fs = L === 'cs' ? f[1].replace('.', ',') : f[1];
    return L === 'cs'
      ? { atc: `${CS}, KONTAKTUJTE ${f[0]} ${fs}`, rb: `${f[0]} ${fs}, ${CS}`, must: [f[1], 'okabc'], why: 'Novou frekvenci zopakuj – je to kontrola, že ji nastavíš správně.', q: 'Na jakou frekvenci přejdeš?', ok: f[1], bad: nearNumbers(f[1].replace('.', '')).map((x) => x.slice(0, 3) + '.' + x.slice(3)) }
      : { atc: `${CS}, CONTACT ${f[0]} ${fs}`, rb: `${f[0]} ${fs}, ${CS}`, must: [f[1], 'okabc'], why: 'Read back the new frequency.', q: 'Na jakou frekvenci přejdeš?', ok: f[1], bad: nearNumbers(f[1].replace('.', '')).map((x) => x.slice(0, 3) + '.' + x.slice(3)) };
  },
  provoz: (L) => {
    const hod = (n) => (n === 1 ? 'na 1 hodině' : `na ${n} hodinách`);
    const t = pick(TYPES), oc = r(1, 12), mi = r(2, 5), rel = pick(L === 'cs' ? ['STEJNÁ VÝŠKA', '500 STOP NAD VÁMI', '500 STOP POD VÁMI'] : ['SAME LEVEL', '500 FEET ABOVE', '500 FEET BELOW']);
    return L === 'cs'
      ? { atc: `${CS}, PROVOZ ${t} ${hod(oc).toUpperCase()}, ${mi} ${mi < 5 ? 'MÍLE' : 'MIL'}, ${rel}`, rb: `PROVOZ VIDÍM, ${CS}`, must: [['vidím', 'negativ'], 'okabc'], why: 'Odpověz, jestli provoz vidíš: „PROVOZ VIDÍM“ / „NEGATIV KONTAKT“ (VFR Příručka).', q: 'Kde je provoz?', ok: hod(oc), bad: [hod((oc + 5) % 12 || 12), hod((oc + 3) % 12 || 12)] }
      : { atc: `${CS}, TRAFFIC ${oc} O’CLOCK, ${mi} MILES, ${t}, ${rel}`, rb: `TRAFFIC IN SIGHT, ${CS}`, must: [['in sight', 'negative contact'], 'okabc'], why: 'Say TRAFFIC IN SIGHT or NEGATIVE CONTACT.', q: 'Kde je provoz?', ok: hod(oc), bad: [hod((oc + 5) % 12 || 12), hod((oc + 3) % 12 || 12)] };
  },
};

// ATIS is English only at LKKV; used for listening practice.
function atis(c) {
  const letter = pick(['ALFA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO', 'FOXTROT', 'GOLF', 'HOTEL']);
  const w = wind(c.rwy), q = qnh(), t = r(2, 22), d = t - r(1, 8), base = r(25, 50) * 100;
  const text = `KARLOVY VARY INFORMATION ${letter}, RUNWAY IN USE ${c.rwy}, WIND ${w.dir} DEGREES ${w.spd} KNOTS, VISIBILITY 10 KILOMETRES OR MORE, FEW ${base} FEET, TEMPERATURE ${t}, DEW POINT ${d}, QNH ${q}, ACKNOWLEDGE INFORMATION ${letter} ON FIRST CONTACT`;
  const qs = [
    { q: 'Jaká je informace (písmeno)?', ok: letter, bad: shuffle(['ALFA', 'BRAVO', 'CHARLIE', 'DELTA', 'ECHO', 'FOXTROT', 'GOLF', 'HOTEL'].filter((x) => x !== letter)).slice(0, 3) },
    { q: 'QNH?', ok: q, bad: nearQnh(q) },
    { q: 'Dráha v používání?', ok: c.rwy, bad: [c.rwy === '29' ? '11' : '29', '24', '06'] },
  ];
  const one = pick(qs);
  return { atc: text, lang: 'en', rb: `VARY TOWER, ${CS}, … INFORMATION ${letter}, QNH ${q}, …`, must: [letter.toLowerCase(), q], why: 'V prvním volání na věž potvrď písmeno ATIS a zopakuj QNH.', task: 'Co z ATIS řekneš v prvním volání na věž?', ...one };
}

export async function render(view) {
  let L = 'cs', mode = 'rb', n = 0, good = 0;
  const ctx = { rwy: pick(['11', '29']) };
  const box = h('div');
  const score = h('span', { class: 'pill' }, '0 / 0');
  const seg = (opts, get, set) => h('div', { class: 'seg' }, opts.map(([v, t]) => h('button', { class: get() === v ? 'on' : '', onclick: (e) => { set(v); [...e.currentTarget.parentElement.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); next(); } }, t)));

  view.append(
    h('p', { class: 'muted' }, 'Nekonečný trénink řízeného letiště: Vary VĚŽ / TOWER na LKKV (CTR třídy D). Pokyny se generují náhodně z ověřených tratí a bodů LKKV a z frazeologie VFR Příručky; čísla (QNH, kódy, vítr) jsou vymyšlená.'),
    h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '.5rem' } },
      seg([['cs', 'Česky'], ['en', 'English'], ['mix', 'Mix']], () => L, (v) => { L = v; }),
      seg([['rb', 'Zpětné čtení'], ['listen', 'Jen poslech'], ...(canListen() ? [['voice', '🎙 Hlasem bez rukou']] : [])], () => mode, (v) => { mode = v; }),
      h('span', { class: 'spacer' }), score),
    box,
    sourceLine([RADIO_SRC[0], RADIO_SRC[1], RADIO_SRC[3]]),
  );

  let tokN = 0;
  function next() {
    const tok = ++tokN;
    stopSpeech();
    box.innerHTML = '';
    const lang = L === 'mix' ? pick(['cs', 'en']) : L;
    const useAtis = Math.random() < 0.12;
    const key = useAtis ? 'atis' : pick(Object.keys(GEN));
    const it = useAtis ? atis(ctx) : GEN[key](lang, ctx);
    const itLang = it.lang || lang;
    const id = `atc:${key}:${itLang}`;
    const hidden = mode === 'listen';
    const text = h('div', { class: hidden ? 'mono muted' : 'mono' }, hidden ? '••• poslouchej •••' : it.atc);
    const play = () => speak(it.atc, itLang, { radio: true });
    box.append(h('div', { class: 'card fade-in' },
      h('div', { class: 'row' }, h('b', {}, useAtis ? 'ATIS 127,640' : itLang === 'cs' ? 'VARY VĚŽ 121,230' : 'VARY TOWER 121.230'), h('span', { class: 'spacer' }), h('span', { class: 'pill' }, `dráha ${ctx.rwy}`)),
      h('div', { class: 'msg atc', style: { maxWidth: '100%', marginTop: '.5rem' } }, h('span', { class: 'who' }, useAtis ? 'ATIS' : 'Věž'), text),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: play }, '🔊 Přehrát znovu'))));
    const spoken = play();

    let answered = false, ctl = null;
    const done = (ok, extra) => {
      if (answered) return;
      answered = true;
      ctl?.remove();
      n++; if (ok) good++;
      score.textContent = `${good} / ${n}`;
      grade(id, ok);
      if (hidden) { text.textContent = it.atc; text.className = 'mono'; }
      box.append(h('div', { class: `explain ${ok ? 'ok' : 'bad'} fade-in` }, extra || null,
        mode !== 'listen' ? [h('b', {}, 'Vzor: '), h('span', { class: 'mono' }, it.rb), h('br')] : null, h('span', { html: md(it.why) })),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: next }, 'Další pokyn →')));
      if (mode === 'voice' && ok) setTimeout(() => { if (tok === tokN && box.isConnected) next(); }, 2200);
    };

    if (mode === 'listen') {
      const opts = h('div', { class: 'opts' }, shuffle([it.ok, ...it.bad.filter((b) => b !== it.ok)].slice(0, 4)).map((o) => h('button', { class: 'opt mono', onclick: (e) => {
        if (opts.dataset.done) return;
        opts.dataset.done = 1;
        const ok = o === it.ok;
        e.currentTarget.classList.add(ok ? 'right' : 'wrong');
        [...opts.children].forEach((c) => { if (c.textContent === it.ok) c.classList.add('right'); });
        done(ok);
      } }, o)));
      box.append(h('div', { class: 'q', style: { marginTop: '.7rem' } }, it.q), opts);
      return;
    }

    const ta = h('textarea', { rows: 3, placeholder: itLang === 'en' ? 'Your readback…' : 'Tvoje odpověď…' });
    const send = () => {
      if (answered) return;
      if (!ta.value.trim()) { toast('Napiš nebo nadiktuj odpověď.'); return; }
      const res = checkFree(ta.value, it.must);
      ta.disabled = true;
      done(res.ok, res.ok ? h('div', {}, '✓ Všechny povinné údaje zazněly.') : h('div', {}, 'Chybí: ', res.missing.map((m) => h('code', { style: { marginRight: '.4rem' } }, m))));
    };
    const mic = canListen() ? h('button', { class: 'btn', onclick: async () => {
      toast('Mluv…');
      try { const t = await listen(itLang); if (t) ta.value = t; } catch (e) { toast('Rozpoznávání řeči selhalo: ' + e); }
    } }, '🎙 Mluvit') : null;
    box.append(h('div', { class: 'q', style: { marginTop: '.7rem' } }, it.task || (itLang === 'en' ? 'Read back (English):' : 'Zopakuj / odpověz:')), ta,
      ctl = h('div', { class: 'btn-row' }, mic, h('button', { class: 'btn ghost', onclick: () => done(false, h('div', {}, 'Zobrazeno bez odpovědi.')) }, 'Nevím'), h('button', { class: 'btn primary', onclick: send }, 'Vysílat')));
    if (mode === 'voice') {
      // Hands-free: once the tower has finished, open the microphone and send what was heard.
      spoken.then(async () => {
        if (tok !== tokN || !box.isConnected || answered) return;
        toast('🎙 Mluv…');
        try { const t = await listen(itLang); if (tok !== tokN || answered) return; if (t) { ta.value = t; send(); } else toast('Nic jsem neslyšel – klepni na 🎙 Mluvit.'); } catch (e) { toast('Mikrofon se nespustil: ' + e); }
      });
    }
  }

  next();
  return () => stopSpeech();
}

export const _GEN = GEN; // for tests
export const _atis = atis;

// Animated LKLN circuit. The aircraft flies the pattern and stops at each key point with a question
// about checks and radio calls. Runway 24 or 06, both left-hand circuits at 2200 ft AMSL (VFR Manual LKLN).
import { h, svg, md, shuffle, sourceLine } from '../lib/dom.js';
import { settings, grade, markDone } from '../lib/store.js';
import { speak } from '../lib/speech.js';
import { SRC_B23, SRC_PS28 } from '../data/aircraft.js';

const ELEV = 1188; // ft AMSL
const PATTERN = 2200;

// Path in "runway 24" coordinates (takeoff right→left, circuit on the south side = below).
const P = [
  { x: 535, y: 222, alt: ELEV, ias: 0 },     // 0 holding point
  { x: 505, y: 200, alt: ELEV, ias: 0 },     // 1 lined up
  { x: 360, y: 200, alt: ELEV, ias: 50 },    // 2 lift-off
  { x: 170, y: 200, alt: ELEV + 200, ias: 74 }, // 3 flaps up
  { x: 70, y: 210, alt: ELEV + 500, ias: 74 },  // 4 crosswind turn
  { x: 70, y: 330, alt: ELEV + 800, ias: 74 },  // 5 crosswind
  { x: 150, y: 345, alt: PATTERN, ias: 95 },    // 6 downwind start
  { x: 420, y: 345, alt: PATTERN, ias: 90 },    // 7 abeam threshold → before-landing checks
  { x: 620, y: 345, alt: PATTERN - 150, ias: 75 }, // 8 base turn
  { x: 640, y: 270, alt: ELEV + 600, ias: 65 }, // 9 base
  { x: 620, y: 200, alt: ELEV + 450, ias: 60 }, // 10 final
  { x: 560, y: 200, alt: ELEV + 150, ias: 60 }, // 11 short final
  { x: 480, y: 200, alt: ELEV, ias: 45 },      // 12 touchdown
  { x: 330, y: 200, alt: ELEV, ias: 10 },      // 13 rollout
  { x: 300, y: 235, alt: ELEV, ias: 5 },       // 14 vacated
];

function stops(ac, rwy) {
  const B = ac === 'B23';
  const vy = B ? 74 : 62, app = 60, flapsTO = B ? '10°' : '12°', flapsLD = B ? '25°' : '30°';
  return {
    0: { t: 'Vyčkávací místo dráhy ' + rwy, q: 'Motorová zkouška i příprava kabiny hotové. Co řekneš do rádia?', ok: `OKABC NA VYČKÁVACÍM MÍSTĚ DRÁHY ${rwy}, PŘIPRAVEN K ODLETU`,
      bad: [`OKABC ŽÁDÁM POVOLENÍ KE VZLETU DRÁHA ${rwy}`, `LÍNĚ VĚŽ, OKABC, PŘIPRAVEN`], ex: 'Líně RADIO vzlet nepovoluje, jen poskytuje informace. Hlásíš úmysl.', radio: true },
    1: { t: 'Na dráze', q: 'Před přidáním plynu – co zkontroluješ jako poslední „smrtelné“ položky?', ok: B ? 'Palivo LEVÁ nádrž, čerpadlo ON, klapky 10°, vyvážení vzlet, ohřev karburátoru VYP, vrtule plně vpřed, překryt zamčen, pojistka padáku vyjmuta' : 'Palivo L/P (zelená značka), zapalování BOTH, klapky 12°, vyvážení neutrál, překryt zamčen',
      bad: ['Klapky 25°, ohřev karburátoru ZAP, vrtule na cestovní otáčky', 'Nic – checklist byl na vyčkávacím místě'], ex: 'Poslední kontrola na dráze zachytí chyby, které tě mohou zabít: palivo, klapky, vyvážení, překryt.' },
    2: { t: 'Rozjezd a odpoutání', q: B ? 'Rychlost „žije“. Kdy odlehčíš příďové kolo a kdy se odpoutáš?' : 'Kdy zvedneš příďové kolo a kdy se odpoutáš?', ok: B ? '40 KIAS příďové kolo, 50 KIAS odpoutání, stoupání 64 KIAS' : '30–34 KIAS příďové kolo, odpoutání 40–44 KIAS, stoupání po 62 KIAS',
      bad: B ? ['55 KIAS příďové kolo, 67 KIAS odpoutání', '30 KIAS příďové kolo, 40 KIAS odpoutání'] : ['50 KIAS příďové kolo, 60 odpoutání', '40 KIAS příďové kolo, 55 odpoutání'], ex: B ? 'AFM B23 4.4.7.' : 'POH PS-28 4.4.3.' },
    3: { t: 'Po vzletu', q: 'Kdy zatáhneš klapky?', ok: B ? `Při Vy ${vy} KIAS, ne níž než 150 ft AGL` : 'V bezpečné výšce, max. 75 KIAS (stoupání Vy 62)',
      bad: ['Hned po odpoutání', 'Až na poloze po větru'], ex: B ? 'AFM B23: klapky zatáhnout při Vy 74 KIAS, nejméně ve 150 ft. Palivové čerpadlo nechat ON do vyrovnání.' : 'POH PS-28 4.4.3.' },
    4: { t: 'Vysazení motoru? (scénář)', q: `Jsi ve ~500 ft AGL těsně za koncem dráhy ${rwy}. Kdyby teď vysadil motor, co uděláš?`, ok: B ? 'Potlačit na 67 KIAS, přistát s malou odchylkou od směru – žádný obrat k dráze (to až nad 1000 ft AGL)' : 'Potlačit na 60 KIAS, přistát přímo vpřed, zatáčet jen kvůli překážkám',
      bad: ['Okamžitě otočit o 180° zpět na dráhu', 'Zkoušet nahodit motor a držet výšku'], ex: B ? 'AFM B23 3.2.2: obrat pod 1000 ft AGL je statisticky hlavní příčina pádů a vývrtek.' : 'POH PS-28: zatáčka o 180° stojí asi 400 ft.' },
    6: { t: 'Poloha po větru', q: 'Vstupuješ do polohy po větru (2200 ft AMSL). Co ohlásíš?', ok: `OKABC POLOHA PO VĚTRU DRÁHY ${rwy}, PLNÉ PŘISTÁNÍ`,
      bad: [`OKABC PŘED POSLEDNÍ ZATÁČKOU DRÁHY ${rwy}`, 'OKABC V OKRUHU'], ex: 'Downwind = POLOHA PO VĚTRU. Řekni dráhu a úmysl (plné přistání / letmé přistání a vzlet).', radio: true },
    7: { t: 'Kontrola před přistáním', q: 'Na poloze po větru – kontrola před přistáním. Co patří k ní?', ok: B ? 'Pásy, autopilot OFF, palivové čerpadlo ON, přistávací světlo ON, ohřev karburátoru dle OAT (pod 10 °C ZAP)' : 'Pásy utaženy, EMS hlavní obrazovka, rychlost 60 KIAS, klapky 12°',
      bad: ['Palivové čerpadlo OFF, ohřev karburátoru VYP, pásy povolit', 'Klapky plné už teď a plyn volnoběh'], ex: B ? 'AFM B23 4.4.12.' : 'POH PS-28 4.10.' },
    8: { t: 'Před poslední zatáčkou (base)', q: 'Zatáčíš na base. Co ohlásíš?', ok: `OKABC PŘED POSLEDNÍ ZATÁČKOU DRÁHY ${rwy}`, bad: ['OKABC ZÁKLADNÍ', `OKABC FINÁLE DRÁHY ${rwy}`], ex: 'Oficiální česká fráze: „PŘED POSLEDNÍ ZATÁČKOU“ (anglicky BASE LEG).', radio: true },
    10: { t: 'Finále', q: 'Na finále: konfigurace a rychlost?', ok: B ? `Klapky ${flapsLD}, ${app} KIAS, vrtule MAX, ~7″ Hg, otáčky nad 2600` : `Klapky ${flapsLD}, ${app} KIAS`, bad: [`Klapky ${flapsTO}, 75 KIAS`, `Klapky ${flapsLD}, 50 KIAS`], ex: B ? 'AFM B23 4.4.12 – konečné přiblížení.' : 'POH PS-28 4.11.1.' },
    11: { t: 'Stabilizované přiblížení', q: 'Ve 300 ft AGL máš rychlost 72 KIAS a jsi vysoko nad sestupovou rovinou. Co uděláš?', ok: 'Průlet – „OKABC PROVÁDÍM PRŮLET“: plný plyn, ' + (B ? 'ohřev VYP, 65 KIAS, klapky 10°' : 'min. 60 KIAS, klapky 12°'),
      bad: ['Potlačit, zvětšit sestup a „nějak to posadit“', 'Vysunout ještě klapky a pokračovat'], ex: 'FAA AFH: nestabilizované přiblížení pod 300 ft AGL = okamžitý průlet. Stabilní znamená rychlost +10/−5 kt, na ose, konfigurace, klesání do ~1000 ft/min.' },
    12: { t: 'Dosednutí', q: 'Přistání – na co dosedneš?', ok: 'Plyn zavřít, podrovnat, dosednout na hlavní kola, příďové kolo držet, pak brzdit dle potřeby', bad: ['Na všechna tři kola současně pro jistotu', 'Na příďové kolo a hned plně brzdit'], ex: B ? 'AFM B23 4.4.14.' : 'POH PS-28 4.11.2.' },
    14: { t: 'Uvolnění dráhy', q: 'Dráha je za tebou. Co ohlásíš a uděláš?', ok: 'OKABC UVOLNIL DRÁHU; po přistání: ' + (B ? 'ohřev karburátoru VYP, klapky zatáhnout' : 'klapky 0°, vyvážení neutrál'), bad: ['Nic, na RADIO letišti se nehlásí', 'OKABC PŘISTÁL'], ex: 'Ostatní potřebují vědět, že je dráha volná.', radio: true },
  };
}

export async function render(view) {
  const ac = settings().aircraft;
  let rwy = '24';
  let raf = null;
  const box = h('div');
  view.append(
    h('p', { class: 'muted' }, 'LKLN, elevace 1188 ft, okruh LEVÝ v 2200 ft AMSL pro obě dráhy. Letadlo letí samo a zastaví se v klíčových bodech. Odpověz, co uděláš a řekneš.'),
    h('div', { class: 'row' }, h('div', { class: 'seg' }, ['24', '06'].map((r) => h('button', { class: r === rwy ? 'on' : '', onclick: (e) => { rwy = r; e.currentTarget.parentElement.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === e.currentTarget)); start(); } }, `RWY ${r}`))), h('span', { class: 'spacer' }), h('span', { class: 'pill acc' }, ac === 'B23' ? 'Bristell B23' : 'PS-28')),
    box,
    sourceLine([{ t: 'VFR Příručka – LKLN', url: 'https://aim.rlp.cz/vfrmanual/actual/lkln_text_cz.html' }, ac === 'B23' ? SRC_B23 : SRC_PS28]),
  );
  function start() {
    cancelAnimationFrame(raf);
    box.innerHTML = '';
    run(box, ac, rwy, (id) => { raf = id; });
  }
  start();
  return () => cancelAnimationFrame(raf);
}

function run(box, ac, rwy, setRaf) {
  const flip = rwy === '06';
  const tf = (p) => (flip ? { ...p, x: 700 - p.x, y: 400 - p.y } : p);
  const pts = P.map(tf);
  const S = stops(ac, rwy);
  const W = 700, H = 400;
  const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'scene', role: 'img', 'aria-label': 'Okruh LKLN' });
  // ground features
  root.append(
    svg('rect', { x: 180, y: 188, width: 340, height: 24, rx: 3, fill: '#3b3f46', stroke: '#888' }),
    svg('line', { x1: 195, y1: 200, x2: 505, y2: 200, stroke: '#ddd', 'stroke-dasharray': '14 10', 'stroke-width': 2 }),
    svg('text', { x: flip ? 190 : 488, y: 205, class: 'lbl small', 'text-anchor': 'middle', transform: '' }, flip ? '06' : '24'),
    svg('text', { x: flip ? 510 : 192, y: 205, class: 'lbl small', 'text-anchor': 'middle' }, flip ? '24' : '06'),
    svg('rect', { x: flip ? 150 : 520, y: flip ? 160 : 215, width: 40, height: 22, fill: '#2d3a2d', stroke: '#6a6' }),
    svg('text', { x: flip ? 170 : 540, y: flip ? 155 : 252, class: 'lbl small', 'text-anchor': 'middle' }, 'stojánka'),
    svg('polyline', { points: pts.map((p) => `${p.x},${p.y}`).join(' '), fill: 'none', stroke: 'var(--accent2)', 'stroke-width': 1.5, 'stroke-dasharray': '4 6', opacity: 0.6 }),
    svg('text', { x: 20, y: 30, class: 'lbl' }, 'LKLN Líně · RWY ' + rwy + ' · levý okruh'),
    // Runway 06/24 is drawn horizontally (heading 236° = screen left), so north is rotated 34° clockwise.
    svg('g', { transform: 'translate(660,45) rotate(34)' }, svg('path', { d: 'M0 -14 L6 6 L0 1 L-6 6 Z', fill: 'var(--text)' }), svg('text', { x: 0, y: -18, class: 'lbl small', 'text-anchor': 'middle' }, 'N')),
  );
  const legs = [[6, 'po větru'], [9, 'před posl. zatáčkou'], [10, 'finále'], [5, 'boční']];
  for (const [k, l] of legs) { const p = pts[k]; const right = p.x > W * 0.75, left = p.x < W * 0.25; root.append(svg('text', { x: p.x + (right ? -10 : 10), y: p.y + (p.y > H / 2 ? 18 : -10), class: 'lbl small', 'text-anchor': right ? 'end' : left ? 'start' : 'middle' }, l)); }
  const plane = svg('g', {}, svg('path', { d: 'M0 -11 L3 -3 L12 2 L12 5 L3 3 L2 9 L5 12 L5 14 L0 12 L-5 14 L-5 12 L-2 9 L-3 3 L-12 5 L-12 2 L-3 -3 Z', fill: 'var(--accent)', stroke: '#000', 'stroke-width': 0.8 }));
  root.append(plane);
  const hud = h('div', { class: 'inst-row', style: { marginTop: '.5rem' } });
  const card = h('div', { style: { marginTop: '.6rem' } });
  box.append(root, hud, card);

  let seg = 0, t = 0, last = performance.now(), paused = false, score = 0, asked = 0;
  const speed = 70; // svg units per second
  const lerp = (a, b, f) => a + (b - a) * f;
  const draw = (p, ang) => {
    plane.setAttribute('transform', `translate(${p.x},${p.y}) rotate(${ang})`);
    hud.innerHTML = '';
    const agl = Math.max(0, Math.round(p.alt - ELEV));
    hud.append(
      h('div', { class: 'inst' }, h('span', { class: 'k' }, 'IAS'), h('span', { class: 'v' }, Math.round(p.ias) + ' kt')),
      h('div', { class: 'inst' }, h('span', { class: 'k' }, 'ALT (QNH)'), h('span', { class: 'v' }, Math.round(p.alt / 10) * 10 + ' ft')),
      h('div', { class: 'inst' }, h('span', { class: 'k' }, 'AGL'), h('span', { class: 'v' }, agl + ' ft')));
  };
  const stopAt = (k, after) => {
    const s = S[k];
    if (!s) return after();
    paused = true;
    asked++;
    const opts = shuffle([{ t: s.ok, ok: true }, ...s.bad.map((b) => ({ t: b }))]);
    card.innerHTML = '';
    const ex = h('div');
    card.append(h('div', { class: 'card fade-in' }, h('div', { class: 'row' }, h('b', {}, s.t), s.radio ? h('span', { class: 'pill acc' }, '📻 rádio') : null),
      h('div', { class: 'q', style: { marginTop: '.4rem' } }, s.q),
      h('div', { class: 'opts' }, opts.map((o) => h('button', { class: `opt ${s.radio ? 'mono' : ''}`, onclick: (e) => {
        if (ex.dataset.done) return;
        ex.dataset.done = 1;
        const ok = !!o.ok;
        if (ok) score++;
        grade(`okruh:${ac}:${k}`, ok);
        e.currentTarget.classList.add(ok ? 'right' : 'wrong');
        [...e.currentTarget.parentElement.children].forEach((c) => { if (c.textContent === s.ok) c.classList.add('right'); });
        if (s.radio) speak(s.ok, 'cs', { radio: true });
        ex.append(h('div', { class: `explain ${ok ? 'ok' : 'bad'}`, html: md(s.ex) }), h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { card.innerHTML = ''; paused = false; last = performance.now(); after(); } }, 'Pokračovat ✈')));
      } }, o.t))), ex));
  };
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!paused) {
      const a = pts[seg], b = pts[seg + 1];
      if (!b) {
        markDone('okruh:' + ac);
        card.innerHTML = '';
        card.append(h('div', { class: 'card fade-in' }, h('h3', {}, `Okruh hotový: ${score}/${asked} správně`), h('p', {}, 'Zkus druhou dráhu, nebo si okruh „odletej“ v hlavě se zavřenýma očima – chair flying.'),
          h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { box.innerHTML = ''; run(box, ac, rwy, setRaf); } }, 'Znovu'))));
        return;
      }
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      t += (dt * speed * (a.ias < 20 && b.ias < 20 ? 0.6 : 1)) / len;
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90;
      if (t >= 1) {
        t = 0; seg++;
        draw(b, ang);
        stopAt(seg, () => {});
      } else {
        draw({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), alt: lerp(a.alt, b.alt, t), ias: lerp(a.ias, b.ias, t) }, ang);
      }
    }
    setRaf(requestAnimationFrame(frame));
  };
  draw(pts[0], flip ? 90 : -90);
  stopAt(0, () => {});
  setRaf(requestAnimationFrame(frame));
}

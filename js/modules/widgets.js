// Interactive widgets embedded in the "Za kniplem" lessons. widget(id) returns a DOM element.
import { h, svg, md, shuffle } from '../lib/dom.js';
import { windComponents, windTriangle, oneInSixty, densityAltitude, turn, taxiControls, papi, glideReach, magCheck, norm360, gcDistNm, gcBearing, dms, navLeg, relHumidity, carbIceRisk, rateOneBank } from '../lib/flightmath.js';

const r0 = (x) => Math.round(x);
const r1 = (x) => Math.round(x * 10) / 10;
const pad3 = (x) => String(r0(norm360(x))).padStart(3, '0');
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function box(title, ...children) {
  return h('div', { class: 'card widget' }, h('div', { class: 'w-title' }, '🎛 ', title), children);
}
function slider(label, min, max, step, value, onInput, fmt = (v) => v) {
  const out = h('b', {}, fmt(value));
  const inp = h('input', { type: 'range', min, max, step, value, 'aria-label': label });
  inp.addEventListener('input', () => { out.textContent = fmt(+inp.value); onInput(+inp.value); });
  return { el: h('label', { class: 'w-slider' }, h('span', {}, label, ' ', out), inp), inp, set: (v) => { inp.value = v; out.textContent = fmt(v); onInput(v); } };
}
function num(label, value, onInput, attrs = {}) {
  const inp = h('input', { type: 'number', value, inputmode: 'decimal', ...attrs });
  inp.addEventListener('input', () => onInput(+inp.value));
  return h('label', { class: 'w-num' }, h('span', {}, label), inp);
}
// A one-question multiple choice with instant feedback; ask() builds {q, opts, a, ex}.
function miniQuiz(ask) {
  const wrap = h('div', { class: 'w-quiz' });
  const run = () => {
    const it = ask();
    wrap.innerHTML = '';
    const opts = h('div', { class: 'opts' });
    const after = h('div');
    const order = shuffle(it.opts.map((o, i) => ({ o, i })));
    let done = false;
    for (const { o, i } of order) {
      const b = h('button', { class: 'opt', html: md(o), onclick: () => {
        if (done) return; done = true;
        [...opts.children].forEach((el, k) => { if (order[k].i === it.a) el.classList.add('right'); });
        if (i !== it.a) b.classList.add('wrong');
        after.append(h('div', { class: `explain ${i === it.a ? 'ok' : 'bad'}`, html: md(it.ex) }),
          h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: run }, 'Další příklad')));
      } });
      opts.append(b);
    }
    if (it.pre) wrap.append(it.pre);
    wrap.append(h('div', { class: 'q', html: md(it.q) }), opts, after);
  };
  const start = h('button', { class: 'btn primary', onclick: run }, 'Vyzkoušej se');
  wrap.append(start);
  return wrap;
}

// ── Taxi wind ────────────────────────────────────────────────
function taxiWind() {
  const S = 220, C = S / 2;
  const arrow = svg('g');
  const stickDot = svg('circle', { r: 9, fill: 'var(--accent)' });
  const text = h('div', { class: 'w-out' });
  const plane = svg('g', {},
    svg('path', { d: `M${C} ${C - 42} L${C + 5} ${C - 30} L${C + 5} ${C - 8} L${C + 48} ${C + 2} L${C + 48} ${C + 10} L${C + 5} ${C + 6} L${C + 4} ${C + 30} L${C + 16} ${C + 36} L${C + 16} ${C + 42} L${C - 16} ${C + 42} L${C - 16} ${C + 36} L${C - 4} ${C + 30} L${C - 5} ${C + 6} L${C - 48} ${C + 10} L${C - 48} ${C + 2} L${C - 5} ${C - 8} L${C - 5} ${C - 30} Z`, fill: 'var(--card2)', stroke: 'var(--text)', 'stroke-width': 1.5 }));
  const draw = (rel) => {
    const t = taxiControls(rel);
    const a = (rel - 90) * Math.PI / 180;
    const x1 = C + Math.cos(a) * 92, y1 = C + Math.sin(a) * 92, x2 = C + Math.cos(a) * 62, y2 = C + Math.sin(a) * 62;
    arrow.innerHTML = '';
    arrow.append(svg('line', { x1, y1, x2, y2, stroke: 'var(--accent2)', 'stroke-width': 5, 'marker-end': 'url(#tw-ah)' }),
      svg('text', { x: C + Math.cos(a) * 104, y: C + Math.sin(a) * 104 + 4, 'text-anchor': 'middle', fill: 'var(--accent2)', 'font-size': 11 }, 'vítr'));
    stickDot.setAttribute('cx', 60 + t.x * 38); stickDot.setAttribute('cy', 60 + t.y * 38);
    const side = { right: 'vpravo', left: 'vlevo', neutral: 'neutrálně' }[t.aileron];
    text.innerHTML = md(t.quarter === 'head'
      ? `Vítr **zepředu** (${pad3(rel)}° od nosu): křidélka **do větru** – knipl **${side}**, výškovka **neutrál** (u příďového podvozku).`
      : `Vítr **zezadu** (${pad3(rel)}° od nosu): křidélka **od větru** – knipl **${side}**, výškovka **potlačit** („dive away from the wind“).`);
  };
  const sl = slider('Odkud fouká vítr vůči nosu letadla', 0, 359, 5, 45, draw, (v) => pad3(v) + '°');
  const fig = h('div', { class: 'w-row' },
    svg('svg', { viewBox: `0 0 ${S} ${S}`, class: 'w-svg', width: S },
      svg('defs', {}, svg('marker', { id: 'tw-ah', viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto-start-reverse' }, svg('path', { d: 'M0 0 L10 5 L0 10 z', fill: 'var(--accent2)' }))),
      svg('circle', { cx: C, cy: C, r: 92, fill: 'none', stroke: 'var(--line)' }), plane, arrow),
    h('div', {}, h('div', { class: 'muted', style: { fontSize: '.8rem', textAlign: 'center' } }, 'Knipl (pohled shora)'),
      svg('svg', { viewBox: '0 0 120 120', width: 120, class: 'w-svg' },
        svg('rect', { x: 10, y: 10, width: 100, height: 100, rx: 10, fill: 'var(--card2)', stroke: 'var(--line)' }),
        svg('line', { x1: 60, y1: 14, x2: 60, y2: 106, stroke: 'var(--line)' }), svg('line', { x1: 14, y1: 60, x2: 106, y2: 60, stroke: 'var(--line)' }),
        svg('text', { x: 60, y: 24, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--muted)' }, 'potlačit'),
        svg('text', { x: 60, y: 104, 'text-anchor': 'middle', 'font-size': 10, fill: 'var(--muted)' }, 'přitáhnout'), stickDot)));
  draw(45);
  const quiz = miniQuiz(() => {
    const rel = rnd(0, 35) * 10;
    const t = taxiControls(rel);
    if (Math.abs(t.x) < 0.25) return { q: `Vítr ${pad3(rel)}° od nosu – co s výškovkou?`, opts: t.elevator === 'forward' ? ['Potlačit', 'Přitáhnout / neutrál'] : ['Neutrál', 'Potlačit'], a: 0, ex: t.elevator === 'forward' ? 'Vítr zezadu – potlačit, ať vítr netlačí pod ocas a nezvedá ho.' : 'Vítr zepředu – výškovka neutrál.' };
    const side = t.x > 0 ? 'vpravo' : 'vlevo', other = t.x > 0 ? 'vlevo' : 'vpravo';
    const el = t.elevator === 'forward' ? 'potlačit' : 'neutrál';
    const el2 = t.elevator === 'forward' ? 'neutrál' : 'potlačit';
    return { q: `Pojíždíš, vítr fouká **${pad3(rel)}°** od nosu (0° = přímo zepředu, 90° = zprava). Knipl?`,
      opts: [`${side}, ${el}`, `${other}, ${el}`, `${side}, ${el2}`, `${other}, ${el2}`], a: 0,
      ex: t.quarter === 'head' ? 'Zepředu: křidélka do větru, výškovka neutrál.' : 'Zezadu: křidélka od větru, výškovka potlačit.' };
  });
  return box('Kormidla při pojíždění', fig, sl.el, text, quiz);
}

// ── Magneto check ────────────────────────────────────────────
function magWidget() {
  let L = 150, R = 180;
  const out = h('div', { class: 'w-out' });
  const upd = () => {
    const m = magCheck(L, R);
    out.className = 'w-out ' + (m.ok ? 'ok' : 'bad');
    out.innerHTML = md(m.ok ? `✔ V limitu (pokles ≤ 300, rozdíl ${Math.abs(L - R)} ≤ 115). Můžeš pokračovat.` : '✗ ' + m.issues.join(' ') + ' Zkus motor „vyčistit“ (dle postupu školy); když to nepomůže, **nelétat**.');
  };
  const a = slider('Pokles na LEVÉM okruhu', 0, 400, 10, L, (v) => { L = v; upd(); }, (v) => v + ' ot.');
  const b = slider('Pokles na PRAVÉM okruhu', 0, 400, 10, R, (v) => { R = v; upd(); }, (v) => v + ' ot.');
  upd();
  return box('Zkouška zapalování (limity AFM B23)', a.el, b.el, out);
}

// ── Circuit map ──────────────────────────────────────────────
const LEGS = [
  { id: 'vzlet', t: 'Vzlet a stoupání', d: 'Plný plyn, „rychloměr žije“, odpoutání 50, stoupání 64 → **Vy 74**, klapky 10° zatáhnout při 74 / nad 150 ft, vyvážit, osa dráhy.' },
  { id: 'z1', t: '1. zatáčka', d: 'Za koncem dráhy, obvykle ne dřív než ~500 ft nad zemí (domluv se školou). Rozhlédnout se vlevo. Náklon do 20–30°.' },
  { id: 'bocni', t: 'Poloha boční', d: 'Dostoupat na **2200 ft AMSL**, kontrola motoru, rozhled. Opravuj snos – kurz tak, aby boční byla kolmo k dráze.' },
  { id: 'povetru', t: 'Poloha po větru', d: 'Vyrovnat, výkon, **vyvážit**. Odstup od dráhy. Hlášení „**PO VĚTRU DRÁHY 24**“. Checklist před přistáním: pásy, AP vyp., **čerpadlo ON**, světlo, ohřev karb. dle OAT.' },
  { id: 'z3', t: '3. zatáčka', d: 'Když je práh dráhy asi **45° za tebou**. S větrem do zad na finále točíš dřív.' },
  { id: 'base', t: 'Před poslední zatáčkou', d: 'Ubrat výkon, klesat, klapky postupně. Odhadni výšku: vysoko → točit později, nízko → dřív a přidat výkon. Hlášení dle letiště.' },
  { id: 'z4', t: 'Poslední zatáčka', d: 'Ne níž než ~500 ft nad zemí, **max. 30° náklonu**, koordinovaně. Když přetáčíš osu – nechej to být, oprav mírně, nebo průlet.' },
  { id: 'finale', t: 'Finále', d: 'Klapky **25°**, **60 KIAS**, vrtule MAX, plyn ~7″ (ot. > 2600). Hlášení „**FINÁLE DRÁHY 24**“. Ve 300 ft stabilní – jinak **průlet**.' },
];
function circuitMap() {
  const info = h('div', { class: 'w-out' }, 'Klepni na úsek okruhu.');
  const W = 360, H = 230;
  const rw = { x1: 90, x2: 270, y: 60 };
  const paths = {
    vzlet: `M${rw.x2 - 20} ${rw.y} L${rw.x1 - 40} ${rw.y}`,
    z1: `M${rw.x1 - 40} ${rw.y} Q${rw.x1 - 70} ${rw.y} ${rw.x1 - 70} ${rw.y + 30}`,
    bocni: `M${rw.x1 - 70} ${rw.y + 30} L${rw.x1 - 70} ${rw.y + 120}`,
    povetru: `M${rw.x1 - 40} ${rw.y + 150} L${rw.x2 + 40} ${rw.y + 150}`,
    z3: `M${rw.x2 + 40} ${rw.y + 150} Q${rw.x2 + 70} ${rw.y + 150} ${rw.x2 + 70} ${rw.y + 120}`,
    base: `M${rw.x2 + 70} ${rw.y + 120} L${rw.x2 + 70} ${rw.y + 30}`,
    z4: `M${rw.x2 + 70} ${rw.y + 30} Q${rw.x2 + 70} ${rw.y} ${rw.x2 + 40} ${rw.y}`,
    finale: `M${rw.x2 + 40} ${rw.y} L${rw.x2} ${rw.y}`,
  };
  const corner = `M${rw.x1 - 70} ${rw.y + 120} Q${rw.x1 - 70} ${rw.y + 150} ${rw.x1 - 40} ${rw.y + 150}`;
  const lab = { vzlet: [180, 45], z1: [30, 96, 'start'], bocni: [30, 140, 'start'], povetru: [180, 228], z3: [330, 196, 'end'], base: [330, 140, 'end'], z4: [330, 96, 'end'], finale: [318, 46] };
  const g = svg('g');
  const els = {};
  for (const leg of LEGS) {
    const p = svg('path', { d: paths[leg.id], class: 'w-leg', fill: 'none', 'stroke-width': 6, 'stroke-linecap': 'round' });
    const hit = svg('path', { d: paths[leg.id], fill: 'none', stroke: 'transparent', 'stroke-width': 26, style: 'cursor:pointer', onclick: () => sel(leg.id) });
    const tx = svg('text', { x: lab[leg.id][0], y: lab[leg.id][1], 'font-size': 11, 'text-anchor': lab[leg.id][2] || 'middle', fill: 'var(--muted)', style: 'cursor:pointer', onclick: () => sel(leg.id) }, leg.t);
    els[leg.id] = p; g.append(p, hit, tx);
  }
  const sel = (id) => {
    Object.entries(els).forEach(([k, p]) => p.classList.toggle('on', k === id));
    const leg = LEGS.find((l) => l.id === id);
    info.innerHTML = `<b>${leg.t}</b><br>` + md(leg.d);
  };
  const map = svg('svg', { viewBox: `0 0 ${W} ${H + 10}`, class: 'w-svg', style: 'width:100%;max-width:520px' },
    svg('rect', { x: rw.x1, y: rw.y - 7, width: rw.x2 - rw.x1, height: 14, rx: 2, fill: 'var(--card2)', stroke: 'var(--text)' }),
    svg('text', { x: rw.x2 - 8, y: rw.y + 4, 'font-size': 10, 'text-anchor': 'end', fill: 'var(--text)' }, '24'),
    svg('text', { x: rw.x1 + 8, y: rw.y + 4, 'font-size': 10, fill: 'var(--text)' }, '06'),
    svg('path', { d: corner, fill: 'none', stroke: 'var(--line)', 'stroke-width': 6, 'stroke-linecap': 'round' }),
    g,
    svg('text', { x: 350, y: 18, 'font-size': 11, 'text-anchor': 'end', fill: 'var(--muted)' }, 'S ↑ (schéma, ne mapa)'));
  return box('Levý okruh RWY 24 LKLN – 2200 ft AMSL', map, info);
}

// ── Crosswind ────────────────────────────────────────────────
function xwind() {
  let rwy = 240, dir = 290, spd = 12, gust = 0, limit = 10;
  const out = h('div', { class: 'w-out' });
  const vis = svg('g');
  const upd = () => {
    const c = windComponents(rwy, dir, spd);
    const cg = windComponents(rwy, dir, Math.max(spd, gust));
    const xc = Math.abs(cg.cross);
    const level = xc > 15 ? 'bad' : xc > limit ? 'warn' : 'ok';
    out.className = 'w-out ' + level;
    out.innerHTML = md(`Proti: **${r0(c.head)} kt**${c.head < 0 ? ' (to je vítr do zad!)' : ''} · Boční: **${r0(Math.abs(c.cross))} kt ${c.cross > 0 ? 'zprava' : c.cross < 0 ? 'zleva' : ''}**` +
      (gust > spd ? ` · v nárazech až **${r0(xc)} kt**` : '') + '\n' +
      (level === 'bad' ? 'Nad demonstrovaným bočním větrem B23 (15 kt). Hledej jinou dráhu/letiště.' : level === 'warn' ? `Nad tvým osobním limitem (${limit} kt). Po pauze jen s instruktorem.` : 'V rámci osobního limitu.') +
      (gust > spd ? `\nRychlost na finále: 60 + ½ × ${gust - spd} = **${r0(60 + (gust - spd) / 2)} KIAS**` : ''));
    const a = (dir - rwy) * Math.PI / 180;
    vis.innerHTML = '';
    const cx = 80, cy = 90, L = 4 * spd;
    vis.append(svg('rect', { x: cx - 8, y: 20, width: 16, height: 140, fill: 'var(--card2)', stroke: 'var(--text)' }),
      svg('text', { x: cx, y: 155, 'font-size': 10, 'text-anchor': 'middle', fill: 'var(--text)' }, String(Math.round(rwy / 10)).padStart(2, '0')),
      svg('line', { x1: cx + Math.sin(a) * (L + 15), y1: cy - Math.cos(a) * (L + 15), x2: cx + Math.sin(a) * 15, y2: cy - Math.cos(a) * 15, stroke: 'var(--accent2)', 'stroke-width': 4, 'marker-end': 'url(#xw-ah)' }));
  };
  const s1 = slider('Kurz dráhy', 10, 360, 10, rwy, (v) => { rwy = v; upd(); }, (v) => 'RWY ' + String(Math.round(v / 10)).padStart(2, '0'));
  const s2 = slider('Vítr odkud', 0, 360, 10, dir, (v) => { dir = v; upd(); }, (v) => pad3(v) + '°');
  const s3 = slider('Rychlost větru', 0, 30, 1, spd, (v) => { spd = v; upd(); }, (v) => v + ' kt');
  const s4 = slider('Nárazy (0 = bez)', 0, 40, 1, gust, (v) => { gust = v; upd(); }, (v) => (v ? v + ' kt' : '–'));
  const s5 = slider('Můj osobní limit', 5, 15, 1, limit, (v) => { limit = v; upd(); }, (v) => v + ' kt');
  upd();
  const quiz = miniQuiz(() => {
    const r = rnd(1, 36) * 10, off = [20, 30, 45, 60, 90][rnd(0, 4)] * (Math.random() < 0.5 ? -1 : 1), w = rnd(6, 20);
    const xc = r0(Math.abs(windComponents(r, norm360(r + off), w).cross));
    const opts = [...new Set([xc, r0(w / 2) === xc ? w : r0(w / 2), w, Math.max(1, xc - 4), xc + 4])].filter((x) => x >= 0).slice(0, 4);
    if (!opts.includes(xc)) opts[0] = xc;
    return { q: `Dráha **${String(r / 10).padStart(2, '0')}**, vítr **${pad3(norm360(r + off))}° / ${w} kt**. Boční složka zhruba?`, opts: opts.map((x) => x + ' kt'), a: opts.indexOf(xc),
      ex: `Úhel ${Math.abs(off)}° → ${Math.abs(off) === 90 ? 'celý vítr' : Math.abs(off) === 60 ? '~0,9×' : Math.abs(off) === 45 ? '~0,7×' : Math.abs(off) === 30 ? '½×' : '~⅓×'} → **${xc} kt**.` };
  });
  return box('Boční vítr', h('div', { class: 'w-row' },
    svg('svg', { viewBox: '0 0 160 180', width: 160, class: 'w-svg' }, svg('defs', {}, svg('marker', { id: 'xw-ah', viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto-start-reverse' }, svg('path', { d: 'M0 0 L10 5 L0 10 z', fill: 'var(--accent2)' }))), vis),
    h('div', { style: { flex: 1, minWidth: '200px' } }, s1.el, s2.el, s3.el, s4.el, s5.el)), out, quiz);
}

// ── Energy matrix ────────────────────────────────────────────
function energy() {
  const rows = ['Vysoko', 'Na sestupu', 'Nízko'];
  const cols = ['Pomalu', 'Správně (60)', 'Rychle'];
  const A = [
    ['Potlač (nos dolů) na rychlost – tím i ztratíš výšku. Výkon nech.', 'Uber výkon, nos drží rychlost. Klapky, pokud ještě nejsou.', 'Výkon na volnoběh, klapky (pod VFE). Když to ve 300 ft nesedí – **průlet**.'],
    ['Přidej trochu výkonu a mírně potlač na rychlost.', '👍 Drž to. Malé korekce.', 'Mírně přitáhni na rychlost, trochu uber výkon.'],
    ['**Nebezpečné**: přidej výkon hned, nos drž – nesmíš přitahovat. Když ne rychle stabilní – **průlet**.', 'Přidej výkon, nos drží rychlost. Bod v okně musí přestat stoupat.', 'Přitáhni (rychlost → výška), výkon podle potřeby.'],
  ];
  const out = h('div', { class: 'w-out' }, 'Klepni na políčko: kde jsi vůči sestupu a jakou máš rychlost.');
  const grid = h('div', { class: 'w-matrix' }, h('div'), cols.map((c) => h('div', { class: 'w-mh' }, c)),
    rows.map((r, i) => [h('div', { class: 'w-mh' }, r), cols.map((c, j) => h('button', { class: 'w-cell' + (i === 1 && j === 1 ? ' good' : i === 2 && j === 0 ? ' bad' : ''), onclick: (e) => {
      grid.querySelectorAll('.w-cell').forEach((x) => x.classList.remove('sel')); e.currentTarget.classList.add('sel');
      out.innerHTML = `<b>${r} a ${c.toLowerCase()}:</b> ` + md(A[i][j]);
    } }, '•'))]));
  return box('Energie na finále: nos = rychlost, plyn = sestup', grid, out);
}

// ── Sight picture + PAPI ─────────────────────────────────────
function sightPicture() {
  let ang = 3;
  const g = svg('g');
  const lab = h('div', { class: 'w-out' });
  const draw = (a, hideLabel) => {
    const W = 320, hz = 40, f = 1500, D = 800, L = 1100, hw = 22.5;
    const hgt = D * Math.tan(a * Math.PI / 180);
    const yN = hz + (f * hgt) / D, yF = hz + (f * hgt) / (D + L);
    const xN = (f * hw) / D, xF = (f * hw) / (D + L);
    const yA = hz + (f * hgt) / (D + 300);
    g.innerHTML = '';
    g.append(svg('rect', { x: 0, y: 0, width: W, height: hz, fill: 'color-mix(in srgb, var(--accent2) 25%, var(--card))' }),
      svg('rect', { x: 0, y: hz, width: W, height: 200, fill: 'color-mix(in srgb, var(--ok) 18%, var(--card))' }),
      svg('polygon', { points: `${W / 2 - xN},${yN} ${W / 2 + xN},${yN} ${W / 2 + xF},${yF} ${W / 2 - xF},${yF}`, fill: '#555', stroke: '#ddd' }),
      svg('line', { x1: W / 2 - 22, x2: W / 2 + 22, y1: hz + 70, y2: hz + 70, stroke: 'var(--accent)', 'stroke-width': 2 }),
      svg('circle', { cx: W / 2, cy: yA, r: 3, fill: '#fff' }),
      svg('text', { x: W / 2 + 26, y: hz + 74, 'font-size': 10, fill: 'var(--accent)' }, 'pevný bod v okně'),
      ...papi(a).map((c, i) => svg('circle', { cx: W / 2 - xN - 50 + i * 12, cy: yN - 8, r: 4.5, fill: c === 'W' ? '#fff' : '#e33', stroke: '#000' })));
    if (hideLabel) lab.textContent = 'Urči sám: kde jsi? (posuvník ukáže zase výklad)';
    else {
      const p = papi(a).join(' ').replaceAll('W', '⚪').replaceAll('R', '🔴');
      lab.innerHTML = md(`Sestup **${r1(a)}°** · PAPI ${p} → ${a > 3.5 ? '**hodně vysoko**' : a > 3.17 ? '**trochu vysoko**' : a >= 2.83 ? '**na sestupu**' : a >= 2.5 ? '**trochu nízko**' : '**hodně nízko**'}. ` +
        (a > 3.3 ? 'Dráha vypadá „dlouhá a strmá“.' : a < 2.7 ? 'Dráha vypadá „plochá a krátká“ – nebezpečné.' : 'Zaměřovací bod stojí v okně.'));
    }
  };
  const sl = slider('Úhel sestupu', 1, 6, 0.1, ang, (v) => { ang = v; draw(v); }, (v) => r1(v) + '°');
  draw(ang);
  const quiz = miniQuiz(() => {
    const a = [1.8, 2.6, 3, 3.4, 4.5][rnd(0, 4)];
    draw(a, true);
    const truth = a > 3.17 ? 0 : a >= 2.83 ? 1 : 2;
    return { q: 'Podle PAPI a tvaru dráhy jsi…', opts: ['Vysoko', 'Na sestupu', 'Nízko'], a: truth,
      ex: `Byl to sestup ${a}°. PAPI: více bílých = výš („white over white – fly all night“), více červených = níž („red over red – you're dead“).` };
  });
  return box('Pohled z kabiny: vysoko, nízko, akorát', svg('svg', { viewBox: '0 0 320 200', class: 'w-svg', style: 'width:100%;max-width:480px' }, g), sl.el, lab, quiz);
}

// ── Flare & errors ───────────────────────────────────────────
function flare() {
  const cases = {
    ok: { t: 'Správně', p: 'M10 20 L180 100 Q240 128 300 131 L350 131', d: 'Podrovnání ~10–20 ft, pak plynule přitahovat, jak klesá rychlost. Dosednutí na hlavní kola.' },
    high: { t: 'Vysoké podrovnání', p: 'M10 20 L150 85 Q190 95 240 95 L270 131 L350 131', d: 'Letadlo „visí“ vysoko a ztrácí rychlost. **Drž polohu**, přidej trochu výkonu a nech ho klesnout, nebo **průlet**. Nepotlačovat!' },
    balloon: { t: 'Balónování', p: 'M10 20 L180 100 Q220 105 240 88 Q270 80 300 131 L350 131', d: 'Přitáhl jsi moc rychle a letadlo stoupá. **Drž polohu**, případně výkon; velký balón = **průlet**.' },
    bounce: { t: 'Odskok', p: 'M10 20 L200 131 Q230 105 260 131 Q280 122 300 131 L350 131', d: 'Dosednutí moc rychle/tvrdě. Malý odskok: drž přistávací polohu, trochu výkonu. Velký: **průlet**. Nikdy nepotlačovat (porpoising).' },
    float: { t: 'Plování', p: 'M10 20 L160 100 Q200 124 260 126 L330 130 L350 131', d: 'Moc rychle na prahu – letadlo nechce sednout. Nenutit k zemi. Když dochází dráha: **průlet**.' },
  };
  const path = svg('path', { fill: 'none', stroke: 'var(--accent)', 'stroke-width': 3, 'stroke-dasharray': '6 4' });
  const dot = svg('circle', { r: 6, fill: 'var(--accent2)' });
  const out = h('div', { class: 'w-out' });
  let raf = 0;
  const play = (k) => {
    const c = cases[k];
    path.setAttribute('d', c.p);
    out.innerHTML = `<b>${c.t}:</b> ` + md(c.d);
    cancelAnimationFrame(raf);
    const len = path.getTotalLength ? path.getTotalLength() : 0;
    const t0 = performance.now();
    const step = (t) => {
      const u = Math.min(1, (t - t0) / 2500);
      if (len) { const pt = path.getPointAtLength(u * len); dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y); }
      if (u < 1 && dot.isConnected) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  const btns = h('div', { class: 'row' }, Object.entries(cases).map(([k, c]) => h('button', { class: 'btn', onclick: () => play(k) }, c.t)));
  const fig = svg('svg', { viewBox: '0 0 360 150', class: 'w-svg', style: 'width:100%;max-width:520px' },
    svg('rect', { x: 0, y: 134, width: 360, height: 10, fill: '#555' }),
    svg('text', { x: 6, y: 148, 'font-size': 9, fill: 'var(--muted)' }, 'práh'), path, dot);
  setTimeout(() => play('ok'), 0);
  return box('Podrovnání a typické chyby (profil z boku)', fig, btns, out);
}

// ── Pitch & power (B23 AFM 7.9.3 / 4.4.11 / 4.4.12) ──────────
const PP = [
  { t: 'Vzlet', mp: 'plný plyn', rpm: 5800, ias: '50 → 64', note: 'max. 5 min (AFM)' },
  { t: 'Stoupání Vy', mp: 'plný plyn', rpm: 5500, ias: '74', note: '~690 ft/min, max. trvalé otáčky' },
  { t: 'Traťové stoupání', mp: 'plný plyn', rpm: 5400, ias: '80', note: 'lepší chlazení a výhled' },
  { t: 'Cestovní 75 %', mp: '26″', rpm: 5000, ias: '≈ 110', note: 'rychlost orientačně, dle výšky a hmotnosti' },
  { t: 'Cestovní 65 %', mp: '26″', rpm: 4800, ias: '≈ 100', note: 'rychlost orientačně' },
  { t: 'Klesání', mp: '15–17″', rpm: 4500, ias: '90–100', note: '≈ 500 ft/min; max. 5000 ot.' },
  { t: 'Finále', mp: '≈ 7″', rpm: '> 2600', ias: '60', note: 'klapky 25°, vrtule MAX' },
  { t: 'Průlet', mp: 'plný plyn', rpm: 'MAX', ias: '65 → 74', note: 'klapky 10°, pak 0°' },
];
function pitchPower() {
  const out = h('div', { class: 'w-out' });
  const show = (i) => {
    const p = PP[i];
    out.innerHTML = '';
    out.append(h('div', { class: 'w-gauges' },
      [['Plnicí tlak', p.mp], ['Otáčky', p.rpm], ['KIAS', p.ias]].map(([k, v]) => h('div', { class: 'w-gauge' }, h('small', {}, k), h('b', {}, String(v))))),
    h('div', { class: 'muted', style: { marginTop: '.4rem' } }, p.note));
    btns.querySelectorAll('button').forEach((b, k) => b.classList.toggle('primary', k === i));
  };
  const btns = h('div', { class: 'row' }, PP.map((p, i) => h('button', { class: 'btn', onclick: () => show(i) }, p.t)));
  show(1);
  const quiz = miniQuiz(() => {
    const i = rnd(0, PP.length - 1), p = PP[i];
    const others = shuffle(PP.filter((x) => x !== p)).slice(0, 3);
    const lbl = (x) => `${x.mp} / ${x.rpm} ot. / ${x.ias} KIAS`;
    return { q: `B23 – **${p.t}**: jaké nastavení?`, opts: [lbl(p), ...others.map(lbl)], a: 0, ex: `${p.t}: ${lbl(p)} (${p.note}). Zdroj: AFM 4.4 a 7.9.3.` };
  });
  return box('Výkon a rychlost B23 podle fáze letu', btns, out, h('div', { class: 'src' }, 'Plnicí tlak a otáčky: AFM B23 7.9.3, 4.4.11–4.4.13. Cestovní rychlosti jen orientačně.'), quiz);
}

// ── Bank / load factor ───────────────────────────────────────
function bank() {
  const horizon = svg('g');
  const out = h('div', { class: 'w-out' });
  let b = 30, tas = 90;
  const upd = () => {
    const t = turn(b, tas);
    horizon.setAttribute('transform', `rotate(${-b} 80 80)`);
    out.innerHTML = md(`Násobek **${r1(t.n)} g** · pádová rychlost ×${t.stallFactor.toFixed(2)}: klapky 0° **${r0(51 * t.stallFactor)}**, 10° **${r0(47 * t.stallFactor)}**, 25° **${r0(44 * t.stallFactor)} KIAS**\n` +
      (b ? `Poloměr ≈ **${r0(t.radiusM)} m**, 360° za **${r0(360 / t.rateDps)} s**` : 'Vodorovný let') + (b > 45 ? '\n⚠ Nad 45° už to není běžný manévr PPL.' : ''));
  };
  const s1 = slider('Náklon', 0, 60, 5, b, (v) => { b = v; upd(); }, (v) => v + '°');
  const s2 = slider('Rychlost (TAS)', 60, 120, 5, tas, (v) => { tas = v; upd(); }, (v) => v + ' kt');
  const fig = svg('svg', { viewBox: '0 0 160 160', width: 160, class: 'w-svg' },
    svg('clipPath', { id: 'bk-c' }, svg('circle', { cx: 80, cy: 80, r: 70 })),
    svg('g', { 'clip-path': 'url(#bk-c)' }, horizon),
    svg('circle', { cx: 80, cy: 80, r: 70, fill: 'none', stroke: 'var(--text)', 'stroke-width': 2 }),
    svg('path', { d: 'M40 80 L68 80 L80 90 L92 80 L120 80', fill: 'none', stroke: 'var(--accent)', 'stroke-width': 4 }));
  horizon.append(svg('rect', { x: -100, y: -100, width: 360, height: 180, fill: '#3b7dd8' }), svg('rect', { x: -100, y: 80, width: 360, height: 180, fill: '#8a5a2b' }), svg('line', { x1: -100, y1: 80, x2: 260, y2: 80, stroke: '#fff', 'stroke-width': 2 }));
  upd();
  return box('Náklon, násobek a pádová rychlost (B23)', h('div', { class: 'w-row' }, fig, h('div', { style: { flex: 1, minWidth: '200px' } }, s1.el, s2.el)), out,
    h('div', { class: 'src' }, 'Pádové rychlosti ve vodorovném letu: AFM B23 5.2.2 (MTOW). Hodnoty v zatáčce = ×√n, tedy výpočet; AFM uvádí pro 30° 55/50/47.'));
}

// ── Glide reach ──────────────────────────────────────────────
function glide() {
  let hgt = 2000, sink = 700, wind = 0;
  const out = h('div', { class: 'w-out' });
  const circ = svg('circle', { cx: 120, cy: 110, fill: 'color-mix(in srgb, var(--ok) 20%, transparent)', stroke: 'var(--ok)' });
  const upd = () => {
    const nm = glideReach(hgt, sink, 67 - wind);
    const t = hgt / sink;
    circ.setAttribute('r', Math.max(4, Math.min(100, nm * 25)));
    out.innerHTML = md(`Za **${r1(t)} min** urazíš asi **${r1(nm)} NM** (${r1(nm * 1.852)} km) proti větru ${wind} kt. Poměr klouzání ≈ **1 : ${r0((67 - wind) * 101.3 / sink)}**.\nVyber plochu **uvnitř** kruhu s rezervou – raději bližší.`);
  };
  const s1 = slider('Výška nad terénem', 300, 4000, 100, hgt, (v) => { hgt = v; upd(); }, (v) => v + ' ft');
  const s2 = slider('Klesání při 67 KIAS (změř si s instruktorem!)', 400, 1200, 50, sink, (v) => { sink = v; upd(); }, (v) => v + ' ft/min');
  const s3 = slider('Vítr proti', 0, 25, 1, wind, (v) => { wind = v; upd(); }, (v) => v + ' kt');
  upd();
  const fig = svg('svg', { viewBox: '0 0 240 220', width: 240, class: 'w-svg' }, circ,
    [1, 2, 3, 4].map((k) => svg('circle', { cx: 120, cy: 110, r: k * 25, fill: 'none', stroke: 'var(--line)', 'stroke-dasharray': '2 3' })),
    svg('text', { x: 124, y: 85, 'font-size': 9, fill: 'var(--muted)' }, '1 NM'), svg('text', { x: 124, y: 35, 'font-size': 9, fill: 'var(--muted)' }, '3 NM'),
    svg('text', { x: 120, y: 114, 'font-size': 14, 'text-anchor': 'middle' }, '✈'));
  return box('Kam doklouzám?', h('div', { class: 'w-row' }, fig, h('div', { style: { flex: 1, minWidth: '200px' } }, s1.el, s2.el, s3.el)), out,
    h('div', { class: 'callout warn', style: { marginTop: '.5rem' } }, 'AFM B23 uvádí rychlost klouzání 67 KIAS, ale ne klouzavost. Výchozích 700 ft/min je jen ilustrace – skutečnou hodnotu si změř na letu s instruktorem (volnoběh, 67 KIAS, klapky 0).'));
}

// ── Wind triangle ────────────────────────────────────────────
function windTri() {
  let tc = 90, tas = 100, wd = 210, ws = 20;
  const out = h('div', { class: 'w-out' });
  const g = svg('g');
  const upd = () => {
    const r = windTriangle(tc, tas, wd, ws);
    g.innerHTML = '';
    if (!r) { out.innerHTML = 'Vítr je silnější než letadlo – nelze.'; return; }
    out.innerHTML = md(`Opravný úhel **${r.wca > 0 ? '+' : ''}${r0(r.wca)}°** · Kurz (TH) **${pad3(r.th)}°** · Traťová rychlost **${r0(r.gs)} kt**\nZ hlavy: max. oprava ≈ ${ws} × 60 / ${tas} = **${r0(ws * 60 / tas)}°**, tady × sin úhlu větru.`);
    const k = 1.1, O = [40, 150];
    const vec = (deg, len) => [Math.sin(deg * Math.PI / 180) * len * k, -Math.cos(deg * Math.PI / 180) * len * k];
    const rot = -tc + 90; // draw so that the track points right
    const A = vec(r.th + rot, tas), Wv = vec(wd + 180 + rot, ws);
    const P1 = [O[0] + A[0], O[1] + A[1]], P2 = [P1[0] + Wv[0], P1[1] + Wv[1]];
    const ln = (a, b, c, lbl, side) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const nx = (-dy / L) * 12 * side, ny = (dx / L) * 12 * side;
      return [svg('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': 3, 'marker-end': 'url(#wt-ah)' }), svg('text', { x: (a[0] + b[0]) / 2 + nx, y: (a[1] + b[1]) / 2 + ny + 3, 'font-size': 10, fill: c, 'text-anchor': 'middle' }, lbl)];
    };
    const xs = [O[0], P1[0], P2[0]], ys = [O[1], P1[1], P2[1]];
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const half = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 60) / 2 + 40;
    fig.setAttribute('viewBox', `${cx - half} ${cy - half * 0.75} ${2 * half} ${1.5 * half}`);
    g.append(...ln(O, P1, 'var(--accent)', 'kurz + TAS', 1), ...ln(P1, P2, 'var(--accent2)', 'vítr', 1), ...ln(O, P2, 'var(--ok)', 'trať + GS', -1));
  };
  const s = [slider('Traťový úhel (TC)', 0, 355, 5, tc, (v) => { tc = v; upd(); }, (v) => pad3(v) + '°'),
    slider('TAS', 60, 130, 5, tas, (v) => { tas = v; upd(); }, (v) => v + ' kt'),
    slider('Vítr odkud', 0, 355, 5, wd, (v) => { wd = v; upd(); }, (v) => pad3(v) + '°'),
    slider('Vítr rychlost', 0, 40, 1, ws, (v) => { ws = v; upd(); }, (v) => v + ' kt')];
  const fig = svg('svg', { viewBox: '0 0 220 165', class: 'w-svg', style: 'width:100%;max-width:340px' },
    svg('defs', {}, svg('marker', { id: 'wt-ah', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto' }, svg('path', { d: 'M0 0 L10 5 L0 10 z', fill: 'context-stroke' }))), g);
  upd();
  return box('Navigační trojúhelník rychlostí', fig, s.map((x) => x.el), out);
}

// ── 1 in 60 ──────────────────────────────────────────────────
function oneSixty() {
  return box('Pravidlo 1 : 60 – příklady', miniQuiz(() => {
    const gone = [10, 15, 20, 30][rnd(0, 3)], remain = [10, 20, 30, 40][rnd(0, 3)], off = rnd(1, 4);
    const side = Math.random() < 0.5 ? 'vpravo' : 'vlevo', fix = side === 'vpravo' ? 'vlevo' : 'vpravo';
    const r = oneInSixty(off, gone, remain);
    const right = r0(r.total);
    const opts = [...new Set([right, r0(r.tke), r0(r.close), right + 5])].slice(0, 4);
    return { q: `Po **${gone} NM** jsi **${off} NM ${side}** od tratě, do cíle zbývá **${remain} NM**. O kolik a kam změníš kurz, abys doletěl přímo do cíle?`,
      opts: opts.map((x) => `${x}° ${fix}`), a: opts.indexOf(right),
      ex: `Odchylka ${off}×60/${gone} = ${r1(r.tke)}°, přiblížení ${off}×60/${remain} = ${r1(r.close)}°, celkem ≈ **${right}° ${fix}**.` };
  }));
}

// ── Density altitude ─────────────────────────────────────────
function densityAlt() {
  let el = 1188, q = 1013, t = 15;
  const out = h('div', { class: 'w-out' });
  const upd = () => {
    const d = densityAltitude(el, q, t);
    const diff = d.da - el;
    out.className = 'w-out ' + (diff > 2000 ? 'bad' : diff > 1000 ? 'warn' : 'ok');
    out.innerHTML = md(`Tlaková výška **${r0(d.pa)} ft**, ISA ${r1(d.isa)} °C, hustotní výška **${r0(d.da)} ft**.\n` +
      (diff > 1000 ? 'Letadlo „si myslí“, že je o víc než 1000 ft výš: delší rozjezd, horší stoupání. Počítej s rezervou (AFM kap. 5).' : 'Bez výrazného vlivu.'));
  };
  const s1 = slider('Nadmořská výška letiště', 0, 3000, 10, el, (v) => { el = v; upd(); }, (v) => v + ' ft');
  const s2 = slider('QNH', 980, 1040, 1, q, (v) => { q = v; upd(); }, (v) => v + ' hPa');
  const s3 = slider('Teplota', -10, 38, 1, t, (v) => { t = v; upd(); }, (v) => v + ' °C');
  upd();
  return box('Hustotní výška (pravidlo palce)', s1.el, s2.el, s3.el, out, h('div', { class: 'src' }, 'Odhad: 27 ft/hPa, ISA −2 °C/1000 ft, 120 ft/°C (FAA PHAK). Přesně: tabulky AFM.'));
}

// ── Nav log LKLN → LKKV ──────────────────────────────────────
const NAV_PTS = [
  ['LKLN', [dms(49, 40, 31), dms(13, 16, 28)]],
  ['ECHO (hráz Žlutice)', [dms(50, 5, 3), dms(13, 7, 36)]],
  ['BRAVO (Stanovice)', [dms(50, 10, 15), dms(12, 53, 30)]],
  ['LKKV', [dms(50, 12, 11), dms(12, 54, 54)]],
];
function navlog() {
  const v = { tas: 100, wd: 270, ws: 15, varE: 5, lph: 18 };
  const legs = NAV_PTS.slice(1).map((p, i) => ({ from: NAV_PTS[i][0], to: p[0], tc: gcBearing(NAV_PTS[i][1], p[1]), d: gcDistNm(NAV_PTS[i][1], p[1]) }));
  const out = h('div');
  const hide = h('input', { type: 'checkbox' });
  const upd = () => {
    out.innerHTML = '';
    const rows = legs.map((l) => ({ ...l, r: navLeg(l.tc, l.d, v.tas, v.wd, v.ws, v.varE, v.lph) }));
    if (rows.some((x) => !x.r)) { out.append(h('div', { class: 'w-out bad' }, 'Vítr je silnější než letadlo.')); return; }
    const tot = rows.reduce((a, x) => ({ d: a.d + x.d, min: a.min + x.r.min, fuel: a.fuel + x.r.fuel }), { d: 0, min: 0, fuel: 0 });
    const hid = hide.checked;
    const c = (x) => (hid ? '?' : x);
    out.append(h('div', { style: { overflowX: 'auto' } }, h('table', { class: 't', style: { fontSize: '.82rem' } },
      h('thead', {}, h('tr', {}, ['Úsek', 'TT', 'NM', 'WCA', 'MH', 'GS', 'min', 'l'].map((x) => h('th', {}, x)))),
      h('tbody', {}, rows.map((x) => h('tr', {}, h('td', {}, `${x.from.split(' ')[0]} → ${x.to.split(' ')[0]}`), h('td', {}, pad3(x.tc)), h('td', {}, r1(x.d)),
        h('td', {}, c((x.r.wca > 0 ? '+' : '') + r0(x.r.wca) + '°')), h('td', {}, c(pad3(x.r.mh))), h('td', {}, c(r0(x.r.gs))), h('td', {}, c(r0(x.r.min))), h('td', {}, c(r1(x.r.fuel)))))),
      h('tfoot', {}, h('tr', {}, h('th', {}, 'Celkem'), h('th', {}), h('th', {}, r1(tot.d)), h('th', {}), h('th', {}), h('th', {}), h('th', {}, c(r0(tot.min))), h('th', {}, c(r1(tot.fuel))))))),
    h('div', { class: 'w-out' + (hid ? '' : ' ok'), html: hid ? 'Spočítej WCA, MH, GS, čas a palivo pro každý úsek, pak odškrtni „Skrýt“ a porovnej.' : md(`Palivo na trať **${r1(tot.fuel)} l** + rezerva 30 min **${r1(v.lph / 2)} l** = minimum **${r1(tot.fuel + v.lph / 2)} l** (bez pojíždění, stoupání a nepředvídaného – k tomu si přidej rezervu).`) }));
  };
  const s = [slider('TAS', 80, 120, 5, v.tas, (x) => { v.tas = x; upd(); }, (x) => x + ' kt'),
    slider('Vítr odkud', 0, 350, 10, v.wd, (x) => { v.wd = x; upd(); }, (x) => pad3(x) + '°'),
    slider('Vítr rychlost', 0, 35, 1, v.ws, (x) => { v.ws = x; upd(); }, (x) => x + ' kt'),
    slider('Deklinace (východní +)', 0, 8, 0.5, v.varE, (x) => { v.varE = x; upd(); }, (x) => x + '° E'),
    slider('Spotřeba', 12, 25, 0.5, v.lph, (x) => { v.lph = x; upd(); }, (x) => x + ' l/h')];
  hide.addEventListener('change', upd);
  upd();
  return box('Navigační plán LKLN → ECHO → BRAVO → LKKV', s.map((x) => x.el), h('label', { class: 'sw' }, hide, 'Skrýt výsledky – spočítám sám'), out,
    h('div', { class: 'callout warn', style: { marginTop: '.5rem' } }, 'Cvičení: úseky jsou přímé čáry mezi body z VFR Příručky (souřadnice LKLN, LKKV, ECHO, BRAVO). Skutečnou trať ověř na mapě ICAO (prostory, terén, výšky). Deklinaci vezmi z aktuální mapy. Spotřebu z AFM 5.3.2 / provozních údajů letadla – 18 l/h je jen výchozí číslo.'));
}


// ── Carburettor icing risk ──────────────────────────────────
function carbIce() {
  let t = 12, td = 9;
  const out = h('div', { class: 'w-out' });
  const upd = () => {
    if (td > t) td = t;
    const rh = relHumidity(t, td);
    const risk = carbIceRisk(t, rh);
    out.className = 'w-out ' + (risk === 'high' ? 'bad' : risk === 'possible' ? 'warn' : 'ok');
    out.innerHTML = md(`Relativní vlhkost **${Math.round(rh)} %** (rozdíl T − Td = ${t - td} °C).\n` +
      (risk === 'high' ? '**Vysoké riziko** námrazy karburátoru (pod 21 °C a vlhkost nad 80 %). Na klesání a se sníženým výkonem ohřev karburátoru, za letu ho pravidelně kontroluj.'
        : risk === 'possible' ? '**Námraza je možná** – v karburátoru se vzduch ochladí i o desítky stupňů. Sleduj otáčky / plnicí tlak a teploty, na delším klesání ohřev.'
          : 'Nízké riziko, ale nula to není. Příznaky hlídej vždy.'));
  };
  const s1 = slider('Teplota (T)', -10, 38, 1, t, (v) => { t = v; upd(); }, (v) => v + ' °C');
  const s2 = slider('Rosný bod (Td)', -15, 30, 1, td, (v) => { td = v; upd(); }, (v) => v + ' °C');
  upd();
  return box('Riziko námrazy karburátoru z METARu', s1.el, s2.el, out,
    h('div', { class: 'src' }, 'FAA PHAK kap. 7: nejpravděpodobnější pod 21 °C a nad 80 % vlhkosti, možná i při 38 °C a 50 %. Vlhkost z Magnusova vzorce. Tip: v METARu je T/Td, např. 12/09.'));
}

// ── Rate-one turn (inadvertent IMC 180°) ─────────────────────
function rateOne() {
  let tas = 100;
  const out = h('div', { class: 'w-out ok' });
  const upd = () => {
    const b = rateOneBank(tas);
    const r = turn(b, tas).radiusM;
    out.innerHTML = md(`Standardní zatáčka (3 °/s) při ${tas} kt: náklon **${Math.round(b)}°** (pravidlo TAS/10 + 7 = ${Math.round(tas / 10 + 7)}°), poloměr **${(r / 1000).toFixed(1)} km**.\n` +
      `Obrat o 180° trvá **1 minutu**. Na umělém horizontu drž náklon ~${Math.round(b)}° a výšku – nic víc.`);
  };
  const s = slider('Pravá vzdušná rychlost', 60, 130, 5, tas, (v) => { tas = v; upd(); }, (v) => v + ' kt');
  upd();
  return box('Standardní zatáčka o 180°', s.el, out, h('div', { class: 'src' }, 'Fyzika zatáčky: tan φ = v·ω / g. FAA AFH: v IMC mírná zatáčka standardní rychlostí, ne strmá.'));
}

const W = { 'taxi-wind': taxiWind, magcheck: magWidget, 'circuit-map': circuitMap, xwind, energy, 'sight-picture': sightPicture, flare, 'pitch-power': pitchPower, bank, glide, 'wind-triangle': windTri, 'one-in-sixty': oneSixty, 'density-alt': densityAlt, navlog, 'carb-ice': carbIce, 'rate-one': rateOne };
export const WIDGET_IDS = Object.keys(W);
export function widget(id) { return W[id] ? W[id]() : h('div', { class: 'callout warn' }, 'Neznámý widget ' + id); }

import { h, shuffle, sourceLine } from '../lib/dom.js';
import { settings, grade } from '../lib/store.js';
import { AIRCRAFT } from '../data/aircraft.js';

export async function render(view) {
  const ac = AIRCRAFT[settings().aircraft] || AIRCRAFT.B23;
  const quizBox = h('div');
  view.append(
    h('div', { class: 'card emph' }, h('b', {}, ac.name), h('p', {}, ac.engine)),
    h('ul', {}, ac.notes.map((n) => h('li', { style: { marginBottom: '.35rem' } }, n))),
    h('h2', {}, 'Rychlosti (KIAS)'),
    asi(ac),
    h('table', { class: 't' }, ac.speeds.map(([l, v, n]) => h('tr', {}, h('th', {}, l), h('td', { class: 'mono', style: { color: 'var(--accent)', whiteSpace: 'nowrap' } }, v), h('td', { class: 'muted' }, n || '')))),
    h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => speedQuiz(quizBox, ac) }, 'Rychlý test rychlostí')),
    quizBox,
    h('h2', {}, 'Limity a výkony'),
    h('table', { class: 't' }, ac.limits.map(([l, v]) => h('tr', {}, h('th', {}, l), h('td', {}, v)))),
    sourceLine(ac.src),
  );
}

// Airspeed indicator arcs drawn from the flight-manual markings.
function asi(ac) {
  const arcs = ac.id === 'B23' ? { white: [48, 82], green: [55, 136], yellow: [136, 157], red: 157, max: 170 } : { white: [31, 75], green: [37, 108], yellow: [108, 138], red: 138, max: 150 };
  const cx = 110, cy = 110, r = 88, a0 = -220, a1 = 40;
  const ang = (v) => (a0 + ((a1 - a0) * v) / arcs.max) * Math.PI / 180;
  const pt = (v, rr) => [cx + rr * Math.cos(ang(v)), cy + rr * Math.sin(ang(v))];
  const arc = (v1, v2, rr, col, w) => {
    const [x1, y1] = pt(v1, rr), [x2, y2] = pt(v2, rr);
    const large = ((a1 - a0) * (v2 - v1)) / arcs.max > 180 ? 1 : 0;
    return `<path d="M${x1} ${y1} A${rr} ${rr} 0 ${large} 1 ${x2} ${y2}" stroke="${col}" stroke-width="${w}" fill="none"/>`;
  };
  let ticks = '';
  for (let v = 0; v <= arcs.max; v += 10) {
    const [x1, y1] = pt(v, r + 6), [x2, y2] = pt(v, r - (v % 20 ? 2 : 6));
    ticks += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ccc" stroke-width="1.5"/>`;
    if (v % 20 === 0 && v) { const [tx, ty] = pt(v, r - 20); ticks += `<text x="${tx}" y="${ty + 4}" fill="#ddd" font-size="11" text-anchor="middle">${v}</text>`; }
  }
  const [rx1, ry1] = pt(arcs.red, r + 8), [rx2, ry2] = pt(arcs.red, r - 12);
  return h('div', { style: { display: 'flex', justifyContent: 'center' }, html: `<svg viewBox="0 0 220 220" width="230" role="img" aria-label="Rychloměr">
    <circle cx="110" cy="110" r="105" fill="#05080d" stroke="#333" stroke-width="3"/>
    ${arc(arcs.white[0], arcs.white[1], r - 10, '#f2f2f2', 6)}
    ${arc(arcs.green[0], arcs.green[1], r, '#2ecc71', 8)}
    ${arc(arcs.yellow[0], arcs.yellow[1], r, '#f1c40f', 8)}
    <line x1="${rx1}" y1="${ry1}" x2="${rx2}" y2="${ry2}" stroke="#e74c3c" stroke-width="4"/>
    ${ticks}
    <text x="110" y="150" fill="#9ab" font-size="12" text-anchor="middle">KIAS</text>
    <text x="110" y="168" fill="#9ab" font-size="10" text-anchor="middle">${ac.short}</text></svg>` });
}

function speedQuiz(box, ac) {
  const numeric = ac.speeds.filter(([, v]) => typeof v === 'number');
  const qs = shuffle(numeric).slice(0, 6);
  let i = 0, ok = 0;
  const next = () => {
    box.innerHTML = '';
    if (i >= qs.length) { box.append(h('div', { class: 'card' }, h('b', {}, `${ok}/${qs.length} správně`))); return; }
    const [label, val] = qs[i];
    const wrong = shuffle([...new Set(numeric.map(([, v]) => v).filter((v) => v !== val && Math.abs(v - val) < 25))]).slice(0, 3);
    const opts = shuffle([val, ...wrong]);
    box.append(h('div', { class: 'card' }, h('div', { class: 'q' }, `${label}?`), h('div', { class: 'opts' }, opts.map((o) => h('button', { class: 'opt mono', onclick: (e) => {
      const right = o === val;
      if (right) ok++;
      grade(`spd:${ac.id}:${label}`, right);
      e.currentTarget.classList.add(right ? 'right' : 'wrong');
      setTimeout(() => { i++; next(); }, right ? 500 : 1400);
      if (!right) e.currentTarget.parentElement.append(h('div', { class: 'explain bad' }, `Správně: ${val} KIAS`));
    } }, `${o} KIAS`)))));
  };
  next();
}

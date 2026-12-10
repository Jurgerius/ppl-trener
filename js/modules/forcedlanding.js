// Forced-landing decision trainer: choose a field from a map within the glide range, then plan and fly the sequence.
import { h, svg, md, shuffle, sourceLine } from '../lib/dom.js';
import { settings, grade } from '../lib/store.js';
import { emergenciesFor, EXTRA_SRC } from '../data/emergency.js';

// Field: x,y (centre), w,l (size in px), rot (deg, landing direction axis), kind, slope, notes, good (score 0..3), why
const SCENES = [
  { alt: 2500, wind: 240, kt: 12, fields: [
    { id: 'A', x: 150, y: 140, w: 26, l: 120, rot: 60, col: '#c9b458', name: 'Strniště', surf: 'posečené obilí, rovné', len: 600, why: 'Dlouhé, rovné, orientované proti větru (240°) a v pohodlném dosahu. Nejlepší volba.', score: 3 },
    { id: 'B', x: 430, y: 120, w: 30, l: 70, rot: 150, col: '#6fa86a', name: 'Pastvina', surf: 'tráva, krávy', len: 300, why: 'Krátká, s bočním větrem a s dobytkem – zvířata se mohou rozběhnout do dráhy.', score: 1 },
    { id: 'C', x: 300, y: 330, w: 34, l: 130, rot: 0, col: '#b3864e', name: 'Zoraná pole', surf: 'zoráno napříč', len: 650, why: 'Délka by stačila, ale brázdy napříč směru přistání převrátí letadlo. Zoraná pole přistávej jen ve směru brázd.', score: 1 },
    { id: 'D', x: 520, y: 300, w: 22, l: 110, rot: 60, col: '#7fbf7a', name: 'Louka za vedením', surf: 'tráva', len: 550, why: 'Dobrá orientace, ale je na hraně dosahu a přes vysoké napětí na přiblížení. Pokud musíš volit kompromis, volíš volné přiblížení (FAA AFH).', score: 1 } ],
    lines: [[470, 230, 600, 250]] },
  { alt: 1500, wind: 330, kt: 8, fields: [
    { id: 'A', x: 220, y: 160, w: 24, l: 90, rot: 330, col: '#6fa86a', name: 'Louka', surf: 'nízká tráva, mírně do kopce', len: 420, why: 'Proti větru, mírný sklon do kopce přistání zkrátí. Blízko – správná volba z malé výšky.', score: 3 },
    { id: 'B', x: 480, y: 110, w: 30, l: 140, rot: 330, col: '#c9b458', name: 'Velké strniště', surf: 'rovné', len: 700, why: 'Krásné pole, ale z 1500 ft je daleko. „Krásné pole, kam nedoletíš“ je nejhorší volba.', score: 0 },
    { id: 'C', x: 300, y: 320, w: 40, l: 80, rot: 60, col: '#2f6b3a', name: 'Kukuřice', surf: 'vysoká plodina', len: 400, why: 'Vysoká plodina = prudké zabrzdění a převrácení. Až jako poslední možnost.', score: 1 } ],
    lines: [] },
  { alt: 3000, wind: 60, kt: 15, fields: [
    { id: 'A', x: 140, y: 280, w: 26, l: 120, rot: 60, col: '#c9b458', name: 'Strniště u silnice', surf: 'rovné, silnice podél', len: 600, why: 'Dobrá orientace proti větru 060°, dostatečná délka, volné přiblížení.', score: 3 },
    { id: 'B', x: 420, y: 150, w: 28, l: 110, rot: 150, col: '#6fa86a', name: 'Louka', surf: 'tráva', len: 520, why: '15 kt přímo z boku – zbytečné riziko, když je k dispozici pole proti větru.', score: 1 },
    { id: 'C', x: 300, y: 90, w: 14, l: 160, rot: 60, col: '#888', name: 'Silnice', surf: 'asfalt, auta, sloupy', len: 800, why: 'Silnice láká, ale auta, dopravní značky, sloupy a dráty kolem ji dělají velmi nebezpečnou.', score: 0 } ],
    lines: [[230, 70, 380, 120]] },
];

export async function render(view) {
  const ac = settings().aircraft;
  const glide = ac === 'B23' ? 67 : 60;
  const emer = emergenciesFor(ac).find((e) => e.id.endsWith('nouzove-pristani'));
  const sc = SCENES[Math.floor(Math.random() * SCENES.length)];
  const panel = h('div', { style: { marginTop: '.7rem' } });
  const W = 600, H = 420, me = { x: 300, y: 210 };
  const R = 60 + sc.alt / 18; // illustrative glide range in px
  const root = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'scene', role: 'img', 'aria-label': 'Mapa ploch' });
  root.append(svg('circle', { cx: me.x, cy: me.y, r: R, fill: 'none', stroke: 'var(--accent2)', 'stroke-dasharray': '6 6', opacity: 0.8 }),
    svg('text', { x: me.x, y: me.y - R - 6, class: 'lbl small', 'text-anchor': 'middle' }, 'přibližný dosah klouzání (ilustrativní)'));
  for (const [x1, y1, x2, y2] of sc.lines) root.append(svg('line', { x1, y1, x2, y2, stroke: '#ffd84d', 'stroke-width': 2, 'stroke-dasharray': '2 4' }), svg('text', { x: x2 - 40, y: y2 - 6, class: 'lbl small' }, '⚡ vedení VN'));
  const fieldEls = sc.fields.map((f) => {
    const g = svg('g', { class: 'hot', role: 'button', tabindex: 0, onclick: () => choose(f, g) },
      svg('rect', { x: f.x - f.w / 2, y: f.y - f.l / 2, width: f.w, height: f.l, fill: f.col, stroke: '#222', transform: `rotate(${f.rot} ${f.x} ${f.y})`, rx: 2 }),
      svg('text', { x: f.x, y: f.y + 5, class: 'lbl', 'text-anchor': 'middle', style: 'paint-order:stroke;stroke:#000;stroke-width:3px' }, f.id));
    root.append(g);
    return g;
  });
  // wind arrow (direction FROM)
  root.append(svg('g', { transform: `translate(545,55) rotate(${sc.wind})` }, svg('line', { x1: 0, y1: -22, x2: 0, y2: 22, stroke: 'var(--text)', 'stroke-width': 3 }), svg('path', { d: 'M-7 12 L0 24 L7 12 Z', fill: 'var(--text)' })),
    svg('text', { x: 545, y: 100, class: 'lbl small', 'text-anchor': 'middle' }, `vítr ${String(sc.wind).padStart(3, '0')}°/${sc.kt} kt`),
    svg('text', { x: 15, y: 25, class: 'lbl small' }, 'sever nahoře'),
    svg('path', { d: `M${me.x} ${me.y - 11} L${me.x + 3} ${me.y - 3} L${me.x + 12} ${me.y + 2} L${me.x + 12} ${me.y + 5} L${me.x + 3} ${me.y + 3} L${me.x + 2} ${me.y + 9} L${me.x + 5} ${me.y + 12} L${me.x - 5} ${me.y + 12} L${me.x - 2} ${me.y + 9} L${me.x - 3} ${me.y + 3} L${me.x - 12} ${me.y + 5} L${me.x - 12} ${me.y + 2} L${me.x - 3} ${me.y - 3} Z`, fill: 'var(--accent)', stroke: '#000' }));

  let picked = false;
  const choose = (f, g) => {
    if (picked) return;
    picked = true;
    const best = Math.max(...sc.fields.map((x) => x.score));
    const ok = f.score === best;
    grade('fl:field', ok);
    g.classList.add('done');
    panel.innerHTML = '';
    panel.append(h('div', { class: `explain ${ok ? 'ok' : 'bad'} fade-in` }, h('b', {}, `${f.id} – ${f.name}: `), f.why),
      h('div', { class: 'section-title' }, 'Ostatní plochy'),
      h('ul', {}, sc.fields.filter((x) => x !== f).map((x) => h('li', {}, h('b', {}, `${x.id} ${x.name}: `), x.why))),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => phase2() }, 'Dál: plán a úkony →')));
  };
  const phase2 = () => {
    panel.innerHTML = '';
    const qs = [
      { q: 'Plocha je vybraná. Jak plánuješ přiblížení?', ok: 'Doletět nad plochu / ke klíčovému bodu a odtud udělat okruh jako na letišti, s finále proti větru', bad: ['Přímo střemhlav na plochu, ať to mám rychle za sebou', 'Kroužit nad plochou, dokud nebude 300 ft, a pak se rozhodnout'], ex: 'FAA AFH: naplánuj příchod na klíčovou pozici a odtud normální přiblížení bez motoru. Nestřemhlavuj – nadbytečná rychlost = vznášení a přelet plochy. Konkrétní výšky klíčových bodů ber od svého instruktora.' },
      { q: 'Jsi vysoko na finále. Čím výšku zlikviduješ?', ok: 'Klapky, skluz, prodloužení nebo zkrácení base – rychlost držím konstantní', bad: ['Potlačením a zrychlením', 'Zatáčkou o 360° ve 300 ft'], ex: 'Konstantní rychlost klouzání = předvídatelný sestup. Strmé zatáčky nízko u země a velká klesací rychlost jsou u dolnoplošníku nebezpečné (FAA AFH).' },
      { q: 'Kolikrát smíš změnit volbu plochy?', ok: 'Nejvýše jednou – a čím níž, tím méně', bad: ['Kolikrát chci, dokud nenajdu lepší', 'Nikdy, ani když se objeví překážka'], ex: 'FAA AFH: z výšky vyber oblast, pak plochu, a měň názor nanejvýš jednou.' },
      { q: 'Před dosednutím – kdy vypneš Master (B23, VFR den)?', ok: 'Až nepotřebuju elektriku – po vysunutí klapek, těsně před dosednutím', bad: ['Hned po vysazení motoru', 'Vůbec, kvůli rádiu'], ex: 'AFM B23: po vypnutí Masteru nelze ovládat klapky. Proto klapky nastav dřív.' },
    ];
    let k = 0;
    const ask = () => {
      panel.innerHTML = '';
      if (k >= qs.length) {
        panel.append(h('div', { class: 'card fade-in' }, h('h3', {}, 'Postup podle letové příručky'), h('ol', { class: 'steps' }, (emer?.steps || emer?.mem || []).map((s) => h('li', { html: md(s) }))),
          h('p', { class: 'muted' }, `Klouzání ${glide} KIAS. Rychlost a vyvážení jako první, pak plocha, pak checklist a MAYDAY (podle času).`),
          h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { view.innerHTML = ''; render(view); } }, 'Jiná situace'), h('a', { class: 'btn', href: '#/tema/nouzove-pristani' }, 'Teorie'))));
        return;
      }
      const it = qs[k];
      const ex = h('div');
      panel.append(h('div', { class: 'q' }, it.q), h('div', { class: 'opts' }, shuffle([it.ok, ...it.bad]).map((o) => h('button', { class: 'opt', onclick: (e) => {
        if (ex.dataset.d) return; ex.dataset.d = 1;
        const ok = o === it.ok;
        grade('fl:q' + k, ok);
        e.currentTarget.classList.add(ok ? 'right' : 'wrong');
        [...e.currentTarget.parentElement.children].forEach((c) => { if (c.textContent === it.ok) c.classList.add('right'); });
        ex.append(h('div', { class: `explain ${ok ? 'ok' : 'bad'}` }, it.ex), h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { k++; ask(); } }, 'Dál →')));
      } }, o))), ex);
    };
    ask();
  };

  view.append(
    h('div', { class: 'situation' }, h('b', {}, 'Motor vysadil. '), `Jsi ${sc.alt} ft nad terénem, ${ac === 'B23' ? 'B23' : 'PS-28'}, klouzáš ${glide} KIAS. Vítr ${String(sc.wind).padStart(3, '0')}°/${sc.kt} kt. Vyber plochu (klepni na písmeno).`),
    h('details', { class: 'acc', style: { margin: '.6rem 0' } }, h('summary', {}, 'Nápověda: jak vybírat plochu'),
      h('ul', {}, ['Vítr – přistávat proti větru (nižší rychlost vůči zemi: dvojnásobná rychlost = čtyřnásobná energie).', 'Velikost a tvar – délka s rezervou.', 'Povrch – nízká tráva/strniště; zoraná pole jen ve směru brázd; vysoké plodiny a voda až nakonec.', 'Sklon – raději do kopce.', 'Okolí a přiblížení – bez vedení, stromů, budov. Je-li nutný kompromis: volné přiblížení, překážka na konci dojezdu je lepší než ve vzduchu (FAA AFH).', 'Zvířata, lidé, slunce v očích.', 'Dosah – pole „pohodlně v dosahu“, ne na hraně.'].map((x) => h('li', {}, x)))),
    root, panel,
    sourceLine([EXTRA_SRC.AFH, emer?.src].filter(Boolean)),
  );
  void fieldEls;
}

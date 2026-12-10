// Checklists: browse by phase, run through (tick), practise from memory (hidden responses), and order drill.
import { h, md, shuffle, sourceLine, toast } from '../lib/dom.js';
import { settings, grade, markDone, doneAt } from '../lib/store.js';
import { checklistsFor, CHECKLIST_SRC } from '../data/checklists.js';
import { AIRCRAFT } from '../data/aircraft.js';

export async function renderList(view) {
  const ac = settings().aircraft;
  const list = checklistsFor(ac);
  const phases = [...new Set(list.map((c) => c.phase))];
  view.append(
    h('div', { class: 'row' }, h('span', { class: 'pill acc' }, AIRCRAFT[ac].name), h('a', { href: '#/nastaveni', class: 'muted', style: { fontSize: '.85rem' } }, 'změnit letadlo')),
    h('div', { class: 'grid', style: { marginTop: '.7rem' } },
      h('a', { class: 'card', href: '#/priprava' }, h('div', { class: 'big' }, '🗺️'), h('h3', {}, 'Předletová příprava'), h('p', {}, 'Počasí, NOTAM, AUP, palivo, výkony')),
      h('a', { class: 'card', href: '#/obchuzka' }, h('div', { class: 'big' }, '🔍'), h('h3', {}, 'Obchůzka'), h('p', {}, 'Interaktivně kolem letadla')),
      h('a', { class: 'card', href: '#/rychlosti' }, h('div', { class: 'big' }, '⏱'), h('h3', {}, 'Rychlosti a limity'), h('p', {}, 'Z letové příručky')),
    ),
    phases.map((p) => [
      h('div', { class: 'section-title' }, p),
      h('div', { class: 'stack' }, list.filter((c) => c.phase === p).map((c) => h('a', { class: `card ${c.memory ? 'danger' : ''}`, href: `#/checklisty/${c.id}` },
        h('div', { class: 'row' }, h('b', {}, c.title), h('span', { class: 'spacer' }), h('small', {}, `${c.items.length} bodů · ${c.ref}`), doneAt('cl:' + c.id) ? h('span', { class: 'pill ok' }, '✓') : null)))),
    ]),
    h('div', { class: 'callout warn', style: { marginTop: '1rem' } }, 'Checklisty jsou přeložené z letové příručky výrobce. Pokud má tvoje škola vlastní checklist pro konkrétní imatrikulaci, má přednost.'),
    sourceLine(CHECKLIST_SRC[ac]),
  );
}

let mode = 'run';

export async function renderOne(view, [id]) {
  const ac = settings().aircraft;
  const cl = [...checklistsFor('B23'), ...checklistsFor('PS28')].find((c) => c.id === id);
  if (!cl) { view.append(h('p', {}, 'Checklist nenalezen.')); return; }
  const seg = h('div', { class: 'seg' }, [['run', 'Projít'], ['recall', 'Zpaměti'], ['order', 'Pořadí']].map(([m, l]) =>
    h('button', { class: mode === m ? 'on' : '', onclick: () => { mode = m; view.innerHTML = ''; renderOne(view, [id]); } }, l)));
  const body = h('div', { style: { marginTop: '.8rem' } });
  view.append(h('div', { class: 'row' }, h('b', {}, cl.title), h('span', { class: 'spacer' }), seg), h('small', {}, `${AIRCRAFT[ac]?.name || ''} · ${cl.ref}`), body);
  if (mode === 'run') runMode(body, cl);
  else if (mode === 'recall') recallMode(body, cl);
  else orderMode(body, cl);
  body.append(sourceLine(CHECKLIST_SRC[cl.id.startsWith('ps28') ? 'PS28' : 'B23']));
}

function itemEl(it, n, { hidden = false, onTap } = {}) {
  const el = h('div', { class: `cl-item ${it.k ? '' : ''} ${hidden ? 'hidden-resp' : ''}`, onclick: () => onTap?.(el) },
    h('div', { class: 'box' }, ''),
    h('div', { class: 't' }, h('div', { class: 'ch' }, `${n}. ${it.c}`), h('div', { class: 're' }, it.r), it.why ? h('div', { class: 'why', html: md(it.why) }) : null));
  return el;
}

function runMode(body, cl) {
  let done = 0;
  const bar = h('i');
  body.append(h('div', { class: 'bar' }, bar), h('p', { class: 'muted' }, 'Klepni na položku, až ji „uděláš“. Položky s ⓘ mají vysvětlení – zobrazí se po odškrtnutí.'));
  cl.items.forEach((it, n) => body.append(itemEl({ ...it, c: it.c + (it.why ? ' ⓘ' : '') }, n + 1, { onTap: (el) => {
    const was = el.classList.toggle('done');
    el.classList.toggle('open', was);
    el.querySelector('.box').textContent = was ? '✓' : '';
    done += was ? 1 : -1;
    bar.style.width = (done / cl.items.length) * 100 + '%';
    if (done === cl.items.length) { markDone('cl:' + cl.id); toast('Checklist dokončen ✓'); }
  } })));
}

function recallMode(body, cl) {
  let right = 0, seen = 0;
  body.append(h('p', { class: 'muted' }, 'Odpovědi jsou rozmazané. Řekni nahlas odpověď, klepni pro kontrolu a ohodnoť se.'));
  cl.items.forEach((it, n) => {
    const el = itemEl(it, n + 1, { hidden: true, onTap: () => {
      if (!el.classList.contains('hidden-resp')) return;
      el.classList.remove('hidden-resp');
      el.classList.add('open');
      const ctrl = h('div', { class: 'row', style: { marginTop: '.4rem' } },
        h('button', { class: 'btn', style: { minHeight: '36px', borderColor: 'var(--bad)' }, onclick: (e) => { e.stopPropagation(); rate(false); } }, '✗'),
        h('button', { class: 'btn', style: { minHeight: '36px', borderColor: 'var(--ok)' }, onclick: (e) => { e.stopPropagation(); rate(true); } }, '✓'));
      const rate = (ok) => {
        seen++; if (ok) right++;
        grade(`cl:${cl.id}:${n}`, ok);
        ctrl.remove();
        el.classList.add('done');
        el.querySelector('.box').textContent = ok ? '✓' : '✗';
        el.querySelector('.box').style.background = ok ? '' : 'var(--bad)';
        if (seen === cl.items.length) body.append(h('div', { class: 'card fade-in' }, h('h3', {}, `${right}/${seen} zpaměti`), h('p', {}, right === seen ? 'Výborně, tenhle checklist máš v hlavě.' : 'Zítra si ho dej znovu – chybné položky se ti vrátí v Dnešním tréninku.')));
      };
      el.querySelector('.t').append(ctrl);
    } });
    body.append(el);
  });
}

function orderMode(body, cl) {
  const items = cl.items.map((it, i) => ({ ...it, i }));
  const pool = shuffle(items);
  let next = 0, errors = 0;
  const placed = h('div');
  const poolEl = h('div', { class: 'stack', style: { marginTop: '.8rem' } });
  body.append(h('p', { class: 'muted' }, 'Klepej na položky ve správném pořadí podle příručky.'), placed, poolEl);
  const draw = () => {
    poolEl.innerHTML = '';
    pool.filter((p) => p.i >= next).forEach((p) => poolEl.append(h('button', { class: 'opt', onclick: (e) => {
      if (p.i === next) {
        placed.append(itemEl(p, next + 1));
        placed.lastChild.classList.add('done');
        placed.lastChild.querySelector('.box').textContent = '✓';
        next++;
        if (next === items.length) {
          grade('clorder:' + cl.id, errors <= 1);
          markDone('cl:' + cl.id);
          poolEl.innerHTML = '';
          poolEl.append(h('div', { class: 'card fade-in' }, h('h3', {}, errors ? `Hotovo, ${errors} chyb v pořadí` : 'Bez chyby! 🎯'), h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { body.innerHTML = ''; orderMode(body, cl); } }, 'Znovu'))));
          return;
        }
        draw();
      } else {
        errors++;
        e.currentTarget.classList.add('wrong');
        setTimeout(() => e.currentTarget?.classList.remove('wrong'), 600);
      }
    } }, h('b', {}, p.c), h('div', { class: 'muted mono', style: { fontSize: '.85rem' } }, p.r))));
  };
  draw();
}

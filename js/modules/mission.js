// Missions: a whole flight as a story of decisions, radio calls and checklists.
import { h, md, shuffle, sourceLine } from '../lib/dom.js';
import { speak, stopSpeech } from '../lib/speech.js';
import { grade, markDone, doneAt } from '../lib/store.js';
import { MISSIONS } from '../data/missions.js';
import { CHECKLISTS } from '../data/checklists.js';

export async function renderList(view) {
  view.append(
    h('p', { class: 'muted' }, 'Celý let jako příběh: rozhoduješ, mluvíš do rádia a děláš checklisty ve správném pořadí. Chyby nevadí – každá má vysvětlení a zdroj.'),
    h('div', { class: 'grid' }, MISSIONS.map((m) => h('a', { class: 'card', href: `#/mise/${m.id}` },
      h('div', { class: 'big' }, m.icon), h('h3', {}, m.title), h('p', {}, m.desc),
      h('div', { class: 'row' }, h('span', { class: 'pill' }, `~${m.mins} min`), h('span', { class: 'pill' }, m.ac), doneAt('mise:' + m.id) ? h('span', { class: 'pill ok' }, '✓ hotovo') : null)))),
  );
}

export async function renderOne(view, [id]) {
  const m = MISSIONS.find((x) => x.id === id);
  if (!m) { view.append(h('p', {}, 'Mise nenalezena.')); return; }
  let k = 0, right = 0, asked = 0;
  const misses = [];
  const hud = { phase: '—', ias: 0, alt: 0, rpm: 0 };
  const hudEl = h('div', { class: 'inst-row', style: { display: 'grid', gridTemplateColumns: '1.3fr 1fr 1.25fr .9fr', gap: '.3rem' } });
  const bar = h('div', { class: 'bar' }, h('span', { style: { width: '0%' } }));
  const sticky = h('div', { style: { position: 'sticky', top: `${document.querySelector('.topbar')?.offsetHeight || 0}px`, zIndex: '5', background: 'var(--bg)', padding: '.3rem 0' } }, bar, hudEl);
  const log = h('div', { class: 'chat' });
  const box = h('div');
  view.append(h('h2', { style: { margin: '0 0 .4rem' } }, `${m.icon} ${m.title}`), sticky, log, box);

  const drawHud = () => {
    hudEl.innerHTML = '';
    hudEl.append(
      h('div', { class: 'inst' }, h('span', { class: 'k' }, 'FÁZE'), h('span', { class: 'v', style: { fontSize: '.85rem' } }, hud.phase)),
      h('div', { class: 'inst' }, h('span', { class: 'k' }, 'IAS'), h('span', { class: 'v', style: { fontSize: '.95rem', whiteSpace: 'nowrap' } }, `${hud.ias} kt`)),
      h('div', { class: 'inst' }, h('span', { class: 'k' }, 'ALT'), h('span', { class: 'v', style: { fontSize: '.95rem', whiteSpace: 'nowrap' } }, `${hud.alt} ft`)),
      h('div', { class: 'inst' + (hud.rpm === 0 && hud.phase !== 'Doma' && hud.phase !== 'Příprava' && hud.phase !== 'Na zemi' ? ' bad' : '') }, h('span', { class: 'k' }, 'RPM'), h('span', { class: 'v', style: { fontSize: '.95rem', whiteSpace: 'nowrap' } }, hud.rpm)));
  };
  const say = (who, text, cls) => { log.append(h('div', { class: `msg ${cls} fade-in` }, who ? h('span', { class: 'who' }, who) : null, h('span', { html: md(text) }))); };
  const cont = (label = 'Pokračovat →') => h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { k++; step(); } }, label));
  const scrollEnd = () => box.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });

  const verdict = (ok, st, text) => {
    asked++; if (ok) right++; else misses.push(st.q || st.task || st.title || 'Checklist');
    grade(`mise:${m.id}:${k}`, ok);
    box.append(h('div', { class: `explain ${ok ? 'ok' : 'bad'} fade-in` }, h('span', { html: md(text || '') }), st.src ? sourceLine(st.src) : null), cont());
    scrollEnd();
  };

  function step() {
    stopSpeech();
    box.innerHTML = '';
    bar.firstChild.style.width = `${Math.round((k / m.steps.length) * 100)}%`;
    if (k >= m.steps.length) return finish();
    const st = m.steps[k];
    if (st.hud) { Object.assign(hud, st.hud); drawHud(); }

    if (st.t === 'info') { say('', st.text, 'note'); box.append(cont()); return scrollEnd(); }
    if (st.t === 'atc') {
      say(st.lang === 'en' ? 'ATC / ATIS' : 'Stanice', st.text, 'atc');
      speak(st.text, st.lang, { radio: true });
      box.append(h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: () => speak(st.text, st.lang, { radio: true }) }, '🔊 Znovu'), h('button', { class: 'btn primary', onclick: () => { k++; step(); } }, 'Pokračovat →')));
      return scrollEnd();
    }
    if (st.t === 'mc') {
      const order = shuffle(st.opts.map((o, i) => ({ o, i })));
      const opts = h('div', { class: 'opts' }, order.map(({ o, i }) => h('button', { class: 'opt', onclick: (e) => {
        if (opts.dataset.done) return;
        opts.dataset.done = 1;
        const ok = i === st.a;
        e.currentTarget.classList.add(ok ? 'right' : 'wrong');
        [...opts.children][order.findIndex((x) => x.i === st.a)].classList.add('right');
        verdict(ok, st, st.ex);
      } }, o)));
      box.append(h('div', { class: 'card fade-in' }, h('div', { class: 'q' }, st.q), opts));
      return scrollEnd();
    }
    if (st.t === 'radio') {
      const all = shuffle([{ t: st.say, ok: true }, ...st.alts]);
      const opts = h('div', { class: 'opts' }, all.map((a) => h('button', { class: 'opt mono', onclick: (e) => {
        if (opts.dataset.done) return;
        opts.dataset.done = 1;
        e.currentTarget.classList.add(a.ok ? 'right' : 'wrong');
        [...opts.children][all.findIndex((x) => x.ok)].classList.add('right');
        say('Ty', st.say, 'me');
        speak(st.say, st.lang, { radio: true });
        verdict(!!a.ok, st, a.ok ? (st.ex || 'Správně.') : `${a.why}${st.ex ? '\n\n' + st.ex : ''}`);
      } }, a.t)));
      box.append(h('div', { class: 'card fade-in' }, h('div', { class: 'q' }, `📻 ${st.task}`), opts));
      return scrollEnd();
    }
    if (st.t === 'order') {
      const cl = st.cl ? Object.values(CHECKLISTS).flat().find((c) => c.id === st.cl) : null;
      const items = st.items || cl.items.slice(0, st.n || cl.items.length).map((x) => `${x.c} – ${x.r}`);
      const title = st.title || `${cl.title} (${cl.ref})`;
      let next = 0, errors = 0;
      const done = h('ol', { class: 'steps', style: { color: 'var(--ok)' } });
      const pool = h('div', { class: 'opts' });
      shuffle(items.map((t, i) => ({ t, i }))).forEach(({ t, i }) => pool.append(h('button', { class: 'opt', onclick: (e) => {
        if (i === next) {
          next++;
          done.append(h('li', {}, t));
          e.currentTarget.remove();
          if (next === items.length) {
            verdict(errors === 0, { ...st, q: title }, errors ? `Hotovo, ${errors}× špatné pořadí. Pořadí v checklistu má důvod – projdi si ho znovu v Checklistech.` : 'Bez chyby. 👌');
          }
        } else {
          errors++;
          const el = e.currentTarget;
          el.classList.add('wrong');
          setTimeout(() => el.classList.remove('wrong'), 500);
        }
      } }, t)));
      box.append(h('div', { class: 'card fade-in' }, h('div', { class: 'q' }, `☑ Seřaď: ${title}`), done, pool));
      return scrollEnd();
    }
  }

  function finish() {
    markDone('mise:' + m.id);
    bar.firstChild.style.width = '100%';
    box.append(h('div', { class: 'card fade-in' },
      h('h3', {}, `Mise dokončena: ${right} / ${asked}`),
      misses.length ? [h('p', {}, 'Na tohle se podívej znovu:'), h('ul', {}, misses.map((x) => h('li', {}, x)))] : h('p', {}, 'Všechno správně. Výborně.'),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn primary', onclick: () => { log.innerHTML = ''; k = 0; right = 0; asked = 0; misses.length = 0; step(); } }, 'Znovu'),
        h('a', { class: 'btn', href: '#/mise' }, 'Další mise'))));
    scrollEnd();
  }

  drawHud();
  step();
  return () => stopSpeech();
}

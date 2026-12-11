// Radio trainer: chat-style scenarios with three answer modes, plus a quick readback drill.
import { h, md, shuffle, toast, sourceLine } from '../lib/dom.js';
import { speak, canListen, listen } from '../lib/speech.js';
import { settings, grade, cardState, markDone, doneAt } from '../lib/store.js';
import { SCENARIOS, READBACK_DRILL, RADIO_SRC, AIRPORTS } from '../data/radio.js';

const LEVEL = ['', 'Základ', 'Mírně pokročilé', 'Řízené letiště', 'Náročné'];
let mode = 'choose';

export async function renderList(view) {
  const lang = settings().lang;
  // Preferred language first; both stay available.
  const list = [...SCENARIOS].sort((a, b) => (a.lang === lang ? 0 : 1) - (b.lang === lang ? 0 : 1) || a.level - b.level);
  const groups = {};
  for (const s of list) (groups[s.place] ||= []).push(s);
  view.append(
    h('p', { class: 'muted' }, 'Mluv nahlas, jako bys držel PTT. Repliky stanic jsou ilustrativní, sestavené z oficiálních frází VFR Příručky ŘLP. Frekvence a body jsou skutečné (AIRAC 10. 12. 2026), ATIS, QNH a kódy jsou smyšlené.'),
    h('div', { class: 'grid' },
      h('a', { class: 'card emph', href: '#/vary' }, h('div', { class: 'big' }, '🗼'), h('h3', {}, 'Vary VĚŽ – nekonečný trenažér'), h('p', {}, 'Náhodné pokyny řízeného letiště CZ/EN: zpětné čtení, poslech i rozhovor hlasem bez rukou')),
      h('a', { class: 'card', href: '#/radio/readback' }, h('div', { class: 'big' }, '🔁'), h('h3', {}, 'Rychlé opakování (readback)'), h('p', {}, 'Co se musí zopakovat a jak')),
      h('a', { class: 'card', href: '#/frazeologie' }, h('div', { class: 'big' }, '📖'), h('h3', {}, 'Frazeologie a letiště'), h('p', {}, 'Fráze CZ/EN, čísla, LKLN, LKKV, LKPR, FIS')),
    ),
    Object.entries(groups).map(([place, arr]) => [
      h('div', { class: 'section-title' }, place === 'Nouze' ? 'Nouzová komunikace' : place === 'FIS' ? 'FIS – Praha Information' : `${place} – ${AIRPORTS[place]?.name || ''}`),
      h('div', { class: 'stack' }, arr.map((s) => h('a', { class: 'card', href: `#/radio/${s.id}` },
        h('div', { class: 'row' }, h('b', {}, s.title), h('span', { class: 'spacer' }), h('span', { class: 'pill' }, s.lang === 'cs' ? 'CZ' : 'EN'), h('span', { class: 'pill acc' }, LEVEL[s.level]), doneAt('radio:' + s.id) ? h('span', { class: 'pill ok' }, '✓') : null)))),
    ]),
    sourceLine(RADIO_SRC),
  );
}

export async function renderOne(view, [id]) {
  if (id === 'readback') return readbackDrill(view);
  const sc = SCENARIOS.find((s) => s.id === id);
  if (!sc) { view.append(h('p', {}, 'Scénář nenalezen.')); return; }
  const modeSeg = h('div', { class: 'seg' }, [['choose', 'Výběr'], ['build', 'Skládání'], ['type', canListen() ? 'Psaní / hlas' : 'Psaní'], ...(canListen() ? [['voice', '🎙 Hlasem']] : [])].map(([m, l]) =>
    h('button', { class: mode === m ? 'on' : '', onclick: () => { mode = m; view.innerHTML = ''; renderOne(view, [id]); } }, l)));
  const chat = h('div', { class: 'chat' });
  const panel = h('div', { style: { marginTop: '.8rem' } });
  view.append(
    h('div', { class: 'row' }, h('b', {}, sc.title), h('span', { class: 'spacer' }), modeSeg),
    h('div', { class: 'situation', style: { marginTop: '.6rem' }, html: md(sc.brief) }),
    h('div', { style: { height: '.7rem' } }),
    chat, panel,
  );
  let i = 0, score = 0, total = 0;
  const lang = sc.lang;
  const add = (cls, who, text) => {
    const m = h('div', { class: `msg ${cls} fade-in` }, who ? h('span', { class: 'who' }, who) : null, h('span', { html: md(text) }));
    chat.append(m);
    m.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return m;
  };
  const station = () => sc.place === 'FIS' ? 'Praha Information' : sc.place === 'Nouze' ? 'Stanice' : sc.place === 'LKLN' ? 'Líně Radio' : sc.place === 'LKKV' ? 'Vary věž' : 'ATC';
  let stepTok = 0;
  const step = async () => {
    const tok = ++stepTok;
    panel.innerHTML = '';
    if (i >= sc.steps.length) return finish();
    const st = sc.steps[i];
    if (st.note) { add('note', null, st.note); i++; return step(); }
    if (st.atc) {
      add('atc', station(), st.atc);
      i++;
      await speak(st.atc, lang, { radio: true });
      return step();
    }
    total++;
    const t = st.me;
    panel.append(h('div', { class: 'situation' }, h('b', {}, 'Ty: '), t.task));
    const done = (ok, said) => {
      if (ok) score++;
      add(`me ${ok ? '' : 'bad'}`, 'Ty', said);
      if (!ok || said !== t.say) add('note', null, `Správně: ${t.say}`);
      grade(`radio:${sc.id}:${i}`, ok);
      i++;
      panel.innerHTML = '';
      panel.append(h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: step }, 'Pokračovat →')));
    };
    if (mode === 'choose') panel.append(chooseUI(t, done));
    else if (mode === 'build') panel.append(buildUI(t, done));
    else if (mode === 'voice') panel.append(voiceUI(t, lang, (ok, said) => { done(ok, said); if (ok) setTimeout(() => { if (tok === stepTok && panel.isConnected) step(); }, 900); }));
    else panel.append(typeUI(t, lang, done));
  };
  const finish = () => {
    markDone('radio:' + sc.id);
    panel.append(h('div', { class: 'card fade-in' }, h('h3', {}, `Hotovo: ${score}/${total} napoprvé správně`),
      h('p', {}, score === total ? 'Čistá komunikace. Zkus teď jiný režim (Skládání nebo Psaní/hlas) – je těžší a víc to drží.' : 'Projdi si to znovu. Nejlepší je říkat celé věty nahlas, dokud nejdou samy.'),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { view.innerHTML = ''; renderOne(view, [id]); } }, 'Znovu'), h('a', { class: 'btn', href: '#/radio' }, 'Další scénáře'))));
  };
  step();
}

function chooseUI(t, done) {
  const opts = shuffle([{ t: t.say, ok: true }, ...t.alts.map((a) => ({ t: a.t, why: a.why }))]);
  if (opts.length === 1) {
    // Only one form: reveal-and-repeat card.
    return h('div', {}, h('p', { class: 'muted' }, 'Řekni to nahlas, pak zkontroluj.'),
      h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => done(true, t.say) }, 'Řekl jsem to – ukázat')));
  }
  const box = h('div', { class: 'opts' });
  // A wrong pick counts as a miss, but the pilot still has to find the right one.
  let missed = false;
  opts.forEach((o) => box.append(h('button', { class: 'opt mono', style: { fontSize: '.9rem' }, onclick: (e) => {
    if (o.ok) return done(!missed, o.t);
    missed = true;
    e.currentTarget.classList.add('wrong');
    e.currentTarget.disabled = true;
    box.append(h('div', { class: 'explain bad' }, o.why || 'Tohle není ono.'));
  } }, o.t)));
  return h('div', {}, box);
}

function tokens(say) {
  return say.split(/,\s*/).map((s) => s.trim()).filter(Boolean);
}

function buildUI(t, done) {
  const right = tokens(t.say);
  const decoys = shuffle(t.alts.flatMap((a) => tokens(a.t)).filter((x) => !right.includes(x))).slice(0, 3);
  const pool = shuffle([...right, ...decoys]);
  const built = [];
  const area = h('div', { class: 'build' }, h('span', { class: 'muted' }, 'Klepej na části ve správném pořadí…'));
  const chips = h('div', { class: 'chips', style: { marginTop: '.6rem' } });
  const redraw = () => {
    area.innerHTML = '';
    if (!built.length) area.append(h('span', { class: 'muted' }, 'Klepej na části ve správném pořadí…'));
    built.forEach((b, k) => area.append(h('span', { class: 'chip', onclick: () => { built.splice(k, 1); chipsEls[b.idx].classList.remove('used'); redraw(); } }, b.t)));
  };
  const chipsEls = pool.map((p, idx) => h('span', { class: 'chip', onclick: (e) => { built.push({ t: p, idx }); e.currentTarget.classList.add('used'); redraw(); } }, p));
  chips.append(...chipsEls);
  const check = h('button', { class: 'btn primary', onclick: () => {
    const said = built.map((b) => b.t).join(', ');
    const ok = said === right.join(', ');
    done(ok, said || '(nic)');
  } }, 'Vysílat');
  return h('div', {}, area, chips, h('div', { class: 'btn-row' }, h('button', { class: 'btn ghost', onclick: () => { built.length = 0; chipsEls.forEach((c) => c.classList.remove('used')); redraw(); } }, 'Vymazat'), check));
}

function norm(s) {
  return s.toLowerCase().normalize('NFC').replace(/[.,;:!?–-]/g, ' ').replace(/\s+/g, ' ').trim();
}
// Spoken numbers come back from speech recognition as words; accept digits written out too.
const NUM_WORDS = { nula: '0', jedna: '1', jeden: '1', dva: '2', dvě: '2', tři: '3', čtyři: '4', čtyry: '4', pět: '5', šest: '6', sedm: '7', sedum: '7', osm: '8', osum: '8', devět: '9', zero: '0', one: '1', tree: '3', fife: '5', niner: '9', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9' };
const DROP = new Set(['celá', 'cela', 'decimal', 'desetinná', 'čárka']);
const LETTERS = { alfa: 'a', alpha: 'a', bravo: 'b', charlie: 'c', delta: 'd', echo: 'e', foxtrot: 'f', golf: 'g', hotel: 'h', india: 'i', juliett: 'j', juliet: 'j', kilo: 'k', lima: 'l', mike: 'm', november: 'n', oscar: 'o', oskar: 'o', papa: 'p', quebec: 'q', romeo: 'r', sierra: 's', tango: 't', uniform: 'u', victor: 'v', whiskey: 'w', whisky: 'w', 'x-ray': 'x', yankee: 'y', zulu: 'z' };
// Words to digits, joined into numbers; a spelled callsign ("oscar kilo alfa bravo charlie") to "okabc".
function digitsJoined(s) {
  const w = norm(s).split(' ').filter((x) => !DROP.has(x)).map((x) => NUM_WORDS[x] ?? x).join(' ').replace(/(\d) (?=\d)/g, '$1');
  const words = w.split(' ');
  const out = [];
  for (let i = 0; i < words.length; i++) {
    let j = i, run = '';
    while (j < words.length && LETTERS[words[j]]) run += LETTERS[words[j++]];
    if (run.length >= 3) { out.push(run); i = j - 1; } else out.push(words[i]);
  }
  return out.join(' ');
}

// must: list of required items; an item may be an array of accepted alternatives.
export function checkFree(input, must) {
  const a = norm(input), b = digitsJoined(input);
  const hit = (k) => a.includes(norm(k)) || b.includes(norm(k).replace(/ /g, '')) || b.includes(norm(k));
  const missing = must.filter((k) => !(Array.isArray(k) ? k : [k]).some(hit)).map((k) => (Array.isArray(k) ? k.join(' / ') : k));
  return { ok: missing.length === 0, missing };
}


// Hands-free: the microphone opens by itself after the tower has spoken; a correct call moves on.
function voiceUI(t, lang, done) {
  const status = h('div', { class: 'muted' }, '🎙 Poslouchám… mluv teď.');
  const res = h('div');
  const again = h('button', { class: 'btn', onclick: () => run() }, '🎙 Znovu');
  const skip = h('button', { class: 'btn ghost', onclick: () => done(false, '(bez odpovědi)') }, 'Nevím');
  let finished = false;
  const run = async () => {
    status.textContent = '🎙 Poslouchám… mluv teď.';
    res.innerHTML = '';
    let said = '';
    try { said = await listen(lang); } catch (e) { status.textContent = 'Mikrofon se nespustil (' + e + '). Klepni na „Znovu“.'; return; }
    if (finished || !status.isConnected) return;
    if (!said) { status.textContent = 'Nic jsem neslyšel. Klepni na „Znovu“.'; return; }
    const { ok, missing } = checkFree(said, t.must || []);
    if (!ok) res.append(h('div', { class: 'explain bad' }, 'Chybí: ', missing.map((m) => h('code', { style: { marginRight: '.4rem' } }, m))));
    finished = true;
    done(ok, said);
  };
  setTimeout(run, 250);
  return h('div', {}, status, res, h('div', { class: 'btn-row' }, again, skip),
    h('p', { class: 'muted', style: { fontSize: '.82rem' } }, 'Rozpoznávání řeči je v prohlížeči (Chrome, Safari). Čísla a volací znaky říkej zřetelně; kontroluji klíčové údaje, ne slovosled.'));
}

function typeUI(t, lang, done) {
  const ta = h('textarea', { rows: 3, placeholder: lang === 'en' ? 'Type what you would say…' : 'Napiš, co bys řekl…' });
  const res = h('div');
  const send = () => {
    const { ok, missing } = checkFree(ta.value, t.must || []);
    if (!ok) {
      res.innerHTML = '';
      res.append(h('div', { class: 'explain bad' }, 'Chybí: ', missing.map((m) => h('code', { style: { marginRight: '.4rem' } }, m))));
    }
    done(ok, ta.value || '(nic)');
  };
  const mic = canListen() ? h('button', { class: 'btn', onclick: async () => {
    toast('Mluv…');
    try { const txt = await listen(lang); if (txt) ta.value = txt; } catch (e) { toast('Rozpoznávání řeči selhalo: ' + e); }
  } }, '🎙 Mluvit') : null;
  return h('div', {}, ta, res, h('div', { class: 'btn-row' }, mic, h('button', { class: 'btn primary', onclick: send }, 'Vysílat')),
    h('p', { class: 'muted', style: { fontSize: '.82rem' } }, 'Kontroluji klíčové údaje (stanice, volací znak, čísla, povinné fráze), ne slovosled.'));
}

function readbackDrill(view) {
  const items = shuffle(READBACK_DRILL);
  let i = 0, ok = 0;
  const box = h('div');
  view.append(h('p', { class: 'muted' }, 'Povinně se opakuje: dráha v používání, nastavení výškoměru, kód odpovídače, pokyny k výšce, kurzu a rychlosti, převodní hladina (VFR Příručka ENR 6.1), dále povolení – vstup na dráhu, vzlet, přistání, vyčkání před dráhou, křížení dráhy, pojíždění, trať a nová frekvence.'), box);
  const next = () => {
    box.innerHTML = '';
    if (i >= items.length) {
      box.append(h('div', { class: 'card' }, h('h3', {}, `${ok}/${items.length} správně`), h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { view.innerHTML = ''; readbackDrill(view); } }, 'Znovu'))));
      return;
    }
    const it = items[i];
    const id = 'rb:' + READBACK_DRILL.indexOf(it);
    box.append(h('div', { class: 'msg atc', style: { maxWidth: '100%' } }, h('span', { class: 'who' }, 'Řízení'), it.q));
    speak(it.q, /[ěščřžýáíéůú]/i.test(it.q) ? 'cs' : 'en', { radio: true });
    const opts = h('div', { class: 'opts' });
    shuffle([it.ok, ...it.bad]).forEach((o) => opts.append(h('button', { class: 'opt mono', onclick: (e) => {
      if (opts.dataset.done) return;
      opts.dataset.done = 1;
      const right = o === it.ok;
      if (right) ok++;
      grade(id, right);
      e.currentTarget.classList.add(right ? 'right' : 'wrong');
      [...opts.children].forEach((c) => { if (c.textContent === it.ok) c.classList.add('right'); });
      box.append(h('div', { class: `explain ${right ? 'ok' : 'bad'}` }, it.why), h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { i++; next(); } }, 'Další →')));
    } }, o)));
    box.append(opts);
  };
  next();
  void cardState;
}

// Chair flying: a spoken, paced walk through a flight. The app says the cue, waits, then shows what to do and say.
import { h, md } from '../lib/dom.js';
import { speak, canSpeak, stopSpeech } from '../lib/speech.js';

// Each step: cue (spoken), do (what your hands/eyes do), say (radio/call-out, optional), wait (s).
export const FLIGHTS = [
  { id: 'okruh-b23', title: 'Okruh LKLN RWY 24 – Bristell B23', desc: 'Od vyčkávacího místa po uvolnění dráhy', steps: [
    { cue: 'Jsi na vyčkávacím místě dráhy 24. Kontrola před vzletem hotová.', do: 'Rozhlédni se po okruhu a finále. Vzletový briefing nahlas.', say: 'Vzlet z dráhy 24. Rozjezd: rychloměr žije, motor v zelené, jinak přerušuji. Nízko porucha: přímo před sebe, 67 uzlů.', wait: 8 },
    { cue: 'Hlášení před vstupem na dráhu.', do: 'Palec na tlačítko vysílání.', say: 'OKABC VSTUPUJI NA DRÁHU 24', wait: 6 },
    { cue: 'Na dráze. Srovnej se na osu.', do: 'Kompas a kurz souhlasí s dráhou 236°. Klapky 10°, vrtule plně vpřed, ohřev karburátoru vypnut.', wait: 6 },
    { cue: 'Vzlet.', do: 'Plyn plynule plně vpřed. Nohama osa. Rychloměr žije. Otáčky, tlak oleje.', wait: 6 },
    { cue: 'Čtyřicet uzlů.', do: 'Odlehči příďové kolo – mírně přitáhni.', wait: 3 },
    { cue: 'Padesát uzlů.', do: 'Odpoutání. Nos do stoupací polohy, zrychluj na 64.', wait: 4 },
    { cue: 'Sto padesát stop, rychlost sedmdesát čtyři.', do: 'Klapky zatáhnout. Drž polohu, vyvaž. Osa dráhy.', wait: 6 },
    { cue: 'Pět set stop nad zemí.', do: 'Motor: teploty a tlaky v zelené. Rozhlédni se doleva. Za koncem dráhy první zatáčka vlevo.', wait: 7 },
    { cue: 'Poloha boční.', do: 'Dostoupej na 2200 stop. Oprav snos. Rozhlédni se.', wait: 6 },
    { cue: 'Druhá zatáčka do polohy po větru.', do: 'Vyrovnej ve 2200 stop: poloha, nech zrychlit, výkon, vyvážit. Palivové čerpadlo vypnout po vyrovnání.', wait: 8 },
    { cue: 'Po větru – hlášení.', do: 'Odstup od dráhy zkontrolován.', say: 'OKABC PO VĚTRU DRÁHY 24, PLNÉ PŘISTÁNÍ', wait: 6 },
    { cue: 'Checklist před přistáním.', do: 'Pásy, kabina, autopilot vypnut, čerpadlo ON, přistávací světlo ON, ohřev karburátoru podle teploty.', wait: 10 },
    { cue: 'Práh dráhy je čtyřicet pět stupňů za tebou.', do: 'Třetí zatáčka vlevo. Uber výkon, začni klesat.', wait: 6 },
    { cue: 'Před poslední zatáčkou.', do: 'Odhadni výšku. Klapky postupně. Rozhlédni se po finále – nikdo na dlouhém finále?', wait: 7 },
    { cue: 'Poslední zatáčka.', do: 'Max. 30° náklonu, koordinovaně. Nepřetoč osu.', wait: 5 },
    { cue: 'Finále – hlášení.', say: 'OKABC FINÁLE DRÁHY 24', do: 'Klapky 25°, 60 uzlů, vrtule plně vpřed, plyn asi 7 palců, vyvážit.', wait: 8 },
    { cue: 'Tři sta stop. Jsi stabilní?', do: 'Osa, sestup, 60 uzlů, konfigurace. Ne? Průlet: plný plyn, ohřev vyp., 65, klapky 10.', wait: 6 },
    { cue: 'Práh.', do: 'Pohled na konec dráhy. Plyn zavřít. Podrovnání – letadlo letí těsně nad dráhou, plynule přitahuj.', wait: 6 },
    { cue: 'Dosednutí.', do: 'Na hlavní kola, příďové kolo jemně. Osa nohama, brzdy dle potřeby.', wait: 5 },
    { cue: 'Uvolnění dráhy.', do: 'Klapky zatáhnout, ohřev vyp., světla dle potřeby.', say: 'OKABC UVOLNIL DRÁHU', wait: 6 },
  ] },
  { id: 'efato-b23', title: 'Porucha motoru po vzletu – B23', desc: 'Drill na dvě výšky: nízko a ve výšce okruhu', steps: [
    { cue: 'Rozjezd, třicet pět uzlů. Motor ztrácí otáčky.', do: 'Plyn ZAVŘÍT, brzdit, udržet osu. Přerušený vzlet.', wait: 6 },
    { cue: 'Znovu. Po odpoutání, dvě stě stop, motor vysadí.', do: 'POTLAČIT na 67 uzlů. Přistání přímo před sebe, odchylka jen malá. Neotáčet se zpět.', wait: 8 },
    { cue: 'Plocha před tebou.', do: 'AFM 3.6.1: vrtule vzletová poloha, vyvážit, pásy, přistávací světlo, klapky dle potřeby; MAYDAY a 7700 dle situace; palivo zavřít, zapalování vypnout; před dosednutím Master OFF (ve dne) – pak už klapky neovládneš.', wait: 8 },
    { cue: 'Znovu. Po větru ve 2200 stop motor vysadí.', do: '67 uzlů, vyvážit. Letiště je blízko – plán zkráceného okruhu na dráhu.', wait: 7 },
    { cue: 'Máš výšku a čas na restart.', do: 'AFM 3.3: elektrické čerpadlo ON, nádrž na plnější, 75 KIAS, zapalování zkontrolovat ZAP, startér je-li třeba. Při podezření na námrazu ohřev karburátoru (3.2.3).', wait: 10 },
    { cue: 'Motor nenaskočil.', say: 'MAYDAY MAYDAY MAYDAY, OKABC, PORUCHA MOTORU, NOUZOVĚ PŘISTÁVÁM NA LETIŠTI LÍNĚ', do: 'Odpovídač 7700, je-li čas.', wait: 10 },
    { cue: 'Přiblížení.', do: 'Raději vysoko: klapky a skluz dorovnají. Nízko se opravit nedá.', wait: 6 },
  ] },
  { id: 'vary-prilet', title: 'Přílet do Karlových Varů (česky)', desc: 'Hlášení a zpětné čtení na řízeném letišti', steps: [
    { cue: 'Pět minut před ECHO. Poslechni si ATIS.', do: 'Zapiš písmeno, dráhu, QNH. Například informace DELTA, dráha 29, QNH 1016.', wait: 8 },
    { cue: 'Nastav VARY VĚŽ 121 celá 230 a poslouchej.', do: 'Na podložce kostra hlášení.', wait: 5 },
    { cue: 'První volání.', say: 'VARY VĚŽ, OKABC, BRISTELL B23, Z LÍNĚ BEZ LETOVÉHO PLÁNU DO KARLOVÝCH VAR, POLOHA MANĚTÍN 3000 STOP, VSTUPNÍ BOD ECHO VYPOČÍTANÝ ČAS 35, INFORMACE DELTA, QNH 1016, ŽÁDÁM VSTUP DO CTR', do: 'Mluv klidně, v jednom celku.', wait: 14 },
    { cue: 'OKABC, VARY VĚŽ, VSTUP DO CTR POVOLEN TRATÍ ECHO 1, NEJVÝŠE 3500 STOP, SQUAWK 4521, QNH 1016, DRÁHA 29, HLASTE BRAVO.', say: 'VSTUP DO CTR POVOLEN TRATÍ ECHO 1, NEJVÝŠE 3500 STOP, SQUAWK 4521, QNH 1016, DRÁHA 29, OKABC', do: 'Nastav squawk, zkontroluj QNH.', wait: 12 },
    { cue: 'Nad BRAVO.', say: 'OKABC BRAVO', wait: 5 },
    { cue: 'OKABC, VSTUPTE DO POLOHY PO VĚTRU DRÁHY 29, HLASTE FINÁLE.', say: 'VSTUPUJI DO POLOHY PO VĚTRU DRÁHY 29, OKABC', do: 'Po větru: checklist před přistáním.', wait: 10 },
    { cue: 'Finále.', say: 'OKABC FINÁLE DRÁHY 29', wait: 6 },
    { cue: 'OKABC, VÍTR 280 STUPŇŮ 8 UZLŮ, DRÁHA 29, PŘISTÁNÍ POVOLENO.', say: 'PŘISTÁNÍ POVOLENO DRÁHA 29, OKABC', wait: 7 },
  ] },
];

export async function render(view, [id]) {
  const f = FLIGHTS.find((x) => x.id === id);
  if (!f) {
    view.append(h('div', { class: 'callout' }, 'Chair flying = let „nanečisto“ na židli. Zavři oči, ruce na pomyslném kniplu a plynu, a dělej a říkej všechno nahlas. Aplikace vede tempem skutečného letu. Piloti to tak trénují – po pauze je to nejlevnější hodina letu.'),
      h('div', { class: 'stack', style: { marginTop: '.8rem' } }, FLIGHTS.map((x) => h('a', { class: 'card', href: `#/zidle/${x.id}` }, h('h3', { style: { margin: 0 } }, '🪑 ' + x.title), h('p', {}, `${x.desc} · ${x.steps.length} kroků`)))),
      !canSpeak() ? h('div', { class: 'callout warn', style: { marginTop: '.8rem' } }, 'Tento prohlížeč neumí předčítat – kroky poběží jen jako text.') : null);
    return;
  }
  let i = -1, timer = null, playing = false;
  const card = h('div', { class: 'card', style: { minHeight: '220px' } });
  const bar = h('i');
  const reveal = h('label', { class: 'sw' }, h('input', { type: 'checkbox', checked: true }), 'Ukazovat hned, co dělat (vypni, až to budeš umět)');
  const show = () => {
    const s = f.steps[i];
    const showAll = reveal.querySelector('input').checked;
    bar.style.width = ((i + 1) / f.steps.length) * 100 + '%';
    card.innerHTML = '';
    const ans = h('div', { class: showAll ? '' : 'hidden' }, s.do ? h('p', { html: '✋ ' + md(s.do) }) : null, s.say ? h('div', { class: 'say' }, '🎙 ' + s.say) : null);
    card.append(h('div', {}, h('small', { class: 'muted' }, `Krok ${i + 1}/${f.steps.length}`), h('h3', {}, s.cue), ans,
      showAll ? null : h('button', { class: 'btn', onclick: () => ans.classList.remove('hidden') }, 'Ukázat')));
  };
  const step = () => {
    clearTimeout(timer);
    i++;
    if (i >= f.steps.length) { playing = false; card.innerHTML = ''; card.append(h('h3', {}, 'Hotovo ✔'), h('p', {}, 'Zkus to znovu bez nápovědy – vypni „Ukazovat hned“.')); ctrlBtn.textContent = '▶ Znovu'; i = -1; return; }
    show();
    if (canSpeak()) speak(f.steps[i].cue, 'cs', { radio: true });
    if (playing) timer = setTimeout(step, (f.steps[i].wait || 6) * 1000);
  };
  const ctrlBtn = h('button', { class: 'btn primary', onclick: () => {
    playing = !playing;
    ctrlBtn.textContent = playing ? '⏸ Pauza' : '▶ Pokračovat';
    if (playing) step(); else { clearTimeout(timer); stopSpeech(); }
  } }, '▶ Start');
  card.append(h('h3', {}, f.title), h('p', { class: 'muted' }, 'Posaď se, zavři oči na pokyny. Tempo odpovídá skutečnému letu.'));
  view.append(h('div', { class: 'bar' }, bar), h('div', { style: { height: '.6rem' } }), card,
    h('div', { class: 'btn-row' }, ctrlBtn, h('button', { class: 'btn', onclick: () => { playing = false; ctrlBtn.textContent = '▶ Pokračovat'; step(); } }, 'Další krok →')), reveal);
  return () => { clearTimeout(timer); stopSpeech(); };
}

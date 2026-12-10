// Interactive walk-around: tap the zones around a top-view aircraft in the order of the flight manual.
import { h, svg, md, sourceLine, toast } from '../lib/dom.js';
import { settings, grade, markDone } from '../lib/store.js';
import { SRC_B23, SRC_PS28 } from '../data/aircraft.js';

const ZONES = {
  B23: [
    { id: 'kabina', x: 300, y: 190, t: 'Kabina', items: ['Zapalování – OFF', 'Avionika/přístroje – stav', 'Kabina – volné předměty, stav', 'Naložení – hmotnost a vyvážení, upevnění', 'Master – ON, Avionics – ON', 'Ukazatel paliva – zkontrolovat', 'Klapky – funkce, vysunout dolů (pro prohlídku)', 'Světla – dle letu (ve dne DIMMER vlevo)', 'Ohřev pitotu – funkce (odběr proudu, ohřátí – POZOR horké)', 'Avionics – OFF, Master – OFF', 'Řízení – vizuálně, funkce, vůle, volný pohyb na dorazy', 'Pedály – nastavit podle postavy', 'Překryt – uchycení, čistota'] },
    { id: 'motor', x: 300, y: 78, t: 'Motor a vrtule', items: ['Kapota motoru – stav', 'Vrtule, listy a kužel – bez trhlin, bez poškození ochrany náběžné hrany', 'Lože motoru a výfuk – stav', 'Olej – množství (protočit vrtuli ve směru otáčení, dokud „nezabublá“, pak měrka)', 'Chladicí kapalina – vizuálně', 'Vstupy vzduchu – volné', 'Kalení paliva / gascolátor', 'Příďový podvozek – stav'], why: 'Olej v suché skříni Rotaxu ukáže měrka správně až po protočení motoru – jinak naměříš málo a zbytečně dolíváš (nebo naopak přehlédneš únik).' },
    { id: 'p-kridlo', x: 470, y: 190, t: 'Pravé křídlo', items: ['Povrch a náběžná hrana – stav', 'Odtrhové lišty – stav', 'Skutečné množství paliva odpovídá ukazateli (otevřít víčko)', 'Víčko nádrže – zavřené', 'Odvzdušnění paliva – průchozí', 'Konec křídla – povrch, uchycení, světlo', 'Křidélko – stav, uchycení, vůle, volný pohyb, plošky trimu', 'Klapka – stav, uchycení, vůle, šrouby závěsů', 'Křídelní schránka – obsah, odtokový otvor, zamčeno'], why: 'Ucpané odvzdušnění nádrže může způsobit vysazení motoru z nedostatku paliva. Palivo vždy zkontroluj i fyzicky, ne jen na displeji.' },
    { id: 'p-podvozek', x: 395, y: 245, t: 'Pravý podvozek a spodek', items: ['Podvozek – stav, uchycení kola, brzdy', 'Pneumatiky – stav a tlak (hlavní 2,1 bar)', 'Spodní plocha křídla a trupu – stav', 'Statický odběr – volný'] },
    { id: 'ocasni', x: 300, y: 400, t: 'Ocasní plochy', items: ['SOP – povrch, uchycení, volný pohyb směrovky (zatlačit ocas dolů), dorazy, anténa', 'VOP – povrch, uchycení, volný pohyb výškovky, dorazy', 'Konce výškovky (vyvážení) – uchycení', 'Trim / anti-servo ploška – stav a volnost pohybu'] },
    { id: 'l-strana', x: 130, y: 190, t: 'Levá strana (křídlo + pitot)', items: ['Jako pravá strana', 'Navíc: PITOT – stav, bez krytky, nezanesený', 'Levá klapka je o 1° níž než pravá (cca 7 mm pod profilem) – to je v pořádku'] },
  ],
  PS28: [
    { id: 'kabina', x: 300, y: 190, t: 'Kabina', items: ['Překryt – uchycení, čistota', 'Volné předměty v kabině', 'Zapalování – OFF', 'MASTER BAT – ON', 'EMS – ON: napětí baterie, funkce, množství paliva', 'AVIONICS – ON: EFIS, transpondér, radiostanice, intercom, GPS', 'NAV L, STROBE, LDG L – funkce', 'Řízení – vizuálně, funkce, vůle, dorazy; klapky a trimy', 'Vše OFF, MASTER BAT – OFF'] },
    { id: 'p-kridlo', x: 470, y: 190, t: 'Pravé křídlo', items: ['Klapka – povrch, uchycení, vůle', 'Křidélko – povrch, uchycení, vůle, volnost; ploška trimu (jen pravé)', 'Konec křídla – povrch, strobe/navigační světlo', 'Horní povrch – stav, čistota', 'Náběžná hrana – stav', 'Křídelní schránka – zavřená a zamčená'] },
    { id: 'motor', x: 300, y: 78, t: 'Příď a motor', items: ['Příďový podvozek – kolo, kryt, uchycení, tlak pneumatiky', 'Kapota motoru – stav', 'Vrtule a kužel – stav', 'Lože motoru a výfuk – stav, uchycení', 'Olej – protočit vrtuli (Ignition a MASTER OFF!), dokud nezabublá, pak měrka', 'Chladicí kapalina – množství', 'Palivová a elektrická soustava – vizuálně', 'Kalení paliva'] },
    { id: 'l-strana', x: 130, y: 190, t: 'Levé křídlo', items: ['Jako pravé', 'PITOT – stav, uchycení, čistota (jen levé křídlo)'] },
    { id: 'p-podvozek', x: 395, y: 245, t: 'Hlavní podvozek a trup', items: ['Hlavní podvozek – kolo, kryt, noha, brzdy, tlak', 'Povrch trupu – stav, čistota', 'Antény – uchycení'] },
    { id: 'ocasni', x: 300, y: 400, t: 'Ocasní plochy', items: ['SOP – povrch, uchycení, volný pohyb, dorazy', 'VOP – povrch, uchycení, volný pohyb, doraz výškovky', 'Ploška trimu a anti-balance ploška – stav, uchycení'] },
  ],
};

export async function render(view) {
  const ac = settings().aircraft === 'PS28' ? 'PS28' : 'B23';
  const zones = ZONES[ac];
  let next = 0;
  const done = new Set();
  const info = h('div', { style: { marginTop: '.7rem' } });
  const root = svg('svg', { viewBox: '0 0 600 460', class: 'scene', role: 'img', 'aria-label': 'Obchůzka letadla' });
  // Simple low-wing top view.
  root.append(
    svg('ellipse', { cx: 300, cy: 225, rx: 34, ry: 170, fill: '#d9dde3', stroke: '#555' }),
    svg('path', { d: 'M60 175 Q300 150 540 175 L540 215 Q300 235 60 215 Z', fill: '#e8ebef', stroke: '#555' }),
    svg('path', { d: 'M210 380 Q300 370 390 380 L390 405 Q300 412 210 405 Z', fill: '#e8ebef', stroke: '#555' }),
    svg('rect', { x: 296, y: 360, width: 8, height: 55, fill: '#bfc5cc', stroke: '#555' }),
    svg('ellipse', { cx: 300, cy: 165, rx: 24, ry: 40, fill: '#7fb3d5', opacity: 0.8 }),
    svg('rect', { x: 255, y: 52, width: 90, height: 6, rx: 3, fill: '#333' }),
    svg('circle', { cx: 300, cy: 58, r: 8, fill: '#888' }),
    svg('text', { x: 300, y: 450, class: 'lbl small', 'text-anchor': 'middle' }, 'Klepni na zóny v pořadí obchůzky (1 → 6)'),
  );
  const hots = zones.map((z, i) => {
    const g = svg('g', { class: 'hot', tabindex: 0, role: 'button', 'aria-label': z.t, onclick: () => tap(i) },
      svg('circle', { class: 'ring', cx: z.x, cy: z.y, r: 20 }),
      svg('text', { x: z.x, y: z.y + 5, 'text-anchor': 'middle', class: 'lbl' }, String(i + 1)));
    root.append(g);
    return g;
  });
  const tap = (i) => {
    const z = zones[i];
    if (i !== next && !done.has(i)) {
      toast(`Podle příručky je teď na řadě: ${zones[next].t}`);
      grade(`walk:${ac}:order`, false);
      return;
    }
    if (!done.has(i)) { done.add(i); hots[i].classList.add('done'); next++; grade(`walk:${ac}:${z.id}`, true); }
    info.innerHTML = '';
    info.append(h('div', { class: 'card fade-in' }, h('h3', { style: { marginTop: 0 } }, `${i + 1}. ${z.t}`),
      h('ul', {}, z.items.map((it) => h('li', { style: { marginBottom: '.3rem' } }, it))),
      z.why ? h('div', { class: 'explain', html: md(z.why) }) : null,
      next >= zones.length ? h('div', { class: 'explain ok' }, '✓ Obchůzka hotová. Teď palivo a hmotnost/vyvážení, pak „Před spouštěním motoru“.') : null));
    if (next >= zones.length) markDone('walk:' + ac);
  };
  view.append(
    h('p', { class: 'muted' }, 'Pořadí podle letové příručky. Slovo „stav“ znamená vizuální kontrolu povrchu: poškození, deformace, škrábance, odřeniny, koroze.'),
    root, info,
    ac === 'B23' ? h('details', { class: 'acc', style: { marginTop: '.8rem' } }, h('summary', {}, 'Denní prohlídka B23 (před prvním letem dne)'),
      h('ul', {}, ['Celkový stav, hnízda ptáků/hmyzu v otvorech kapoty', 'Úniky, voda tam, kde nemá být', 'Tlak pneu: hlavní 2,1 bar, příďová 1,8 bar', 'Sundat krytky pitot/static, kotvení, klíny; volnost kol bez parkovací brzdy', 'Pod horní kapotou: hadice paliva a oleje, svíčky, výfuk a pružiny, vzduchové hadice, kalení křídel a gascolátoru, olej, chladivo, baterie, bowdeny, stopy přehřátí', 'Kapota zpět, všechny zámky dotaženy', 'Kabina: sundat zámky řízení, cizí předměty pod a za sedačkami'].map((x) => h('li', {}, x)))) : null,
    h('div', { class: 'callout', style: { marginTop: '.8rem' } }, 'Po delší pauze letadla (a pilota): počítej s vodou v palivu, kaluj, dokud není vzorek čistý. Opakovaně voda = technik (FAA AFH; EASA „Returning to flying“).'),
    sourceLine([ac === 'B23' ? { t: SRC_B23.t + ', 4.2–4.3', url: SRC_B23.url } : { t: SRC_PS28.t + ', 4.1', url: SRC_PS28.url }]),
  );
}

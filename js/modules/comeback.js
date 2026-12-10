// Returning to flying after a break: plan, fear, guided chair flying, recency rules.
import { h, sourceLine } from '../lib/dom.js';
import { speak, stopSpeech, canSpeak } from '../lib/speech.js';
import { settings, doneAt, markDone } from '../lib/store.js';

const EAR = { t: 'EASA Easy Access Rules for Aircrew (FCL.060, FCL.740, FCL.740.A)', url: 'https://www.easa.europa.eu/en/downloads/115485/en' };
const FAA_INACT = { t: 'FAA – Flight After a Period of Inactivity', url: 'https://www.faa.gov/sites/faa.gov/files/2022-01/Flight%20After%20a%20Period%20of%20Inactivity.pdf' };
const EASA_WINTER = { t: 'EASA Community – Safely returning to flying after the winter break', url: 'https://www.easa.europa.eu/community/topics/safely-returning-flying-after-winter-break' };
const AFH = { t: 'FAA Airplane Flying Handbook, kap. 18', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf' };
const COST = { t: 'EASA – Cost-sharing flights by private pilots', url: 'https://www.easa.europa.eu/en/light/topics/cost-sharing-flights' };

const PLAN = [
  { id: 'w1', t: 'Týden 1–2: hlava', items: ['Každý den 10–15 min „Dnešního tréninku“.', 'Projít checklisty v režimu „Zpaměti“ – začni Před spouštěním, Motorová zkouška, Vzlet.', '3× chair flying okruhu LKLN (níže).', 'Nouzové postupy: drily „Vysazení motoru po vzletu“ a „Průlet“ dokud nejsou bez chyby.'] },
  { id: 'w3', t: 'Týden 3: rádio a počasí', items: ['Rádio: Líně odlet + přílet nahlas, pak Karlovy Vary česky i anglicky.', 'Každý den jeden METAR: rozhodni go/no-go.', 'Projdi si předletovou přípravu na skutečný let, který bys chtěl udělat.'] },
  { id: 'f1', t: 'Let 1 s instruktorem (refresher)', items: ['Obchůzka a příprava bez spěchu – klidně dvojnásobný čas (FAA).', 'Okruhy: 3–5 přistání, průlet, krátké přistání.', 'Požádej o pády a strmé zatáčky ve výšce – EASA refresher obsahuje pády a ztrátu výkonu.', 'Simulované vysazení motoru v různých fázích.', 'Po letu: co šlo dobře, co příště. Sepiš si to.'] },
  { id: 'f2', t: 'Let 2–3', items: ['Okruhy sám (pokud instruktor souhlasí) – 3 vzlety a přistání za 90 dní = můžeš zase vozit cestující (FCL.060).', 'Krátká navigace v okolí s průletem/příletem na Karlovy Vary (CTR, rádio).', 'Preventivní přistání (nácvik) a nouzové přistání do vybrané plochy s instruktorem.'] },
  { id: 'f4', t: 'Pak pravidelně', items: ['Cíl: aspoň 1 let za 3–4 týdny – mezery nad 6–8 týdnů znamenají znovu rozjezd.', 'Mezi lety 2× týdně 10 min v aplikaci + chair flying před každým letem.', 'Hlídej si: 12 h za 12 měsíců před koncem platnosti SEP (z toho 6 h PIC, 12 vzletů a přistání, 1 h s instruktorem).'] },
];

const FEAR = [
  ['Strach po pauze je normální', 'Nejistota je signál „chybí mi trénink“, ne „nemám na to“. Jistota se vrací s opakováním – proto tahle aplikace a let s instruktorem dřív než sám.'],
  ['Kompetence → klid', 'FAA Airplane Flying Handbook: v nouzových situacích přežívají piloti, kteří zachovají klid a použijí natrénované postupy – „úspěch nouzového přistání je stejně tak věcí hlavy jako dovedností“. Natrénovaný postup je to, co strach zkrotí.'],
  ['Instruktor, se kterým se cítíš dobře', 'FAA doporučuje najít instruktora, který rozumí tvé situaci, a stanovit si s ním dosažitelné cíle. Klidně si u školy řekni o jiného instruktora, nebo tomu stávajícímu otevřeně řekni, že po pauze potřebuješ klidnější tempo. To je profesionální, ne slabost.'],
  ['Dýchání před letem i za letu', 'Pomalý výdech uklidňuje: 4 s nádech, 4 s zadržet, 4–6 s výdech, opakovat 4×. V letadle: „Letím letadlo“ – rychlost, vyvážení, směr. Pak teprve další věc.'],
  ['Postupné kroky', 'Nejdřív okruhy s instruktorem za klidného počasí, pak sám v okruhu, pak krátká trať. Každý krok, který proběhne dobře, posune hranici. Nespěchej na „velký let“.'],
  ['Osobní minima', 'EASA doporučuje po pauze dočasně zvýšit osobní minima. Například: vítr max. 10 kt, boční max. 6 kt, základna min. 3000 ft, dohlednost min. 10 km – dokud se necítíš jistě. Nastav si je sám a dodržuj je.'],
  ['Mluv nahlas', 'Říkej si checklisty a úmysly nahlas („Rychlost 67, plocha vpravo, vítr zleva“). Zpomaluje to myšlení na správné tempo a drží pozornost.'],
];

const CHAIR = [
  'Sedni si pohodlně, zavři oči. Jsi v Bristellu na stojánce v Líních. Ruka na páce, nohy na pedálech.',
  'Před spouštěním: zavazadla upevněna, pedály nastaveny, pásy utaženy, řízení volné, překryt zamčen, parkovací brzda.',
  'Spouštění: záložní baterie ON, Master ON, palivo LEVÁ nádrž, čerpadlo ON, sytič, vrtule plně vpřed, plyn zavřený, strobe, vrtule volná, startér. Tlak oleje do deseti sekund.',
  'Rádio: Líně radio, OKABC, Bristell B23, před hangárem, místní let, pojíždím na vyčkávací místo dráhy 24.',
  'Pojíždíš. Zkontroluj brzdy. Na vyčkávacím místě proti větru: olej nad padesát stupňů, vrtule vpřed, čerpadlo OFF, 4000 otáček, magneta, ohřev karburátoru, vrtule čtyřikrát, plný výkon, volnoběh, čerpadlo ON, levá nádrž.',
  'Kabina: výškoměr, přístroje, vyvážení vzlet, řízení volné, překryt, pásy, pojistka padáku, klapky deset stupňů. A briefing: co udělám, když vysadí motor.',
  'Na vyčkávacím místě, připraven k odletu. Vstupuji na dráhu 24. Ohřev vypnut, vrtule vpřed, plný plyn. Rychlost žije. Čtyřicet – odlehčit příďové kolo. Padesát – odpoutání. Šedesát čtyři.',
  'Stoupáš. Sedmdesát čtyři uzlů, sto padesát stop – klapky nahoru. Ve tvé hlavě: kdyby teď motor vysadil, potlačím na šedesát sedm a přistanu skoro rovně.',
  'Zatáčka vlevo na boční. Rozhlédni se. Další zatáčka vlevo. Poloha po větru, dva tisíce dvě stě stop. Rádio: OKABC poloha po větru dráhy 24, plné přistání.',
  'Kontrola před přistáním: pásy, autopilot vypnut, palivové čerpadlo ON, přistávací světlo, ohřev karburátoru podle teploty.',
  'Na úrovni prahu ubírej plyn, rychlost pod osmdesát dva, klapky. Zatáčka vlevo: před poslední zatáčkou dráhy 24.',
  'Finále: klapky dvacet pět, šedesát uzlů, vrtule plně vpřed. Rádio: OKABC finále dráhy 24. Jsi stabilní? Rychlost, osa, sestup. Pokud ne – průlet, bez váhání.',
  'Nad prahem plyn zavřít, podrovnat, držet, dosednout na hlavní kola. Příďové kolo pomalu dolů. Brzdit podle potřeby.',
  'Uvolnil dráhu. Ohřev karburátoru vypnout, klapky nahoru. Výborně. Otevři oči. Tohle si udělej před každým letem.',
];

export async function render(view) {
  const ac = settings().aircraft;
  let playing = false;
  const chairBtn = h('button', { class: 'btn primary block' }, '▶ Spustit chair flying (hlasem)');
  const chairText = h('ol', { class: 'steps' }, CHAIR.map((c) => h('li', {}, c)));
  chairBtn.onclick = async () => {
    if (playing) { playing = false; stopSpeech(); chairBtn.textContent = '▶ Spustit chair flying (hlasem)'; return; }
    playing = true;
    chairBtn.textContent = '■ Zastavit';
    const lis = [...chairText.children];
    for (let i = 0; i < CHAIR.length && playing; i++) {
      lis.forEach((l, k) => { l.style.color = k === i ? 'var(--accent)' : ''; });
      await speak(CHAIR[i], 'cs', { rate: 0.95 });
      await new Promise((r) => setTimeout(r, 2500));
    }
    if (playing) markDone('chair');
    playing = false;
    chairBtn.textContent = '▶ Spustit chair flying (hlasem)';
  };

  view.append(
    h('div', { class: 'card emph' },
      h('h3', { style: { marginTop: 0 } }, 'Kde teď jsi'),
      h('p', {}, 'Zkoušky v srpnu, od té doby pauza. To není ostuda, ale běžná situace – a dobře řešitelná. Dovednosti se po pauze vracejí rychleji, než se učily poprvé, když se k nim vrátíš systematicky.')),
    h('h2', {}, 'Plán návratu'),
    PLAN.map((p) => {
      const key = 'plan:' + p.id;
      const box = h('div', { class: `cl-item ${doneAt(key) ? 'done' : ''}`, onclick: () => { markDone(key); box.classList.add('done'); box.querySelector('.box').textContent = '✓'; } },
        h('div', { class: 'box' }, doneAt(key) ? '✓' : ''), h('div', { class: 't' }, h('div', { class: 'ch' }, p.t), h('ul', { style: { margin: '.3rem 0 0', paddingLeft: '1.1rem' } }, p.items.map((i) => h('li', {}, i)))));
      return box;
    }),
    h('h2', {}, 'Chair flying – okruh LKLN'),
    h('p', { class: 'muted' }, 'Mentální nácvik: projdi let v hlavě se vším, co děláš rukama a říkáš. EASA doporučuje „mentálně si let zkusit“ před letem. Ruce a oči skutečně pohybuj k ovladačům.'),
    canSpeak() ? chairBtn : null,
    h('details', { class: 'acc', style: { marginTop: '.6rem' } }, h('summary', {}, 'Text průvodce'), chairText),
    ac !== 'B23' ? h('p', { class: 'muted' }, 'Průvodce je napsán pro B23; pro PS-28 použij rychlosti 62 / 60 KIAS a klapky 12° / 30°.') : null,
    h('h2', {}, 'Strach a nejistota'),
    FEAR.map(([t, d]) => h('details', { class: 'acc' }, h('summary', {}, t), h('p', {}, d))),
    h('h2', {}, 'Pravidla, která tě teď zajímají'),
    h('table', { class: 't' }, [
      ['Vozit cestující', 'Za posledních 90 dní aspoň 3 vzlety, přiblížení a přistání na stejném typu/třídě (FCL.060). V noci aspoň 1 noční.'],
      ['Platnost SEP', '2 roky (FCL.740).'],
      ['Prodloužení zkušeností', 'Během 12 měsíců před koncem platnosti: 12 h na SEP, z toho 6 h PIC, 12 vzletů a 12 přistání a výcvik aspoň 1 h s instruktorem (FCL.740.A). Jinak přezkoušení s examinátorem.'],
      ['Co obsahuje 1 h s instruktorem', 'Briefing: TEM a rozhodování v nepříznivém počasí / neúmyslném IMC, navigace, vybírání pádů. Let: ztráta výkonu v různých fázích, pádové scénáře (AMC1 FCL.740.A).'],
      ['Platnost vypršela', 'Do 3 let po vypršení: posouzení potřeby výcviku (DTO/ATO/instruktor), případný výcvik, přezkoušení (FCL.740(b)).'],
      ['Sdílení nákladů', 'Soukromý pilot smí sdílet přímé náklady letu s cestujícími (max. 6 osob vč. pilota) – letí se levněji. Podmínky viz EASA.'],
    ].map(([a, b]) => h('tr', {}, h('th', {}, a), h('td', {}, b)))),
    h('div', { class: 'callout', style: { marginTop: '.8rem' } }, 'Peníze: krátké, dobře připravené lety (příprava, chair flying a checklisty doma) dají za stejnou hodinu výrazně víc. Hodina v letadle by měla být na létání, ne na vzpomínání.'),
    sourceLine([EAR, FAA_INACT, EASA_WINTER, AFH, COST]),
  );
  return () => { playing = false; stopSpeech(); };
}

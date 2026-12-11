// Hash router + shell. Each route module exports render(view, params) and may return a cleanup function.
import { settings, setSetting } from './lib/store.js';
import { stopSpeech } from './lib/speech.js';

const routes = [
  { re: /^\/$/, tab: 'home', title: 'PPL trenér', load: () => import('./modules/home.js') },
  { re: /^\/checklisty$/, tab: 'checklisty', title: 'Checklisty', load: () => import('./modules/checklists.js'), fn: 'renderList' },
  { re: /^\/checklisty\/([\w-]+)$/, tab: 'checklisty', title: 'Checklist', load: () => import('./modules/checklists.js'), fn: 'renderOne', back: '#/checklisty' },
  { re: /^\/obchuzka$/, tab: 'checklisty', title: 'Předletová obchůzka', load: () => import('./modules/walkaround.js'), back: '#/checklisty' },
  { re: /^\/priprava$/, tab: 'checklisty', title: 'Předletová příprava', load: () => import('./modules/planning.js'), back: '#/checklisty' },
  { re: /^\/rychlosti$/, tab: 'checklisty', title: 'Rychlosti a limity', load: () => import('./modules/speeds.js'), back: '#/checklisty' },
  { re: /^\/radio$/, tab: 'radio', title: 'Radiotelefonie', load: () => import('./modules/radio.js'), fn: 'renderList' },
  { re: /^\/radio\/([\w-]+)$/, tab: 'radio', title: 'Rádio', load: () => import('./modules/radio.js'), fn: 'renderOne', back: '#/radio' },
  { re: /^\/mise$/, tab: 'trenink', title: 'Mise', load: () => import('./modules/mission.js'), fn: 'renderList', back: '#/trenink' },
  { re: /^\/mise\/([\w-]+)$/, tab: 'trenink', title: 'Mise', load: () => import('./modules/mission.js'), fn: 'renderOne', back: '#/mise' },
  { re: /^\/vary$/, tab: 'radio', title: 'Vary VĚŽ – trenažér', load: () => import('./modules/atcgen.js'), back: '#/radio' },
  { re: /^\/frazeologie$/, tab: 'radio', title: 'Frazeologie', load: () => import('./modules/phrasebook.js'), back: '#/radio' },
  { re: /^\/lekce$/, tab: 'trenink', title: 'Za kniplem', load: () => import('./modules/lessons.js'), fn: 'renderList', back: '#/trenink' },
  { re: /^\/lekce\/([\w-]+)$/, tab: 'trenink', title: 'Lekce', load: () => import('./modules/lessons.js'), fn: 'renderOne', back: '#/lekce' },
  { re: /^\/zkouska$/, tab: 'trenink', title: 'Zkušební test', load: () => import('./modules/exam.js'), fn: 'renderList', back: '#/trenink' },
  { re: /^\/zkouska\/([\w-]+)$/, tab: 'trenink', title: 'Zkušební test', load: () => import('./modules/exam.js'), fn: 'renderOne', back: '#/zkouska' },
  { re: /^\/zidle$/, tab: 'trenink', title: 'Chair flying', load: () => import('./modules/chairfly.js'), back: '#/trenink' },
  { re: /^\/zidle\/([\w-]+)$/, tab: 'trenink', title: 'Chair flying', load: () => import('./modules/chairfly.js'), back: '#/zidle' },
  { re: /^\/ukoly$/, tab: 'trenink', title: 'Co uděláš, když…', load: () => import('./modules/tasks.js'), fn: 'renderList', back: '#/trenink' },
  { re: /^\/ukoly\/([\w-]+)$/, tab: 'trenink', title: 'Co uděláš, když…', load: () => import('./modules/tasks.js'), fn: 'renderOne', back: '#/ukoly' },
  { re: /^\/doplnovacka$/, tab: 'trenink', title: 'Doplňovačka', load: () => import('./modules/cloze.js'), back: '#/trenink' },
  { re: /^\/minima$/, tab: 'home', title: 'Go / No-go', load: () => import('./modules/minima.js'), back: '#/' },
  { re: /^\/okruh$/, tab: 'trenink', title: 'Okruh LKLN', load: () => import('./modules/circuit.js'), back: '#/trenink' },
  { re: /^\/nouze$/, tab: 'nouze', title: 'Nouzové postupy', load: () => import('./modules/emergency.js'), fn: 'renderList' },
  { re: /^\/nouze\/([\w-]+)$/, tab: 'nouze', title: 'Nouzový postup', load: () => import('./modules/emergency.js'), fn: 'renderOne', back: '#/nouze' },
  { re: /^\/drill\/([\w-]+)$/, tab: 'nouze', title: 'Drill', load: () => import('./modules/drill.js'), back: '#/nouze' },
  { re: /^\/nouzove-pristani$/, tab: 'nouze', title: 'Nouzové přistání', load: () => import('./modules/forcedlanding.js'), back: '#/nouze' },
  { re: /^\/trenink$/, tab: 'trenink', title: 'Trénink', load: () => import('./modules/training.js'), fn: 'renderHub' },
  { re: /^\/kviz\/([\w-]+)$/, tab: 'trenink', title: 'Kvíz', load: () => import('./modules/training.js'), fn: 'renderQuiz', back: '#/trenink' },
  { re: /^\/karticky\/([\w-]+)$/, tab: 'trenink', title: 'Kartičky', load: () => import('./modules/training.js'), fn: 'renderFlash', back: '#/trenink' },
  { re: /^\/metar$/, tab: 'trenink', title: 'METAR / TAF', load: () => import('./modules/metar.js'), back: '#/trenink' },
  { re: /^\/navrat$/, tab: 'home', title: 'Návrat do vzduchu', load: () => import('./modules/comeback.js'), back: '#/' },
  { re: /^\/tema\/([\w-]+)$/, tab: 'trenink', title: 'Téma', load: () => import('./modules/topics.js'), back: '#/trenink' },
  { re: /^\/nastaveni$/, tab: 'home', title: 'Nastavení', load: () => import('./modules/settings.js'), back: '#/' },
  { re: /^\/zdroje$/, tab: 'home', title: 'Zdroje', load: () => import('./modules/sources.js'), back: '#/' },
];

const view = document.getElementById('view');
// Modules pass nested arrays and nulls to view.append(); flatten them like h() does.
const nativeAppend = Element.prototype.append;
view.append = (...c) => nativeAppend.apply(view, c.flat(Infinity).filter((x) => x != null && x !== false));
const titleEl = document.getElementById('pageTitle');
const backBtn = document.getElementById('backBtn');
let cleanup = null;

function applyTheme() {
  document.documentElement.classList.toggle('light', settings().theme === 'light');
}
applyTheme();
window.addEventListener('ppl:theme', applyTheme);

export function setTitle(t) { titleEl.textContent = t; document.title = t === 'PPL trenér' ? t : `${t} · PPL trenér`; }

async function navigate() {
  const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
  const route = routes.find((r) => r.re.test(path)) || routes[0];
  const params = path.match(route.re)?.slice(1) || [];
  if (typeof cleanup === 'function') { try { cleanup(); } catch { /* ignore */ } }
  cleanup = null;
  stopSpeech();
  document.querySelectorAll('.tabbar a').forEach((a) => a.classList.toggle('active', a.dataset.tab === route.tab));
  backBtn.hidden = !route.back;
  backBtn.onclick = () => { if (history.length > 1) history.back(); else location.hash = route.back; };
  setTitle(route.title);
  view.innerHTML = '<p class="muted">Načítám…</p>';
  try {
    const mod = await route.load();
    view.innerHTML = '';
    view.classList.remove('fade-in'); void view.offsetWidth; view.classList.add('fade-in');
    cleanup = await mod[route.fn || 'render'](view, params);
  } catch (e) {
    console.error(e);
    view.innerHTML = '';
    view.append(Object.assign(document.createElement('div'), { className: 'callout danger', textContent: 'Tuhle stránku se nepodařilo načíst: ' + e.message }));
  }
  window.scrollTo(0, 0);
}

document.getElementById('settingsBtn').onclick = () => { location.hash = '#/nastaveni'; };
window.addEventListener('hashchange', navigate);
navigate();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline cache unavailable */ });
}

export { setSetting };

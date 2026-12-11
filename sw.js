// Offline cache. Bump VERSION when any file changes.
const VERSION = 'ppl-trener-v19';
const FILES = [
  './',
  './css/app.css',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon.svg',
  './index.html',
  './js/app.js',
  './js/data/aircraft.js',
  './js/data/checklists.js',
  './js/data/drills.js',
  './js/data/emergency.js',
  './js/data/flash.js',
  './js/data/lessons.js',
  './js/data/missions.js',
  './js/data/quiz.js',
  './js/data/radio.js',
  './js/data/situations.js',
  './js/data/tasks.js',
  './js/data/theory.js',
  './js/data/topics.js',
  './js/lib/ai.js',
  './js/lib/dom.js',
  './js/lib/flightmath.js',
  './js/lib/gonogo.js',
  './js/lib/keypoints.js',
  './js/lib/speech.js',
  './js/lib/store.js',
  './js/modules/atcgen.js',
  './js/modules/chairfly.js',
  './js/modules/checklists.js',
  './js/modules/circuit.js',
  './js/modules/cloze.js',
  './js/modules/comeback.js',
  './js/modules/drill.js',
  './js/modules/emergency.js',
  './js/modules/exam.js',
  './js/modules/forcedlanding.js',
  './js/modules/home.js',
  './js/modules/lessons.js',
  './js/modules/metar.js',
  './js/modules/minima.js',
  './js/modules/mission.js',
  './js/modules/phrasebook.js',
  './js/modules/planning.js',
  './js/modules/radio.js',
  './js/modules/settings.js',
  './js/modules/sources.js',
  './js/modules/speeds.js',
  './js/modules/tasks.js',
  './js/modules/topics.js',
  './js/modules/training.js',
  './js/modules/walkaround.js',
  './js/modules/widgets.js',
  './manifest.webmanifest',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Stale-while-revalidate for same-origin GET requests.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (c) => {
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req).then((res) => { if (res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});

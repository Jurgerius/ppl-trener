// Text-to-speech for ATC lines (Web Speech API). Silent if unsupported or disabled.
import { settings } from './store.js';

let voices = [];
function loadVoices() { voices = window.speechSynthesis?.getVoices() || []; }
if ('speechSynthesis' in window) { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }

export function canSpeak() { return 'speechSynthesis' in window; }

export function speak(text, lang = 'cs', opts = {}) {
  if (!canSpeak() || !settings().tts) return Promise.resolve();
  const tag = lang === 'en' ? 'en' : 'cs';
  const clean = text.replace(/[_*`]/g, '');
  const u = new SpeechSynthesisUtterance(opts.radio ? radioSpoken(clean, tag) : clean);
  u.lang = tag === 'en' ? 'en-GB' : 'cs-CZ';
  const v = voices.find((x) => x.lang?.toLowerCase().startsWith(tag)) || null;
  if (v) u.voice = v;
  u.rate = opts.rate || (tag === 'en' ? 1.05 : 1.0);
  u.pitch = opts.pitch || 0.9;
  return new Promise((res) => { u.onend = res; u.onerror = res; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); });
}

// Radio pronunciation: digits one by one (ČTYRY, SEDUM, OSUM / NINER), ČÁRKA / DECIMAL in
// frequencies, whole thousands and hundreds for altitudes, callsign in the ICAO alphabet.
const DIG = {
  cs: ['nula', 'jedna', 'dva', 'tři', 'čtyry', 'pět', 'šest', 'sedum', 'osum', 'devět'],
  en: ['zero', 'one', 'two', 'tree', 'four', 'fife', 'six', 'seven', 'eight', 'niner'],
};
const ICAO = { A: 'alfa', B: 'bravo', C: 'charlie', D: 'delta', E: 'echo', F: 'foxtrot', G: 'golf', H: 'hotel', I: 'india', J: 'juliett', K: 'kilo', L: 'lima', M: 'mike', N: 'november', O: 'oscar', P: 'papa', Q: 'quebec', R: 'romeo', S: 'sierra', T: 'tango', U: 'uniform', V: 'victor', W: 'whiskey', X: 'x-ray', Y: 'yankee', Z: 'zulu' };
const THOUSANDS = { cs: (n) => (n === 1 ? 'tisíc' : n < 5 ? `${DIG.cs[n] === 'čtyry' ? 'čtyři' : DIG.cs[n]} tisíce` : `${DIG.cs[n]} tisíc`), en: (n) => `${DIG.en[n]} thousand` };
const HUNDREDS = { cs: (n) => (n === 1 ? 'sto' : n === 2 ? 'dvě stě' : n < 5 ? `${DIG.cs[n] === 'čtyry' ? 'čtyři' : DIG.cs[n]} sta` : `${DIG.cs[n]} set`), en: (n) => `${DIG.en[n]} hundred` };
const digits = (str, lang) => [...str].map((d) => DIG[lang][+d]).join(' ');

export function radioSpoken(text, lang = 'cs') {
  const L = lang === 'en' ? 'en' : 'cs';
  return text
    .replace(/\bOK-?([A-Z]{3})\b/g, (_, l) => [L === 'cs' ? 'oskar' : 'oscar', 'kilo', ...[...l].map((c) => ICAO[c])].join(' '))
    .replace(/\b(\d{3})[.,](\d{1,3})\b/g, (_, a, b) => `${digits(a, L)} ${L === 'en' ? 'decimal' : 'čárka'} ${digits(b, L)}`)
    .replace(/\b(\d{1,2})(\d)00(?= ?(STOP|FEET|FT|METRŮ|METERS)\b)/gi, (_, t, hd) => [THOUSANDS[L](+t), +hd ? HUNDREDS[L](+hd) : ''].filter(Boolean).join(' '))
    .replace(/\b\d{2,}\b/g, (m) => digits(m, L));
}

export function stopSpeech() { if (canSpeak()) window.speechSynthesis.cancel(); }

// Speech recognition, where available (Chrome/Android, Safari iOS 14.5+).
export function canListen() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
export function listen(lang = 'cs') {
  const R = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!R) return Promise.reject(new Error('unsupported'));
  const r = new R();
  r.lang = lang === 'en' ? 'en-GB' : 'cs-CZ';
  r.interimResults = false;
  r.maxAlternatives = 1;
  return new Promise((res, rej) => {
    r.onresult = (e) => res(e.results[0][0].transcript);
    r.onerror = (e) => rej(e.error);
    r.onend = () => res('');
    r.start();
  });
}

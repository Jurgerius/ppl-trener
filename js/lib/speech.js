// Text-to-speech for ATC lines (Web Speech API). Silent if unsupported or disabled.
import { settings } from './store.js';

let voices = [];
function loadVoices() { voices = window.speechSynthesis?.getVoices() || []; }
if ('speechSynthesis' in window) { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }

export function canSpeak() { return 'speechSynthesis' in window; }

export function speak(text, lang = 'cs', opts = {}) {
  if (!canSpeak() || !settings().tts) return Promise.resolve();
  const tag = lang === 'en' ? 'en' : 'cs';
  const u = new SpeechSynthesisUtterance(text.replace(/[_*`]/g, ''));
  u.lang = tag === 'en' ? 'en-GB' : 'cs-CZ';
  const v = voices.find((x) => x.lang?.toLowerCase().startsWith(tag)) || null;
  if (v) u.voice = v;
  u.rate = opts.rate || (tag === 'en' ? 1.05 : 1.0);
  u.pitch = opts.pitch || 0.9;
  return new Promise((res) => { u.onend = res; u.onerror = res; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); });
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

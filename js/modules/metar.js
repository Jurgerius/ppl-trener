// METAR trainer: decode real-format METARs into Czech, then answer go / no-go questions.
import { h, shuffle, sourceLine } from '../lib/dom.js';
import { grade } from '../lib/store.js';

const WX = { RA: 'déšť', SHRA: 'přeháňky deště', DZ: 'mrholení', SN: 'sníh', SHSN: 'sněhové přeháňky', BR: 'kouřmo (dohlednost 1–5 km)', FG: 'mlha (pod 1 km)', HZ: 'zákal', TS: 'bouřka', TSRA: 'bouřka s deštěm', FZFG: 'mrznoucí mlha', FZDZ: 'mrznoucí mrholení', VCSH: 'přeháňky v okolí', BCFG: 'mlhové chuchvalce', MIFG: 'přízemní mlha' };
const CLOUD = { FEW: 'skoro jasno (1–2/8)', SCT: 'polojasno (3–4/8)', BKN: 'oblačno (5–7/8)', OVC: 'zataženo (8/8)' };

export function parseMetar(raw) {
  const t = raw.trim().toUpperCase().replace(/=$/, '').split(/\s+/);
  const out = { raw, items: [], clouds: [], wx: [] };
  let i = 0;
  if (t[i] === 'METAR' || t[i] === 'SPECI') i++;
  out.station = t[i++];
  const tm = t[i]?.match(/^(\d{2})(\d{2})(\d{2})Z$/);
  if (tm) { out.items.push(['Čas', `${+tm[1]}. den v měsíci, ${tm[2]}:${tm[3]} UTC`]); i++; }
  if (t[i] === 'AUTO') { out.items.push(['', 'automatická zpráva']); i++; }
  const w = t[i]?.match(/^(VRB|\d{3})(\d{2,3})(?:G(\d{2,3}))?KT$/);
  if (w) {
    out.wind = { dir: w[1] === 'VRB' ? null : +w[1], spd: +w[2], gust: w[3] ? +w[3] : null };
    out.items.push(['Vítr', `${w[1] === 'VRB' ? 'proměnlivý' : w[1] + '°'} ${+w[2]} kt${w[3] ? `, nárazy ${+w[3]} kt` : ''}`]);
    i++;
    const v = t[i]?.match(/^(\d{3})V(\d{3})$/);
    if (v) { out.items.push(['', `směr kolísá ${v[1]}°–${v[2]}°`]); i++; }
  }
  if (t[i] === 'CAVOK') { out.vis = 10000; out.cavok = true; out.items.push(['CAVOK', 'dohlednost 10 km a víc, žádná oblačnost pod 5000 ft (ani CB/TCU), žádné význačné počasí']); i++; }
  else if (/^\d{4}$/.test(t[i] || '')) { out.vis = +t[i]; out.items.push(['Dohlednost', t[i] === '9999' ? '10 km a více' : `${+t[i]} m`]); i++; }
  for (; i < t.length; i++) {
    const tok = t[i];
    const c = tok.match(/^(FEW|SCT|BKN|OVC)(\d{3})(CB|TCU)?$/);
    if (c) { const base = +c[2] * 100; out.clouds.push({ amt: c[1], base, type: c[3] }); out.items.push(['Oblačnost', `${CLOUD[c[1]]} se základnou ${base} ft${c[3] ? (c[3] === 'CB' ? ' – CUMULONIMBUS (bouřkový)' : ' – věžovitý cumulus') : ''}`]); continue; }
    if (tok === 'NSC') { out.items.push(['Oblačnost', 'žádná význačná oblačnost']); continue; }
    if (/^VV\d{3}$/.test(tok)) { out.vv = +tok.slice(2) * 100; out.items.push(['Vertikální dohlednost', `${out.vv} ft (obloha neviditelná)`]); continue; }
    const tt = tok.match(/^(M?\d{2})\/(M?\d{2})$/);
    if (tt) { const n = (s) => (s.startsWith('M') ? -+s.slice(1) : +s); out.temp = n(tt[1]); out.dew = n(tt[2]); out.items.push(['Teplota / rosný bod', `${out.temp} °C / ${out.dew} °C (rozdíl ${out.temp - out.dew} °C)`]); continue; }
    const q = tok.match(/^Q(\d{4})$/);
    if (q) { out.qnh = +q[1]; out.items.push(['QNH', `${+q[1]} hPa`]); continue; }
    if (tok === 'NOSIG') { out.items.push(['Trend', 'beze změn v příštích 2 hodinách']); break; }
    if (tok === 'TEMPO' || tok === 'BECMG') { out.items.push(['Trend', `${tok === 'TEMPO' ? 'přechodně' : 'postupně'}: ${t.slice(i + 1).join(' ')}`]); break; }
    const wx = tok.match(/^([-+]?)(.+)$/);
    if (wx && WX[wx[2]]) { out.wx.push(tok); out.items.push(['Počasí', `${wx[1] === '-' ? 'slabý ' : wx[1] === '+' ? 'silný ' : ''}${WX[wx[2]]}`]); continue; }
    if (/^R\d{2}/.test(tok)) { out.items.push(['', `dráhová dohlednost ${tok}`]); continue; }
    out.items.push(['?', tok]);
  }
  const cig = out.clouds.filter((c) => c.amt === 'BKN' || c.amt === 'OVC').map((c) => c.base);
  out.ceiling = out.vv ?? (cig.length ? Math.min(...cig) : null);
  return out;
}

// Random METAR in the usual Czech style.
function genMetar() {
  const st = shuffle(['LKKV', 'LKPR', 'LKPD', 'LKTB', 'LKMT'])[0];
  const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[r(0, a.length - 1)];
  const type = pick(['good', 'good', 'marginal', 'bad', 'gust']);
  const dir = String(r(0, 35) * 10).padStart(3, '0');
  const spd = type === 'gust' ? r(14, 20) : r(2, 12);
  const gust = type === 'gust' ? `G${r(spd + 10, spd + 16)}` : '';
  let vis = type === 'good' ? '9999' : type === 'marginal' ? String(r(5, 8) * 1000).padStart(4, '0') : String(r(8, 30) * 100).padStart(4, '0');
  let wx = type === 'bad' ? pick(['BR', '-RA', 'FG', '-SHRA']) : type === 'marginal' ? pick(['-RA', 'BR', '']) : '';
  if (wx === 'FG') vis = String(r(2, 8) * 100).padStart(4, '0');
  const base = type === 'good' ? r(30, 60) : type === 'marginal' ? r(12, 20) : r(4, 10);
  const clouds = type === 'good' ? pick([`FEW0${base}`, `SCT0${base}`, `SCT0${base} BKN0${base + 15}`]) : `${pick(['BKN', 'OVC', 'SCT'])}${String(base).padStart(3, '0')}${type === 'bad' ? '' : ' BKN0' + (base + 10)}`;
  const t = r(-2, 24), d = t - (type === 'bad' ? r(0, 2) : r(2, 12));
  const f = (x) => (x < 0 ? 'M' : '') + String(Math.abs(x)).padStart(2, '0');
  const q = r(1002, 1028);
  const day = r(1, 28), hh = r(6, 18);
  const trend = pick(['NOSIG', 'NOSIG', type === 'bad' ? 'BECMG 4000 BKN012' : 'TEMPO SHRA', 'NOSIG']);
  return [`METAR ${st} ${String(day).padStart(2, '0')}${String(hh).padStart(2, '0')}${pick(['00', '30'])}Z ${dir}${String(spd).padStart(2, '0')}${gust}KT`, vis, wx, clouds, `${f(t)}/${f(d)}`, `Q${q}`, trend].filter(Boolean).join(' ');
}

function questions(m) {
  const qs = [];
  if (m.qnh) qs.push({ q: 'Jaké QNH nastavíš?', ok: `${m.qnh} hPa`, bad: [`${m.qnh - 3} hPa`, `${m.qnh + 4} hPa`, '1013 hPa'], ex: 'QNH je ve skupině Qxxxx.' });
  if (m.wind) qs.push({ q: 'Vítr?', ok: `${m.wind.dir == null ? 'proměnlivý' : m.wind.dir + '°'} ${m.wind.spd} kt${m.wind.gust ? ' s nárazy ' + m.wind.gust : ''}`, bad: [`${((m.wind.dir ?? 180) + 180) % 360}° ${m.wind.spd} kt`, `${m.wind.dir ?? 90}° ${m.wind.spd * 2} kt`, `${m.wind.dir ?? 90}° ${m.wind.spd} m/s`], ex: 'Směr je ODKUD vane, ve stupních zeměpisných; rychlost v uzlech.' });
  const vmc = (m.ceiling == null || m.ceiling >= 1500) && (m.vis ?? 0) >= 5000;
  qs.push({ q: 'Smíš podle VFR vzlétnout z řízeného letiště (v CTR) bez zvláštního povolení?', ok: vmc ? 'Ano – základna ≥ 1500 ft a dohlednost ≥ 5 km' : 'Ne – základna pod 1500 ft nebo dohlednost pod 5 km', bad: [vmc ? 'Ne – podmínky nesplňují VFR minima' : 'Ano – stačí 1500 m dohlednosti', 'Záleží jen na větru'], ex: `SERA.5005(b): bez povolení ATC nelze VFR vzlétnout ani přistát v CTR, je-li základna oblačnosti (ceiling) pod 1500 ft nebo přízemní dohlednost pod 5 km. Tady: ceiling ${m.ceiling ?? 'žádný'} ft, dohlednost ${m.vis ?? '?'} m.` });
  if (m.temp != null) {
    const spread = m.temp - m.dew;
    qs.push({ q: 'Jaké je riziko námrazy karburátoru?', ok: spread <= 5 && m.temp >= -10 && m.temp <= 25 ? 'Vysoké – vlhko (malý rozdíl teplot) a teplota v rizikovém pásmu' : 'Nižší, ale ne nulové – ohřev používej dle příručky', bad: ['Žádné, teplota je nad nulou', 'Námraza karburátoru vzniká jen pod nulou'], ex: `Rozdíl teploty a rosného bodu ${spread} °C. FAA PHAK: námraza karburátoru je nejpravděpodobnější pod 21 °C při vlhkosti nad 80 %, ale může vzniknout až do 38 °C. B23 i PS-28 mají karburátorový Rotax.` });
  }
  if (m.wind?.gust) qs.push({ q: 'O kolik zvýšíš rychlost na přiblížení kvůli nárazům?', ok: `O polovinu rozdílu nárazů: +${Math.round((m.wind.gust - m.wind.spd) / 2)} kt`, bad: [`O celé nárazy: +${m.wind.gust} kt`, 'Vůbec, rychlost se nemění'], ex: 'FAA AFH: přičti polovinu „gust factoru“ (rozdílu nárazů a průměrné rychlosti větru).' });
  return qs;
}

export async function render(view) {
  const box = h('div');
  const input = h('input', { type: 'text', placeholder: 'Vlož METAR, např. METAR LKKV 101030Z 24012G25KT 9999 SCT035 08/03 Q1014 NOSIG' });
  const decoded = h('div');
  view.append(
    h('p', { class: 'muted' }, 'Aktuální METAR/TAF pro ČR najdeš na meteo.rlp.cz a v aplikaci/na webu ŘLP (aim.rlp.cz). Tady se učíš je číst a rozhodnout.'),
    h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => practice(box) }, 'Nový METAR k procvičení')),
    box,
    h('h2', {}, 'Dekodér'),
    input,
    h('div', { class: 'btn-row' }, h('button', { class: 'btn', onclick: () => { decoded.innerHTML = ''; decoded.append(table(parseMetar(input.value))); } }, 'Dekódovat')),
    decoded,
    h('h2', {}, 'Tahák'),
    h('table', { class: 't' }, [
      ['9999', '10 km a více'], ['CAVOK', '≥ 10 km, bez oblačnosti pod 5000 ft a bez CB/TCU, bez význačného počasí'], ['FEW / SCT / BKN / OVC', '1–2 / 3–4 / 5–7 / 8 osmin'], ['Ceiling', 'nejnižší vrstva BKN nebo OVC (pod 20 000 ft)'],
      ['BR / FG', 'kouřmo (1–5 km) / mlha (pod 1 km)'], ['- / +', 'slabý / silný'], ['SH, TS', 'přeháňky, bouřka'], ['M05', 'minus 5 °C'], ['NOSIG / TEMPO / BECMG', 'beze změny / přechodně / postupně'],
    ].map(([a, b]) => h('tr', {}, h('th', { class: 'mono' }, a), h('td', {}, b)))),
    sourceLine([{ t: 'SERA.5001, SERA.5005 (EASA)', url: 'https://www.easa.europa.eu/en/downloads/136676/en' }, { t: 'FAA PHAK FAA-H-8083-25C', url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf' }, { t: 'FAA AFH FAA-H-8083-3C', url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/00_afh_full.pdf' }]),
  );
  practice(box);
}

function table(m) {
  return h('table', { class: 't' }, h('tr', {}, h('th', {}, 'Stanice'), h('td', {}, m.station || '?')), m.items.map(([k, v]) => h('tr', {}, h('th', {}, k), h('td', {}, v))),
    h('tr', {}, h('th', {}, 'Ceiling'), h('td', {}, m.ceiling == null ? 'žádný (bez BKN/OVC)' : `${m.ceiling} ft`)));
}

function practice(box) {
  box.innerHTML = '';
  const raw = genMetar();
  const m = parseMetar(raw);
  const qs = questions(m);
  let k = 0;
  const qa = h('div');
  const show = h('div', { class: 'hidden' }, table(m));
  box.append(h('div', { class: 'card', style: { marginTop: '.6rem' } }, h('div', { class: 'mono', style: { fontSize: '1.02rem', lineHeight: 1.5, color: 'var(--accent)' } }, raw),
    h('button', { class: 'btn ghost', style: { marginTop: '.5rem' }, onclick: () => show.classList.toggle('hidden') }, 'Ukázat dekódování'), show, qa));
  const ask = () => {
    qa.innerHTML = '';
    if (k >= qs.length) { qa.append(h('div', { class: 'explain ok' }, 'Hotovo. Dej si další METAR.')); return; }
    const it = qs[k];
    const ex = h('div');
    qa.append(h('div', { class: 'q', style: { marginTop: '.7rem' } }, it.q), h('div', { class: 'opts' }, shuffle([it.ok, ...it.bad]).map((o) => h('button', { class: 'opt', onclick: (e) => {
      if (ex.dataset.d) return; ex.dataset.d = 1;
      const ok = o === it.ok;
      grade('metar:' + it.q, ok);
      e.currentTarget.classList.add(ok ? 'right' : 'wrong');
      [...e.currentTarget.parentElement.children].forEach((c) => { if (c.textContent === it.ok) c.classList.add('right'); });
      ex.append(h('div', { class: `explain ${ok ? 'ok' : 'bad'}` }, it.ex), h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: () => { k++; ask(); } }, 'Dál →')));
    } }, o))), ex);
  };
  ask();
}

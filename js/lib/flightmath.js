// Pure flight-math helpers used by the interactive widgets (no DOM, tested in node).
const RAD = Math.PI / 180;
export const norm360 = (d) => ((d % 360) + 360) % 360;
// Signed smallest angle a-b in (-180, 180].
export const angDiff = (a, b) => { const d = norm360(a - b); return d > 180 ? d - 360 : d; };

// Wind components for a runway heading. Positive head = headwind, positive cross = from the right.
export function windComponents(rwyHdg, windDir, windKt) {
  const a = angDiff(windDir, rwyHdg) * RAD;
  return { head: windKt * Math.cos(a), cross: windKt * Math.sin(a) };
}

// Wind triangle: true course, TAS, wind from/speed -> wind correction angle, true heading, ground speed.
export function windTriangle(tc, tas, wDir, wKt) {
  const awa = (wDir - tc) * RAD;
  const s = (wKt / tas) * Math.sin(awa);
  if (Math.abs(s) >= 1) return null; // wind stronger than the airplane across track
  const wca = Math.asin(s) / RAD;
  const gs = tas * Math.cos(wca * RAD) - wKt * Math.cos(awa);
  return { wca, th: norm360(tc + wca), gs };
}

// 1-in-60 rule: track error after distGone, plus closing angle to reach the destination.
export function oneInSixty(offNm, goneNm, remainNm) {
  const tke = (offNm * 60) / goneNm;
  const close = (offNm * 60) / remainNm;
  return { tke, close, total: tke + close };
}

// Pressure altitude (27 ft/hPa near sea level), ISA temperature and density altitude (120 ft/°C).
export function densityAltitude(elevFt, qnh, oatC) {
  const pa = elevFt + (1013 - qnh) * 27;
  const isa = 15 - (2 * pa) / 1000;
  return { pa, isa, da: pa + 120 * (oatC - isa) };
}

// Level coordinated turn.
export function turn(bankDeg, tasKt) {
  const n = 1 / Math.cos(bankDeg * RAD);
  const v = tasKt * 0.514444; // m/s
  const r = bankDeg > 0 ? (v * v) / (9.81 * Math.tan(bankDeg * RAD)) : Infinity; // m
  const rate = bankDeg > 0 ? ((9.81 * Math.tan(bankDeg * RAD)) / v) / RAD : 0; // deg/s
  return { n, stallFactor: Math.sqrt(n), radiusM: r, rateDps: rate };
}

// Taxi control position for a wind relative to the nose (0 = headwind, +90 = from the right).
// Returns stick x (-1 left .. +1 right) and y (-1 forward .. +1 aft) after the FAA AFH diagram.
export function taxiControls(relWind) {
  const a = angDiff(relWind, 0) * RAD;
  const c = Math.cos(a), s = Math.sin(a);
  if (c >= -0.05) return { x: s, y: 0, aileron: s > 0.2 ? 'right' : s < -0.2 ? 'left' : 'neutral', elevator: 'neutral', quarter: 'head' };
  return { x: -s, y: c, aileron: -s > 0.2 ? 'right' : -s < -0.2 ? 'left' : 'neutral', elevator: 'forward', quarter: 'tail' };
}

// PAPI for a 3° path: units set at 2°30', 2°50', 3°10', 3°30' from the left (outer) unit to the inner one.
export const PAPI_SET = [2.5, 2 + 50 / 60, 3 + 10 / 60, 3.5];
export function papi(angleDeg) { return PAPI_SET.map((t) => (angleDeg > t ? 'W' : 'R')); }

// Glide reach in NM: height above ground / sink rate * ground speed.
export function glideReach(heightFt, sinkFpm, gsKt) {
  if (sinkFpm <= 0) return Infinity;
  return (heightFt / sinkFpm) * (gsKt / 60);
}

// Magneto check against the B23 AFM limits (max drop 300 rpm, max difference 115 rpm).
export function magCheck(dropL, dropR, maxDrop = 300, maxDiff = 115) {
  const issues = [];
  if (dropL <= 0 || dropR <= 0) issues.push('Žádný pokles na jednom okruhu: podezření na vadné uzemnění (živé zapalování).');
  if (dropL > maxDrop) issues.push(`Levý okruh: pokles ${dropL} > ${maxDrop} ot.`);
  if (dropR > maxDrop) issues.push(`Pravý okruh: pokles ${dropR} > ${maxDrop} ot.`);
  if (Math.abs(dropL - dropR) > maxDiff) issues.push(`Rozdíl ${Math.abs(dropL - dropR)} > ${maxDiff} ot.`);
  return { ok: issues.length === 0, issues };
}

// Great-circle distance (NM) and initial true bearing between two points given in decimal degrees.
export function gcDistNm(a, b) {
  const [la1, lo1, la2, lo2] = [a[0], a[1], b[0], b[1]].map((x) => x * RAD);
  const d = 2 * Math.asin(Math.sqrt(Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin((lo2 - lo1) / 2) ** 2));
  return (d / RAD) * 60;
}
export function gcBearing(a, b) {
  const [la1, lo1, la2, lo2] = [a[0], a[1], b[0], b[1]].map((x) => x * RAD);
  const y = Math.sin(lo2 - lo1) * Math.cos(la2);
  const x = Math.cos(la1) * Math.sin(la2) - Math.sin(la1) * Math.cos(la2) * Math.cos(lo2 - lo1);
  return norm360(Math.atan2(y, x) / RAD);
}
export const dms = (d, m, s) => d + m / 60 + s / 3600;

// One nav-log leg: true course, distance, TAS, wind, variation (east positive), fuel flow.
export function navLeg(tc, distNm, tas, wDir, wKt, varE, lph) {
  const w = windTriangle(tc, tas, wDir, wKt);
  if (!w) return null;
  const min = (distNm / w.gs) * 60;
  return { wca: w.wca, th: w.th, mh: norm360(w.th - varE), gs: w.gs, min, fuel: (min / 60) * lph };
}

// Relative humidity (%) from temperature and dew point (°C), Magnus formula.
export function relHumidity(t, td) {
  const e = (x) => Math.exp((17.625 * x) / (243.04 + x));
  return Math.min(100, (100 * e(td)) / e(t));
}

// Carburettor icing risk after FAA PHAK ch. 7: most likely below 21 °C (70 °F) with RH above 80 %;
// possible up to 38 °C (100 °F) with RH as low as 50 %. Returns 'high' | 'possible' | 'low'.
export function carbIceRisk(t, rh) {
  if (t < 21 && rh > 80) return 'high';
  if (t <= 38 && rh >= 50) return 'possible';
  return 'low';
}

// Bank angle (deg) for a rate-one turn (3 °/s) at the given TAS (kt).
export function rateOneBank(tasKt) {
  return Math.atan((tasKt * 0.514444 * 3 * RAD) / 9.81) / RAD;
}

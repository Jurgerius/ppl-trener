// Personal minimums and a go/no-go check (FAA PAVE / IMSAFE). Pure functions, tested in node.
import { windComponents } from './flightmath.js';

// Suggested starting values for a low-hours pilot returning after a long break.
// They are deliberately conservative and meant to be agreed with an instructor.
export const DEFAULT_MINIMA = {
  ceilingFt: 3000,      // cloud base above aerodrome level for local / circuit flights
  visKm: 8,             // visibility
  maxWindKt: 15,        // mean wind
  maxGustKt: 20,        // gusts
  maxXwindKt: 8,        // crosswind component incl. gusts
  reserveMin: 45,       // fuel at landing
  soloAfterDays: 90,    // longer than this since last flight: fly with an instructor first
};

const IMSAFE = ['nejsem nemocný', 'žádné léky ovlivňující let', 'nejsem ve stresu', 'žádný alkohol', 'jsem odpočatý', 'najedený a napitý'];
export const IMSAFE_ITEMS = IMSAFE;

// today: { ceilingFt, visKm, windDir, windKt, gustKt, rwyHdg, reserveMin, daysSince, imsafe: {item: bool ok}, notam: bool, wb: bool, docs: bool }
export function goNoGo(min, t) {
  const stop = [], warn = [];
  if (t.ceilingFt < min.ceilingFt) stop.push(`Základna ${t.ceilingFt} ft < tvé minimum ${min.ceilingFt} ft.`);
  else if (t.ceilingFt < min.ceilingFt + 500) warn.push('Základna je těsně nad tvým minimem – co když se zhorší?');
  if (t.visKm < min.visKm) stop.push(`Dohlednost ${t.visKm} km < tvé minimum ${min.visKm} km.`);
  if (t.windKt > min.maxWindKt) stop.push(`Vítr ${t.windKt} kt > tvé maximum ${min.maxWindKt} kt.`);
  const g = Math.max(t.windKt, t.gustKt || 0);
  if ((t.gustKt || 0) > min.maxGustKt) stop.push(`Nárazy ${t.gustKt} kt > tvé maximum ${min.maxGustKt} kt.`);
  const x = Math.abs(windComponents(t.rwyHdg, t.windDir, g).cross);
  if (x > min.maxXwindKt) stop.push(`Boční složka až ${Math.round(x)} kt > tvé maximum ${min.maxXwindKt} kt.`);
  else if (x > min.maxXwindKt - 3) warn.push(`Boční složka až ${Math.round(x)} kt – blízko tvého limitu.`);
  const head = windComponents(t.rwyHdg, t.windDir, t.windKt).head;
  if (head < -3) warn.push(`Na této dráze máš vítr do zad ${Math.round(-head)} kt – zvaž opačnou dráhu.`);
  if (t.reserveMin < min.reserveMin) stop.push(`Plánovaná rezerva ${t.reserveMin} min < tvé minimum ${min.reserveMin} min.`);
  if (t.reserveMin < 30) stop.push('Pod 30 min je to i pod zákonnou rezervou pro VFR ve dne (Part-NCO).');
  if (t.daysSince > min.soloAfterDays) stop.push(`Od posledního letu ${t.daysSince} dní > ${min.soloAfterDays} – nejdřív let s instruktorem.`);
  for (const k of IMSAFE) if (t.imsafe && t.imsafe[k] === false) stop.push(`IMSAFE: není splněno „${k}“.`);
  if (!t.notam) warn.push('NOTAM a aktivita prostorů nezkontrolovány.');
  if (!t.wb) warn.push('Hmotnost a těžiště nespočítány.');
  if (!t.docs) warn.push('Doklady (průkaz, medicína, doklady letadla) nezkontrolovány.');
  return { go: stop.length === 0, stop, warn, xwind: x };
}

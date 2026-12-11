// Offline estimate of which key points a free-text answer covers. Czech is inflected, so words are
// compared by their first four letters, without diacritics; numbers must match exactly. This is only a
// first guess: the pilot confirms or corrects the ticks before the result is saved.
const STOP = new Set(['nebo', 'jako', 'pokud', 'kdyz', 'jinak', 'podle', 'potreby', 'nejdriv', 'potom', 'tedy', 'dale', 'jeste', 'take', 'velmi', 'zkontrolovat', 'zvazit']);

export const fold = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/(\d)[,.](\d)/g, '$1.$2').replace(/[^a-z0-9.]+/g, ' ').trim();

function terms(point) {
  const words = fold(point.replace(/\([^)]*\)/g, ' ')).split(' ').filter(Boolean);
  const nums = words.filter((w) => /^\d/.test(w)).map((w) => w.replace(/\.$/, ''));
  const stems = [...new Set(words.filter((w) => !/^\d/.test(w) && w.length >= 4 && !STOP.has(w)).map((w) => w.slice(0, 4)))];
  return { nums, stems };
}

export function matchPoints(answer, points) {
  const words = fold(answer).split(' ').filter(Boolean);
  const nums = new Set(words.filter((w) => /^\d/.test(w)).map((w) => w.replace(/\.$/, '')));
  const stems = new Set(words.map((w) => w.slice(0, 4)));
  return points.map((p) => {
    const t = terms(p);
    if (t.nums.some((n) => !nums.has(n))) return false;
    // The right numbers are the hard part to remember: matching them all is enough.
    if (t.nums.length) return true;
    if (!t.stems.length) return false;
    const hit = t.stems.filter((s) => stems.has(s)).length;
    return hit >= Math.max(1, Math.ceil(t.stems.length * 0.6));
  });
}

// Logique pure de la roue du temps (aucun accès au DOM → testable avec node --test).
//
// Convention : le pointeur est en haut. Le segment i est centré à i * segmentAngle
// degrés (sens horaire) sur la roue. Une rotation CSS de r degrés amène le segment i
// sous le pointeur quand i * seg + r ≡ 0 (mod 360).

export const WHEEL_YEARS = [2006, 2012, 2014, 2018, 2022, 2023, 2025, 2026, 2034, 2038, 2042, 2046];

const mod = (a, m) => ((a % m) + m) % m;

export function segmentAngle(n) {
  return 360 / n;
}

export function indexOfYear(year, years = WHEEL_YEARS) {
  const i = years.indexOf(year);
  if (i === -1) throw new Error(`Année ${year} absente de la roue`);
  return i;
}

export function indexAtRotation(rotation, n) {
  const seg = segmentAngle(n);
  return Math.round(mod(-rotation, 360) / seg) % n;
}

/**
 * Rotation finale (en degrés) pour que la roue s'arrête sur `index`.
 * direction  1 : sens horaire (voyage vers le futur)
 * direction -1 : sens anti-horaire (retour vers le passé)
 * turns : nombre minimum de tours complets avant de s'arrêter.
 */
export function computeTargetRotation(current, index, n, { turns = 3, direction = 1 } = {}) {
  if (!Number.isInteger(index) || index < 0 || index >= n) {
    throw new RangeError(`Index ${index} hors de la roue (0..${n - 1})`);
  }
  const base = mod(-index * segmentAngle(n), 360);
  if (direction >= 0) {
    const min = current + turns * 360;
    return min + mod(base - min, 360);
  }
  const max = current - turns * 360;
  return max - mod(max - base, 360);
}

export function travelDirection(fromYear, toYear) {
  return toYear >= fromYear ? 1 : -1;
}

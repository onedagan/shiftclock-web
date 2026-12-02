// Number formatting that matches the Android app.

/** Like Java's String.format("%.2f"): half-up on the shortest decimal form (1.005 → "1.01"). */
export function fixed(x, digits = 2) {
  if (!Number.isFinite(x)) return String(x);
  const s = String(Math.abs(x));
  if (s.includes('e')) return x.toFixed(digits);
  const [int, frac = ''] = s.split('.');
  const kept = (frac + '0'.repeat(digits)).slice(0, digits);
  let n = BigInt(int + kept);
  if (frac.length > digits && frac[digits] >= '5') n += 1n;
  const t = n.toString().padStart(digits + 1, '0');
  const out = digits ? `${t.slice(0, -digits)}.${t.slice(-digits)}` : t;
  return (x < 0 && n !== 0n ? '-' : '') + out;
}

/** Whole shekels with thousands separators (truncated, like toInt()), e.g. ₪6,120. */
export const money = (x) => '₪' + Math.trunc(x).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const whole = (x) => '₪' + Math.trunc(x);

/** 3.0 → "3", 59.6 → "59.6". */
export const plain = (x) => String(x);

/** 8.0 → "8.0", 8.75 → "8.75". */
export function hoursText(h) {
  const t = fixed(h, 2).replace(/0+$/, '');
  return t.endsWith('.') ? t + '0' : t;
}

/** Isolated as LTR so RTL text doesn't reorder "22:30–07:15". */
export const timeRange = (a, b) => `⁦${a}–${b}⁩`;

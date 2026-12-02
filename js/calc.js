// Pay, tax and schedule logic — a line-by-line port of the Android app's Kotlin code
// (domain/ShiftCalculator.kt, domain/ScheduleFiller.kt). Keep the order of arithmetic
// operations: both languages use IEEE doubles, so results match to the last bit.

export const DEFAULT_RULES = Object.freeze({
  regularHours: 8.0, ot1Hours: 2.0, ot1Percent: 25.0, ot2Percent: 50.0,
  extraOnOvertime: true, shabbatPercent: 0.0,
});

export const DEFAULT_SETTINGS = Object.freeze({
  wage: 35.41, taxPoints: 2.25, darkMode: false, language: 'he', showTaxBreakdown: true,
  regularHours: 8.0, ot1Hours: 2.0, ot1Percent: 25.0, ot2Percent: 50.0,
  extraOnOvertime: true, shabbatEnabled: false, shabbatPercent: 50.0,
});

export function payRulesOf(s) {
  return {
    regularHours: s.regularHours, ot1Hours: s.ot1Hours, ot1Percent: s.ot1Percent,
    ot2Percent: s.ot2Percent, extraOnOvertime: s.extraOnOvertime,
    shabbatPercent: s.shabbatEnabled ? s.shabbatPercent : 0.0,
  };
}

// ── Dates (plain yyyy-MM-dd strings; UTC arithmetic so time zones never shift a day) ──
const DAY_MS = 86400000;

/** Epoch day of a valid yyyy-MM-dd string, or null. */
export function epochDay(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const t = new Date(0);
  t.setUTCFullYear(y, mo - 1, d);
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  return Math.floor(t.getTime() / DAY_MS);
}

export const isoOfEpochDay = (n) => new Date(n * DAY_MS).toISOString().slice(0, 10);

/** ISO day of week: 1 = Monday … 7 = Sunday. 1970-01-01 was a Thursday. */
export const isoDayOfWeek = (day) => (((day + 3) % 7) + 7) % 7 + 1;

export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function minutesOf(t) {
  if (!TIME_RE.test(t)) throw new Error(`invalid time "${t}"`);
  return +t.slice(0, 2) * 60 + +t.slice(3, 5);
}

// ── ShiftCalculator ──────────────────────────────────────────────
export function calcHours(start, end) {
  const s = minutesOf(start), e = minutesOf(end);
  const dur = e >= s ? e - s : e - s + 24 * 60;
  return dur / 60.0;
}

export function isShabbatOrHoliday(date, isHoliday) {
  if (isHoliday) return true;
  const d = epochDay(date);
  return d !== null && isoDayOfWeek(d) === 6;
}

export function calcPay(hours, wage, type, rules, shabbatOrHoliday) {
  if (type.isPaidLeave) return withTotal(type.paidLeaveHours * wage, 0.0, 0.0, 0.0);

  const e = type.extraPercent / 100.0;
  const reg = Math.min(hours, rules.regularHours);
  const ot = Math.max(0.0, hours - rules.regularHours);
  const ot1 = Math.min(ot, rules.ot1Hours);
  const ot2 = ot - ot1;
  const otExtra = rules.extraOnOvertime ? e : 0.0;

  const base = reg * wage;
  const extra = reg * wage * e;
  const overtime =
    (ot1 > 0.0 ? ot1 * wage * (1.0 + otExtra + rules.ot1Percent / 100.0) : 0.0) +
    (ot2 > 0.0 ? ot2 * wage * (1.0 + otExtra + rules.ot2Percent / 100.0) : 0.0);
  const shabbat = shabbatOrHoliday && rules.shabbatPercent > 0.0 ? hours * wage * (rules.shabbatPercent / 100.0) : 0.0;

  return withTotal(base, extra, overtime, shabbat);
}

function withTotal(base, extra, overtime, shabbat) {
  return { base, extra, overtime, shabbat, total: base + extra + overtime + shabbat };
}

export const ratesOf = (t) => ({ extraPercent: t.extraPercent, isPaidLeave: t.isPaidLeave, paidLeaveHours: t.paidLeaveHours });
export const rulesOfShift = (s) => ({
  regularHours: s.regularHours, ot1Hours: s.ot1Hours, ot1Percent: s.ot1Percent,
  ot2Percent: s.ot2Percent, extraOnOvertime: s.extraOnOvertime, shabbatPercent: s.shabbatPercent,
});

/** Builds a new shift, storing the rates it was calculated with. */
export function buildShift({ date, start, end, typeId, type, isHoliday, wage, rules, id = 0, createdAt = Date.now() }) {
  const hours = calcHours(start, end);
  const pay = calcPay(hours, wage, type, rules, isShabbatOrHoliday(date, isHoliday));
  return {
    id, date, startTime: start, endTime: end, typeId, isHoliday,
    hours,
    grossBase: pay.base, grossExtra25: pay.extra, grossOvertime: pay.overtime,
    grossShabbat: pay.shabbat, grossTotal: pay.total,
    wage,
    extraPercent: type.extraPercent, isPaidLeave: type.isPaidLeave, paidLeaveHours: type.paidLeaveHours,
    regularHours: rules.regularHours, ot1Hours: rules.ot1Hours,
    ot1Percent: rules.ot1Percent, ot2Percent: rules.ot2Percent,
    extraOnOvertime: rules.extraOnOvertime, shabbatPercent: rules.shabbatPercent,
    createdAt,
  };
}

/** ₪ amount of a deduction for a month with the given gross. Never negative. */
export function deductionAmount(d, gross) {
  const v = d.mode === 'PERCENT_OF_GROSS' ? gross * d.value / 100.0 : d.value;
  return Number.isFinite(v) ? Math.max(0.0, v) : 0.0;
}

// ── Israeli 2024 net calc ──
export function calcNet(gross, taxPoints, deductions = []) {
  const lines = deductions.filter((d) => d.isActive).map((d) => ({ deduction: d, amount: deductionAmount(d, gross) }));
  const dedTotal = lines.reduce((a, l) => a + l.amount, 0.0);
  const recognized = lines.filter((l) => l.deduction.taxRecognized).reduce((a, l) => a + l.amount, 0.0);
  const taxable = Math.max(0.0, gross - recognized);

  const thresh = 7522.0;
  const bituach = gross <= thresh ? gross * 0.035 : thresh * 0.035 + (gross - thresh) * 0.12;
  const health = gross <= thresh ? gross * 0.031 : thresh * 0.031 + (gross - thresh) * 0.05;

  const brackets = [
    [7010.0, 0.10], [10060.0, 0.14], [16150.0, 0.20],
    [21600.0, 0.31], [44990.0, 0.35], [Number.MAX_VALUE, 0.47],
  ];
  let tax = 0.0, prev = 0.0;
  for (const [upper, rate] of brackets) {
    if (taxable <= prev) break;
    tax += (Math.min(taxable, upper) - prev) * rate;
    prev = upper;
  }

  const credit = taxPoints * 242.0;
  const incomeTax = Math.max(0.0, tax - credit);
  const net = Math.max(0.0, gross - bituach - health - incomeTax - dedTotal);

  return { gross, bituach, health, incomeTax, net, deductionLines: lines, deductionsTotal: dedTotal };
}

/** MainViewModel.computeSummary */
export function computeSummary(shifts, additions, deductions, taxPoints) {
  const sum = (list, f) => list.reduce((a, x) => a + f(x), 0.0);
  const totalHours = sum(shifts, (s) => s.hours);
  const grossBase = sum(shifts, (s) => s.grossBase);
  const grossExtra25 = sum(shifts, (s) => s.grossExtra25);
  const grossOvertime = sum(shifts, (s) => s.grossOvertime);
  const grossShabbat = sum(shifts, (s) => s.grossShabbat);
  const additionsTotal = sum(additions, (a) => a.amount);
  const grossTotal = grossBase + grossExtra25 + grossOvertime + grossShabbat + additionsTotal;
  const tax = calcNet(grossTotal, taxPoints, deductions);
  return {
    totalHours, shiftCount: shifts.length, grossBase, grossExtra25, grossOvertime, grossShabbat,
    additionsTotal, grossTotal, bituach: tax.bituach, health: tax.health, incomeTax: tax.incomeTax,
    deductionLines: tax.deductionLines, deductionsTotal: tax.deductionsTotal, net: tax.net,
  };
}

// ── ScheduleFiller ───────────────────────────────────────────────
/** Sunday (epoch day) that starts the Sunday–Saturday week containing the day. */
export const weekStart = (day) => day - (isoDayOfWeek(day) % 7);

/** 0 = Week A, 1 = Week B. Without rotation every week is Week A. */
export function weekIndex(date, config) {
  if (!config || !config.rotating) return 0;
  const a = epochDay(config.weekAStart);
  if (a === null) return 0;
  const weeks = Math.trunc((weekStart(epochDay(date)) - weekStart(a)) / 7);
  return ((weeks % 2) + 2) % 2;
}

export const daysInMonth = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
export const monthKey = (year, month) => `${year}-${String(month).padStart(2, '0')}`;

/** month = 'yyyy-MM'; typesById = Map. */
export function planMonth({ month, days, config, typesById, existingDates, wage, rules, now = Date.now() }) {
  const [year, mon] = month.split('-').map(Number);
  const byKey = new Map(days.map((d) => [`${d.week}:${d.dayOfWeek}`, d]));
  const shifts = [];
  let skippedExisting = 0;
  for (let dom = 1; dom <= daysInMonth(year, mon); dom++) {
    const date = `${month}-${String(dom).padStart(2, '0')}`;
    const day = byKey.get(`${weekIndex(date, config)}:${isoDayOfWeek(epochDay(date))}`);
    if (!day || day.typeId == null) continue;
    const type = typesById.get(day.typeId);
    if (!type || !type.isActive) continue;
    if (existingDates.has(date)) { skippedExisting++; continue; }
    shifts.push(buildShift({
      date, start: type.defaultStart, end: type.defaultEnd, typeId: type.id, type: ratesOf(type),
      isHoliday: false, wage, rules, createdAt: now,
    }));
  }
  return { shifts, skippedExisting };
}

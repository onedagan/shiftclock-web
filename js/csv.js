// Month export for Excel (BackupSection.kt monthCsv), plus a net-pay summary with deductions.
import { epochDay } from './calc.js';
import { fixed } from './format.js';
import { t, weekdayName, typeLabel } from './i18n.js';

export function monthCsv(shifts, typesById, lang, summary) {
  // Quote when needed; a leading = + - @ in a user's text would be run as a formula by Excel.
  const cell = (v) => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[,"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const sorted = [...shifts].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
  const withShabbat = sorted.some((s) => s.grossShabbat > 0);
  const moneyCols = (base, extra, ot, shabbat, total) => (withShabbat ? [base, extra, ot, shabbat, total] : [base, extra, ot, total]).map((x) => fixed(x));

  const headers = t('csvHeaders', lang).split('|');
  if (withShabbat) headers.splice(headers.length - 1, 0, t('csvShabbat', lang));
  const rows = [headers];
  const sum = (f) => sorted.reduce((a, s) => a + f(s), 0);
  sorted.forEach((s) => {
    const day = epochDay(s.date) === null ? '' : weekdayName(s.date, lang, 'long');
    const type = typesById.get(s.typeId);
    rows.push([s.date, day, type ? typeLabel(type, lang) : '?', s.startTime, s.endTime, fixed(s.hours),
      ...moneyCols(s.grossBase, s.grossExtra25, s.grossOvertime, s.grossShabbat, s.grossTotal)]);
  });
  rows.push([t('csvTotal', lang), '', '', '', '', fixed(sum((s) => s.hours)),
    ...moneyCols(sum((s) => s.grossBase), sum((s) => s.grossExtra25), sum((s) => s.grossOvertime), sum((s) => s.grossShabbat), sum((s) => s.grossTotal))]);

  if (summary) {
    rows.push([]);
    if (summary.additionsTotal > 0) rows.push([t('fixedAdditions', lang), fixed(summary.additionsTotal)]);
    rows.push([t('gross', lang), fixed(summary.grossTotal)]);
    rows.push([t('bituach', lang), fixed(-summary.bituach)]);
    rows.push([t('health', lang), fixed(-summary.health)]);
    rows.push([t('incomeTax', lang), fixed(-summary.incomeTax)]);
    summary.deductionLines.forEach((l) => rows.push([l.deduction.name, fixed(-l.amount)]));
    if (summary.deductionLines.length) rows.push([t('csvDeductionsTotal', lang), fixed(-summary.deductionsTotal)]);
    rows.push([t('estNet', lang), fixed(summary.net)]);
  }
  // Numbers (including negative ones) are written as-is; only text cells go through the formula guard.
  const out = (v) => (/^-?\d+(\.\d+)?$/.test(v) ? v : cell(v));
  return '﻿' + rows.map((r) => r.map(out).join(',')).join('\r\n') + '\r\n';
}

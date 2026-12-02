// Port of the Android unit tests (ShiftCalculatorTest, ScheduleFillerTest, DeductionsTest)
// plus tests for the web-only parts.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import * as C from '../js/calc.js';
import * as M from '../js/model.js';
import * as B from '../js/backup.js';
import { monthCsv } from '../js/csv.js';
import { fixed, money, hoursText } from '../js/format.js';
import { allKeys, t } from '../js/i18n.js';
import { isIosSafari } from '../js/platform.js';

const wage = 59.6;
const rules = C.DEFAULT_RULES;
const R = (extraPercent, isPaidLeave = false, paidLeaveHours = 8.0) => ({ extraPercent, isPaidLeave, paidLeaveHours });
const morning = R(0), evening = R(25), night = R(25), leave = R(0, true);
const pay = (start, end, type, r = rules, date = '2026-11-05', holiday = false) =>
  C.buildShift({ date, start, end, typeId: 0, type, isHoliday: holiday, wage, rules: r });
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

test('shift pay: morning, evening, night', () => {
  const m = pay('07:00', '15:00', morning);
  assert.equal(m.hours, 8); near(m.grossTotal, 476.8);
  const e = pay('14:30', '23:00', evening);
  assert.equal(e.hours, 8.5); near(e.grossExtra25, 119.2); near(e.grossTotal, 640.7);
  const n = pay('22:30', '07:15', night);
  assert.equal(n.hours, 8.75); near(n.grossTotal, 663.05);
});

test('overtime tiers and extra on overtime', () => {
  near(pay('07:00', '17:00', morning).grossTotal, 476.8 + 149.0);
  near(pay('07:00', '18:00', morning).grossTotal, 476.8 + 149.0 + 89.4);
  near(pay('12:00', '23:00', evening).grossTotal, 476.8 + 119.2 + 178.8 + 104.3);
  near(pay('12:00', '23:00', evening, { ...rules, extraOnOvertime: false }).grossOvertime, 2 * wage * 1.25 + wage * 1.5);
});

test('paid leave is flat', () => {
  near(pay('06:00', '19:00', leave).grossTotal, 476.8);
  assert.equal(pay('06:00', '19:00', leave).grossOvertime, 0);
  near(pay('07:00', '15:00', R(0, true, 6)).grossTotal, 6 * wage);
  assert.equal(pay('07:00', '15:00', leave, { ...rules, shabbatPercent: 50 }, '2026-11-07').grossShabbat, 0);
});

test('Shabbat / holiday extra', () => {
  const on = { ...rules, shabbatPercent: 50 };
  near(pay('07:00', '15:00', morning, on, '2026-11-07').grossShabbat, 238.4);
  near(pay('07:00', '18:00', morning, on, '2026-11-07').grossShabbat, 11 * wage * 0.5);
  assert.equal(pay('07:00', '15:00', morning, rules, '2026-11-07').grossShabbat, 0);
  assert.equal(pay('07:00', '15:00', morning, on).grossShabbat, 0);
  near(pay('07:00', '15:00', morning, on, '2026-11-05', true).grossShabbat, 238.4);
  assert.equal(C.isShabbatOrHoliday('2026-11-06', false), false);
});

test('net calc: NI, health, income tax', () => {
  const x = C.calcNet(1780.55, 2.25);
  near(x.bituach, 1780.55 * 0.035, 1e-9); near(x.health, 1780.55 * 0.031, 1e-9); assert.equal(x.incomeTax, 0);
});

const ded = (mode, value, extra = {}) => ({ id: 0, name: mode, mode, value, taxRecognized: false, isActive: true, sortOrder: 0, ...extra });

test('deductions: fixed, percent, inactive, recognized, never negative', () => {
  const gross = 10000, base = C.calcNet(gross, 2.25);
  near(C.calcNet(gross, 2.25, [ded('FIXED', 300)]).net, base.net - 300);
  near(C.calcNet(gross, 2.25, [ded('PERCENT_OF_GROSS', 6)]).net, base.net - 600);
  near(C.calcNet(gross, 2.25, [ded('FIXED', 300, { isActive: false })]).net, base.net);
  const combined = C.calcNet(gross, 2.25, [ded('FIXED', 150), ded('PERCENT_OF_GROSS', 2.5), ded('FIXED', 999, { isActive: false })]);
  near(combined.net, gross - base.bituach - base.health - base.incomeTax - 400);
  const rec = C.calcNet(gross, 2.25, [ded('FIXED', 1000, { taxRecognized: true })]);
  near(rec.incomeTax, base.incomeTax - 140); near(rec.bituach, base.bituach, 0);
  assert.equal(C.calcNet(1000, 2.25, [ded('FIXED', 5000)]).net, 0);
  assert.equal(C.deductionAmount(ded('FIXED', -5), gross), 0);
});

test('fixed schedule: fill month, skips, rotation', () => {
  const types = new Map(M.seedTypes().map((x) => [x.id, x]));
  types.set(9, { ...types.get(1), id: 9, isActive: false });
  const common = { month: '2026-11', typesById: types, existingDates: new Set(), wage, rules, config: null };
  const week = [7, 1, 2, 3, 4].map((d) => ({ week: 0, dayOfWeek: d, typeId: 1 })).concat({ week: 0, dayOfWeek: 5, typeId: null });
  const plan = C.planMonth({ ...common, days: week });
  assert.equal(plan.shifts.length, 22); assert.equal(plan.shifts[0].date, '2026-11-01'); near(plan.shifts[0].grossTotal, 476.8);
  const skip = C.planMonth({ ...common, days: [{ week: 0, dayOfWeek: 7, typeId: 1 }, { week: 0, dayOfWeek: 1, typeId: 9 }], existingDates: new Set(['2026-11-01', '2026-11-15']) });
  assert.deepEqual(skip.shifts.map((s) => s.date), ['2026-11-08', '2026-11-22', '2026-11-29']);
  assert.equal(skip.skippedExisting, 2);
  const cfg = { rotating: true, weekAStart: '2026-11-04' };
  const rot = C.planMonth({ ...common, config: cfg, days: [{ week: 0, dayOfWeek: 7, typeId: 1 }, { week: 1, dayOfWeek: 7, typeId: 3 }] });
  assert.deepEqual(rot.shifts.map((s) => s.typeId), [1, 3, 1, 3, 1]);
  assert.equal(C.weekIndex('2026-10-25', cfg), 1); assert.equal(C.weekIndex('2026-10-18', cfg), 0);
  assert.equal(C.weekIndex('2026-11-08', { ...cfg, rotating: false }), 0);
});

test('shift types: delete hides a used type, removes an unused one', () => {
  const s = M.initialState();
  s.shifts.push({ ...pay('07:00', '15:00', morning), id: 1, typeId: 1 });
  M.setScheduleDay(s, 0, 7, 2);
  assert.equal(M.deleteType(s, 1), true); assert.equal(s.types.find((x) => x.id === 1).isActive, false);
  assert.equal(M.deleteType(s, 2), false); assert.equal(s.scheduleDays[0].typeId, null);
});

function sample() {
  const s = M.initialState();
  s.shifts.push({ ...pay('22:30', '07:15', night), id: 1, typeId: 3 });
  s.additions.push({ id: 1, name: 'נסיעות', amount: 250 });
  M.saveDeduction(s, ded('PERCENT_OF_GROSS', 6, { name: 'פנסיה', taxRecognized: true }));
  s.scheduleConfig = { rotating: true, weekAStart: '2026-11-01' };
  M.setScheduleDay(s, 1, 7, 3);
  s.settings = { ...s.settings, wage: 59.6, language: 'ru' };
  return s;
}

test('backup: replace restores everything; merge skips duplicates', () => {
  const s = sample(), data = B.parse(B.exportJson(s));
  const fresh = M.initialState();
  assert.equal(B.applyImport(fresh, data, true).shiftsAdded, 1);
  assert.deepEqual(fresh.shifts, s.shifts); assert.deepEqual(fresh.additions, s.additions); assert.deepEqual(fresh.deductions, s.deductions);
  assert.deepEqual(fresh.settings, s.settings); assert.deepEqual(fresh.scheduleConfig, s.scheduleConfig);
  const r = B.applyImport(fresh, data, false);
  assert.deepEqual([r.shiftsAdded, r.shiftsSkipped, r.additionsSkipped], [0, 1, 1]);
  assert.equal(fresh.deductions.length, 1); assert.equal(fresh.types.length, 4);
});

test('backup: old files without deductions keep the current ones; v1 files load', () => {
  const s = sample();
  const old = JSON.parse(B.exportJson(M.initialState())); delete old.deductions;
  B.applyImport(s, B.parse(JSON.stringify(old)), true);
  assert.equal(s.deductions.length, 1);
  const v1 = { format: B.FORMAT, version: 1, shifts: [{ date: '2026-01-05', startTime: '14:30', endTime: '23:00', type: 'AFTERNOON', hours: 8.5, grossBase: 476.8, grossExtra25: 119.2, grossOvertime: 44.7, grossTotal: 640.7 }] };
  const d = B.parse('﻿' + JSON.stringify(v1));
  assert.equal(d.shifts[0].typeId, 2); near(d.shifts[0].wage, 59.6); assert.equal(d.shifts[0].ot1Hours, 24);
});

test('backup: bad files are rejected', () => {
  const reason = (text) => { try { B.parse(text); return 'ok'; } catch (e) { return e.reason; } };
  assert.equal(reason('hello'), 'NOT_BACKUP');
  assert.equal(reason('{"format":"x"}'), 'NOT_BACKUP');
  assert.equal(reason(`{"format":"${B.FORMAT}","version":99}`), 'NEWER_VERSION');
  const bad = JSON.parse(B.exportJson(sample())); bad.shifts[0].date = '2026-02-30';
  assert.equal(reason(JSON.stringify(bad)), 'CORRUPT');
  const bad2 = JSON.parse(B.exportJson(sample())); bad2.shifts = [null];
  assert.equal(reason(JSON.stringify(bad2)), 'CORRUPT');
});

test('csv: shifts, totals, deductions, formula guard', () => {
  const s = sample(); s.deductions[0].name = '=HYPERLINK("x")';
  const sum = C.computeSummary(s.shifts, s.additions, s.deductions, 2.25);
  const csv = monthCsv(s.shifts, new Map(s.types.map((x) => [x.id, x])), 'en', sum);
  assert.ok(csv.startsWith('﻿Date,Day,Shift type'));
  assert.ok(csv.includes('2026-11-05,Thursday,Night,22:30,07:15,8.75,476.80,119.20,67.05,663.05'));
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")",-`));
});

test('formatting matches Java', () => {
  assert.equal(fixed(1.005), '1.01'); assert.equal(fixed(663.05), '663.05'); assert.equal(fixed(8.75, 1), '8.8');
  assert.equal(money(6120.9), '₪6,120'); assert.equal(hoursText(8), '8.0'); assert.equal(hoursText(8.75), '8.75');
});

test('every string has 4 languages, and every key used in the app exists', () => {
  for (const [key, v] of allKeys()) assert.ok(v.length === 4 && v.every(Boolean), key);
  const known = new Set(allKeys().map(([k]) => k));
  const src = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8') + readFileSync(new URL('../js/csv.js', import.meta.url), 'utf8');
  for (const m of src.matchAll(/\b(?:tr|t)\('([A-Za-z0-9_]+)'/g)) assert.ok(known.has(m[1]), `missing string: ${m[1]}`);
  assert.equal(t('restoreDone', 'en', 3, 1), 'Restored 3 shifts (1 duplicates skipped)');
});

test('install guide only for iOS Safari', () => {
  const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';
  assert.equal(isIosSafari(iphone), true);
  assert.equal(isIosSafari(mac, 5), true);       // iPad
  assert.equal(isIosSafari(mac, 0), false);      // desktop Mac
  assert.equal(isIosSafari(iphone.replace('Version/18.0', 'CriOS/130.0')), false);
  assert.equal(isIosSafari('Mozilla/5.0 (Linux; Android 14) Chrome/130 Safari/537.36', 5), false);
});

test('service worker precaches every app file', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const listed = [...sw.matchAll(/'((?:js|css|icons)\/[^']+)'/g)].map((m) => m[1]);
  for (const f of listed) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `missing ${f}`);
  for (const dir of ['js', 'css', 'icons']) {
    for (const f of readdirSync(new URL(`../${dir}`, import.meta.url))) assert.ok(listed.includes(`${dir}/${f}`), `not cached: ${dir}/${f}`);
  }
});

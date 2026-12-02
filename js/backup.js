// JSON backup — the same file format as the Android app (data/backup/BackupManager.kt),
// so backups can be moved between Android and the web version.
import { DEFAULT_RULES, DEFAULT_SETTINGS, TIME_RE, epochDay } from './calc.js';
import { APP_VERSION, LEGACY_IDS, nextId, saveDeduction, seedTypes, sortedTypes, upsert } from './model.js';

export const FORMAT = 'ShiftClock-backup';
export const VERSION = 2;
export const MAX_BYTES = 20 * 1024 * 1024;

const SETTING_KEYS = ['wage', 'taxPoints', 'darkMode', 'language', 'showTaxBreakdown', 'regularHours',
  'ot1Hours', 'ot1Percent', 'ot2Percent', 'extraOnOvertime', 'shabbatEnabled', 'shabbatPercent'];
const SHIFT_KEYS = ['date', 'startTime', 'endTime', 'typeId', 'isHoliday', 'hours', 'grossBase', 'grossExtra25',
  'grossOvertime', 'grossShabbat', 'grossTotal', 'createdAt', 'wage', 'extraPercent', 'isPaidLeave',
  'paidLeaveHours', 'regularHours', 'ot1Hours', 'ot1Percent', 'ot2Percent', 'extraOnOvertime', 'shabbatPercent'];
const TYPE_KEYS = ['id', 'name', 'builtInKey', 'emoji', 'color', 'defaultStart', 'defaultEnd', 'extraPercent',
  'isPaidLeave', 'paidLeaveHours', 'sortOrder', 'isActive'];

const pick = (o, keys) => Object.fromEntries(keys.map((k) => [k, o[k] ?? null]));

export function exportJson(state, now = new Date()) {
  const byDate = (a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime);
  return JSON.stringify({
    format: FORMAT,
    version: VERSION,
    exportedAt: now.toISOString(),
    app: APP_VERSION,
    settings: pick(state.settings, SETTING_KEYS),
    shiftTypes: sortedTypes(state).map((t) => pick(t, TYPE_KEYS)),
    shifts: [...state.shifts].sort(byDate).map((s) => pick(s, SHIFT_KEYS)),
    additions: state.additions.map((a) => ({ name: a.name, amount: a.amount })),
    deductions: state.deductions.map((d) => pick(d, ['name', 'mode', 'value', 'taxRecognized', 'isActive', 'sortOrder'])),
    schedule: {
      rotating: state.scheduleConfig?.rotating ?? false,
      weekAStart: state.scheduleConfig?.weekAStart ?? null,
      days: state.scheduleDays.map((d) => pick(d, ['week', 'dayOfWeek', 'typeId'])),
    },
  }, null, 2);
}

/** reason: 'NOT_BACKUP' | 'NEWER_VERSION' | 'CORRUPT' */
export class BackupError extends Error {
  constructor(reason, detail = '') { super(`${reason} ${detail}`); this.reason = reason; this.detail = detail; }
}

const corrupt = (detail) => { throw new BackupError('CORRUPT', detail); };
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const bool = (v, def) => (typeof v === 'boolean' ? v : def);
const optNum = (v, def) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : def);
const int = (v, def) => (Number.isInteger(v) ? v : def);
function arr(v, what) {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v) || !v.every(isObj)) corrupt(what);
  return v;
}

export function parse(text) {
  let root;
  try { root = JSON.parse(String(text).replace(/^﻿/, '').trim()); } catch { throw new BackupError('NOT_BACKUP'); }
  if (!isObj(root) || root.format !== FORMAT) throw new BackupError('NOT_BACKUP');
  const version = int(root.version, -1);
  if (version < 1) corrupt('missing "version"');
  if (version > VERSION) throw new BackupError('NEWER_VERSION', `v${version}`);

  const settings = isObj(root.settings) ? parseSettings(root.settings) : null;
  const types = version >= 2 ? parseTypes(arr(root.shiftTypes, 'shiftTypes')) : seedTypes();
  const typeIds = new Set(types.map((t) => t.id));

  const shifts = arr(root.shifts, 'shifts').map((o, i) => {
    const bad = (what) => corrupt(`shift #${i + 1}: ${what}`);
    const num = (k) => (typeof o[k] === 'number' && Number.isFinite(o[k]) && o[k] >= 0 ? o[k] : bad(`invalid ${k}`));
    if (epochDay(o.date) === null) bad(`invalid date "${o.date}"`);
    if (!TIME_RE.test(o.startTime)) bad(`invalid start time "${o.startTime}"`);
    if (!TIME_RE.test(o.endTime)) bad(`invalid end time "${o.endTime}"`);
    const hours = num('hours'), grossBase = num('grossBase');
    const createdAt = int(o.createdAt, Date.now());
    const common = { id: 0, date: o.date, startTime: o.startTime, endTime: o.endTime, hours, grossBase, createdAt };
    if (version >= 2) {
      if (!typeIds.has(o.typeId)) bad(`unknown typeId ${o.typeId}`);
      const d = DEFAULT_RULES;
      return {
        ...common, typeId: o.typeId, isHoliday: bool(o.isHoliday, false),
        grossExtra25: num('grossExtra25'), grossOvertime: num('grossOvertime'),
        grossShabbat: optNum(o.grossShabbat, 0.0), grossTotal: num('grossTotal'), wage: num('wage'),
        extraPercent: optNum(o.extraPercent, 0.0), isPaidLeave: bool(o.isPaidLeave, false),
        paidLeaveHours: optNum(o.paidLeaveHours, 8.0),
        regularHours: optNum(o.regularHours, d.regularHours), ot1Hours: optNum(o.ot1Hours, d.ot1Hours),
        ot1Percent: optNum(o.ot1Percent, d.ot1Percent), ot2Percent: optNum(o.ot2Percent, d.ot2Percent),
        extraOnOvertime: bool(o.extraOnOvertime, d.extraOnOvertime), shabbatPercent: optNum(o.shabbatPercent, 0.0),
      };
    }
    // v1: enum name; snapshot = the old rules, wage recovered from the base pay.
    const typeId = Object.hasOwn(LEGACY_IDS, o.type) ? LEGACY_IDS[o.type] : bad(`unknown shift type "${o.type}"`);
    const isLeave = typeId === LEGACY_IDS.LEAVE;
    const divisor = isLeave ? 8.0 : Math.min(hours, 8.0);
    return {
      ...common, typeId, isHoliday: false,
      grossExtra25: num('grossExtra25'), grossOvertime: num('grossOvertime'), grossShabbat: 0.0, grossTotal: num('grossTotal'),
      wage: divisor > 0 ? grossBase / divisor : 0.0,
      extraPercent: typeId === LEGACY_IDS.AFTERNOON || typeId === LEGACY_IDS.NIGHT ? 25.0 : 0.0,
      isPaidLeave: isLeave, paidLeaveHours: 8.0,
      regularHours: 8.0, ot1Hours: 24.0, ot1Percent: 25.0, ot2Percent: 50.0, extraOnOvertime: true, shabbatPercent: 0.0,
    };
  });

  const additions = arr(root.additions, 'additions').map((o, i) => {
    const name = typeof o.name === 'string' ? o.name.trim() : '';
    if (!name || !Number.isFinite(o.amount)) corrupt(`addition #${i + 1}`);
    return { id: 0, name, amount: o.amount };
  });

  // null = absent (files from before deductions): current deductions are left alone.
  const deductions = root.deductions == null ? null : arr(root.deductions, 'deductions').map((o, i) => {
    const bad = (what) => corrupt(`deduction #${i + 1}: ${what}`);
    const name = typeof o.name === 'string' ? o.name.trim() : '';
    if (!name) bad('empty name');
    if (o.mode !== 'FIXED' && o.mode !== 'PERCENT_OF_GROSS') bad('invalid mode');
    if (!(Number.isFinite(o.value) && o.value >= 0)) bad('invalid value');
    return {
      id: 0, name, mode: o.mode, value: o.value, taxRecognized: bool(o.taxRecognized, false),
      isActive: bool(o.isActive, true), sortOrder: int(o.sortOrder, i),
    };
  });

  let schedule = null;
  if (isObj(root.schedule)) {
    const o = root.schedule;
    const days = arr(o.days, 'schedule days').map((d, i) => {
      if (!(d.week === 0 || d.week === 1) || !(Number.isInteger(d.dayOfWeek) && d.dayOfWeek >= 1 && d.dayOfWeek <= 7)) {
        corrupt(`schedule day #${i + 1}`);
      }
      return { week: d.week, dayOfWeek: d.dayOfWeek, typeId: typeIds.has(d.typeId) ? d.typeId : null };
    });
    const config = epochDay(o.weekAStart) === null ? null : { rotating: bool(o.rotating, false), weekAStart: o.weekAStart };
    schedule = { config, days };
  }

  return { version, settings, types, shifts, additions, deductions, schedule };
}

function parseSettings(o) {
  const d = DEFAULT_SETTINGS;
  const out = {};
  for (const k of SETTING_KEYS) {
    if (typeof d[k] === 'number') out[k] = optNum(o[k], d[k]);
    else if (typeof d[k] === 'boolean') out[k] = bool(o[k], d[k]);
  }
  out.language = ['he', 'en', 'ru', 'ar'].includes(o.language) ? o.language : d.language;
  return out;
}

function parseTypes(list) {
  const types = list.map((o, i) => {
    const bad = (what) => corrupt(`shift type #${i + 1}: ${what}`);
    if (!TIME_RE.test(o.defaultStart)) bad('invalid start time');
    if (!TIME_RE.test(o.defaultEnd)) bad('invalid end time');
    if (!(Number.isInteger(o.id) && o.id > 0)) bad('invalid id');
    const extra = o.extraPercent ?? 0.0;
    if (!(Number.isFinite(extra) && extra >= 0)) bad('invalid extraPercent');
    return {
      id: o.id, name: typeof o.name === 'string' ? o.name : '',
      builtInKey: typeof o.builtInKey === 'string' && o.builtInKey ? o.builtInKey : null,
      emoji: typeof o.emoji === 'string' ? o.emoji : '⏰', color: int(o.color, 0xFF14B8A6),
      defaultStart: o.defaultStart, defaultEnd: o.defaultEnd, extraPercent: extra,
      isPaidLeave: bool(o.isPaidLeave, false), paidLeaveHours: optNum(o.paidLeaveHours, 8.0),
      sortOrder: int(o.sortOrder, i), isActive: bool(o.isActive, true),
    };
  });
  if (new Set(types.map((t) => t.id)).size !== types.length) corrupt('duplicate shift type ids');
  if (!types.some((t) => t.isActive)) corrupt('no active shift types');
  return types;
}

const shiftKey = (s) => `${s.date}|${s.startTime}|${s.endTime}|${s.typeId}`;
const addKey = (a) => `${a.name}|${a.amount}`;
const dedKey = (d) => `${d.name}|${d.mode}|${d.value}`;

/** Applies a parsed backup to the state (mutates it). Same replace / merge rules as Android. */
export function applyImport(state, data, replace) {
  const typeIdMap = new Map();
  if (replace) {
    state.shifts = [];
    state.additions = [];
    state.types = data.types.map((t) => ({ ...t }));
    data.types.forEach((t) => typeIdMap.set(t.id, t.id));
  } else {
    const existing = state.types.map((t) => ({ ...t }));
    let order = existing.reduce((m, t) => Math.max(m, t.sortOrder), -1) + 1;
    data.types.forEach((t) => {
      const match = existing.find((e) => (t.builtInKey != null && e.builtInKey === t.builtInKey) ||
        (t.name.trim() !== '' && e.name === t.name && e.emoji === t.emoji));
      typeIdMap.set(t.id, match ? match.id : upsert(state.types, { ...t, id: 0, sortOrder: order++ }));
    });
  }

  const shiftKeys = new Set(replace ? [] : state.shifts.map(shiftKey));
  const addKeys = new Set(replace ? [] : state.additions.map(addKey));
  let shiftsAdded = 0, shiftsSkipped = 0, additionsAdded = 0, additionsSkipped = 0;
  let shiftId = nextId(state.shifts);
  data.shifts.forEach((s0) => {
    const s = { ...s0, typeId: typeIdMap.get(s0.typeId) ?? s0.typeId };
    if (!replace && shiftKeys.has(shiftKey(s))) { shiftsSkipped++; return; }
    shiftKeys.add(shiftKey(s));
    state.shifts.push({ ...s, id: shiftId++ });
    shiftsAdded++;
  });
  data.additions.forEach((a) => {
    if (!replace && addKeys.has(addKey(a))) { additionsSkipped++; return; }
    addKeys.add(addKey(a));
    upsert(state.additions, { ...a, id: 0 });
    additionsAdded++;
  });

  if (data.deductions) {
    if (replace) state.deductions = [];
    const keys = new Set(state.deductions.map(dedKey));
    [...data.deductions].sort((a, b) => a.sortOrder - b.sortOrder).forEach((d) => {
      if (!replace && keys.has(dedKey(d))) return;
      keys.add(dedKey(d));
      saveDeduction(state, { ...d, id: 0 });
    });
  }

  // Fixed schedule: replace → the backup's schedule (or none); merge → only if none is set here yet.
  const hasHere = state.scheduleDays.some((d) => d.typeId != null);
  if (replace || !hasHere) {
    const sch = data.schedule;
    if (replace || sch) { state.scheduleDays = []; state.scheduleConfig = null; }
    if (sch?.config) state.scheduleConfig = { ...sch.config };
    sch?.days.forEach((d) => state.scheduleDays.push({ ...d, typeId: d.typeId == null ? null : typeIdMap.get(d.typeId) ?? null }));
  }

  if (replace && data.settings) state.settings = { ...data.settings };
  return { shiftsAdded, shiftsSkipped, additionsAdded, additionsSkipped };
}

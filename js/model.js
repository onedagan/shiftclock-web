// App state and the operations on it (ShiftRepository / MainViewModel equivalents).
import { DEFAULT_SETTINGS } from './calc.js';

export const APP_VERSION = { versionName: '1.0.2', versionCode: 3 };

const type = (id, builtInKey, emoji, color, defaultStart, defaultEnd, extraPercent, isPaidLeave, sortOrder) => ({
  id, name: '', builtInKey, emoji, color, defaultStart, defaultEnd, extraPercent, isPaidLeave,
  paidLeaveHours: 8.0, sortOrder, isActive: true,
});

/** Built-in shift types with fixed ids (SeedShiftTypes.DEFAULTS). Colors are ARGB like Android. */
export const seedTypes = () => [
  type(1, 'morning', '☀️', 0xFFF59E0B, '07:00', '15:00', 0.0, false, 0),
  type(2, 'evening', '🌤', 0xFF0891B2, '14:30', '23:00', 25.0, false, 1),
  type(3, 'night', '🌙', 0xFF7C3AED, '22:30', '07:15', 25.0, false, 2),
  type(4, 'leave', '🌴', 0xFF059669, '07:00', '15:00', 0.0, true, 3),
];

export const LEGACY_IDS = { MORNING: 1, AFTERNOON: 2, NIGHT: 3, LEAVE: 4 };

export const initialState = () => ({
  settings: { ...DEFAULT_SETTINGS },
  types: seedTypes(),
  shifts: [],
  additions: [],
  deductions: [],
  scheduleDays: [],
  scheduleConfig: null,
});

export const nextId = (list) => list.reduce((m, x) => Math.max(m, x.id), 0) + 1;

/** Inserts (id = 0) or replaces by id; returns the id. */
export function upsert(list, item) {
  if (!item.id) {
    const id = nextId(list);
    list.push({ ...item, id });
    return id;
  }
  const i = list.findIndex((x) => x.id === item.id);
  if (i >= 0) list[i] = item; else list.push(item);
  return item.id;
}

export const removeById = (list, id) => {
  const i = list.findIndex((x) => x.id === id);
  if (i >= 0) list.splice(i, 1);
};

export const sortedTypes = (state) => [...state.types].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
export const sortedDeductions = (state) => [...state.deductions].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
export const sortedAdditions = (state) => [...state.additions].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
export const monthShifts = (state, ym) => state.shifts.filter((s) => s.date.startsWith(ym))
  .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

const maxOrder = (list) => list.reduce((m, x) => Math.max(m, x.sortOrder), -1);

export function saveType(state, t) {
  return upsert(state.types, t.id ? t : { ...t, sortOrder: maxOrder(state.types) + 1 });
}

/** Deletes a type, or hides it when shifts still use it. Returns true if hidden. */
export function deleteType(state, id) {
  const t = state.types.find((x) => x.id === id);
  if (!t) return false;
  if (state.shifts.some((s) => s.typeId === id)) { t.isActive = false; return true; }
  removeById(state.types, id);
  state.scheduleDays.forEach((d) => { if (d.typeId === id) d.typeId = null; });
  return false;
}

export function moveType(state, id, delta) {
  const all = sortedTypes(state);
  const active = all.filter((t) => t.isActive);
  const i = active.findIndex((t) => t.id === id), j = i + delta;
  if (i < 0 || j < 0 || j >= active.length) return;
  active.splice(j, 0, active.splice(i, 1)[0]);
  [...active, ...all.filter((t) => !t.isActive)].forEach((t, k) => { t.sortOrder = k; });
}

export function saveDeduction(state, d) {
  return upsert(state.deductions, d.id ? d : { ...d, sortOrder: maxOrder(state.deductions) + 1 });
}

export function setScheduleDay(state, week, dayOfWeek, typeId) {
  const d = state.scheduleDays.find((x) => x.week === week && x.dayOfWeek === dayOfWeek);
  if (d) d.typeId = typeId; else state.scheduleDays.push({ week, dayOfWeek, typeId });
}

export function hasSchedule(state) {
  const weeks = state.scheduleConfig?.rotating ? [0, 1] : [0];
  return state.scheduleDays.some((d) => weeks.includes(d.week) && d.typeId != null);
}

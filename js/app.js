// Screens and navigation (mirrors MainActivity.kt and ui/screens/*).
import * as C from './calc.js';
import * as M from './model.js';
import * as B from './backup.js';
import { CONTACT_EMAIL } from './config.js';
import { monthCsv } from './csv.js';
import { load, update } from './store.js';
import { t, isRtl, monthName, dayName, shortDate, typeTitle, builtInLabel } from './i18n.js';
import { fixed, money, whole, plain, hoursText, timeRange } from './format.js';
import { h, card, button, toggle, textField, decimalField, parseDecimal, pickerField, dialog, closeDialog, toast } from './ui.js';
import { isIosSafari, isStandalone, showInstallGuide } from './platform.js';

const PRIVACY_URL = 'https://onedagan.github.io/shiftclock-privacy/';
const PALETTE = [0xFF14B8A6, 0xFFF59E0B, 0xFF0891B2, 0xFF7C3AED, 0xFF059669, 0xFF2563EB, 0xFFDC2626, 0xFFEA580C, 0xFFDB2777, 0xFF64748B];
const LANGS = [['he', 'עב'], ['en', 'EN'], ['ru', 'RU'], ['ar', 'AR']];

let state;
const L = () => state.settings.language;
const tr = (key, ...args) => t(key, L(), ...args);

const today = () => {
  const d = new Date();
  return C.monthKey(d.getFullYear(), d.getMonth() + 1) + '-' + String(d.getDate()).padStart(2, '0');
};

const ui = {
  month: today().slice(0, 7),
  addForm: null,
  editForm: null,
  editingShift: null,
  editingType: null,
  week: 0,
};

/** Saves a change and keeps the in-memory state in step. */
async function commit(mutate, rerender = true) {
  try {
    const r = await update(mutate);
    state = r.state;
    applyAppearance();
    if (rerender) render();
    return r.value;
  } catch (e) {
    console.error(e);
    toast(tr('saveError'));
    throw e;
  }
}

const saveSettings = (patch, rerender = false) => commit((s) => { Object.assign(s.settings, patch); }, rerender);

// ── Navigation ───────────────────────────────────────────────────
const TABS = [['home', 'tabHome', '🏠'], ['add', 'tabAdd', '➕'], ['shifts', 'tabShifts', '📋'], ['settings', 'tabSettings', '⚙️']];
const PARENT = {
  report: 'shifts', edit: 'shifts', additions: 'settings', deductions: 'settings', types: 'settings', typeEdit: 'types',
  payRules: 'settings', schedule: 'settings', info: 'settings', about: 'info', contact: 'info', terms: 'info', install: 'settings',
};
let depth = 0;
const route = () => location.hash.slice(1) || 'home';

function go(name) {
  depth++;
  history.pushState({ depth }, '', `#${name}`);
  render(true);
}

function tab(name) {
  depth = 0;
  history.replaceState({ depth }, '', `#${name}`);
  render(true);
}

function back() {
  if (depth > 0) history.back();
  else tab(PARENT[route()] ?? 'home');
}

window.addEventListener('popstate', (e) => { depth = e.state?.depth ?? 0; closeDialog(); render(true); });

// ── Shell ────────────────────────────────────────────────────────
function applyAppearance() {
  const root = document.documentElement;
  root.lang = L();
  root.dir = isRtl(L()) ? 'rtl' : 'ltr';
  root.dataset.theme = state.settings.darkMode ? 'dark' : 'light';
  document.title = tr('appName');
}

function page({ title, sub = false, actions = null, body }) {
  return [
    h('header', { class: 'topbar' },
      sub && button(isRtl(L()) ? '→' : '←', back, 'icon', { 'aria-label': tr('back') }),
      h('h1', {}, title),
      actions),
    h('main', { class: sub ? 'sub' : '' }, h('div', { class: 'column' }, body)),
    !sub && h('nav', { class: 'tabbar' }, TABS.map(([name, key, icon]) =>
      h('button', { type: 'button', class: route() === name ? 'active' : '', 'aria-current': route() === name ? 'page' : null, onClick: () => tab(name) },
        h('span', { class: 'tab-icon', 'aria-hidden': 'true' }, icon), h('span', {}, tr(key))))),
  ];
}

function render(resetScroll = false) {
  const app = document.getElementById('app');
  const scroll = app.querySelector('main')?.scrollTop ?? 0;
  const name = Object.hasOwn(SCREENS, route()) ? route() : 'home';
  const content = SCREENS[name]();
  if (!content) return;   // the screen redirected
  app.replaceChildren(...content.filter(Boolean));
  if (!resetScroll) app.querySelector('main').scrollTop = scroll;
}

// ── Shared pieces ────────────────────────────────────────────────
const typesById = () => new Map(state.types.map((x) => [x.id, x]));
const argb = (c) => `#${(c >>> 0).toString(16).padStart(8, '0').slice(2)}`;

const summaryFor = (list) => C.computeSummary(list, state.additions, M.sortedDeductions(state), state.settings.taxPoints);

const deductionLabel = (d) => (d.mode === 'PERCENT_OF_GROSS' ? `${d.name} (${plain(d.value)}%)` : d.name);

function monthNavigator() {
  const [y, m] = ui.month.split('-').map(Number);
  const move = (delta) => {
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    ui.month = C.monthKey(d.getUTCFullYear(), d.getUTCMonth() + 1);
    render();
  };
  // ‹ and › are mirrored automatically in right-to-left text, so no swapping here.
  return h('div', { class: 'card month-nav' },
    button('‹', () => move(-1), 'icon', { 'aria-label': tr('prev') }),
    h('strong', {}, monthName(y, m, L())),
    button('›', () => move(1), 'icon', { 'aria-label': tr('next') }));
}

const row = (label, value, cls = '') => h('div', { class: `br-row ${cls}` }, h('span', {}, label), h('span', { class: 'value', dir: 'auto' }, value));
const amountRow = (label, value, cls = '') => h('div', { class: `br-row ${cls}` }, h('span', {}, label), h('span', { class: 'value', dir: 'ltr' }, value));

function fillMonthButton() {
  return button(tr('fill'), () => {
    if (!M.hasSchedule(state)) {
      dialog({ title: tr('schedule'), body: h('p', {}, tr('noSchedule')), actions: [{ label: tr('cancel') }, { label: tr('setUp'), cls: 'primary', onClick: () => go('schedule') }] });
      return;
    }
    const month = ui.month;
    const [y, m] = month.split('-').map(Number);
    const plan = C.planMonth({
      month, days: state.scheduleDays, config: state.scheduleConfig, typesById: typesById(),
      existingDates: new Set(M.monthShifts(state, month).map((s) => s.date)),
      wage: state.settings.wage, rules: C.payRulesOf(state.settings),
    });
    const n = plan.shifts.length;
    dialog({
      title: tr('fillTitle', monthName(y, m, L())),
      body: [
        h('p', {}, h('strong', {}, n ? tr('fillConfirm', n) : tr('fillNothing'))),
        n > 0 && h('p', { class: 'muted' }, tr('fillRates')),
        plan.skippedExisting > 0 && h('p', { class: 'muted' }, tr('fillSkipped', plan.skippedExisting)),
      ].filter(Boolean),
      actions: n ? [{ label: tr('cancel') }, {
        label: tr('addN', n), cls: 'cta',
        onClick: async () => { await commit((s) => { plan.shifts.forEach((x) => M.upsert(s.shifts, { ...x })); }); toast(tr('addedN', n)); },
      }] : [{ label: tr('ok') }],
    });
  }, 'outline wide');
}

// ── Home ─────────────────────────────────────────────────────────
function home() {
  const s = summaryFor(M.monthShifts(state, ui.month));
  const stat = (value, key, cls) => h('div', { class: `stat ${cls}` }, h('strong', { dir: 'ltr' }, value), h('span', {}, tr(key)));
  return page({
    title: tr('appTitle'),
    body: [
      monthNavigator(),
      h('div', { class: 'stats' },
        stat(fixed(s.totalHours, 1), 'hours', 'turq'), stat(String(s.shiftCount), 'shifts', 'amber'),
        stat(money(s.grossTotal), 'gross', 'teal'), stat(money(s.net), 'net', 'night')),
      card(h('h2', {}, tr('monthBreakdown')),
        s.additionsTotal > 0 && amountRow(tr('fixedAdditions'), money(s.additionsTotal)),
        state.settings.showTaxBreakdown && [
          amountRow(tr('bituach'), '-' + money(s.bituach)), amountRow(tr('health'), '-' + money(s.health)), amountRow(tr('incomeTax'), '-' + money(s.incomeTax))],
        s.deductionLines.map((l) => amountRow(deductionLabel(l.deduction), '-' + money(l.amount))),
        amountRow(tr('estNet'), money(s.net), 'total')),
      fillMonthButton(),
    ],
  });
}

// ── Add / edit ───────────────────────────────────────────────────
function newForm() {
  const first = M.sortedTypes(state).find((x) => x.isActive);
  return { date: today(), start: first?.defaultStart ?? '07:00', end: first?.defaultEnd ?? '15:00', typeId: first?.id ?? 1, isHoliday: false };
}

/** MainViewModel.build: new shifts use current rates; edited ones keep their snapshot. */
function build(f, original) {
  const current = typesById().get(f.typeId);
  const type = original && original.typeId === f.typeId ? C.ratesOf(original) : current && C.ratesOf(current);
  if (!type) return null;
  try {
    return C.buildShift({
      date: f.date, start: f.start, end: f.end, typeId: f.typeId, type, isHoliday: f.isHoliday,
      wage: original ? original.wage : state.settings.wage,
      rules: original ? C.rulesOfShift(original) : C.payRulesOf(state.settings),
      id: original?.id ?? 0, createdAt: original?.createdAt ?? Date.now(),
    });
  } catch { return null; }
}

function typeButton(type, selected, onClick) {
  return button(typeTitle(type, L()), onClick, `type ${selected ? 'selected' : ''}`, { 'aria-pressed': String(selected) });
}

function shiftFormFields(form, original) {
  const list = M.sortedTypes(state).filter((x) => x.isActive || x.id === form.typeId);
  const shabbatOn = original ? original.shabbatPercent > 0 : state.settings.shabbatEnabled;
  const hint = h('small', {});
  const preview = h('div', { class: 'preview' });
  const refresh = () => {
    const b = build(form, original);
    let hours = 0;
    try { hours = C.calcHours(form.start, form.end); } catch { /* incomplete */ }
    preview.replaceChildren(
      h('span', {}, `${fixed(hours)} ${tr('hours')}`),
      h('strong', { dir: 'ltr' }, `₪${fixed(b?.grossTotal ?? 0)}`));
    const pct = original ? original.shabbatPercent : C.payRulesOf(state.settings).shabbatPercent;
    hint.textContent = pct > 0 && C.isShabbatOrHoliday(form.date, form.isHoliday) ? tr('shabbatHint') : '';
  };
  const out = [
    pickerField(`📅 ${tr('date')}`, 'date', form.date, (v) => { form.date = v; refresh(); }),
    h('div', { class: 'grid2' }, list.map((x) => typeButton(x, form.typeId === x.id, () => {
      Object.assign(form, { typeId: x.id, start: x.defaultStart, end: x.defaultEnd });
      render();
    }))),
    h('div', { class: 'grid2' },
      pickerField(tr('startTime'), 'time', form.start, (v) => { form.start = v.slice(0, 5); refresh(); }),
      pickerField(tr('endTime'), 'time', form.end, (v) => { form.end = v.slice(0, 5); refresh(); })),
    shabbatOn && h('label', { class: 'check' },
      h('input', { type: 'checkbox', checked: form.isHoliday, onChange: (e) => { form.isHoliday = e.target.checked; refresh(); } }),
      h('span', { class: 'grow' }, tr('holiday')), hint),
    preview,
  ];
  refresh();
  return out;
}

function add() {
  const all = M.sortedTypes(state);
  ui.addForm ??= newForm();
  if (!all.some((x) => x.id === ui.addForm.typeId && x.isActive)) {
    const first = all.find((x) => x.isActive);
    if (first) Object.assign(ui.addForm, { typeId: first.id, start: first.defaultStart, end: first.defaultEnd });
  }
  let saving = false;
  return page({
    title: tr('titleAdd'),
    body: [
      shiftFormFields(ui.addForm, null),
      button(`💾 ${tr('saveShift')}`, async () => {
        const shift = build(ui.addForm, null);
        if (!shift || saving) return;
        saving = true;
        await commit((s) => { M.upsert(s.shifts, shift); }, false);
        ui.addForm = newForm();
        render();
        toast(tr('shiftSaved'));
      }, 'cta wide big'),
    ],
  });
}

function edit() {
  const original = ui.editingShift;
  if (!original) { tab('shifts'); return null; }
  const done = () => { ui.editingShift = null; back(); };
  return page({
    title: tr('editShift'),
    sub: true,
    actions: button('🗑', () => dialog({
      title: tr('deleteShiftQ'),
      body: h('p', {}, `${shortDate(original.date, L())}  ${timeRange(original.startTime, original.endTime)}`),
      actions: [{ label: tr('cancel') }, { label: tr('delete'), cls: 'text danger', onClick: async () => { await commit((s) => { M.removeById(s.shifts, original.id); }, false); done(); } }],
    }), 'icon', { 'aria-label': tr('delete') }),
    body: [
      shiftFormFields(ui.editForm, original),
      button(`💾 ${tr('saveChanges')}`, async () => {
        const shift = build(ui.editForm, original);
        if (shift) await commit((s) => { M.upsert(s.shifts, shift); }, false);
        done();
      }, 'cta wide big'),
    ],
  });
}

// ── Shifts ───────────────────────────────────────────────────────
function shiftCard(shift, type) {
  return h('button', {
    type: 'button', class: 'card list-item',
    onClick: () => {
      ui.editingShift = shift;
      ui.editForm = { date: shift.date, start: shift.startTime, end: shift.endTime, typeId: shift.typeId, isHoliday: shift.isHoliday };
      go('edit');
    },
  },
  h('span', { class: 'stripe', style: { background: type ? argb(type.color) : 'gray' } }),
  h('span', { class: 'grow' },
    h('strong', {}, `${typeTitle(type, L())} · ${shortDate(shift.date, L())}${shift.grossShabbat > 0 ? ' 🕯️' : ''}`),
    h('small', {}, timeRange(shift.startTime, shift.endTime))),
  h('span', { class: 'end' }, h('strong', { dir: 'ltr' }, `₪${fixed(shift.grossTotal)}`), h('small', {}, `${hoursText(shift.hours)} ${tr('hoursUnit')}`)));
}

function shifts() {
  const month = ui.month;
  const list = M.monthShifts(state, month).reverse();   // newest first
  const byId = typesById();
  return page({
    title: tr('titleShifts'),
    body: [
      monthNavigator(),
      button(tr('fullReport'), () => go('report'), 'outline wide'),
      fillMonthButton(),
      list.length === 0 && h('p', { class: 'empty' }, tr('noShifts')),
      list.map((s) => shiftCard(s, byId.get(s.typeId))),
      list.length > 0 && button(`🧹 ${tr('clearMonth')}`, () => dialog({
        title: tr('confirmClear'),
        body: h('p', {}, tr('confirmText')),
        actions: [{ label: tr('cancel') }, { label: tr('yesDelete'), cls: 'text danger', onClick: () => commit((s) => { s.shifts = s.shifts.filter((x) => !x.date.startsWith(month)); }) }],
      }), 'text danger'),
    ],
  });
}

// ── Report ───────────────────────────────────────────────────────
function report() {
  const list = M.monthShifts(state, ui.month);
  const s = summaryFor(list);
  const byId = typesById();
  const tile = (value, key, cls = '') => h('div', { class: 'card tile' }, h('strong', { class: cls, dir: 'ltr' }, value), h('span', {}, tr(key)));
  const used = [...M.sortedTypes(state).filter((x) => list.some((y) => y.typeId === x.id)),
    ...(list.some((y) => !byId.has(y.typeId)) ? [null] : [])];
  return page({
    title: tr('reportTitle'),
    sub: true,
    body: list.length === 0 ? h('p', { class: 'empty' }, tr('noShifts')) : [
      h('div', { class: 'grid2' }, tile(fixed(s.totalHours, 1), 'totalHours'), tile(String(s.shiftCount), 'shifts'),
        tile(whole(s.grossTotal), 'gross'), tile(whole(s.net), 'net', 'green')),
      card(h('h2', {}, tr('byType')), used.map((type) => {
        const of = list.filter((y) => (type ? y.typeId === type.id : !byId.has(y.typeId)));
        return row(typeTitle(type, L()), `${of.length} ${tr('shiftsCount')} | ${whole(of.reduce((a, y) => a + y.grossTotal, 0))}`);
      })),
      card(h('h2', {}, tr('breakdown')),
        amountRow(tr('basePay'), whole(s.grossBase)), amountRow(tr('shiftExtra'), whole(s.grossExtra25)), amountRow(tr('overtimePay'), whole(s.grossOvertime)),
        s.grossShabbat > 0 && amountRow(tr('shabbatPay'), whole(s.grossShabbat)),
        s.additionsTotal > 0 && amountRow(tr('monthlyAdditions'), whole(s.additionsTotal)),
        amountRow(tr('gross'), whole(s.grossTotal), 'strong'),
        state.settings.showTaxBreakdown && [
          amountRow(tr('bituach'), '-' + whole(s.bituach), 'minus'), amountRow(tr('health'), '-' + whole(s.health), 'minus'), amountRow(tr('incomeTax'), '-' + whole(s.incomeTax), 'minus')],
        s.deductionLines.map((l) => amountRow(deductionLabel(l.deduction), '-' + whole(l.amount), 'minus')),
        amountRow(tr('netPay'), whole(s.net), 'total')),
      card(h('h2', {}, tr('taxRates')),
        row(tr('bituach'), tr('rateNi')), row(tr('health'), tr('rateHealth')), row(tr('incomeTax'), tr('rateTax')), row(tr('creditPoint'), tr('creditValue'))),
      h('h2', {}, tr('shiftList')),
      list.map((y) => h('div', { class: 'card list-item static' },
        h('span', { class: 'grow' },
          h('strong', {}, `${y.date} ${byId.get(y.typeId)?.emoji ?? '❔'}`),
          h('small', {}, `${timeRange(y.startTime, y.endTime)}  |  ${fixed(y.hours)} ${tr('hoursUnit')}`)),
        h('strong', { class: 'green', dir: 'ltr' }, `₪${fixed(y.grossTotal)}`))),
    ],
  });
}

// ── Settings ─────────────────────────────────────────────────────
const linkRow = (label, onClick, badge = '') => h('button', { type: 'button', class: 'card setting link', onClick },
  h('span', { class: 'grow' }, label), badge !== '' && h('small', {}, badge), h('span', { class: 'chevron', 'aria-hidden': 'true' }, '›'));

const switchRow = (label, checked, onChange) => h('label', { class: 'card setting' }, h('span', { class: 'grow' }, label), toggle(checked, onChange, label));

/** A decimal setting: saved only when the text is a number. */
const settingField = (key, labelKey) => decimalField(tr(labelKey), plain(state.settings[key]), (text) => {
  const v = parseDecimal(text);
  if (v !== null) saveSettings({ [key]: v });
});

const languageChips = (after) => LANGS.map(([code, label]) =>
  button(label, async () => { await saveSettings({ language: code }, true); after?.(); }, `chip ${L() === code ? 'selected' : ''}`, { 'aria-pressed': String(L() === code) }));

function settings() {
  const s = state.settings;
  return page({
    title: tr('titleSettings'),
    body: [
      h('div', { class: 'card setting wrap' }, h('span', { class: 'grow' }, tr('language')), h('div', { class: 'chips' }, languageChips())),
      switchRow(tr('darkMode'), s.darkMode, (v) => saveSettings({ darkMode: v })),
      h('div', { class: 'grid2' }, settingField('wage', 'wage'), settingField('taxPoints', 'taxPoints')),
      switchRow(tr('taxBreakdown'), s.showTaxBreakdown, (v) => saveSettings({ showTaxBreakdown: v })),
      linkRow(tr('types'), () => go('types'), String(state.types.filter((x) => x.isActive).length)),
      linkRow(tr('schedule'), () => go('schedule'), `${state.scheduleDays.filter((d) => d.week === 0 && d.typeId != null).length}/7`),
      linkRow(tr('payRules'), () => go('payRules')),
      linkRow(tr('additions'), () => go('additions'), state.additions.length ? String(state.additions.length) : ''),
      linkRow(tr('deductions'), () => go('deductions'), state.deductions.length ? String(state.deductions.length) : ''),
      linkRow(tr(CONTACT_EMAIL ? 'infoRow' : 'info'), () => go('info')),
      isIosSafari(navigator.userAgent, navigator.maxTouchPoints) && !isStandalone() && linkRow(tr('installRow'), () => go('install')),
      backupSection(),
    ],
  });
}

// ── Backup ───────────────────────────────────────────────────────
function download(file) {
  const url = URL.createObjectURL(file);
  const a = h('a', { href: url, download: file.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

const canShare = (file) => !!navigator.canShare?.({ files: [file] });

/** Share sheet when available (on iPhone: "Save to Files", mail, WhatsApp…), else a download. Must run inside a tap. */
async function shareFile(file) {
  if (!canShare(file)) return download(file);
  try { await navigator.share({ files: [file], title: file.name }); }
  catch (e) { if (e.name !== 'AbortError') download(file); }
}

const backupFile = () => new File([B.exportJson(state)], `ShiftClock_backup_${today()}.json`, { type: 'application/json' });

function restoreFrom(file) {
  const fail = (msg) => dialog({ title: tr('errTitle'), body: h('p', { class: 'pre' }, msg), actions: [{ label: tr('ok') }] });
  if (file.size > B.MAX_BYTES) return fail(tr('errRead'));
  return file.text().then((text) => {
    let data;
    try { data = B.parse(text); } catch (e) {
      if (!(e instanceof B.BackupError)) return fail(tr('errRead'));
      return fail(e.reason === 'NOT_BACKUP' ? tr('errNotBackup') : e.reason === 'NEWER_VERSION' ? tr('errNewer') : tr('errCorrupt', e.detail));
    }
    const run = async (replace) => {
      const r = await commit((s) => B.applyImport(s, data, replace), false);
      ui.addForm = null;
      render();
      toast(tr('restoreDone', r.shiftsAdded, r.shiftsSkipped));
    };
    return dialog({
      title: tr('restoreTitle'),
      body: [h('p', {}, tr('restoreInfo', data.shifts.length, data.additions.length)), h('p', { class: 'danger' }, tr('replaceWarn'))],
      actions: [{ label: tr('cancel') }, { label: tr('merge'), cls: 'outline', onClick: () => run(false) }, { label: tr('replace'), cls: 'destructive', onClick: () => run(true) }],
    });
  }, () => fail(tr('errRead')));
}

function backupSection() {
  // No "accept" filter: iOS Files greys out .json files with some filters; the content is validated instead.
  const picker = h('input', { type: 'file', class: 'file-input', hidden: true, onChange: (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) restoreFrom(f); } });
  const item = (icon, key, onClick) => h('button', { type: 'button', class: 'row-button', onClick }, h('span', { 'aria-hidden': 'true' }, icon), h('span', {}, tr(key)));
  const probe = new File(['{}'], 'x.json', { type: 'application/json' });
  return card(h('h2', {}, tr('backupTitle')),
    item('💾', 'export', () => download(backupFile())),
    canShare(probe) && item('📤', 'share', () => shareFile(backupFile())),
    item('♻️', 'restore', () => picker.click()),
    item('📊', 'csv', () => {
      const list = M.monthShifts(state, ui.month);
      if (!list.length) return toast(tr('noMonthShifts'));
      return shareFile(new File([monthCsv(list, typesById(), L(), summaryFor(list))], `ShiftClock_${ui.month}.csv`, { type: 'text/csv' }));
    }),
    picker,
    h('p', { class: 'muted' }, tr('webNote')));
}

// ── Additions ────────────────────────────────────────────────────
function additions() {
  let name = '', amount = '';
  return page({
    title: tr('additions'),
    sub: true,
    body: [
      card(
        textField(tr('addName'), '', (v) => { name = v; }),
        decimalField(tr('amount'), '', (v) => { amount = v; }),
        button(`＋ ${tr('addAddition')}`, () => {
          const v = parseDecimal(amount);
          if (v === null || !name.trim()) return;
          commit((s) => { M.upsert(s.additions, { id: 0, name: name.trim(), amount: v }); });
        }, 'primary wide')),
      state.additions.length === 0 && h('p', { class: 'empty' }, tr('noAdditions')),
      M.sortedAdditions(state).map((a) => h('div', { class: 'card setting' },
        h('span', { class: 'grow' }, a.name), h('strong', { dir: 'ltr' }, `₪${plain(a.amount)}`),
        button('✕', () => commit((s) => { M.removeById(s.additions, a.id); }), 'icon danger', { 'aria-label': tr('delete') }))),
    ],
  });
}

// ── Deductions ───────────────────────────────────────────────────
function deductionDialog(original, presetName = '') {
  const d = {
    name: original?.name ?? presetName, mode: original?.mode ?? 'FIXED',
    value: original ? plain(original.value) : '', taxRecognized: original?.taxRecognized ?? false,
  };
  let saveButton = null;
  const valid = () => {
    const v = parseDecimal(d.value);
    return d.name.trim() !== '' && v !== null && (d.mode === 'FIXED' || v <= 100);
  };
  const refresh = () => { if (saveButton) saveButton.disabled = !valid(); };
  const valueSlot = h('div', {});
  const modeSlot = h('div', { class: 'chips wrap' });
  const drawMode = () => {
    modeSlot.replaceChildren(...[['FIXED', 'modeFixed'], ['PERCENT_OF_GROSS', 'modePercent']].map(([mode, key]) =>
      button(tr(key), () => { d.mode = mode; drawMode(); refresh(); }, `chip ${d.mode === mode ? 'selected' : ''}`, { 'aria-pressed': String(d.mode === mode) })));
    valueSlot.replaceChildren(decimalField(tr(d.mode === 'FIXED' ? 'amount' : 'valuePct'), d.value, (v) => { d.value = v; refresh(); }));
  };
  drawMode();
  dialog({
    title: tr(original ? 'editDeduction' : 'newDeduction'),
    body: [
      textField(tr('name'), d.name, (v) => { d.name = v; refresh(); }),
      modeSlot, valueSlot,
      h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: d.taxRecognized, onChange: (e) => { d.taxRecognized = e.target.checked; } }), h('span', {}, tr('recognized'))),
    ],
    actions: [{ label: tr('cancel') }, {
      label: tr('save'), cls: 'primary save-deduction', keepOpen: true,
      onClick: (close) => {
        if (!valid()) return;
        close();
        const item = { ...(original ?? { id: 0, isActive: true, sortOrder: 0 }), name: d.name.trim(), mode: d.mode, value: parseDecimal(d.value), taxRecognized: d.taxRecognized };
        commit((s) => { M.saveDeduction(s, item); });
      },
    }],
  });
  saveButton = document.querySelector('.save-deduction');
  refresh();
}

function deductions() {
  return page({
    title: tr('deductions'),
    sub: true,
    body: [
      card(
        button(`＋ ${tr('addDeduction')}`, () => deductionDialog(null), 'primary wide'),
        h('p', { class: 'muted' }, tr('quickAdd')),
        h('div', { class: 'chips wrap' }, ['qPension', 'qStudy', 'qUnion', 'qInsurance', 'qOther'].map((key) =>
          button(tr(key), () => deductionDialog(null, key === 'qOther' ? '' : tr(key)), 'chip')))),
      state.deductions.length === 0 && h('p', { class: 'empty' }, tr('noDeductions')),
      M.sortedDeductions(state).map((d) => h('div', { class: 'card setting' },
        h('button', { type: 'button', class: 'plain grow', onClick: () => deductionDialog(d) },
          h('span', {}, d.name),
          h('strong', { class: d.isActive ? '' : 'muted' }, h('bdi', { dir: 'ltr' }, d.mode === 'PERCENT_OF_GROSS' ? `${plain(d.value)}%` : `₪${plain(d.value)}`))),
        toggle(d.isActive, (v) => commit((s) => { M.saveDeduction(s, { ...d, isActive: v }); }), d.name),
        button('✕', () => dialog({
          title: tr('deleteDeductionQ'), body: h('p', {}, deductionLabel(d)),
          actions: [{ label: tr('cancel') }, { label: tr('delete'), cls: 'text danger', onClick: () => commit((s) => { M.removeById(s.deductions, d.id); }) }],
        }), 'icon danger', { 'aria-label': tr('delete') }))),
    ],
  });
}

// ── Shift types ──────────────────────────────────────────────────
function editType(type) {
  ui.editingType = type ? { ...type } : {
    id: 0, name: '', builtInKey: null, emoji: '⏰', color: 0xFF14B8A6, defaultStart: '08:00', defaultEnd: '16:00',
    extraPercent: 0, isPaidLeave: false, paidLeaveHours: 8, sortOrder: 0, isActive: true,
  };
  ui.editingType.extraText = plain(ui.editingType.extraPercent);
  ui.editingType.leaveText = plain(ui.editingType.paidLeaveHours);
  go('typeEdit');
}

function typeSubtitle(x) {
  if (x.isPaidLeave) return `${tr('paidLeaveShort')} · ${plain(x.paidLeaveHours)} ${tr('hoursUnit')}`;
  return timeRange(x.defaultStart, x.defaultEnd) + (x.extraPercent === 0 ? '' : ` · ⁦+${plain(x.extraPercent)}%⁩`);
}

function types() {
  const all = M.sortedTypes(state);
  const active = all.filter((x) => x.isActive), hidden = all.filter((x) => !x.isActive);
  return page({
    title: tr('types'),
    sub: true,
    body: [
      active.map((x, i) => h('div', { class: 'card list-item' },
        h('span', { class: 'stripe', style: { background: argb(x.color) } }),
        h('button', { type: 'button', class: 'plain grow', onClick: () => editType(x) }, h('strong', {}, typeTitle(x, L())), h('small', {}, typeSubtitle(x))),
        button('▲', () => commit((s) => { M.moveType(s, x.id, -1); }), 'icon', { disabled: i === 0, 'aria-label': tr('moveUp') }),
        button('▼', () => commit((s) => { M.moveType(s, x.id, 1); }), 'icon', { disabled: i === active.length - 1, 'aria-label': tr('moveDown') }),
        button('🗑', () => {
          if (active.length <= 1) return toast(tr('needOne'));
          return dialog({
            title: tr('deleteTypeQ'),
            body: [h('p', {}, typeTitle(x, L())), h('p', {}, tr('deleteTypeInfo'))],
            actions: [{ label: tr('cancel') }, { label: tr('delete'), cls: 'text danger', onClick: async () => { const wasHidden = await commit((s) => M.deleteType(s, x.id)); toast(tr(wasHidden ? 'hiddenInUse' : 'deleted')); } }],
          });
        }, 'icon danger', { 'aria-label': tr('delete') }))),
      button(`＋ ${tr('addType')}`, () => editType(null), 'outline wide'),
      hidden.length > 0 && h('h2', {}, tr('hidden')),
      hidden.map((x) => h('div', { class: 'card setting' }, h('span', { class: 'grow muted' }, typeTitle(x, L())),
        button(tr('restoreType'), () => commit((s) => { const y = s.types.find((z) => z.id === x.id); if (y) y.isActive = true; }), 'text'))),
    ],
  });
}

function typeEdit() {
  const d = ui.editingType;
  if (!d) { tab('settings'); return null; }
  const label = () => typeTitle({ ...d, emoji: d.emoji.trim() || '⏰', name: d.name.trim() || (d.builtInKey ? '' : tr('name')) }, L());
  const preview = h('div', { class: 'btn type selected wide' }, label());
  const relabel = () => { preview.textContent = label(); };
  return page({
    title: tr(d.id ? 'editType' : 'newType'),
    sub: true,
    body: [
      preview,
      h('div', { class: 'grid-emoji' },
        textField(tr('emoji'), d.emoji, (v) => { d.emoji = v; relabel(); }, { maxLength: 8 }),
        textField(tr('name'), d.name, (v) => { d.name = v; relabel(); }, { maxLength: 30, placeholder: d.builtInKey ? builtInLabel(d.builtInKey, L()) : '' })),
      d.builtInKey && h('p', { class: 'muted' }, tr('nameHint')),
      h('p', { class: 'muted' }, tr('color')),
      h('div', { class: 'swatches' }, PALETTE.map((c) => h('button', { type: 'button', class: `swatch ${c === d.color ? 'selected' : ''}`, style: { background: argb(c) }, 'aria-label': argb(c), onClick: () => { d.color = c; render(); } }))),
      card(h('h2', {}, tr('paidLeave')),
        h('label', { class: 'check' }, h('span', { class: 'grow' }, tr('paidLeaveShort')), toggle(d.isPaidLeave, (v) => { d.isPaidLeave = v; render(); }, tr('paidLeaveShort'))),
        d.isPaidLeave && decimalField(tr('paidHours'), d.leaveText, (v) => { d.leaveText = v; })),
      h('div', { class: 'grid2' },
        pickerField(tr('defStart'), 'time', d.defaultStart, (v) => { d.defaultStart = v.slice(0, 5); }),
        pickerField(tr('defEnd'), 'time', d.defaultEnd, (v) => { d.defaultEnd = v.slice(0, 5); })),
      !d.isPaidLeave && decimalField(tr('extraPct'), d.extraText, (v) => { d.extraText = v; }),
      button(`💾 ${tr('save')}`, async () => {
        if (!d.name.trim() && !d.builtInKey) return dialog({ body: h('p', {}, tr('nameRequired')), actions: [{ label: tr('ok') }] });
        const { extraText, leaveText, ...type } = d;
        Object.assign(type, { name: d.name.trim(), emoji: d.emoji.trim() || '⏰', extraPercent: parseDecimal(extraText) ?? 0, paidLeaveHours: parseDecimal(leaveText) ?? 8 });
        await commit((s) => { M.saveType(s, type); }, false);
        ui.editingType = null;
        return back();
      }, 'cta wide big'),
    ],
  });
}

// ── Pay rules ────────────────────────────────────────────────────
function payRules() {
  const s = state.settings;
  return page({
    title: tr('payRules'),
    sub: true,
    body: [
      card(h('h2', {}, tr('overtime')),
        settingField('regularHours', 'regularHours'),
        h('div', { class: 'grid2' }, settingField('ot1Hours', 'ot1Hours'), settingField('ot1Percent', 'ot1Pct')),
        settingField('ot2Percent', 'ot2Pct'),
        h('label', { class: 'check' }, h('span', { class: 'grow' }, tr('extraOnOt')), toggle(s.extraOnOvertime, (v) => saveSettings({ extraOnOvertime: v }), tr('extraOnOt')))),
      card(h('h2', {}, tr('shabbat')),
        h('label', { class: 'check' }, h('span', { class: 'grow muted' }, tr('shabbatInfo')), toggle(s.shabbatEnabled, (v) => saveSettings({ shabbatEnabled: v }, true), tr('shabbat'))),
        s.shabbatEnabled && settingField('shabbatPercent', 'shabbatPct')),
      h('p', { class: 'muted' }, tr('rulesNote')),
    ],
  });
}

// ── Fixed schedule ───────────────────────────────────────────────
function schedule() {
  const config = state.scheduleConfig;
  const rotating = !!config?.rotating;
  if (!rotating) ui.week = 0;
  const byId = typesById();
  const dayType = (iso) => state.scheduleDays.find((d) => d.week === ui.week && d.dayOfWeek === iso)?.typeId ?? null;
  const pick = (iso) => {
    const week = ui.week;
    const choose = (typeId) => { closeDialog(); commit((s) => { M.setScheduleDay(s, week, iso, typeId); }); };
    dialog({
      title: tr('chooseFor', dayName(iso, L())),
      body: [...M.sortedTypes(state).filter((x) => x.isActive).map((x) => typeButton(x, dayType(iso) === x.id, () => choose(x.id))),
        button(`— ${tr('off')}`, () => choose(null), 'outline wide')],
      actions: [{ label: tr('cancel') }],
    });
  };
  return page({
    title: tr('schedule'),
    sub: true,
    body: [
      card(
        h('label', { class: 'check' }, h('span', { class: 'grow' }, tr('rotating')),
          toggle(rotating, (v) => commit((s) => { s.scheduleConfig = { weekAStart: today(), ...s.scheduleConfig, rotating: v }; }), tr('rotating'))),
        rotating && pickerField(tr('startDate'), 'date', config.weekAStart, (v) => commit((s) => { s.scheduleConfig = { ...s.scheduleConfig, weekAStart: v }; }, false)),
        rotating && h('p', { class: 'muted' }, tr('rotatingInfo'))),
      rotating && h('div', { class: 'grid2' }, [[0, 'weekA'], [1, 'weekB']].map(([w, key]) =>
        button(tr(key), () => { ui.week = w; render(); }, ui.week === w ? 'primary' : 'outline'))),
      card([7, 1, 2, 3, 4, 5, 6].map((iso) => {
        const type = byId.get(dayType(iso));
        return h('button', { type: 'button', class: 'row-button day', onClick: () => pick(iso) },
          h('span', { class: 'grow' }, dayName(iso, L())),
          h('span', { class: `pill ${type ? '' : 'off'}` },
            type && h('i', { style: { background: argb(type.color) } }),
            type ? typeTitle(type, L()) + (type.isActive ? '' : ` ${tr('hiddenType')}`) : tr('off')));
      })),
      h('p', { class: 'muted' }, tr('howTo')),
    ],
  });
}

// ── Info ─────────────────────────────────────────────────────────
const info = () => page({
  title: tr('info'),
  sub: true,
  body: [linkRow(tr('about'), () => go('about')), CONTACT_EMAIL && linkRow(tr('contact'), () => go('contact')), linkRow(tr('terms'), () => go('terms'))],
});

const about = () => page({
  title: tr('about'),
  sub: true,
  body: card(h('div', { class: 'center' },
    h('img', { src: 'icons/icon-192.png', alt: '', class: 'app-icon' }),
    h('h2', {}, tr('appName')),
    h('p', { class: 'muted' }, `${tr('version')} ${M.APP_VERSION.versionName} (web)`),
    h('p', {}, tr('description')),
    h('p', { class: 'muted' }, tr('developedBy')))),
});

function contact() {
  if (!CONTACT_EMAIL) { tab('settings'); return null; }
  const mail = (subject, body = '') => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
  const bug = `${tr('describeBug')}\n\n\n\n---\n${tr('appVersion')}: ${M.APP_VERSION.versionName} (web)\n${tr('browser')}: ${navigator.userAgent}`;
  return page({
    title: tr('contact'),
    sub: true,
    body: card(
      h('p', {}, tr('contactIntro')),
      h('p', { class: 'muted', dir: 'ltr' }, CONTACT_EMAIL),
      h('a', { class: 'btn primary wide', href: mail('שעון נוכחות - פנייה') }, `✉️ ${tr('sendEmail')}`),
      h('a', { class: 'btn outline wide', href: mail('שעון נוכחות - דיווח תקלה', bug) }, `🐞 ${tr('reportBug')}`),
      h('p', { class: 'muted' }, tr('reportHint'))),
  });
}

const terms = () => page({
  title: tr('terms'),
  sub: true,
  body: [
    card(h('ul', {}, ['term1', 'term2', 'term3', 'term4', 'term5'].map((k) => h('li', {}, tr(k))))),
    h('a', { class: 'btn outline wide', href: PRIVACY_URL, target: '_blank', rel: 'noopener' }, tr('privacyPolicy')),
  ],
});

// ── Add to Home Screen guide ─────────────────────────────────────
function installContent() {
  return [
    h('div', { class: 'center' }, h('img', { src: 'icons/icon-192.png', alt: '', class: 'app-icon' }), h('h2', {}, tr('installRow'))),
    h('p', {}, tr('installLead')),
    h('ol', { class: 'steps' },
      h('li', {}, tr('step1'), ' ', h('span', { class: 'share-icon', 'aria-hidden': 'true' })),
      h('li', {}, tr('step2'), ' ⊞'),
      h('li', {}, tr('step3'))),
    h('p', { class: 'note' }, tr('installData')),
  ];
}

const install = () => page({ title: tr('installRow'), sub: true, body: card(installContent()) });

function installOverlay() {
  const overlay = h('div', { class: 'overlay' });
  const draw = () => overlay.replaceChildren(h('div', { class: 'column' },
    h('div', { class: 'chips center' }, languageChips(draw)),
    card(installContent()),
    button(tr('continueSafari'), () => {
      try { sessionStorage.setItem('sc-install-dismissed', '1'); } catch { /* private mode */ }
      overlay.remove();
    }, 'primary wide big')));
  draw();
  document.body.append(overlay);
}

const SCREENS = { home, add, shifts, settings, edit, report, additions, deductions, types, typeEdit, payRules, schedule, info, about, contact, terms, install };

// ── Start ────────────────────────────────────────────────────────
async function start() {
  try {
    state = await load();
  } catch (e) {
    console.error(e);
    document.getElementById('app').replaceChildren(h('p', { class: 'empty' }, 'IndexedDB is not available. Private Browsing may block storage. / לא ניתן לשמור נתונים בדפדפן הזה.'));
    return;
  }
  history.replaceState({ depth: 0 }, '', location.hash || '#home');
  applyAppearance();
  render(true);

  let dismissed = false;
  try { dismissed = sessionStorage.getItem('sc-install-dismissed') === '1'; } catch { /* private mode */ }
  if (showInstallGuide() && !dismissed) installOverlay();

  navigator.storage?.persist?.().catch(() => {});

  // Pick up changes made in another tab (or after iOS restores the page).
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    state = await load();
    applyAppearance();
    // Don't rebuild a screen where the user may be typing.
    if (['home', 'shifts', 'report'].includes(route())) render();
  });
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((e) => console.error(e)));
}

start();

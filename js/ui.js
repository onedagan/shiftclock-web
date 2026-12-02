// Small DOM helpers. Text is always set as text (never HTML), so user input can't inject markup.

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c === undefined || c === null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : String(c));
  }
}

export const card = (...children) => h('div', { class: 'card' }, ...children);
export const button = (label, onClick, cls = '', extra = {}) => h('button', { type: 'button', class: `btn ${cls}`, onClick, ...extra }, label);

export function toggle(checked, onChange, label) {
  return h('input', { type: 'checkbox', class: 'switch', role: 'switch', checked, 'aria-label': label, onChange: (e) => onChange(e.target.checked) });
}

export function textField(label, value, onInput, props = {}) {
  const input = h('input', { type: 'text', value, autocomplete: 'off', onInput: (e) => onInput(e.target.value), ...props });
  return h('label', { class: 'field' }, h('span', {}, label), input);
}

/** Digits and one decimal point; keeps exactly what was typed, so the field can be cleared. */
export function decimalField(label, value, onInput) {
  let last = value;
  const input = h('input', {
    type: 'text', inputMode: 'decimal', value, autocomplete: 'off',
    onInput: (e) => {
      const v = e.target.value.replace(/,/g, '.');
      if (/^\d*\.?\d*$/.test(v)) { last = v; e.target.value = v; onInput(v); }
      else e.target.value = last;
    },
  });
  return h('label', { class: 'field' }, h('span', {}, label), input);
}

/** Number from a decimal field's text, or null while it is empty / incomplete. */
export const parseDecimal = (text) => (/^(\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : null);

export function pickerField(label, type, value, onChange) {
  const input = h('input', { type, value, required: true, onChange: (e) => { if (e.target.value) onChange(e.target.value); else e.target.value = value; } });
  return h('label', { class: 'field picker' }, h('span', {}, label), input);
}

let openDialog = null;

/** Modal dialog. actions: [{label, cls, onClick}] — a dialog closes before its action runs. */
export function dialog({ title, body = [], actions = [] }) {
  closeDialog();
  const dlg = h('dialog', { class: 'dialog' });
  const close = () => { dlg.close(); dlg.remove(); if (openDialog === close) openDialog = null; };
  append(dlg, [
    title && h('h2', {}, title),
    h('div', { class: 'dialog-body' }, ...[body].flat()),
    h('div', { class: 'dialog-actions' }, actions.map((a) => button(a.label, () => { if (!a.keepOpen) close(); a.onClick?.(close); }, a.cls ?? 'text'))),
  ]);
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  document.body.append(dlg);
  dlg.showModal();
  openDialog = close;
  return close;
}

export const closeDialog = () => openDialog?.();

let toastTimer = 0;
export function toast(message) {
  document.querySelector('.toast')?.remove();
  const el = h('div', { class: 'toast', role: 'status' }, message);
  document.body.append(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), 3500);
}

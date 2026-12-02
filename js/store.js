// Local persistence in IndexedDB. The whole app state is one record, and every change is a
// read-modify-write inside a single transaction, so it is atomic (also across two open tabs).
import { initialState } from './model.js';
import { DEFAULT_SETTINGS } from './calc.js';

const DB = 'shiftclock-web';   // onedagan.github.io is shared by all repos, so the name is specific
const STORE = 'app';
const KEY = 'state';

let dbPromise = null;

function open() {
  dbPromise ??= new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => {
      const db = req.result;
      db.onclose = () => { dbPromise = null; };   // iOS may close it while the app is in the background
      db.onversionchange = () => { db.close(); dbPromise = null; };
      resolve(db);
    };
    req.onerror = () => { dbPromise = null; reject(req.error); };
  });
  return dbPromise;
}

const withDefaults = (s) => ({ ...initialState(), ...s, settings: { ...DEFAULT_SETTINGS, ...s?.settings } });

async function transact(mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    let result;
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('aborted'));
    const store = tx.objectStore(STORE);
    const get = store.get(KEY);
    get.onsuccess = () => {
      try { result = fn(withDefaults(get.result), store); } catch (e) { reject(e); tx.abort(); }
    };
  });
}

export const load = () => transact('readonly', (state) => state);

/** Applies mutate(state) and saves. Resolves to { state, value }. */
export const update = (mutate) => transact('readwrite', (state, store) => {
  const value = mutate(state);
  store.put(state, KEY);
  return { state, value };
});

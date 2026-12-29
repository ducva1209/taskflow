// TaskFlow data store — localStorage-backed, sync-friendly (per-item updatedAt + tombstones)

const DATA_KEY = 'taskflow.data.v1';
const SETTINGS_KEY = 'taskflow.settings.v1';
const TOMBSTONE_TTL = 120 * 24 * 3600 * 1000; // keep deletion markers ~4 months

export const DEFAULT_CATEGORIES = [
  { id: 'hoya', name: 'HOYA', desc: 'Công việc tại công ty', color: '#3b82f6' },
  { id: 'study', name: 'Học tập', desc: 'HUST / NAIST / Nghiên cứu', color: '#8b5cf6' },
  { id: 'personal', name: 'Personal', desc: 'Công việc cá nhân', color: '#10b981' },
  { id: 'finance', name: 'Finance', desc: 'Tài chính', color: '#f59e0b' },
  { id: 'projects', name: 'Projects', desc: 'Dự án & ứng dụng đang phát triển', color: '#ec4899' },
  { id: 'other', name: 'Other', desc: 'Khác', color: '#94a3b8' },
];

const COLLECTIONS = ['tasks', 'inbox', 'categories'];

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function fresh() {
  return {
    version: 1,
    tasks: [],
    inbox: [],
    categories: DEFAULT_CATEGORIES.map((c, i) => ({ ...c, order: i, updatedAt: 0 })),
    tombstones: {},
  };
}

export function normalize(d) {
  const base = fresh();
  if (!d || typeof d !== 'object') return base;
  return {
    version: 1,
    tasks: Array.isArray(d.tasks) ? d.tasks.filter(x => x && x.id) : [],
    inbox: Array.isArray(d.inbox) ? d.inbox.filter(x => x && x.id) : [],
    categories: Array.isArray(d.categories) ? d.categories.filter(x => x && x.id) : base.categories,
    tombstones: d.tombstones && typeof d.tombstones === 'object' ? d.tombstones : {},
  };
}

function load() {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch (e) { console.error('load failed', e); }
  return fresh();
}

let data = load();
const listeners = new Set();
let lastSaveError = null;

function persist() {
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(data));
    lastSaveError = null;
  } catch (e) {
    lastSaveError = e;
    console.error('save failed', e);
  }
}

function emit(meta) { listeners.forEach(fn => fn(meta)); }

export function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function saveError() { return lastSaveError; }
export function raw() { return data; }

// ---------- generic ----------
export function all(coll) { return data[coll]; }
export function get(coll, id) { return data[coll].find(x => x.id === id); }

export function put(coll, item, { silent = false } = {}) {
  const now = Date.now();
  const next = { ...item, updatedAt: now };
  if (!next.id) next.id = uid();
  if (!next.createdAt) next.createdAt = now;
  const i = data[coll].findIndex(x => x.id === next.id);
  if (i >= 0) data[coll][i] = next; else data[coll].push(next);
  delete data.tombstones[next.id];
  persist();
  if (!silent) emit({ local: true });
  return next;
}

export function putMany(coll, items) {
  items.forEach(it => put(coll, it, { silent: true }));
  emit({ local: true });
}

export function del(coll, id, { silent = false } = {}) {
  const i = data[coll].findIndex(x => x.id === id);
  if (i < 0) return null;
  const [removed] = data[coll].splice(i, 1);
  data.tombstones[id] = Date.now();
  persist();
  if (!silent) emit({ local: true });
  return removed;
}

export function delMany(coll, ids) {
  ids.forEach(id => del(coll, id, { silent: true }));
  emit({ local: true });
}

// ---------- domain helpers ----------
export const tasks = () => data.tasks;
export const inbox = () => [...data.inbox].sort((a, b) => b.createdAt - a.createdAt);
export const categories = () => [...data.categories].sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
export const category = id => (id ? data.categories.find(c => c.id === id) : null);

// ---------- merge / replace ----------
export function mergeData(a, b) {
  a = normalize(a); b = normalize(b);
  const tomb = { ...a.tombstones };
  for (const [k, v] of Object.entries(b.tombstones)) tomb[k] = Math.max(tomb[k] || 0, v);
  const cutoff = Date.now() - TOMBSTONE_TTL;
  for (const k of Object.keys(tomb)) if (tomb[k] < cutoff) delete tomb[k];
  const out = { version: 1, tombstones: tomb };
  for (const coll of COLLECTIONS) {
    const m = new Map();
    for (const it of [...a[coll], ...b[coll]]) {
      const ex = m.get(it.id);
      if (!ex || (it.updatedAt || 0) > (ex.updatedAt || 0)) m.set(it.id, it);
    }
    out[coll] = [...m.values()].filter(it => !(tomb[it.id] && tomb[it.id] >= (it.updatedAt || 0)));
  }
  return out;
}

/** Replace local data (used by sync). meta.local=false means no re-sync trigger. */
export function setData(next, meta = { local: false }) {
  data = normalize(next);
  persist();
  emit(meta);
}

/** Import a backup. mode: 'merge' | 'replace' */
export function importData(incoming, mode) {
  incoming = normalize(incoming);
  if (mode === 'merge') {
    setData(mergeData(data, incoming), { local: true });
    return;
  }
  // replace: tombstone everything not in the backup, bump imported items so they win on sync
  const now = Date.now();
  const keep = new Set(COLLECTIONS.flatMap(c => incoming[c].map(x => x.id)));
  const tomb = { ...data.tombstones };
  for (const c of COLLECTIONS) for (const it of data[c]) if (!keep.has(it.id)) tomb[it.id] = now;
  for (const id of keep) delete tomb[id];
  const next = { version: 1, tombstones: tomb };
  for (const c of COLLECTIONS) next[c] = incoming[c].map(x => ({ ...x, updatedAt: now + 1 }));
  setData(next, { local: true });
}

export function wipe() {
  const now = Date.now();
  const tomb = { ...data.tombstones };
  for (const c of ['tasks', 'inbox']) for (const it of data[c]) tomb[it.id] = now;
  setData({ ...data, tasks: [], inbox: [], tombstones: tomb }, { local: true });
}

export function exportJSON() {
  return JSON.stringify({ app: 'TaskFlow', exportedAt: new Date().toISOString(), ...data }, null, 2);
}

// ---------- device settings (not synced) ----------
const DEFAULT_SETTINGS = { notify: false, notified: {}, token: '', gistId: '', lastSync: 0, lastBackup: 0, installHintDismissed: false };
let settings = (() => {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; }
  catch { return { ...DEFAULT_SETTINGS }; }
})();
export function getSettings() { return settings; }
export function setSettings(patch) {
  settings = { ...settings, ...patch };
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) { console.error(e); }
}

// reload when another tab changes data
window.addEventListener('storage', e => {
  if (e.key === DATA_KEY) { data = load(); emit({ local: false }); }
  if (e.key === SETTINGS_KEY) { try { settings = { ...DEFAULT_SETTINGS, ...JSON.parse(e.newValue || '{}') }; } catch {} }
});

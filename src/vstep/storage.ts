import type { Session, Store } from './types';

// Khóa riêng, không đụng tới dữ liệu của Aptis (aptis_v2, aptis_active_v1).
const STORE = 'vstep_v1';
const ACTIVE = 'vstep_active_v1';

const read = <T,>(key: string): T | null => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') as T | null; } catch { return null; }
};
const write = (key: string, value: unknown) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* Trình duyệt chặn lưu trữ: vẫn dùng được trong phiên này. */ }
};

export const loadStore = (): Store => ({ hist: [], best: {}, drafts: {}, ...read<Partial<Store>>(STORE) });
export const saveStore = (s: Store) => write(STORE, s);
export const loadSession = () => read<Session>(ACTIVE);
export const saveSession = (s: Session | null) => write(ACTIVE, s);

/* Bản ghi âm phần Nói lưu trong IndexedDB (localStorage không chứa được file). */
function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('vstep_rec', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('rec');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest): Promise<T | undefined> {
  try {
    const d = await db();
    return await new Promise<T>((resolve, reject) => {
      const t = d.transaction('rec', mode);
      const req = run(t.objectStore('rec'));
      t.oncomplete = () => { d.close(); resolve(req.result as T); };
      t.onabort = t.onerror = () => { d.close(); reject(t.error); };
    });
  } catch { return undefined; }
}
export const saveRecording = (key: string, blob: Blob) => tx('readwrite', (s) => s.put(blob, key));
export const loadRecording = (key: string) => tx<Blob>('readonly', (s) => s.get(key));
export const clearRecordings = () => tx('readwrite', (s) => s.clear());

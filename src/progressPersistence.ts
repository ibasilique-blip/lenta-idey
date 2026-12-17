// No user data, seeds, network access or build-time configuration.
export const STORE_KEY = 'kniga-lenta-v1';
export const BACKUP_KEY = STORE_KEY + ':pre-v9';
export const DB_NAME = 'kniga-lenta';
export const DB_STORE = 'kv';
export const DB_KEY = 's';
export const DB_BACKUP_KEY = 's:pre-v9';

export interface Mirror {
  read(): Promise<string | null>;
  // Compare before write; preserve the first pre-migration snapshot.
  write(expected: string | null, next: string, backup?: boolean): Promise<void>;
}
export interface LocalMirror extends Mirror {
  writeSync(expected: string | null, next: string, backup?: boolean): void;
}
export function browserLocal(storage: () => Storage): LocalMirror {
  const writeSync = (expected: string | null, next: string, backup = true) => {
    const ls = storage();
    if (ls.getItem(STORE_KEY) !== expected) throw new Error('concurrent change');
    if (expected === next) return;
    if (backup && expected !== null && ls.getItem(BACKUP_KEY) === null) ls.setItem(BACKUP_KEY, expected);
    ls.setItem(STORE_KEY, next);
    if (ls.getItem(STORE_KEY) !== next) throw new Error('write not verified');
  };
  return { async read() { return storage().getItem(STORE_KEY); }, writeSync,
    async write(expected, next, backup) { writeSync(expected, next, backup); } };
}
function openDB(factory: () => IDBFactory, timeout: number): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let expired = false;
    const rq = factory().open(DB_NAME, 1);
    const fail = () => { expired = true; clearTimeout(timer); reject(new Error('IndexedDB unavailable')); };
    const timer = setTimeout(fail, timeout);
    rq.onupgradeneeded = () => {
      if (expired) { rq.transaction?.abort(); return; }
      if (!rq.result.objectStoreNames.contains(DB_STORE)) rq.result.createObjectStore(DB_STORE);
    };
    rq.onblocked = fail;
    rq.onerror = fail;
    rq.onsuccess = () => {
      clearTimeout(timer);
      if (expired) { rq.result.close(); return; }
      rq.result.onversionchange = () => rq.result.close();
      resolve(rq.result);
    };
  });
}
export function browserIDB(factory: () => IDBFactory, timeout = 3000): Mirror {
  async function transaction<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore, finish: (v: T) => void, abort: () => void) => void): Promise<T> {
    const db = await openDB(factory, timeout);
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction(DB_STORE, mode);
        let value: T;
        let finished = false;
        const abort = () => { try { tx.abort(); } catch { /* already ended */ } };
        const timer = setTimeout(abort, timeout);
        tx.oncomplete = () => { clearTimeout(timer); if (finished) resolve(value); else reject(new Error('incomplete transaction')); };
        tx.onabort = () => { clearTimeout(timer); reject(new Error('IndexedDB transaction aborted')); };
        tx.onerror = () => { /* abort event handles failure */ };
        try { work(tx.objectStore(DB_STORE), v => { value = v; finished = true; }, abort); }
        catch { abort(); }
      });
    } finally { db.close(); }
  }
  return {
    read: () => transaction<string | null>('readonly', (store, finish, abort) => {
      const rq = store.get(DB_KEY);
      rq.onsuccess = () => {
        if (rq.result === undefined) finish(null);
        else if (typeof rq.result === 'string') finish(rq.result);
        else abort();
      };
    }),
    write: (expected, next, preserve = true) => transaction<void>('readwrite', (store, finish, abort) => {
      const rq = store.get(DB_KEY);
      rq.onsuccess = () => {
        const current = rq.result === undefined ? null : rq.result;
        if (current !== expected) { abort(); return; }
        if (expected === next) { finish(); return; }
        const backup = store.get(DB_BACKUP_KEY);
        backup.onsuccess = () => {
          try {
            if (preserve && expected !== null && backup.result === undefined) store.put(expected, DB_BACKUP_KEY);
            store.put(next, DB_KEY);
            finish();
          } catch { abort(); }
        };
      };
    }),
  };
}

type Read<T> = { ok: true; raw: string | null; state: T | null } | { ok: false };
async function read<T>(mirror: Mirror, decode: (s: string) => T | null): Promise<Read<T>> {
  try {
    const raw = await mirror.read();
    if (raw === null) return { ok: true, raw, state: null };
    const state = decode(raw);
    return state === null ? { ok: false } : { ok: true, raw, state };
  } catch { return { ok: false }; }
}
export async function hydrate<T>(local: LocalMirror, idb: Mirror, codec: {
  empty(): T; decode(s: string): T | null; merge(a: T, b: T): T;
  needsBackup?(s: T): boolean;
}) {
  // Neither mirror is written until both reads have settled.
  const [a, b] = await Promise.all([read(local, codec.decode), read(idb, codec.decode)]);
  const av = a.ok ? a.state : null, bv = b.ok ? b.state : null;
  const state = av !== null && bv !== null ? codec.merge(av, bv) : av ?? bv ?? codec.empty();
  let localOK = a.ok, idbOK = b.ok;
  let localRaw = a.ok ? a.raw : null, idbRaw = b.ok ? b.raw : null;
  let localBackup = av !== null && (codec.needsBackup?.(av) ?? true);
  let idbBackup = bv !== null && (codec.needsBackup?.(bv) ?? true);
  let queue: Promise<boolean> = Promise.resolve(idbOK);
  return {
    state,
    localReadable: a.ok,
    idbReadable: b.ok,
    saveLocal(next: string): boolean {
      if (!localOK) return false;
      try { local.writeSync(localRaw, next, localBackup); localBackup = false; localRaw = next; return true; }
      catch { localOK = false; return false; }
    },
    saveIDB(next: string): Promise<boolean> {
      // Ordered writes; an error protects that mirror for the rest of the session.
      queue = queue.then(async () => {
        if (!idbOK) return false;
        try { await idb.write(idbRaw, next, idbBackup); idbBackup = false; idbRaw = next; return true; }
        catch { idbOK = false; return false; }
      });
      return queue;
    },
  };
}

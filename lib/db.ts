const DB_NAME = "WikiVoiceDB";
const DB_VERSION = 1;
const STORE_NAME = "contributions";

type Category = "pronunciation" | "definition" | "article_stub";
type Status = "offline_pending" | "ready_to_export" | "synced" | "sync_error";

export interface Contribution {
  id: string;
  title: string;
  language_code: string;
  language_name: string;
  category: Category;
  audio_blob: Blob;
  duration_sec: number;
  transcript_draft: string;
  author: string;
  license: string;
  status: Status;
  created_at: string;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const database = req.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    openDB()
      .then((database) => {
        const tx = database.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const req = fn(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
        tx.onerror = () => reject(tx.error);
      })
      .catch(reject);
  });
}

export async function saveContribution(c: Contribution): Promise<void> {
  await run("readwrite", (store) => store.put(c));
}

export async function getContributions(): Promise<Contribution[]> {
  return run("readonly", (store) => store.getAll());
}

export async function deleteContribution(id: string): Promise<void> {
  await run("readwrite", (store) => store.delete(id));
}

export async function updateStatus(id: string, status: Status): Promise<void> {
  const contributions = await getContributions();
  const match = contributions.find((c) => c.id === id);
  if (!match) return;
  await saveContribution({ ...match, status });
}

export async function clearDatabase(): Promise<void> {
  await run("readwrite", (store) => store.clear());
}

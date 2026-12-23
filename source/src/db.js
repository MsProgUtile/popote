let database;
export async function openDB() {
  if (database) return database;
  database = await new Promise((resolve, reject) => {
    const req = indexedDB.open('popote-carnet', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('state')) db.createObjectStore('state');
      if (!db.objectStoreNames.contains('images')) db.createObjectStore('images');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('Fermez les autres fenêtres de Popote puis réessayez.'));
  });
  return database;
}
export async function readAll() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['state', 'images'], 'readonly');
    const state = tx.objectStore('state').get('main');
    const keys = tx.objectStore('images').getAllKeys();
    const images = tx.objectStore('images').getAll();
    tx.oncomplete = () => resolve({ state: state.result, images: new Map(keys.result.map((key, index) => [key, images.result[index]])) });
    tx.onerror = () => reject(tx.error);
  });
}
export async function write(state, additions = new Map(), remove = []) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['state', 'images'], 'readwrite');
    tx.objectStore('state').put(structuredClone(state), 'main');
    for (const [id, blob] of additions) tx.objectStore('images').put(blob, id);
    for (const id of remove) tx.objectStore('images').delete(id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error ?? new Error('Enregistrement impossible.'));
    tx.onabort = () => reject(tx.error ?? new Error('Enregistrement annulé.'));
  });
}

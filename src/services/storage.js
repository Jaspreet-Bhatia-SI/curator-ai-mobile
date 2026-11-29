// Robust IndexedDB & Storage Service for Curator APK
const DB_NAME = 'CuratorOfflineDB';
const DB_VERSION = 2;
const AUDIO_STORE = 'offline_audio';
const VIDEO_STORE = 'offline_video';

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(AUDIO_STORE)) {
        db.createObjectStore(AUDIO_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(VIDEO_STORE)) {
        db.createObjectStore(VIDEO_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveOfflineAudio(track) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    const store = tx.objectStore(AUDIO_STORE);
    store.put(track);
    tx.oncomplete = () => resolve(track);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineAudioList() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readonly');
    const store = tx.objectStore(AUDIO_STORE);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteOfflineAudio(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(AUDIO_STORE, 'readwrite');
    const store = tx.objectStore(AUDIO_STORE);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveOfflineVideo(video) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readwrite');
    const store = tx.objectStore(VIDEO_STORE);
    store.put(video);
    tx.oncomplete = () => resolve(video);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getOfflineVideoList() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readonly');
    const store = tx.objectStore(VIDEO_STORE);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteOfflineVideo(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(VIDEO_STORE, 'readwrite');
    const store = tx.objectStore(VIDEO_STORE);
    store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Settings helper
export function getStoredApiConfig() {
  const provider = localStorage.getItem('curator_ai_provider') || 'gemini';
  const geminiKey = localStorage.getItem('curator_gemini_key') || '';
  const groqKey = localStorage.getItem('curator_groq_key') || '';
  return { provider, geminiKey, groqKey };
}

export function saveApiConfig({ provider, geminiKey, groqKey }) {
  if (provider) localStorage.setItem('curator_ai_provider', provider);
  if (geminiKey !== undefined) localStorage.setItem('curator_gemini_key', geminiKey.trim());
  if (groqKey !== undefined) localStorage.setItem('curator_groq_key', groqKey.trim());
}

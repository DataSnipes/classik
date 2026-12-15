export type CustomMediaType = 'image' | 'gif' | 'video';

export interface StoredCustomMedia {
  id: string;
  name: string;
  mediaType: CustomMediaType;
  mimeType: string;
  blob: Blob;
  createdAt: number;
}

export interface CustomMediaItem {
  id: string;
  name: string;
  mediaType: CustomMediaType;
  mimeType: string;
  objectUrl: string;
  createdAt: number;
}

const DB_NAME = 'smartboard_custom_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'media_backgrounds';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'));
  });
}

export function detectMediaType(file: File): CustomMediaType | null {
  const mime = file.type.toLowerCase();
  const lowerName = file.name.toLowerCase();

  if (mime.startsWith('video/') || /\.(mp4|webm|mov|m4v|ogg)$/i.test(lowerName)) {
    return 'video';
  }
  if (mime === 'image/gif' || lowerName.endsWith('.gif')) {
    return 'gif';
  }
  if (
    mime.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|avif|svg)$/i.test(lowerName)
  ) {
    return 'image';
  }
  return null;
}

export async function loadAllCustomMedia(): Promise<CustomMediaItem[]> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const records = (req.result as StoredCustomMedia[]) || [];
        records.sort((a, b) => b.createdAt - a.createdAt);
        const items: CustomMediaItem[] = records.map((rec) => ({
          id: rec.id,
          name: rec.name,
          mediaType: rec.mediaType,
          mimeType: rec.mimeType,
          objectUrl: URL.createObjectURL(rec.blob),
          createdAt: rec.createdAt,
        }));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    return [];
  }
}

export async function saveCustomMediaFiles(
  files: FileList | File[]
): Promise<CustomMediaItem[]> {
  const fileArray = Array.from(files);
  const validEntries: StoredCustomMedia[] = [];

  for (let i = 0; i < fileArray.length; i++) {
    const file = fileArray[i];
    const mediaType = detectMediaType(file);
    if (!mediaType) continue;

    validEntries.push({
      id: `media-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name.replace(/\.[^.]+$/, '') || 'Custom Background',
      mediaType,
      mimeType: file.type || (mediaType === 'video' ? 'video/mp4' : 'image/jpeg'),
      blob: file,
      createdAt: Date.now() + i,
    });
  }

  if (validEntries.length === 0) return [];

  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    for (const entry of validEntries) {
      store.put(entry);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });

  return validEntries.map((rec) => ({
    id: rec.id,
    name: rec.name,
    mediaType: rec.mediaType,
    mimeType: rec.mimeType,
    objectUrl: URL.createObjectURL(rec.blob),
    createdAt: rec.createdAt,
  }));
}

export async function deleteCustomMedia(id: string): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore delete errors if storage unavailable
  }
}

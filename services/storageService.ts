
import { ImageJob } from '../types';

const DB_NAME = 'ListStageDB';
const STORE_NAME = 'jobs';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

const openDB = (): Promise<IDBDatabase> => {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onerror = (event) => {
      console.error("IndexedDB error:", (event.target as IDBOpenDBRequest).error);
      reject((event.target as IDBOpenDBRequest).error);
    };
  });

  return dbPromise;
};

export const saveJob = async (job: ImageJob): Promise<void> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(job);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Failed to save job to storage", error);
  }
};

export const deleteJobFromStorage = async (id: string): Promise<void> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Failed to delete job from storage", error);
  }
};

export const getAllJobs = async (): Promise<ImageJob[]> => {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const jobs = request.result as ImageJob[];
        // Sort by createdAt descending (newest first)
        jobs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        resolve(jobs);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Failed to load jobs from storage", error);
    return [];
  }
};

export const checkStorageQuota = async (): Promise<{ usage: number, quota: number, isFull: boolean }> => {
    if (navigator.storage && navigator.storage.estimate) {
        try {
            const estimate = await navigator.storage.estimate();
            const usage = estimate.usage || 0;
            const quota = estimate.quota || 0;
            
            // Limit to 2GB hard limit for this app logic, or browser quota, whichever is smaller
            const APP_LIMIT = 2 * 1024 * 1024 * 1024; 
            
            return {
                usage,
                quota,
                isFull: usage >= APP_LIMIT || usage >= quota
            };
        } catch (e) {
            console.warn("Storage estimate failed", e);
        }
    }
    return { usage: 0, quota: 0, isFull: false };
};

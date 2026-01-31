/**
 * IndexedDB storage adapter.
 */

import type { StorageAdapter } from '../core/types.js';

/**
 * Options for creating an IndexedDB adapter.
 */
export interface IndexedDBAdapterOptions {
  /**
   * The name of the IndexedDB database.
   * @default 'sherpa'
   */
  dbName?: string;

  /**
   * The name of the object store within the database.
   * @default 'state'
   */
  storeName?: string;

  /**
   * The version of the database schema.
   * Increment this when changing the store structure.
   * @default 1
   */
  version?: number;
}

/**
 * Creates an IndexedDB storage adapter.
 *
 * @remarks
 * This adapter uses the browser's IndexedDB API for storage, which offers
 * several advantages over localStorage:
 * - No practical storage limit (localStorage is typically 5-10MB)
 * - Better performance for large datasets
 * - Supports structured data natively
 * - Asynchronous by design
 *
 * The adapter automatically creates the database and object store if they
 * don't exist.
 *
 * @param options - Configuration options for the adapter
 * @returns A new StorageAdapter instance backed by IndexedDB
 *
 * @example
 * ```typescript
 * import { Sherpa, createIndexedDBAdapter } from 'sherpa';
 *
 * const sherpa = new Sherpa({
 *   storage: createIndexedDBAdapter({
 *     dbName: 'my-app',
 *     storeName: 'tours',
 *   }),
 * });
 * ```
 */
export function createIndexedDBAdapter(
  options: IndexedDBAdapterOptions = {}
): StorageAdapter {
  const { dbName = 'sherpa', storeName = 'state', version = 1 } = options;

  let dbPromise: Promise<IDBDatabase> | null = null;

  function openDatabase(): Promise<IDBDatabase> {
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, version);

      request.onerror = () => {
        reject(new Error(`Failed to open IndexedDB: ${request.error?.message}`));
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains(storeName)) {
          db.createObjectStore(storeName);
        }
      };
    });

    return dbPromise;
  }

  async function withStore<T>(
    mode: IDBTransactionMode,
    callback: (store: IDBObjectStore) => IDBRequest<T>
  ): Promise<T> {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(storeName, mode);
      const store = transaction.objectStore(storeName);
      const request = callback(store);

      request.onerror = () => {
        reject(new Error(`IndexedDB operation failed: ${request.error?.message}`));
      };

      request.onsuccess = () => {
        resolve(request.result);
      };
    });
  }

  return {
    async get(key) {
      const result = await withStore<string | undefined>('readonly', (store) => store.get(key));
      return result ?? null;
    },

    async set(key, value) {
      await withStore('readwrite', (store) => store.put(value, key));
    },

    async remove(key) {
      await withStore('readwrite', (store) => store.delete(key));
    },
  };
}

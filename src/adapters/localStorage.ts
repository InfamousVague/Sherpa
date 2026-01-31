/**
 * Browser localStorage adapter.
 *
 * @remarks
 * Only use in browser environments where localStorage is available.
 */

import type { StorageAdapter } from '../core/types.js';

/**
 * Creates a localStorage adapter.
 *
 * @returns A StorageAdapter instance
 * @throws If localStorage is not available
 */
export function createLocalStorageAdapter(): StorageAdapter {
  if (typeof localStorage === 'undefined') {
    throw new Error('localStorage is not available in this environment');
  }

  return {
    async get(key: string): Promise<string | null> {
      return localStorage.getItem(key);
    },

    async set(key: string, value: string): Promise<void> {
      localStorage.setItem(key, value);
    },

    async remove(key: string): Promise<void> {
      localStorage.removeItem(key);
    },
  };
}

/**
 * Singleton localStorage adapter instance.
 * Use this for convenience when you don't need custom configuration.
 */
export const localStorageAdapter: StorageAdapter = {
  async get(key: string): Promise<string | null> {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  },

  async set(key: string, value: string): Promise<void> {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, value);
  },

  async remove(key: string): Promise<void> {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(key);
  },
};

/**
 * In-memory storage adapter.
 *
 * Useful for testing or when persistence isn't needed.
 */

import type { StorageAdapter } from '../core/types.js';

/**
 * Creates an in-memory storage adapter.
 *
 * @param initialData - Optional initial data
 * @returns A StorageAdapter instance
 */
export function createMemoryAdapter(
  initialData?: Record<string, string>
): StorageAdapter {
  const store = new Map<string, string>(
    initialData ? Object.entries(initialData) : undefined
  );

  return {
    async get(key: string): Promise<string | null> {
      return store.get(key) ?? null;
    },

    async set(key: string, value: string): Promise<void> {
      store.set(key, value);
    },

    async remove(key: string): Promise<void> {
      store.delete(key);
    },
  };
}

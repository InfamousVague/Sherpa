/**
 * React Native AsyncStorage adapter.
 */

import type { StorageAdapter } from '../core/types.js';

/**
 * Interface matching React Native's AsyncStorage API.
 * This allows the adapter to work without directly depending on the package.
 */
export interface AsyncStorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

/**
 * Creates a storage adapter for React Native's AsyncStorage.
 *
 * @remarks
 * This adapter wraps React Native's AsyncStorage API for use with Sherpa.
 * You must install `@react-native-async-storage/async-storage` separately
 * in your React Native project.
 *
 * @param asyncStorage - The AsyncStorage instance from React Native
 * @returns A StorageAdapter that persists data using AsyncStorage
 *
 * @example
 * ```typescript
 * import AsyncStorage from '@react-native-async-storage/async-storage';
 * import { Sherpa, createAsyncStorageAdapter } from 'sherpa';
 *
 * const sherpa = new Sherpa({
 *   storage: createAsyncStorageAdapter(AsyncStorage),
 * });
 * ```
 */
export function createAsyncStorageAdapter(
  asyncStorage: AsyncStorageLike
): StorageAdapter {
  return {
    get(key) {
      return asyncStorage.getItem(key);
    },

    set(key, value) {
      return asyncStorage.setItem(key, value);
    },

    remove(key) {
      return asyncStorage.removeItem(key);
    },
  };
}

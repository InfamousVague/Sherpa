/**
 * Namespaced storage adapter wrapper.
 */

import type { StorageAdapter } from '../core/types.js';

/**
 * Options for creating a namespaced adapter.
 */
export interface NamespacedAdapterOptions {
  /**
   * The underlying storage adapter to wrap.
   */
  adapter: StorageAdapter;

  /**
   * The namespace prefix to add to all keys.
   * A separator will be added automatically.
   */
  namespace: string;

  /**
   * The separator between namespace and key.
   * @default ':'
   */
  separator?: string;
}

/**
 * Creates a namespaced storage adapter wrapper.
 *
 * @remarks
 * This adapter wraps another storage adapter and prefixes all keys with a
 * namespace. This is useful for:
 * - Multi-user applications (namespace by user ID)
 * - Multi-tenant systems (namespace by tenant)
 * - Multiple saves or profiles
 * - Isolating test data from production data
 *
 * The namespace is prepended to every key, ensuring complete isolation
 * between different namespaces even when using the same underlying storage.
 *
 * @param options - Configuration options including the base adapter and namespace
 * @returns A new StorageAdapter that namespaces all operations
 *
 * @example
 * ```typescript
 * import { Sherpa, localStorageAdapter, createNamespacedAdapter } from 'sherpa';
 *
 * // Create a user-specific tour store
 * const userId = 'user-123';
 * const sherpa = new Sherpa({
 *   storage: createNamespacedAdapter({
 *     adapter: localStorageAdapter,
 *     namespace: userId,
 *   }),
 * });
 * // Keys will be stored as 'user-123:sherpa-state', etc.
 * ```
 *
 * @example
 * ```typescript
 * // Multiple profiles
 * function createProfileStorage(profileName: string) {
 *   return createNamespacedAdapter({
 *     adapter: localStorageAdapter,
 *     namespace: `profile:${profileName}`,
 *     separator: '/',
 *   });
 * }
 *
 * const profile1Sherpa = new Sherpa({ storage: createProfileStorage('slot1') });
 * const profile2Sherpa = new Sherpa({ storage: createProfileStorage('slot2') });
 * ```
 */
export function createNamespacedAdapter(
  options: NamespacedAdapterOptions
): StorageAdapter {
  const { adapter, namespace, separator = ':' } = options;

  function getKey(key: string): string {
    return `${namespace}${separator}${key}`;
  }

  return {
    get(key) {
      return adapter.get(getKey(key));
    },

    set(key, value) {
      return adapter.set(getKey(key), value);
    },

    remove(key) {
      return adapter.remove(getKey(key));
    },
  };
}

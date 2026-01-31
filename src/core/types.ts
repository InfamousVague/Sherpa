/**
 * Core type definitions for Sherpa.
 */

/**
 * Interface for storage adapters used by Sherpa.
 *
 * @remarks
 * Implement this interface to create custom storage backends.
 * All methods return Promises to support both synchronous and
 * asynchronous storage mechanisms.
 */
export interface StorageAdapter {
  /**
   * Retrieves a value from storage.
   * @param key - The key to look up
   * @returns The stored value, or null if not found
   */
  get(key: string): Promise<string | null>;

  /**
   * Stores a value in storage.
   * @param key - The key to store under
   * @param value - The value to store
   */
  set(key: string, value: string): Promise<void>;

  /**
   * Removes a value from storage.
   * @param key - The key to remove
   */
  remove(key: string): Promise<void>;
}

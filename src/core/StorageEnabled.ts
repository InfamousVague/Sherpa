/**
 * Base class for storage-enabled functionality.
 */

import type { StorageAdapter } from './types.js';
import { createInitialState, isSherpaState, type SherpaState } from './state/types.js';

/**
 * Options for StorageEnabled.
 */
export interface StorageEnabledOptions {
  /** Storage adapter for persistence */
  storage: StorageAdapter;

  /** Storage key (default: 'sherpa') */
  storageKey?: string;
}

/**
 * Base class providing storage functionality.
 */
export class StorageEnabled {
  protected storage: StorageAdapter;
  protected storageKey: string;
  protected data: SherpaState;

  /** Promise that resolves when initial load is complete */
  public readonly ready: Promise<void>;

  constructor(options: StorageEnabledOptions) {
    this.storage = options.storage;
    this.storageKey = options.storageKey ?? 'sherpa';
    this.data = createInitialState();

    this.ready = this.load();
  }

  /**
   * Loads state from storage.
   */
  protected async load(): Promise<void> {
    try {
      const stored = await this.storage.get(this.storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (isSherpaState(parsed)) {
          this.data = parsed;
        }
      }
    } catch {
      // Use initial state on error
      this.data = createInitialState();
    }
  }

  /**
   * Saves state to storage.
   */
  protected async save(): Promise<void> {
    const json = JSON.stringify(this.data);
    await this.storage.set(this.storageKey, json);
  }

  /**
   * Clears all stored state.
   */
  protected async clear(): Promise<void> {
    await this.storage.remove(this.storageKey);
    this.data = createInitialState();
  }
}

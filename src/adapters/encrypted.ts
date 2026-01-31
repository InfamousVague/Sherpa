/**
 * Encrypted storage adapter wrapper.
 */

import type { StorageAdapter } from '../core/types.js';

/**
 * Interface for encryption providers.
 *
 * @remarks
 * Implement this interface to provide custom encryption logic.
 * The library doesn't include a built-in implementation to avoid
 * bundling crypto dependencies - you can use any encryption library
 * that suits your needs.
 */
export interface EncryptionProvider {
  /**
   * Encrypts a plaintext string.
   * @param plaintext - The string to encrypt
   * @returns The encrypted string (typically base64 encoded)
   */
  encrypt(plaintext: string): Promise<string> | string;

  /**
   * Decrypts an encrypted string.
   * @param ciphertext - The encrypted string to decrypt
   * @returns The original plaintext string
   */
  decrypt(ciphertext: string): Promise<string> | string;
}

/**
 * Options for creating an encrypted adapter.
 */
export interface EncryptedAdapterOptions {
  /**
   * The underlying storage adapter to wrap.
   */
  adapter: StorageAdapter;

  /**
   * The encryption provider to use for encrypting/decrypting values.
   */
  encryption: EncryptionProvider;

  /**
   * Whether to encrypt keys as well as values.
   * Note: Encrypted keys will be base64-encoded and may be longer.
   * @default false
   */
  encryptKeys?: boolean;
}

/**
 * Creates an encrypted storage adapter wrapper.
 *
 * @remarks
 * This adapter encrypts all values before storing and decrypts them when
 * retrieving. This is useful for:
 * - Protecting sensitive tour data
 * - Preventing tampering with stored progress
 * - Compliance with data protection requirements
 * - Storing data in untrusted environments
 *
 * The encryption provider interface allows you to use any encryption
 * library (e.g., Web Crypto API, crypto-js, node:crypto).
 *
 * @param options - Configuration options including the encryption provider
 * @returns A new StorageAdapter that encrypts all stored data
 *
 * @example
 * ```typescript
 * import { Sherpa, localStorageAdapter, createEncryptedAdapter } from 'sherpa';
 *
 * // Simple XOR-based encryption (for demo - use real crypto in production!)
 * const simpleEncryption = {
 *   key: 'my-secret-key',
 *   encrypt(text: string) {
 *     return btoa(text.split('').map((c, i) =>
 *       String.fromCharCode(c.charCodeAt(0) ^ this.key.charCodeAt(i % this.key.length))
 *     ).join(''));
 *   },
 *   decrypt(encoded: string) {
 *     const text = atob(encoded);
 *     return text.split('').map((c, i) =>
 *       String.fromCharCode(c.charCodeAt(0) ^ this.key.charCodeAt(i % this.key.length))
 *     ).join('');
 *   },
 * };
 *
 * const sherpa = new Sherpa({
 *   storage: createEncryptedAdapter({
 *     adapter: localStorageAdapter,
 *     encryption: simpleEncryption,
 *   }),
 * });
 * ```
 *
 * @example
 * ```typescript
 * // Using Web Crypto API (browser)
 * async function createWebCryptoProvider(password: string) {
 *   const encoder = new TextEncoder();
 *   const keyMaterial = await crypto.subtle.importKey(
 *     'raw',
 *     encoder.encode(password),
 *     'PBKDF2',
 *     false,
 *     ['deriveKey']
 *   );
 *
 *   const key = await crypto.subtle.deriveKey(
 *     { name: 'PBKDF2', salt: encoder.encode('sherpa'), iterations: 100000, hash: 'SHA-256' },
 *     keyMaterial,
 *     { name: 'AES-GCM', length: 256 },
 *     false,
 *     ['encrypt', 'decrypt']
 *   );
 *
 *   return {
 *     async encrypt(plaintext: string) {
 *       const iv = crypto.getRandomValues(new Uint8Array(12));
 *       const encrypted = await crypto.subtle.encrypt(
 *         { name: 'AES-GCM', iv },
 *         key,
 *         encoder.encode(plaintext)
 *       );
 *       const combined = new Uint8Array(iv.length + encrypted.byteLength);
 *       combined.set(iv);
 *       combined.set(new Uint8Array(encrypted), iv.length);
 *       return btoa(String.fromCharCode(...combined));
 *     },
 *     async decrypt(ciphertext: string) {
 *       const combined = Uint8Array.from(atob(ciphertext), c => c.charCodeAt(0));
 *       const iv = combined.slice(0, 12);
 *       const encrypted = combined.slice(12);
 *       const decrypted = await crypto.subtle.decrypt(
 *         { name: 'AES-GCM', iv },
 *         key,
 *         encrypted
 *       );
 *       return new TextDecoder().decode(decrypted);
 *     },
 *   };
 * }
 * ```
 */
export function createEncryptedAdapter(
  options: EncryptedAdapterOptions
): StorageAdapter {
  const { adapter, encryption, encryptKeys = false } = options;

  async function processKey(key: string): Promise<string> {
    if (!encryptKeys) return key;
    const encrypted = await encryption.encrypt(key);
    return encrypted.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  return {
    async get(key) {
      const storageKey = await processKey(key);
      const encrypted = await adapter.get(storageKey);

      if (encrypted === null) {
        return null;
      }

      try {
        const decrypted = await encryption.decrypt(encrypted);
        return decrypted;
      } catch {
        return null;
      }
    },

    async set(key, value) {
      const storageKey = await processKey(key);
      const encrypted = await encryption.encrypt(value);
      await adapter.set(storageKey, encrypted);
    },

    async remove(key) {
      const storageKey = await processKey(key);
      await adapter.remove(storageKey);
    },
  };
}

/**
 * Creates a simple Base64 obfuscation provider.
 *
 * @remarks
 * **WARNING: This is NOT encryption!** Base64 is just encoding and provides
 * no security. This is only useful for:
 * - Preventing casual inspection of data
 * - Making data less human-readable
 * - Testing the encrypted adapter interface
 *
 * For actual security, use a proper encryption library.
 *
 * @returns An EncryptionProvider that base64 encodes/decodes values
 *
 * @example
 * ```typescript
 * // For testing or basic obfuscation only
 * const sherpa = new Sherpa({
 *   storage: createEncryptedAdapter({
 *     adapter: localStorageAdapter,
 *     encryption: createBase64Provider(),
 *   }),
 * });
 * ```
 */
export function createBase64Provider(): EncryptionProvider {
  return {
    encrypt(plaintext) {
      if (typeof btoa === 'function') {
        return btoa(unescape(encodeURIComponent(plaintext)));
      }
      return Buffer.from(plaintext, 'utf-8').toString('base64');
    },

    decrypt(ciphertext) {
      if (typeof atob === 'function') {
        return decodeURIComponent(escape(atob(ciphertext)));
      }
      return Buffer.from(ciphertext, 'base64').toString('utf-8');
    },
  };
}

# Encrypted Adapter

Wrapper adapter that encrypts all stored values.

## Import

```typescript
import { createEncryptedAdapter, createBase64Provider } from 'sherpa';
```

## Usage

```typescript
import { Sherpa, localStorageAdapter, createEncryptedAdapter } from 'sherpa';

const sherpa = new Sherpa({
  storage: createEncryptedAdapter({
    adapter: localStorageAdapter,
    encryption: myEncryptionProvider,
  }),
});
```

## Options

```typescript
interface EncryptedAdapterOptions {
  adapter: StorageAdapter;          // Base adapter to wrap
  encryption: EncryptionProvider;   // Encryption implementation
  encryptKeys?: boolean;            // Also encrypt keys (default: false)
}
```

## Encryption Provider Interface

```typescript
interface EncryptionProvider {
  encrypt(plaintext: string): Promise<string> | string;
  decrypt(ciphertext: string): Promise<string> | string;
}
```

## Web Crypto API Example

```typescript
async function createWebCryptoProvider(password: string) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: encoder.encode('sherpa'),
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  return {
    async encrypt(plaintext: string) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        encoder.encode(plaintext)
      );
      const combined = new Uint8Array(iv.length + encrypted.byteLength);
      combined.set(iv);
      combined.set(new Uint8Array(encrypted), iv.length);
      return btoa(String.fromCharCode(...combined));
    },

    async decrypt(ciphertext: string) {
      const combined = Uint8Array.from(atob(ciphertext), (c) => c.charCodeAt(0));
      const iv = combined.slice(0, 12);
      const encrypted = combined.slice(12);
      const decrypted = await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        encrypted
      );
      return new TextDecoder().decode(decrypted);
    },
  };
}
```

## Base64 Provider (Testing Only)

For testing or basic obfuscation (NOT secure):

```typescript
import { createBase64Provider } from 'sherpa';

const sherpa = new Sherpa({
  storage: createEncryptedAdapter({
    adapter: localStorageAdapter,
    encryption: createBase64Provider(),
  }),
});
```

**Warning**: Base64 is encoding, not encryption. Use only for testing.

## Use Cases

- Protecting sensitive tour data
- Preventing tampering with progress
- Data protection compliance
- Storing data in untrusted environments

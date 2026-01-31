# localStorage Adapter

Browser localStorage adapter for persistent tour state.

## Import

```typescript
import { createLocalStorageAdapter, localStorageAdapter } from 'sherpa';
```

## Usage

### Factory Function

```typescript
import { Sherpa, createLocalStorageAdapter } from 'sherpa';

const sherpa = new Sherpa({
  storage: createLocalStorageAdapter(),
});
```

### Singleton Instance

For convenience when you don't need custom configuration:

```typescript
import { Sherpa, localStorageAdapter } from 'sherpa';

const sherpa = new Sherpa({
  storage: localStorageAdapter,
});
```

## Characteristics

| Property | Value |
|----------|-------|
| Persistence | Permanent (until cleared) |
| Async | Yes (Promise-based) |
| Environment | Browser only |
| Storage limit | ~5MB typical |

## Factory vs Singleton

| Method | Throws on missing localStorage | Use case |
|--------|-------------------------------|----------|
| `createLocalStorageAdapter()` | Yes | Strict browser-only |
| `localStorageAdapter` | No (silent no-op) | SSR-safe |

## Implementation

```typescript
// Factory function (throws if localStorage unavailable)
function createLocalStorageAdapter(): StorageAdapter {
  if (typeof localStorage === 'undefined') {
    throw new Error('localStorage is not available');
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

// Singleton (SSR-safe, silent no-op if unavailable)
const localStorageAdapter: StorageAdapter = {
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
```

## Storage Key

Sherpa uses `sherpa-state` as the storage key by default.

## Clearing State

```typescript
// Via Sherpa
await sherpa.reset();

// Directly via localStorage
localStorage.removeItem('sherpa-state');
```

## Use Cases

- **Web applications**: Persist completed tours across sessions
- **Progressive onboarding**: Remember user progress
- **Feature discovery**: Track which features users have seen

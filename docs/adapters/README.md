# Storage Adapters

Sherpa uses storage adapters to persist tour state across sessions. This allows the library to remember which tours have been completed and resume from where users left off.

## StorageAdapter Interface

All adapters implement this interface:

```typescript
interface StorageAdapter {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}
```

## Built-in Adapters

| Adapter | Environment | Persistence | Use Case |
|---------|-------------|-------------|----------|
| [Memory](memory.md) | Any | Session only | Testing, temporary tours |
| [localStorage](localstorage.md) | Browser | Persistent | Web applications |
| [IndexedDB](indexeddb.md) | Browser | Persistent | Large datasets |
| [AsyncStorage](asyncstorage.md) | React Native | Persistent | Mobile apps |
| [Redis](redis.md) | Server | Persistent | Server-side apps |

## Wrapper Adapters

| Adapter | Purpose |
|---------|---------|
| [Namespaced](namespaced.md) | Prefix keys for multi-user/tenant isolation |
| [Cached](cached.md) | Add in-memory caching layer |
| [Encrypted](encrypted.md) | Encrypt stored data |

## Usage

```typescript
import { Sherpa, createMemoryAdapter, createLocalStorageAdapter } from 'sherpa';

// Memory adapter (no persistence)
const sherpa = new Sherpa({
  storage: createMemoryAdapter(),
});

// localStorage adapter (persistent)
const sherpa = new Sherpa({
  storage: createLocalStorageAdapter(),
});
```

## Combining Adapters

Wrapper adapters can be combined for powerful configurations:

```typescript
import {
  Sherpa,
  createRedisAdapter,
  createCachedAdapter,
  createNamespacedAdapter,
} from 'sherpa';

// Redis with caching and namespacing
const sherpa = new Sherpa({
  storage: createNamespacedAdapter({
    namespace: userId,
    adapter: createCachedAdapter({
      ttl: 60000,
      adapter: createRedisAdapter({ client: redis }),
    }),
  }),
});
```

## State Stored

Sherpa stores the following state:

```typescript
interface SherpaState {
  activeTour: {
    tourId: string;
    stepId: string;
    stepIndex: number;
  } | null;
  completedTours: string[];
  completedSteps: string[];
}
```

## Initialization

Sherpa loads state asynchronously. Use the `ready` promise:

```typescript
const sherpa = new Sherpa({
  storage: createMemoryAdapter(),
});

// Wait for state to load
await sherpa.ready;

// Now safe to use
await sherpa.start('onboarding');
```

## Resetting State

Clear all persisted state:

```typescript
await sherpa.reset();
```

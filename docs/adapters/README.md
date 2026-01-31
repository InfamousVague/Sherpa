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

## Creating Custom Adapters

For other storage backends, create an adapter that implements `StorageAdapter`:

### AsyncStorage (React Native)

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { StorageAdapter } from 'sherpa';

function createAsyncStorageAdapter(): StorageAdapter {
  return {
    async get(key: string): Promise<string | null> {
      return AsyncStorage.getItem(key);
    },
    async set(key: string, value: string): Promise<void> {
      await AsyncStorage.setItem(key, value);
    },
    async remove(key: string): Promise<void> {
      await AsyncStorage.removeItem(key);
    },
  };
}

const sherpa = new Sherpa({
  storage: createAsyncStorageAdapter(),
});
```

### IndexedDB

```typescript
import type { StorageAdapter } from 'sherpa';

function createIndexedDBAdapter(dbName = 'sherpa'): StorageAdapter {
  let db: IDBDatabase | null = null;

  const getDB = async (): Promise<IDBDatabase> => {
    if (db) return db;

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(dbName, 1);
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        db = request.result;
        resolve(db);
      };
      request.onupgradeneeded = () => {
        request.result.createObjectStore('state');
      };
    });
  };

  return {
    async get(key: string): Promise<string | null> {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('state', 'readonly');
        const request = tx.objectStore('state').get(key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result ?? null);
      });
    },

    async set(key: string, value: string): Promise<void> {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('state', 'readwrite');
        const request = tx.objectStore('state').put(value, key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
      });
    },

    async remove(key: string): Promise<void> {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction('state', 'readwrite');
        const request = tx.objectStore('state').delete(key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
      });
    },
  };
}
```

### Server-side (Redis example)

```typescript
import type { StorageAdapter } from 'sherpa';
import Redis from 'ioredis';

function createRedisAdapter(redis: Redis): StorageAdapter {
  return {
    async get(key: string): Promise<string | null> {
      return redis.get(key);
    },
    async set(key: string, value: string): Promise<void> {
      await redis.set(key, value);
    },
    async remove(key: string): Promise<void> {
      await redis.del(key);
    },
  };
}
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

# Cached Adapter

Wrapper adapter that adds an in-memory cache layer for improved performance.

## Import

```typescript
import { createCachedAdapter, createManagedCachedAdapter } from 'sherpa';
```

## Usage

```typescript
import { Sherpa, createRedisAdapter, createCachedAdapter } from 'sherpa';

const sherpa = new Sherpa({
  storage: createCachedAdapter({
    adapter: createRedisAdapter({ client: redis }),
    ttl: 60000,    // Cache for 1 minute
    maxSize: 1000, // Max 1000 entries
  }),
});
```

## Options

```typescript
interface CachedAdapterOptions {
  adapter: StorageAdapter;  // Base adapter to wrap
  ttl?: number;             // Cache TTL in milliseconds
  maxSize?: number;         // Max cache entries (default: Infinity)
}
```

## Managed Cache

For cache control, use `createManagedCachedAdapter`:

```typescript
const cached = createManagedCachedAdapter({
  adapter: localStorageAdapter,
  ttl: 60000,
});

// Standard operations
await cached.set('key', 'value');
await cached.get('key');

// Cache management
cached.cacheSize();       // Current cache size
cached.invalidate('key'); // Invalidate specific key
cached.clearCache();      // Clear entire cache
```

## Cache Behavior

- **Write-through**: Writes go to both cache and storage
- **Read-through**: Reads check cache first, then storage
- **LRU eviction**: Oldest entries removed when maxSize exceeded
- **TTL expiration**: Stale entries re-fetched from storage

## Use Cases

- Reducing latency for frequently accessed data
- Decreasing load on slower backends (Redis, databases)
- Read-heavy applications
- Offline-capable applications

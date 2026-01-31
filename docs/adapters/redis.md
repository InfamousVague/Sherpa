# Redis Adapter

Server-side Redis adapter for distributed and high-performance storage.

## Import

```typescript
import { createRedisAdapter } from 'sherpa';
```

## Usage

### With ioredis

```typescript
import Redis from 'ioredis';
import { Sherpa, createRedisAdapter } from 'sherpa';

const redis = new Redis();

const sherpa = new Sherpa({
  storage: createRedisAdapter({
    client: redis,
    prefix: 'app:tours:',
    ttl: 86400, // 24 hours
  }),
});
```

### With node-redis

```typescript
import { createClient } from 'redis';
import { Sherpa, createRedisAdapter } from 'sherpa';

const client = createClient();
await client.connect();

const sherpa = new Sherpa({
  storage: createRedisAdapter({ client }),
});
```

## Options

```typescript
interface RedisAdapterOptions {
  client: RedisLike;    // Redis client instance
  prefix?: string;      // Key prefix (default: 'sherpa:')
  ttl?: number;         // TTL in seconds (optional)
}
```

## Redis Client Interface

The adapter works with any client implementing:

```typescript
interface RedisLike {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<unknown>;
  del(key: string): Promise<unknown>;
}
```

## Characteristics

| Property | Value |
|----------|-------|
| Persistence | Configurable (TTL) |
| Async | Yes |
| Environment | Server (Node.js) |

## Use Cases

- Server-side rendered applications
- Shared state across multiple server instances
- High-performance, low-latency requirements
- Distributed systems

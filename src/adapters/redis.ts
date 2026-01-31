/**
 * Redis storage adapter.
 */

import type { StorageAdapter } from '../core/types.js';

/**
 * Interface for Redis-like clients.
 *
 * @remarks
 * This interface is compatible with popular Redis clients like:
 * - ioredis
 * - redis (node-redis v4+)
 * - Any client that implements these basic methods
 */
export interface RedisLike {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<unknown>;
  del(key: string): Promise<unknown>;
}

/**
 * Options for creating a Redis adapter.
 */
export interface RedisAdapterOptions {
  /**
   * The Redis client instance.
   */
  client: RedisLike;

  /**
   * Optional prefix for all keys.
   * Useful for namespacing in shared Redis instances.
   * @default 'sherpa:'
   */
  prefix?: string;

  /**
   * Optional TTL (time-to-live) in seconds for stored values.
   * If not set, values persist indefinitely.
   */
  ttl?: number;
}

/**
 * Extended Redis interface for clients that support TTL.
 */
interface RedisWithTTL extends RedisLike {
  set(key: string, value: string, mode?: string, duration?: number): Promise<unknown>;
  setex?(key: string, seconds: number, value: string): Promise<unknown>;
}

/**
 * Creates a Redis storage adapter.
 *
 * @remarks
 * This adapter stores tour data in a Redis database, making it ideal for:
 * - Server-side applications
 * - Shared state across multiple server instances
 * - High-performance, low-latency storage
 * - Distributed systems
 *
 * The adapter is designed to work with any Redis client that implements
 * the basic get/set/del interface, including ioredis and node-redis.
 *
 * @param options - Configuration options including the Redis client
 * @returns A new StorageAdapter instance backed by Redis
 *
 * @example
 * ```typescript
 * import Redis from 'ioredis';
 * import { Sherpa, createRedisAdapter } from 'sherpa';
 *
 * const redis = new Redis();
 * const sherpa = new Sherpa({
 *   storage: createRedisAdapter({
 *     client: redis,
 *     prefix: 'app:tours:',
 *     ttl: 86400, // 24 hours
 *   }),
 * });
 * ```
 *
 * @example
 * ```typescript
 * // With node-redis v4+
 * import { createClient } from 'redis';
 * import { Sherpa, createRedisAdapter } from 'sherpa';
 *
 * const client = createClient();
 * await client.connect();
 *
 * const sherpa = new Sherpa({
 *   storage: createRedisAdapter({ client }),
 * });
 * ```
 */
export function createRedisAdapter(options: RedisAdapterOptions): StorageAdapter {
  const { client, prefix = 'sherpa:', ttl } = options;

  function getKey(key: string): string {
    return `${prefix}${key}`;
  }

  return {
    async get(key) {
      const result = await client.get(getKey(key));
      return result;
    },

    async set(key, value) {
      const fullKey = getKey(key);

      if (ttl) {
        const redisClient = client as RedisWithTTL;
        if (redisClient.setex) {
          await redisClient.setex(fullKey, ttl, value);
        } else {
          await redisClient.set(fullKey, value, 'EX', ttl);
        }
      } else {
        await client.set(fullKey, value);
      }
    },

    async remove(key) {
      await client.del(getKey(key));
    },
  };
}

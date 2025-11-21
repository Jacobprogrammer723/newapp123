import { createClient, RedisClientType } from "redis";
import { logger } from "@/infrastructure/logging";

export class CacheService {
  private redis: RedisClientType | null = null;
  private memoryCache: Map<string, { value: unknown; expires: number }> = new Map();

  constructor() {
    if (process.env.REDIS_URL) {
      try {
        this.redis = createClient({ url: process.env.REDIS_URL }) as RedisClientType;
        this.redis.connect().catch(() => {
          logger.warn("Redis connection failed, using memory cache");
          this.redis = null;
        });
      } catch (error) {
        logger.warn({ error }, "Redis initialization failed, using memory cache");
        this.redis = null;
      }
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (this.redis) {
      try {
        const value = await this.redis.get(key);
        if (value) {
          return JSON.parse(value) as T;
        }
      } catch (error) {
        logger.error({ error, key }, "Redis get failed, trying memory cache");
      }
    }

    // Fallback to memory cache
    const cached = this.memoryCache.get(key);
    if (cached && cached.expires > Date.now()) {
      return cached.value as T;
    }

    if (cached) {
      this.memoryCache.delete(key);
    }

    return null;
  }

  async set(key: string, value: unknown, ttlSeconds = 3600): Promise<void> {
    const expires = Date.now() + ttlSeconds * 1000;

    if (this.redis) {
      try {
        await this.redis.setEx(key, ttlSeconds, JSON.stringify(value));
        return;
      } catch (error) {
        logger.error({ error, key }, "Redis set failed, using memory cache");
      }
    }

    // Fallback to memory cache
    this.memoryCache.set(key, { value, expires });

    // Clean up expired entries periodically
    if (this.memoryCache.size > 1000) {
      this.cleanupMemoryCache();
    }
  }

  async delete(key: string): Promise<void> {
    if (this.redis) {
      try {
        await this.redis.del(key);
      } catch (error) {
        logger.error({ error, key }, "Redis delete failed");
      }
    }

    this.memoryCache.delete(key);
  }

  async invalidatePattern(pattern: string): Promise<void> {
    if (this.redis) {
      try {
        const keys = await this.redis.keys(pattern);
        if (keys.length > 0) {
          await this.redis.del(keys);
        }
      } catch (error) {
        logger.error({ error, pattern }, "Redis pattern invalidation failed");
      }
    }

    // Memory cache doesn't support pattern matching well
    // Just clear everything if pattern is too broad
    if (pattern === "*") {
      this.memoryCache.clear();
    }
  }

  private cleanupMemoryCache(): void {
    const now = Date.now();
    for (const [key, cached] of this.memoryCache.entries()) {
      if (cached.expires <= now) {
        this.memoryCache.delete(key);
      }
    }
  }
}

export const cacheService = new CacheService();



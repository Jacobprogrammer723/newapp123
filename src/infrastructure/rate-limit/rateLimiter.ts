import Redis from "ioredis";
import { RateLimitError } from "../errors";

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

class RateLimiter {
  private redis: Redis | null = null;
  private memoryStore: Map<string, { count: number; resetAt: number }> = new Map();

  constructor() {
    if (process.env.REDIS_URL) {
      try {
        this.redis = new Redis(process.env.REDIS_URL);
        this.redis.on("error", () => {
          // Fallback to memory store if Redis fails
          this.redis = null;
        });
      } catch (error) {
        // Fallback to memory store
        this.redis = null;
      }
    }
  }

  async limit(
    key: string,
    config: RateLimitConfig
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const resetAt = new Date(now + config.windowMs);

    if (this.redis) {
      return this.redisLimit(key, config, resetAt);
    }

    return this.memoryLimit(key, config, now, windowStart, resetAt);
  }

  private async redisLimit(
    key: string,
    config: RateLimitConfig,
    resetAt: Date
  ): Promise<RateLimitResult> {
    if (!this.redis) throw new Error("Redis not initialized");

    const windowKey = `rate_limit:${key}`;
    const now = Date.now();
    const windowStart = now - config.windowMs;

    try {
      // Use sorted set for sliding window
      const multi = this.redis.multi();
      
      // Remove old entries
      multi.zremrangebyscore(windowKey, 0, windowStart);
      // Count current entries
      multi.zcard(windowKey);
      // Add new entry
      multi.zadd(windowKey, now, `${now}-${Math.random()}`);
      // Set expiry
      multi.expire(windowKey, Math.ceil(config.windowMs / 1000));

      const results = await multi.exec();
      const count = (results?.[1]?.[1] as number) || 0;
      const remaining = Math.max(0, config.maxRequests - count - 1);

      return {
        allowed: count < config.maxRequests,
        remaining,
        resetAt,
      };
    } catch (error) {
      // Fallback to memory store on Redis error
      return this.memoryLimit(key, config, now, windowStart, resetAt);
    }
  }

  private memoryLimit(
    key: string,
    config: RateLimitConfig,
    now: number,
    windowStart: number,
    resetAt: Date
  ): RateLimitResult {
    const stored = this.memoryStore.get(key);

    if (!stored || stored.resetAt < now) {
      this.memoryStore.set(key, {
        count: 1,
        resetAt: now + config.windowMs,
      });
      return {
        allowed: true,
        remaining: config.maxRequests - 1,
        resetAt,
      };
    }

    if (stored.count >= config.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: new Date(stored.resetAt),
      };
    }

    stored.count += 1;
    return {
      allowed: true,
      remaining: config.maxRequests - stored.count,
      resetAt,
    };
  }
}

export const rateLimiter = new RateLimiter();

export async function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<void> {
  const result = await rateLimiter.limit(identifier, config);
  if (!result.allowed) {
    throw new RateLimitError(
      `Rate limit exceeded. Try again after ${result.resetAt.toISOString()}`
    );
  }
}


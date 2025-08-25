import type { Request, Response, NextFunction } from 'express';
import type { RateLimitConfig } from '../types.js';

/**
 * Very simple in-memory sliding window rate limiter keyed by playerId+gameId or IP.
 * Not for production use across multiple instances.
 */
export function makeRateLimiter(config: RateLimitConfig) {
  const hits: Map<string, number[]> = new Map();

  function keyFrom(req: Request): string {
    const playerId = (req.body?.playerId ?? req.query?.playerId) as string | undefined;
    const gameId = (req.body?.gameId ?? req.query?.gameId) as string | undefined;
    if (playerId && gameId) return `pid:${playerId}:gid:${gameId}`;
    return `ip:${req.ip}`;
  }

  return function rateLimiter(req: Request, res: Response, next: NextFunction) {
    const key = keyFrom(req);
    const now = Date.now();
    const windowStart = now - config.windowMs;
    const arr = hits.get(key) ?? [];
    const recent = arr.filter(ts => ts > windowStart);
    recent.push(now);
    hits.set(key, recent);
    if (recent.length > config.max) {
      res.status(429).json({ error: 'Too many requests. Please slow down.' });
      return;
    }
    next();
  };
}

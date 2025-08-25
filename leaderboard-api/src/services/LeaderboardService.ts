import { InMemoryStore } from '../store/InMemoryStore.js';
import { ScoreSubmission, ScoreEntry } from '../types.js';
import crypto from 'node:crypto';

export class LeaderboardService {
  constructor(private store: InMemoryStore, private secret: string, private clock: () => number = () => Date.now()) {}

  validateSignature(sub: ScoreSubmission, maxSkewMs = 5 * 60 * 1000): boolean {
    // Basic replay/tamper protection with shared secret HMAC. Demo only.
    if (!sub.signature) return false;
    if (Math.abs(this.clock() - sub.timestamp) > maxSkewMs) return false;
    const payload = `${sub.playerId}:${sub.score}:${sub.timestamp}`;
    const expected = crypto.createHmac('sha256', this.secret).update(payload).digest('hex');
    return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(sub.signature, 'hex'));
  }

  submit(sub: ScoreSubmission): ScoreEntry {
    if (!Number.isFinite(sub.score) || sub.score < 0) {
      throw new Error('Invalid score');
    }
    const verified = this.validateSignature(sub);
    const entry: ScoreEntry = {
      gameId: sub.gameId,
      playerId: sub.playerId,
      score: Math.floor(sub.score), // normalize to integer
      submittedAt: this.clock(),
      verified,
    };
    this.store.submit(entry);
    return entry;
  }

  top(gameId: string, limit = 10): ScoreEntry[] {
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    return this.store.top(gameId, safeLimit);
  }
}

import { ScoreEntry, GameId } from '../types.js';

/**
 * In-memory leaderboard storage.
 * Maintains a per-game sorted array (descending by score).
 * This is NOT persistent and NOT safe for multi-process. Demo only.
 */
export class InMemoryStore {
  private leaderboards: Map<GameId, ScoreEntry[]> = new Map();

  submit(entry: ScoreEntry): void {
    const list = this.leaderboards.get(entry.gameId) ?? [];
    // Insert while keeping list sorted desc by score, then by submittedAt asc
    let idx = list.findIndex(e => entry.score > e.score || (entry.score === e.score && entry.submittedAt < e.submittedAt));
    if (idx === -1) idx = list.length;
    list.splice(idx, 0, entry);
    this.leaderboards.set(entry.gameId, list);
  }

  top(gameId: GameId, limit: number): ScoreEntry[] {
    const list = this.leaderboards.get(gameId) ?? [];
    return list.slice(0, limit);
  }

  clear(): void {
    this.leaderboards.clear();
  }
}

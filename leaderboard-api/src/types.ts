export type GameId = string;
export type PlayerId = string;

export interface ScoreSubmission {
  gameId: GameId;
  playerId: PlayerId;
  score: number;
  timestamp: number; // epoch ms when the client computed signature
  signature?: string; // HMAC signature (hex) of `${playerId}:${score}:${timestamp}` with GAME_SECRET
}

export interface ScoreEntry {
  gameId: GameId;
  playerId: PlayerId;
  score: number;
  submittedAt: number; // server-side epoch ms
  verified: boolean; // whether signature validated
}

export interface LeaderboardQuery {
  gameId: GameId;
  limit?: number;
}

export interface RateLimitConfig {
  windowMs: number;
  max: number;
}

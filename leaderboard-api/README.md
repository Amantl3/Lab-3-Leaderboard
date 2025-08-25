# Leaderboard API (TypeScript + Express)

## Quickstart
```bash
pnpm i      # or npm install / yarn
cp .env.example .env
pnpm dev    # start dev server with autoreload
```

## Endpoints

### Submit a score
`POST /api/scores`

Body (JSON):
```json
{
  "gameId": "tetris",
  "playerId": "alice",
  "score": 12345,
  "timestamp": 1732567890000,
  "signature": "hex-hmac"
}
```
- `signature` is HMAC-SHA256 of `${playerId}:${score}:${timestamp}` using `GAME_SECRET`.
- Server rejects if timestamp skew > 5 minutes.

### Get top scores for a game
`GET /api/leaderboard/:gameId?limit=10`

Example: `/api/leaderboard/tetris?limit=5`

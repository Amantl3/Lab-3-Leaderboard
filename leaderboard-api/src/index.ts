import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import { InMemoryStore } from './store/InMemoryStore.js';
import { LeaderboardService } from './services/LeaderboardService.js';
import { createRoutes } from './routes.js';
import { makeRateLimiter } from './middleware/rateLimit.js';

const app = express();

app.use(helmet());
app.use(express.json());

const secret = process.env.GAME_SECRET ?? 'change-me';
const store = new InMemoryStore();
const svc = new LeaderboardService(store, secret);

// Basic rate limiting
const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
const max = Number(process.env.RATE_LIMIT_MAX ?? 20);
app.use(makeRateLimiter({ windowMs, max }));

app.use('/api', createRoutes(svc));

// Health
app.get('/health', (_req, res) => res.json({ ok: true }));

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Leaderboard API listening on http://localhost:${port}`);
});

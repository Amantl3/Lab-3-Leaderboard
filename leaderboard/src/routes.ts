import { Router } from 'express';
import { LeaderboardService } from './services/BoardService.js';
import { validateSubmission } from './middleware/validateScore.js';

export function createRoutes(svc: LeaderboardService) {
  const router = Router();

  // For submitting the score
  router.post('/scores', validateSubmission, (req, res) => {
    try {
      const entry = svc.submit(req.body);
      res.status(201).json({ data: entry });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // For getting the leaderboard
  router.get('/leaderboard/:gameId', (req, res) => {
    const { gameId } = req.params;
    const limitRaw = req.query.limit as string | undefined;
    const limit = limitRaw ? Number(limitRaw) : 10;
    const data = svc.top(gameId, Number.isFinite(limit) ? limit : 10);
    res.json({ data });
  });

  return router;
}

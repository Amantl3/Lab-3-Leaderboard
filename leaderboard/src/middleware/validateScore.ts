import type { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export const submissionSchema = z.object({
  gameId: z.string().min(1),
  playerId: z.string().min(1),
  score: z.number().int().nonnegative(),
  timestamp: z.number().int(),
  signature: z.string().optional(),
});

export function validateSubmission(req: Request, res: Response, next: NextFunction) {
  const result = submissionSchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: 'Invalid payload', details: result.error.flatten() });
    return;
  }
  next();
}

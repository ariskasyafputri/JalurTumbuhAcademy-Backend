import { NextFunction, Request, Response } from 'express';

interface Options {
  windowMs: number;
  max: number;
  message?: string;
}

/** Rate limit sederhana (in-memory) per IP, cukup untuk form pendaftaran publik. */
export function rateLimit({ windowMs, max, message }: Options) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  setInterval(() => {
    const now = Date.now();
    for (const [key, v] of hits) if (v.resetAt <= now) hits.delete(key);
  }, windowMs).unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    const cur = hits.get(key);
    if (!cur || cur.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    cur.count += 1;
    if (cur.count > max) {
      return res.status(429).json({ message: message ?? 'Terlalu banyak permintaan, coba lagi nanti' });
    }
    next();
  };
}

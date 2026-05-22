import { Router } from 'express';
import { query } from '../database/connection';
import { logger } from '../utils/logger';

export const healthRouter = Router();

healthRouter.get('/live', (req, res) => {
  res.status(200).json({ status: 'alive' });
});

healthRouter.get('/ready', async (req, res) => {
  try {
    await query('SELECT NOW()');
    res.status(200).json({
      status: 'ready',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    logger.error('Health check failed', error);
    res.status(503).json({
      status: 'unavailable',
      error: 'Database connection failed',
    });
  }
});

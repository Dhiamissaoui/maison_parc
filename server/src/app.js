import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import equipmentRoutes from './routes/equipmentRoutes.js';
import statsRoutes from './routes/statsRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { databaseStatus } from './config/db.js';

export function createApp() {
  const app = express();
  app.disable('x-powered-by');

  const origins = (process.env.CLIENT_ORIGIN ?? '*')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: origins.includes('*') ? true : origins,
    })
  );
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: false }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  app.get('/api/health', (_req, res) => {
    res.json({
      data: {
        status: 'ok',
        database: databaseStatus(),
        uptime: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use('/api/equipments', equipmentRoutes);
  app.use('/api/stats', statsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

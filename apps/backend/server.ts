import { startScheduler } from './src/services/schedulerService.js';
import { env } from './src/config/env.js';
import { initDatabase } from '@psychology-crm/db';

import express, { Request, Response } from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import http from 'http';
import { initSocket } from './src/socket.js';
import path from 'path';
import apiRouter from './src/routes/api.js';
import { errorHandler } from './src/middlewares/errorHandler.js';
import { initCronJobs } from './src/services/cronService.js';
import { logger } from './src/utils/logger.js';
import { registerBookingListeners } from './src/events/listeners/bookingListener.js';

const app = express();

const PORT = env.PORT;
app.set('trust proxy', 1);
app.use(helmet({ 
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://telegram.org"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "data:", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "blob:", "https:", "http:"],
      connectSrc: ["'self'", "https:", "wss:"],
      frameSrc: ["'self'", "https://www.youtube.com", "https://*.payform.ru", "https://telegram.org", "https://zoom.us"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: [],
    },
  }, 
  crossOriginEmbedderPolicy: false 
}));

app.use('/api/payment/webhook', express.raw({ type: '*/*' }));
app.use(express.json());
app.use(cookieParser());

// Ensure database is initialized before serving API routes
app.use(async (req, _res, next) => {
  try {
    await initDatabase();
    next();
  } catch (err) {
    next(err);
  }
});

// Main API routes
app.use('/api', apiRouter);

// Global error handler
app.use(errorHandler);

async function startServer() {
  if (env.NODE_ENV === 'production') {
    if (env.SERVE_STATIC !== 'false') {
      let distPath: string;
      const cwdBase = path.basename(process.cwd());
      if (cwdBase === 'backend') {
        distPath = path.resolve(process.cwd(), '../frontend/dist');
      } else {
        distPath = path.resolve(process.cwd(), 'apps/frontend/dist');
      }
      app.use(express.static(distPath, { maxAge: '1y', etag: true }));
      
      app.get('*', (req: Request, res: Response) => {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      logger.info('Static file serving is disabled via SERVE_STATIC=false. External reverse-proxy is expected.');
    }
  }

  const httpServer = http.createServer(app);
  initSocket(httpServer);

  httpServer.listen(Number(PORT), '0.0.0.0', () => {
    logger.info(`Server running on http://0.0.0.0:${PORT}`);
  });

  // Run DB initialization and background jobs
  initDatabase().then(() => {
    registerBookingListeners();
    initCronJobs();
    startScheduler();
  }).catch(err => {
    logger.error({ err }, 'Failed to initialize database');
  });
}

import { isMainThread } from 'worker_threads';
if (isMainThread) {
  startServer().catch(err => {
    logger.error({ err }, 'Failed to start server');
    process.exit(1);
  });
}

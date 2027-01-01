import cors from 'cors';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDatabase } from './server/config/db.ts';
import { env } from './server/config/env.ts';
import { errorHandler, notFoundHandler } from './server/middleware/errorHandler.ts';
import apiRouter from './server/routes/api.ts';
import { initializeStore } from './server/services/store.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();

  app.set('trust proxy', 1);

  // Scoped CORS for configured external origins (same-origin works automatically in dev & single-host deploy)
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || env.corsOrigins.length === 0 || env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not permitted by CORS policy'));
      },
      credentials: false,
      allowedHeaders: ['Content-Type', 'Authorization'],
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Basic security headers (avoiding X-Frame-Options so AI Studio preview iframe works)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  // Connect MongoDB Atlas (or gracefully enter Demo Mode) and initialize starter seed data
  await connectDatabase();
  await initializeStore();

  // REST API routes
  app.use('/api', apiRouter);
  app.use('/api/*', notFoundHandler);

  // Error handler for API routes
  app.use(errorHandler);

  const distPath = path.resolve(__dirname, 'dist');
  const isProduction = env.nodeEnv === 'production' && fs.existsSync(distPath);

  if (isProduction) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(env.port, '0.0.0.0', () => {
    console.log(`[SmartCart] Server listening on http://localhost:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('[SmartCart] Failed to start server:', err);
  process.exit(1);
});

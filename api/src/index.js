// -----------------------------------------------------------------------------
// API entry point - Express + Helmet + graceful shutdown
// -----------------------------------------------------------------------------
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { initPool, getPool, closePool } from './db.js';
import itemsRouter from './routes/items.js';

const PORT = Number(process.env.PORT ?? 3000);

const app = express();

// --- Security & parsing ------------------------------------------------------
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: true, credentials: false }));
app.use(express.json({ limit: '100kb' }));

// --- Routes ------------------------------------------------------------------
app.get('/health', async (_req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query('SELECT 1 AS ok');
    res.json({ status: 'ok', db: rows[0].ok === 1 ? 'up' : 'down' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', db: 'down', error: err.message });
  }
});

app.use('/api/items', itemsRouter);

// 404
app.use((_req, res) => res.status(404).json({ error: 'Not Found' }));

// Error handler centralizzato
app.use((err, _req, res, _next) => {
  console.error('[error]', err);
  const status = err.statusCode ?? 500;
  res.status(status).json({ error: err.expose ? err.message : 'Internal Server Error' });
});

// --- Bootstrap ---------------------------------------------------------------
async function main() {
  await initPool();
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[api] listening on :${PORT}`);
  });

  // Graceful shutdown
  const shutdown = async (signal) => {
    console.log(`[api] received ${signal}, shutting down`);
    server.close(async () => {
      await closePool();
      process.exit(0);
    });
    // Safety net
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});

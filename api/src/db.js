// -----------------------------------------------------------------------------
// Connessione MySQL con retry/backoff all'avvio (robustezza vs timing DB)
// -----------------------------------------------------------------------------
import mysql from 'mysql2/promise';

let pool;

const env = (key, fallback) => process.env[key] ?? fallback;

export async function initPool() {
  const config = {
    host: env('DB_HOST', 'db'),
    port: Number(env('DB_PORT', '3306')),
    user: env('DB_USER'),
    password: env('DB_PASSWORD'),
    database: env('DB_NAME'),
    waitForConnections: true,
    connectionLimit: Number(env('DB_POOL_SIZE', '10')),
    maxIdle: 10,
    idleTimeout: 60_000,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    // Prepared statements via pool.execute()
  };

  const maxRetries = Number(env('DB_CONNECT_RETRIES', '30'));
  const baseDelay  = Number(env('DB_CONNECT_DELAY_MS', '2000'));

  pool = mysql.createPool(config);

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();
      console.log(`[db] connected (tentativo ${attempt})`);
      return pool;
    } catch (err) {
      // Backoff esponenziale con cap a 10s
      const delay = Math.min(baseDelay * Math.pow(1.5, attempt - 1), 10_000);
      console.warn(`[db] tentativo ${attempt}/${maxRetries} fallito: ${err.code ?? err.message}. Retry in ${Math.round(delay)}ms`);
      if (attempt === maxRetries) throw err;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}

export function getPool() {
  if (!pool) throw new Error('DB pool non inizializzato');
  return pool;
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = undefined;
    console.log('[db] pool chiuso');
  }
}

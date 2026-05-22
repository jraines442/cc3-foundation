import { Pool, Client } from 'pg';
import { config } from '../config';
import { logger } from '../utils/logger';

let pool: Pool;

export const initializeDatabase = async (): Promise<Pool> => {
  pool = new Pool({
    connectionString: config.database.url || `postgresql://${config.database.user}:${config.database.password}@${config.database.host}:${config.database.port}/${config.database.name}`,
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  pool.on('error', (err) => {
    logger.error('Unexpected error on idle client', err);
  });

  try {
    // Test connection
    const result = await pool.query('SELECT NOW()');
    logger.info(`✓ Database connected successfully at ${result.rows[0].now}`);
  } catch (error) {
    logger.error('Failed to connect to database:', error);
    throw error;
  }

  return pool;
};

export const getDatabase = (): Pool => {
  if (!pool) {
    throw new Error('Database not initialized. Call initializeDatabase first.');
  }
  return pool;
};

export const closeDatabase = async (): Promise<void> => {
  if (pool) {
    await pool.end();
    logger.info('Database connection closed');
  }
};

export const query = async (
  text: string,
  params?: any[],
): Promise<any> => {
  const db = getDatabase();
  try {
    return await db.query(text, params);
  } catch (error) {
    logger.error(`Database query failed: ${text}`, error);
    throw error;
  }
};

export const transaction = async <T>(
  callback: (client: Client) => Promise<T>,
): Promise<T> => {
  const db = getDatabase();
  const client = await db.connect();
  
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    logger.error('Transaction failed', error);
    throw error;
  } finally {
    client.release();
  }
};

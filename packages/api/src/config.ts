import dotenv from 'dotenv';

dotenv.config();

export const config = {
  // Application
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '3000', 10),
  appName: 'CC3 API',
  appVersion: '0.1.0',

  // Database
  database: {
    host: process.env.DB_HOST || 'postgres',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'cc3_db',
    user: process.env.DB_USER || 'cc3_user',
    password: process.env.DB_PASSWORD || 'cc3_dev_password',
    url: process.env.DATABASE_URL,
  },

  // Redis
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  // JWT
  jwt: {
    secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  // Logging
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },

  // CORS
  cors: {
    origins: process.env.CORS_ORIGINS || 'http://localhost:3001,http://localhost:3002',
  },

  // Email (optional, for future notifications)
  email: {
    provider: process.env.EMAIL_PROVIDER || 'sendgrid',
    apiKey: process.env.EMAIL_API_KEY || '',
  },
};

// Validation
if (!config.jwt.secret || config.jwt.secret === 'your-secret-key-change-in-production') {
  console.warn('⚠️  WARNING: JWT_SECRET is not properly configured. This will fail in production!');
}

export default config;

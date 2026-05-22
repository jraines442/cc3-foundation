import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { query, transaction } from '../database/connection';
import { config } from '../config';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export const generateTokens = (
  userId: string,
  email: string,
  role: string,
  departmentId?: string,
): AuthTokens => {
  const accessToken = jwt.sign(
    {
      sub: userId,
      email,
      role,
      departmentId,
    },
    config.jwt.secret,
    {
      expiresIn: config.jwt.expiresIn,
      algorithm: 'HS256',
    },
  );

  const refreshToken = jwt.sign(
    {
      sub: userId,
      type: 'refresh',
    },
    config.jwt.secret,
    {
      expiresIn: config.jwt.refreshExpiresIn,
    },
  );

  return {
    accessToken,
    refreshToken,
    expiresIn: 24 * 60 * 60, // 24 hours
  };
};

export const register = async (
  email: string,
  username: string,
  password: string,
  firstName: string,
  lastName: string,
): Promise<any> => {
  try {
    // Check if user already exists
    const existing = await query(
      'SELECT id FROM users WHERE email = $1 OR username = $2',
      [email, username],
    );

    if (existing.rows.length > 0) {
      throw new AppError(
        'Email or username already in use',
        400,
        'USER_EXISTS',
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    const userId = uuidv4();

    // Insert user
    const result = await transaction(async (client) => {
      const userResult = await client.query(
        `INSERT INTO users (id, email, username, password_hash, first_name, last_name, role, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, email, username, role, first_name, last_name`,
        [userId, email, username, passwordHash, firstName, lastName, 'citizen', true],
      );

      // Create user preferences
      await client.query(
        `INSERT INTO user_preferences (user_id) VALUES ($1)`,
        [userId],
      );

      return userResult.rows[0];
    });

    logger.info(`New user registered: ${email}`);
    return result;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    logger.error('Registration error:', error);
    throw new AppError('Registration failed', 500, 'REGISTRATION_FAILED');
  }
};

export const login = async (
  email: string,
  password: string,
  ipAddress: string,
  userAgent: string,
): Promise<{
  user: any;
  tokens: AuthTokens;
}> => {
  try {
    // Find user
    const result = await query(
      `SELECT id, email, username, password_hash, role, department_id, first_name, last_name, is_active
       FROM users WHERE email = $1`,
      [email],
    );

    if (result.rows.length === 0) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const user = result.rows[0];

    if (!user.is_active) {
      throw new AppError('Account is disabled', 403, 'ACCOUNT_DISABLED');
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    // Generate tokens
    const tokens = generateTokens(user.id, user.email, user.role, user.department_id);

    // Store session
    await query(
      `INSERT INTO sessions (user_id, token, refresh_token, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        user.id,
        tokens.accessToken,
        tokens.refreshToken,
        new Date(Date.now() + 24 * 60 * 60 * 1000),
        ipAddress,
        userAgent,
      ],
    );

    // Update last login
    await query(
      'UPDATE users SET last_login = NOW() WHERE id = $1',
      [user.id],
    );

    logger.info(`User logged in: ${email}`);

    return {
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        departmentId: user.department_id,
      },
      tokens,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    logger.error('Login error:', error);
    throw new AppError('Login failed', 500, 'LOGIN_FAILED');
  }
};

export const refreshAccessToken = async (
  refreshToken: string,
): Promise<AuthTokens> => {
  try {
    const decoded = jwt.verify(refreshToken, config.jwt.secret) as any;

    const userResult = await query(
      `SELECT id, email, role, department_id FROM users WHERE id = $1`,
      [decoded.sub],
    );

    if (userResult.rows.length === 0) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    const user = userResult.rows[0];
    const tokens = generateTokens(user.id, user.email, user.role, user.department_id);

    return tokens;
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw new AppError('Invalid refresh token', 401, 'INVALID_REFRESH_TOKEN');
    }
    throw error;
  }
};

export const logout = async (userId: string): Promise<void> => {
  await query(
    'UPDATE sessions SET is_active = false WHERE user_id = $1 AND is_active = true',
    [userId],
  );
};

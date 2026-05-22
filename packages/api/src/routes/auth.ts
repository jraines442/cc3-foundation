import { Router, Response } from 'express';
import { z } from 'zod';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { register, login, refreshAccessToken, logout } from '../services/authService';

export const authRouter = Router();

// Validation schemas
const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(100),
  password: z.string().min(8),
  firstName: z.string(),
  lastName: z.string(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const refreshSchema = z.object({
  refreshToken: z.string(),
});

// Register endpoint
authRouter.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = registerSchema.parse(req.body);
    const user = await register(
      data.email,
      data.username,
      data.password,
      data.firstName,
      data.lastName,
    );

    res.status(201).json({
      message: 'Registration successful',
      user,
    });
  }),
);

// Login endpoint
authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const data = loginSchema.parse(req.body);
    const { user, tokens } = await login(
      data.email,
      data.password,
      req.ip || req.socket.remoteAddress || 'unknown',
      req.headers['user-agent'] || 'unknown',
    );

    res.status(200).json({
      message: 'Login successful',
      user,
      tokens,
    });
  }),
);

// Refresh token endpoint
authRouter.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const data = refreshSchema.parse(req.body);
    const tokens = await refreshAccessToken(data.refreshToken);

    res.status(200).json({
      message: 'Token refreshed',
      tokens,
    });
  }),
);

// Logout endpoint
authRouter.post(
  '/logout',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    }

    await logout(req.user.id);

    res.status(200).json({
      message: 'Logout successful',
    });
  }),
);

// Get current user endpoint
authRouter.get(
  '/me',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
      throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    }

    res.status(200).json({
      user: req.user,
    });
  }),
);

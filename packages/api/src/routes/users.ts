import { Router } from 'express';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { authenticate, authorize, AuthenticatedRequest } from '../middleware/auth';
import { query } from '../database/connection';

export const usersRouter = Router();

// Get all users (admin only)
usersRouter.get(
  '/',
  authenticate,
  authorize('super_admin', 'admin'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 100);
    const offset = parseInt(req.query.offset as string) || 0;

    const result = await query(
      `SELECT id, email, username, first_name, last_name, role, department_id, is_active, created_at
       FROM users
       ORDER BY created_at DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset],
    );

    const countResult = await query('SELECT COUNT(*) FROM users');

    res.status(200).json({
      users: result.rows,
      total: parseInt(countResult.rows[0].count),
      limit,
      offset,
    });
  }),
);

// Get user by ID
usersRouter.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const result = await query(
      `SELECT id, email, username, first_name, last_name, role, department_id, is_active, created_at
       FROM users WHERE id = $1`,
      [req.params.id],
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    res.status(200).json({ user: result.rows[0] });
  }),
);

// Update user profile
usersRouter.patch(
  '/:id',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    if (req.user?.id !== req.params.id && !['super_admin', 'admin'].includes(req.user?.role || '')) {
      throw new AppError('Unauthorized', 403, 'FORBIDDEN');
    }

    const { firstName, lastName, phone } = req.body;

    const result = await query(
      `UPDATE users 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           phone = COALESCE($3, phone),
           updated_at = NOW()
       WHERE id = $4
       RETURNING id, email, username, first_name, last_name, role, department_id`,
      [firstName, lastName, phone, req.params.id],
    );

    if (result.rows.length === 0) {
      throw new AppError('User not found', 404, 'USER_NOT_FOUND');
    }

    res.status(200).json({
      message: 'User updated successfully',
      user: result.rows[0],
    });
  }),
);

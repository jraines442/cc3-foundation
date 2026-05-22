import { Router } from 'express';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { authenticate, authorize, AuthenticatedRequest } from '../middleware/auth';
import { query } from '../database/connection';

export const departmentsRouter = Router();

// Get all departments
departmentsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const result = await query(
      `SELECT id, name, description, email, phone, head_id, is_active, created_at
       FROM departments
       WHERE is_active = true
       ORDER BY name ASC`,
    );

    res.status(200).json({
      departments: result.rows,
    });
  }),
);

// Get department by ID
departmentsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const result = await query(
      `SELECT id, name, description, email, phone, head_id, is_active, created_at
       FROM departments WHERE id = $1`,
      [req.params.id],
    );

    if (result.rows.length === 0) {
      throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
    }

    res.status(200).json({
      department: result.rows[0],
    });
  }),
);

// Create department (admin only)
departmentsRouter.post(
  '/',
  authenticate,
  authorize('super_admin', 'admin'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { name, description, email, phone } = req.body;

    const result = await query(
      `INSERT INTO departments (name, description, email, phone)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, description, email, phone, is_active, created_at`,
      [name, description, email, phone],
    );

    res.status(201).json({
      message: 'Department created successfully',
      department: result.rows[0],
    });
  }),
);

// Update department (admin only)
departmentsRouter.patch(
  '/:id',
  authenticate,
  authorize('super_admin', 'admin'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { name, description, email, phone } = req.body;

    const result = await query(
      `UPDATE departments
       SET name = COALESCE($1, name),
           description = COALESCE($2, description),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           updated_at = NOW()
       WHERE id = $5
       RETURNING id, name, description, email, phone, is_active`,
      [name, description, email, phone, req.params.id],
    );

    if (result.rows.length === 0) {
      throw new AppError('Department not found', 404, 'DEPARTMENT_NOT_FOUND');
    }

    res.status(200).json({
      message: 'Department updated successfully',
      department: result.rows[0],
    });
  }),
);

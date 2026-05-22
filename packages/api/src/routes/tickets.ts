import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { authenticate, authorize, AuthenticatedRequest } from '../middleware/auth';
import { query } from '../database/connection';
import { logger } from '../utils/logger';

export const ticketsRouter = Router();

// Generate ticket number
const generateTicketNumber = async (): Promise<string> => {
  const result = await query(
    "SELECT to_char(CURRENT_DATE, 'YYYY') || '-' || LPAD((SELECT COALESCE(MAX(CAST(SUBSTRING(ticket_number, 6) AS INTEGER)), 0) + 1 FROM tickets WHERE ticket_number LIKE to_char(CURRENT_DATE, 'YYYY') || '-%')::text, 5, '0') as ticket_number",
  );
  return result.rows[0].ticket_number;
};

// Get all tickets (with filters)
ticketsRouter.get(
  '/',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { status, priority, department, submittedBy, assignedTo, limit = 10, offset = 0 } = req.query;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    let whereClause = '1=1';
    const params: any[] = [];

    // Filter by user's access level
    if (userRole === 'citizen') {
      whereClause += ' AND submitted_by = $1';
      params.push(userId);
    }

    if (status) {
      whereClause += ` AND status = $${params.length + 1}`;
      params.push(status);
    }
    if (priority) {
      whereClause += ` AND priority = $${params.length + 1}`;
      params.push(priority);
    }
    if (department) {
      whereClause += ` AND department_id = $${params.length + 1}`;
      params.push(department);
    }

    const limitNum = Math.min(parseInt(limit as string) || 10, 100);
    const offsetNum = parseInt(offset as string) || 0;

    const result = await query(
      `SELECT 
        t.id, t.ticket_number, t.title, t.description, t.status, t.priority,
        t.category_id, t.submitted_by, t.assigned_to, t.department_id,
        t.location, t.created_at, t.updated_at, t.resolved_at,
        u.first_name, u.last_name, d.name as department_name
       FROM tickets t
       LEFT JOIN users u ON t.submitted_by = u.id
       LEFT JOIN departments d ON t.department_id = d.id
       WHERE ${whereClause}
       ORDER BY t.created_at DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limitNum, offsetNum],
    );

    const countResult = await query(
      `SELECT COUNT(*) FROM tickets WHERE ${whereClause}`,
      params,
    );

    res.status(200).json({
      tickets: result.rows,
      total: parseInt(countResult.rows[0].count),
      limit: limitNum,
      offset: offsetNum,
    });
  }),
);

// Get ticket by ID
ticketsRouter.get(
  '/:id',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const result = await query(
      `SELECT 
        t.*, u.first_name, u.last_name, u.email,
        d.name as department_name
       FROM tickets t
       LEFT JOIN users u ON t.submitted_by = u.id
       LEFT JOIN departments d ON t.department_id = d.id
       WHERE t.id = $1`,
      [req.params.id],
    );

    if (result.rows.length === 0) {
      throw new AppError('Ticket not found', 404, 'TICKET_NOT_FOUND');
    }

    const ticket = result.rows[0];

    // Check access
    if (req.user?.role === 'citizen' && ticket.submitted_by !== req.user.id) {
      throw new AppError('Unauthorized', 403, 'FORBIDDEN');
    }

    res.status(200).json({ ticket });
  }),
);

// Create ticket (citizens and staff)
ticketsRouter.post(
  '/',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { title, description, categoryId, location } = req.body;

    if (!req.user) {
      throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    }

    const ticketId = uuidv4();
    const ticketNumber = await generateTicketNumber();

    const result = await query(
      `INSERT INTO tickets (id, ticket_number, title, description, category_id, submitted_by, location)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, ticket_number, title, description, status, priority, created_at`,
      [ticketId, ticketNumber, title, description, categoryId, req.user.id, location],
    );

    logger.info(`Ticket created: ${ticketNumber} by ${req.user.id}`);

    res.status(201).json({
      message: 'Ticket created successfully',
      ticket: result.rows[0],
    });
  }),
);

// Update ticket status (staff only)
ticketsRouter.patch(
  '/:id/status',
  authenticate,
  authorize('super_admin', 'admin', 'department_head', 'staff'),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { status } = req.body;

    const result = await query(
      `UPDATE tickets
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, ticket_number, status, updated_at`,
      [status, req.params.id],
    );

    if (result.rows.length === 0) {
      throw new AppError('Ticket not found', 404, 'TICKET_NOT_FOUND');
    }

    logger.info(`Ticket ${result.rows[0].ticket_number} status updated to ${status}`);

    res.status(200).json({
      message: 'Ticket status updated',
      ticket: result.rows[0],
    });
  }),
);

// Add comment to ticket
ticketsRouter.post(
  '/:id/comments',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { content, isInternal = false } = req.body;

    if (!req.user) {
      throw new AppError('Not authenticated', 401, 'NOT_AUTHENTICATED');
    }

    const result = await query(
      `INSERT INTO ticket_comments (id, ticket_id, author_id, content, is_internal)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, ticket_id, author_id, content, is_internal, created_at`,
      [uuidv4(), req.params.id, req.user.id, content, isInternal],
    );

    res.status(201).json({
      message: 'Comment added',
      comment: result.rows[0],
    });
  }),
);

// Get ticket comments
ticketsRouter.get(
  '/:id/comments',
  authenticate,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const result = await query(
      `SELECT tc.*, u.first_name, u.last_name
       FROM ticket_comments tc
       LEFT JOIN users u ON tc.author_id = u.id
       WHERE tc.ticket_id = $1
       ORDER BY tc.created_at ASC`,
      [req.params.id],
    );

    res.status(200).json({
      comments: result.rows,
    });
  }),
);

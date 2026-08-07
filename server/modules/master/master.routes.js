import { Router } from 'express';
import * as masterController from './master.controller.js';
import { authenticate, authorize } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { parsePagination as paginationMiddleware } from '../../middleware/pagination.js';
import { createMasterSchema, updateMasterSchema } from './master.validation.js';

const router = Router();

// All master routes require authentication
router.use(authenticate);

// Get active masters by type (for dropdowns - no pagination)
router.get('/active/:type', masterController.listActive);

// CRUD with pagination
router.get('/', paginationMiddleware, masterController.list);
router.post('/', authorize('dealer_admin', 'super_admin'), validate(createMasterSchema), masterController.create);
router.get('/:id', masterController.get);
router.patch('/:id', authorize('dealer_admin', 'super_admin'), validate(updateMasterSchema), masterController.update);

export default router;
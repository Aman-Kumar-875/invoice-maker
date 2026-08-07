/**
 * Master Routes
 *
 * Defines all master data management API endpoints.
 * Super Admin manages global masters.
 * Dealer Admin manages dealer-specific masters.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listMasters,
  createMaster,
  getMaster,
  updateMaster,
  deleteMaster,
  getMasterTypes,
  getMastersByType,
  getStates,
  getStateByCode,
  getStateByGstCode,
} from './controller.js';

// ======================================================
// ROUTER SETUP
// ======================================================

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authMiddleware.authenticate);

// ======================================================
// MASTER ROUTES
// ======================================================

/**
 * @route   GET /api/v1/masters
 * @desc    List masters with pagination
 * @access  Authenticated users
 */
router.get('/',
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'type', 'status', 'sortBy', 'sortOrder']),
  asyncHandler(listMasters)
);

/**
 * @route   POST /api/v1/masters
 * @desc    Create new master
 * @access  Dealer Admin, Super Admin
 */
router.post('/',
  authMiddleware.requireAnyPermission('master:create', 'master:manage_global'),
  validateIdempotencyKey,
  asyncHandler(createMaster)
);

/**
 * @route   GET /api/v1/masters/:id
 * @desc    Get master by ID
 * @access  Authenticated users
 */
router.get('/:id',
  asyncHandler(getMaster)
);

/**
 * @route   PUT /api/v1/masters/:id
 * @desc    Update master
 * @access  Dealer Admin, Super Admin
 */
router.put('/:id',
  authMiddleware.requireAnyPermission('master:update', 'master:manage_global'),
  validateIdempotencyKey,
  asyncHandler(updateMaster)
);

/**
 * @route   DELETE /api/v1/masters/:id
 * @desc    Delete master (soft delete)
 * @access  Dealer Admin, Super Admin
 */
router.delete('/:id',
  authMiddleware.requireAnyPermission('master:delete', 'master:manage_global'),
  validateIdempotencyKey,
  asyncHandler(deleteMaster)
);

/**
 * @route   GET /api/v1/masters/active/:type
 * @desc    Get active masters by type (for dropdowns)
 * @access  Authenticated users
 */
router.get('/active/:type',
  asyncHandler(getMastersByType)
);

/**
 * @route   GET /api/v1/masters/types
 * @desc    Get master types
 * @access  Authenticated users
 */
router.get('/types',
  asyncHandler(getMasterTypes)
);

/**
 * @route   GET /api/v1/masters/type/:type
 * @desc    Get masters by type
 * @access  Authenticated users
 */
router.get('/type/:type',
  asyncHandler(getMastersByType)
);

// ======================================================
// STATE ROUTES (Global Master)
// ======================================================

/**
 * @route   GET /api/v1/states
 * @desc    List all states
 * @access  Authenticated users
 */
router.get('/states',
  asyncHandler(getStates)
);

/**
 * @route   GET /api/v1/states/code/:code
 * @desc    Get state by code
 * @access  Authenticated users
 */
router.get('/states/code/:code',
  asyncHandler(getStateByCode)
);

/**
 * @route   GET /api/v1/states/gst/:gstCode
 * @desc    Get state by GST code
 * @access  Authenticated users
 */
router.get('/states/gst/:gstCode',
  asyncHandler(getStateByGstCode)
);

// ======================================================
// EXPORT
// ======================================================

export default router;
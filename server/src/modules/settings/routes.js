/**
 * Settings Routes
 *
 * Defines all settings management API endpoints.
 * Dealer Admin can manage their own dealer settings.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  getSettings,
  updateSettings,
  updateBusinessInfo,
  updateBankDetails,
  updateInvoiceConfig,
  updateTaxSettings,
  updatePrintSettings,
  updateEmailSettings,
  updateWhatsAppSettings,
  updateSmsSettings,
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
// SETTINGS ROUTES
// ======================================================

/**
 * @route   GET /api/v1/settings
 * @desc    Get dealer settings
 * @access  Dealer Admin
 */
router.get('/',
  authMiddleware.requirePermission('settings:view'),
  asyncHandler(getSettings)
);

/**
 * @route   PUT /api/v1/settings
 * @desc    Update dealer settings
 * @access  Dealer Admin
 */
router.put('/',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updateSettings)
);

/**
 * @route   PUT /api/v1/settings/business-info
 * @desc    Update business information
 * @access  Dealer Admin
 */
router.put('/business-info',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updateBusinessInfo)
);

/**
 * @route   PUT /api/v1/settings/bank
 * @desc    Update bank details
 * @access  Dealer Admin
 */
router.put('/bank',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updateBankDetails)
);

/**
 * @route   PUT /api/v1/settings/invoice-config
 * @desc    Update invoice configuration
 * @access  Dealer Admin
 */
router.put('/invoice-config',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updateInvoiceConfig)
);

/**
 * @route   PUT /api/v1/settings/tax
 * @desc    Update tax settings
 * @access  Dealer Admin
 */
router.put('/tax',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updateTaxSettings)
);

/**
 * @route   PUT /api/v1/settings/print
 * @desc    Update print settings
 * @access  Dealer Admin
 */
router.put('/print',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updatePrintSettings)
);

/**
 * @route   PUT /api/v1/settings/email
 * @desc    Update email settings
 * @access  Dealer Admin
 */
router.put('/email',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updateEmailSettings)
);

/**
 * @route   PUT /api/v1/settings/whatsapp
 * @desc    Update WhatsApp settings
 * @access  Dealer Admin
 */
router.put('/whatsapp',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updateWhatsAppSettings)
);

/**
 * @route   PUT /api/v1/settings/sms
 * @desc    Update SMS settings
 * @access  Dealer Admin
 */
router.put('/sms',
  authMiddleware.requirePermission('settings:update'),
  validateIdempotencyKey,
  asyncHandler(updateSmsSettings)
);

// ======================================================
// EXPORT
// ======================================================

export default router;
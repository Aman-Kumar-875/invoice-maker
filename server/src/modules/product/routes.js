/**
 * Product Routes
 *
 * Defines all product management API endpoints.
 * Dealer Admin can manage products within their dealer.
 * Invoice Users can view and search products.
 */

import { Router } from 'express';
import { MESSAGES, HTTP_STATUS, ERROR_CODES } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { authMiddleware, securityMiddleware } from '../../middleware/authorize.js';
import { validateIdempotencyKey } from '../../utils/idempotency.js';
import {
  listProducts,
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
  activateProduct,
  deactivateProduct,
  searchProducts,
  bulkImportProducts,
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
// PRODUCT ROUTES
// ======================================================

/**
 * @route   GET /api/v1/products
 * @desc    List products with pagination
 * @access  Dealer Admin, Invoice User
 */
router.get('/',
  authMiddleware.requireAnyPermission('product:view', 'product:view_all'),
  securityMiddleware.sanitizeQuery(['page', 'limit', 'search', 'status', 'brand', 'category', 'sortBy', 'sortOrder']),
  asyncHandler(listProducts)
);

/**
 * @route   POST /api/v1/products
 * @desc    Create new product
 * @access  Dealer Admin only
 */
router.post('/',
  authMiddleware.requirePermission('product:create'),
  validateIdempotencyKey,
  asyncHandler(createProduct)
);

/**
 * @route   GET /api/v1/products/:id
 * @desc    Get product by ID
 * @access  Dealer Admin, Invoice User
 */
router.get('/:id',
  authMiddleware.requireAnyPermission('product:view', 'product:view_all'),
  asyncHandler(getProduct)
);

/**
 * @route   PUT /api/v1/products/:id
 * @desc    Update product
 * @access  Dealer Admin only
 */
router.put('/:id',
  authMiddleware.requirePermission('product:update'),
  validateIdempotencyKey,
  asyncHandler(updateProduct)
);

/**
 * @route   DELETE /api/v1/products/:id
 * @desc    Delete product (soft delete)
 * @access  Dealer Admin only
 */
router.delete('/:id',
  authMiddleware.requirePermission('product:delete'),
  validateIdempotencyKey,
  asyncHandler(deleteProduct)
);

/**
 * @route   POST /api/v1/products/:id/activate
 * @desc    Activate product
 * @access  Dealer Admin only
 */
router.post('/:id/activate',
  authMiddleware.requirePermission('product:activate'),
  validateIdempotencyKey,
  asyncHandler(activateProduct)
);

/**
 * @route   POST /api/v1/products/:id/deactivate
 * @desc    Deactivate product
 * @access  Dealer Admin only
 */
router.post('/:id/deactivate',
  authMiddleware.requirePermission('product:deactivate'),
  validateIdempotencyKey,
  asyncHandler(deactivateProduct)
);

/**
 * @route   GET /api/v1/products/search
 * @desc    Search products (for dropdowns)
 * @access  Dealer Admin, Invoice User
 */
router.get('/search',
  authMiddleware.requireAnyPermission('product:view', 'product:view_all'),
  asyncHandler(searchProducts)
);

/**
 * @route   POST /api/v1/products/bulk-import
 * @desc    Bulk import products
 * @access  Dealer Admin only
 */
router.post('/bulk-import',
  authMiddleware.requirePermission('product:create'),
  securityMiddleware.uploadRateLimiter,
  validateIdempotencyKey,
  asyncHandler(bulkImportProducts)
);

// ======================================================
// EXPORT
// ======================================================

export default router;
/**
 * Analytics Routes
 *
 * Defines all analytics API endpoints.
 *
 * @module routes/analytics
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as analyticsController from './analytics.controller.js';

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authenticate);

// ======================================================
// ANALYTICS ENDPOINTS
// ======================================================

/**
 * @route   GET /api/v1/analytics/monthly-sales
 * @desc    Get monthly sales analytics
 * @query   fromDate, toDate, financialYear
 * @access  Dealer Admin
 * @permission report:view_sales
 */
router.get(
  '/monthly-sales',
  authorize('report:view_sales', 'invoice:view_all'),
  analyticsController.getMonthlySales
);

/**
 * @route   GET /api/v1/analytics/yearly-sales
 * @desc    Get yearly sales analytics
 * @access  Dealer Admin
 * @permission report:view_sales
 */
router.get(
  '/yearly-sales',
  authorize('report:view_sales', 'invoice:view_all'),
  analyticsController.getYearlySales
);

/**
 * @route   GET /api/v1/analytics/product-sales
 * @desc    Get product-wise sales analytics
 * @query   fromDate, toDate, financialYear, limit
 * @access  Dealer Admin
 * @permission report:view_sales
 */
router.get(
  '/product-sales',
  authorize('report:view_sales', 'invoice:view_all'),
  analyticsController.getProductSales
);

/**
 * @route   GET /api/v1/analytics/brand-sales
 * @desc    Get brand-wise sales analytics
 * @query   fromDate, toDate, financialYear, limit
 * @access  Dealer Admin
 * @permission report:view_sales
 */
router.get(
  '/brand-sales',
  authorize('report:view_sales', 'invoice:view_all'),
  analyticsController.getBrandSales
);

/**
 * @route   GET /api/v1/analytics/finance-sales
 * @desc    Get finance-wise sales analytics
 * @query   fromDate, toDate, financialYear
 * @access  Dealer Admin
 * @permission report:view_sales
 */
router.get(
  '/finance-sales',
  authorize('report:view_sales', 'invoice:view_all'),
  analyticsController.getFinanceSales
);

/**
 * @route   GET /api/v1/analytics/payment-mode
 * @desc    Get payment mode analytics
 * @query   fromDate, toDate
 * @access  Dealer Admin
 * @permission report:view_payment
 */
router.get(
  '/payment-mode',
  authorize('report:view_payment', 'invoice:view_all'),
  analyticsController.getPaymentModeAnalytics
);

/**
 * @route   GET /api/v1/analytics/customers
 * @desc    Get customer acquisition analytics
 * @query   fromDate, toDate, financialYear
 * @access  Dealer Admin
 * @permission report:view_sales
 */
router.get(
  '/customers',
  authorize('report:view_sales', 'invoice:view_all'),
  analyticsController.getCustomerAnalytics
);

export default router;

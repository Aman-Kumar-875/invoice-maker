/**
 * Dashboard Routes
 *
 * Defines all dashboard API endpoints.
 *
 * @module routes/dashboard
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as dashboardController from './dashboard.controller.js';

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authenticate);

// ======================================================
// DASHBOARD ENDPOINTS
// ======================================================

/**
 * @route   GET /api/v1/dashboard
 * @desc    Get complete dashboard with all sections
 * @query   fromDate, toDate, financialYear
 * @access  Dealer Admin, Invoice User
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/',
  authorize('invoice:view', 'invoice:view_all'),
  dashboardController.getDashboard
);

/**
 * @route   GET /api/v1/dashboard/summary
 * @desc    Get dashboard KPIs and summary
 * @query   fromDate, toDate, financialYear
 * @access  Dealer Admin, Invoice User
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/summary',
  authorize('invoice:view', 'invoice:view_all'),
  dashboardController.getSummary
);

/**
 * @route   GET /api/v1/dashboard/recent-invoices
 * @desc    Get recently created invoices
 * @query   limit (1-100, default 10)
 * @access  Dealer Admin, Invoice User
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/recent-invoices',
  authorize('invoice:view', 'invoice:view_all'),
  dashboardController.getRecentInvoices
);

/**
 * @route   GET /api/v1/dashboard/recent-activities
 * @desc    Get recent audit activities
 * @query   limit (1-100, default 20)
 * @access  Dealer Admin, Invoice User
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/recent-activities',
  authorize('invoice:view', 'invoice:view_all'),
  dashboardController.getRecentActivities
);

/**
 * @route   GET /api/v1/dashboard/quick-stats
 * @desc    Get quick statistics for widgets
 * @access  Dealer Admin, Invoice User
 * @permission invoice:view or invoice:view_all
 */
router.get(
  '/quick-stats',
  authorize('invoice:view', 'invoice:view_all'),
  dashboardController.getQuickStats
);

export default router;

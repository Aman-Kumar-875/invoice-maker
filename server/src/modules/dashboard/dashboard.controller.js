/**
 * Dashboard Controller
 *
 * Handles dashboard API operations.
 * Provides KPIs, summaries, and recent activities.
 *
 * @module controllers/dashboard
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import * as dashboardService from './dashboard.service.js';

// ======================================================
// GET DASHBOARD SUMMARY
// ======================================================

/**
 * GET /api/v1/dashboard/summary
 * Get dashboard KPIs and summary metrics
 */
export const getSummary = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear } = req.query;

  const filters = {
    fromDate,
    toDate,
    financialYear,
  };

  const summary = await dashboardService.getDashboardSummary(dealerId, filters);

  return ResponseBuilder.success(
    res,
    summary,
    'Dashboard summary retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET RECENT INVOICES
// ======================================================

/**
 * GET /api/v1/dashboard/recent-invoices
 * Get recently created invoices
 */
export const getRecentInvoices = asyncHandler(async (req, res, next) => {
  const { limit = 10 } = req.query;
  const dealerId = req.user.dealerId;

  if (limit < 1 || limit > 100) {
    throw new AppError('Limit must be between 1 and 100', 400, 'INVALID_LIMIT');
  }

  const invoices = await dashboardService.getRecentInvoices(dealerId, limit);

  return ResponseBuilder.success(
    res,
    invoices,
    'Recent invoices retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET RECENT ACTIVITIES
// ======================================================

/**
 * GET /api/v1/dashboard/recent-activities
 * Get recent audit activities
 */
export const getRecentActivities = asyncHandler(async (req, res, next) => {
  const { limit = 20 } = req.query;
  const dealerId = req.user.dealerId;

  if (limit < 1 || limit > 100) {
    throw new AppError('Limit must be between 1 and 100', 400, 'INVALID_LIMIT');
  }

  const activities = await dashboardService.getRecentActivities(dealerId, limit);

  return ResponseBuilder.success(
    res,
    activities,
    'Recent activities retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET FULL DASHBOARD
// ======================================================

/**
 * GET /api/v1/dashboard
 * Get complete dashboard with all sections
 */
export const getDashboard = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear } = req.query;

  const filters = {
    fromDate,
    toDate,
    financialYear,
  };

  const dashboard = await dashboardService.getDashboardMetrics(dealerId, filters);

  return ResponseBuilder.success(
    res,
    dashboard,
    'Dashboard retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET QUICK STATS
// ======================================================

/**
 * GET /api/v1/dashboard/quick-stats
 * Get quick statistics for sidebar widgets
 */
export const getQuickStats = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;

  const summary = await dashboardService.getDashboardSummary(dealerId, {});

  const quickStats = {
    totalInvoices: summary.totalInvoices,
    todayRevenue: summary.todayRevenue,
    pendingPayments: summary.pendingPayments,
    collectionRate: summary.collectionRate,
  };

  return ResponseBuilder.success(
    res,
    quickStats,
    'Quick stats retrieved successfully',
    HTTP_STATUS.OK
  );
});

export default {
  getSummary,
  getRecentInvoices,
  getRecentActivities,
  getDashboard,
  getQuickStats,
};

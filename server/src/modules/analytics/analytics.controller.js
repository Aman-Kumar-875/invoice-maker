/**
 * Analytics Controller
 *
 * Handles analytics API operations.
 * Provides detailed sales analytics and insights.
 *
 * @module controllers/analytics
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import * as analyticsService from './analytics.service.js';

// ======================================================
// MONTHLY SALES
// ======================================================

/**
 * GET /api/v1/analytics/monthly-sales
 * Get monthly sales analytics
 */
export const getMonthlySales = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear } = req.query;

  const filters = { fromDate, toDate, financialYear };

  const sales = await analyticsService.getMonthlySales(dealerId, filters);

  return ResponseBuilder.success(
    res,
    sales,
    'Monthly sales retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// YEARLY SALES
// ======================================================

/**
 * GET /api/v1/analytics/yearly-sales
 * Get yearly sales analytics
 */
export const getYearlySales = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;

  const sales = await analyticsService.getYearlySales(dealerId);

  return ResponseBuilder.success(
    res,
    sales,
    'Yearly sales retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// PRODUCT-WISE SALES
// ======================================================

/**
 * GET /api/v1/analytics/product-sales
 * Get product-wise sales analytics
 */
export const getProductSales = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear, limit = 10 } = req.query;

  const filters = { fromDate, toDate, financialYear, limit };

  const sales = await analyticsService.getProductSales(dealerId, filters);

  return ResponseBuilder.success(
    res,
    sales,
    'Product sales retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// BRAND-WISE SALES
// ======================================================

/**
 * GET /api/v1/analytics/brand-sales
 * Get brand-wise sales analytics
 */
export const getBrandSales = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear, limit = 10 } = req.query;

  const filters = { fromDate, toDate, financialYear, limit };

  const sales = await analyticsService.getBrandSales(dealerId, filters);

  return ResponseBuilder.success(
    res,
    sales,
    'Brand sales retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// FINANCE-WISE SALES
// ======================================================

/**
 * GET /api/v1/analytics/finance-sales
 * Get finance-wise sales analytics
 */
export const getFinanceSales = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear } = req.query;

  const filters = { fromDate, toDate, financialYear };

  const sales = await analyticsService.getFinanceSales(dealerId, filters);

  return ResponseBuilder.success(
    res,
    sales,
    'Finance sales retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// PAYMENT MODE ANALYTICS
// ======================================================

/**
 * GET /api/v1/analytics/payment-mode
 * Get payment mode analytics
 */
export const getPaymentModeAnalytics = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate } = req.query;

  const filters = { fromDate, toDate };

  const analytics = await analyticsService.getPaymentModeAnalytics(dealerId, filters);

  return ResponseBuilder.success(
    res,
    analytics,
    'Payment mode analytics retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// CUSTOMER ANALYTICS
// ======================================================

/**
 * GET /api/v1/analytics/customers
 * Get customer acquisition analytics
 */
export const getCustomerAnalytics = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear } = req.query;

  const filters = { fromDate, toDate, financialYear };

  const analytics = await analyticsService.getCustomerAnalytics(dealerId, filters);

  return ResponseBuilder.success(
    res,
    analytics,
    'Customer analytics retrieved successfully',
    HTTP_STATUS.OK
  );
});

export default {
  getMonthlySales,
  getYearlySales,
  getProductSales,
  getBrandSales,
  getFinanceSales,
  getPaymentModeAnalytics,
  getCustomerAnalytics,
};

/**
 * Reports Routes
 *
 * Defines all reports API endpoints.
 *
 * @module routes/reports
 */

import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/authenticate.js';
import * as reportsController from './reports.controller.js';

const router = Router();

// ======================================================
// MIDDLEWARE
// ======================================================

// Apply authentication to all routes
router.use(authenticate);

// ======================================================
// REPORTS ENDPOINTS
// ======================================================

/**
 * @route   GET /api/v1/reports/gst
 * @desc    Get GST compliance report
 * @query   financialYear, month, fromDate, toDate
 * @access  Dealer Admin
 * @permission report:view_invoice
 */
router.get(
  '/gst',
  authorize('report:view_invoice', 'invoice:view_all'),
  reportsController.getGstReport
);

/**
 * @route   GET /api/v1/reports/sales-register
 * @desc    Get sales register report
 * @query   fromDate, toDate, financialYear
 * @access  Dealer Admin
 * @permission report:view_invoice
 */
router.get(
  '/sales-register',
  authorize('report:view_invoice', 'invoice:view_all'),
  reportsController.getSalesRegister
);

/**
 * @route   GET /api/v1/reports/payments
 * @desc    Get payment report
 * @query   status, paymentMode, fromDate, toDate
 * @access  Dealer Admin
 * @permission report:view_payment
 */
router.get(
  '/payments',
  authorize('report:view_payment', 'invoice:view_all'),
  reportsController.getPaymentReport
);

/**
 * @route   GET /api/v1/reports/cancelled
 * @desc    Get cancelled invoices report
 * @query   fromDate, toDate, financialYear
 * @access  Dealer Admin
 * @permission report:view_invoice
 */
router.get(
  '/cancelled',
  authorize('report:view_invoice', 'invoice:view_all'),
  reportsController.getCancelledInvoiceReport
);

/**
 * @route   GET /api/v1/reports/product-wise
 * @desc    Get product-wise sales report
 * @query   fromDate, toDate, financialYear
 * @access  Dealer Admin
 * @permission report:view_sales
 */
router.get(
  '/product-wise',
  authorize('report:view_sales', 'invoice:view_all'),
  reportsController.getProductSalesReport
);

/**
 * @route   GET /api/v1/reports/customers
 * @desc    Get customer report
 * @query   fromDate, toDate, financialYear, limit
 * @access  Dealer Admin
 * @permission report:view_sales
 */
router.get(
  '/customers',
  authorize('report:view_sales', 'invoice:view_all'),
  reportsController.getCustomerReport
);

/**
 * @route   GET /api/v1/reports/export
 * @desc    Export report to CSV
 * @query   type (gst|sales|payments|products|customers), financialYear, fromDate, toDate
 * @access  Dealer Admin
 * @permission report:export_data
 */
router.get(
  '/export',
  authorize('report:export_data', 'invoice:view_all'),
  reportsController.exportReport
);

export default router;

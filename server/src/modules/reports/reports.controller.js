/**
 * Reports Controller
 *
 * Handles report generation API operations.
 * Provides GST, sales, payment, and custom reports with export capabilities.
 *
 * @module controllers/reports
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import * as reportsService from './reports.service.js';

// ======================================================
// GST REPORT
// ======================================================

/**
 * GET /api/v1/reports/gst
 * Get GST compliance report
 */
export const getGstReport = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { financialYear, month, fromDate, toDate } = req.query;

  const filters = { financialYear, month, fromDate, toDate };

  const report = await reportsService.getGstReport(dealerId, filters);

  return ResponseBuilder.success(
    res,
    report,
    'GST report retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// SALES REGISTER REPORT
// ======================================================

/**
 * GET /api/v1/reports/sales-register
 * Get sales register report
 */
export const getSalesRegister = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear } = req.query;

  const filters = { fromDate, toDate, financialYear };

  const report = await reportsService.getSalesRegister(dealerId, filters);

  return ResponseBuilder.success(
    res,
    report,
    'Sales register retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// PAYMENT REPORT
// ======================================================

/**
 * GET /api/v1/reports/payments
 * Get payment report
 */
export const getPaymentReport = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { status, paymentMode, fromDate, toDate } = req.query;

  const filters = { status, paymentMode, fromDate, toDate };

  const report = await reportsService.getPaymentReport(dealerId, filters);

  return ResponseBuilder.success(
    res,
    report,
    'Payment report retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// CANCELLED INVOICE REPORT
// ======================================================

/**
 * GET /api/v1/reports/cancelled
 * Get cancelled invoices report
 */
export const getCancelledInvoiceReport = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear } = req.query;

  const filters = { fromDate, toDate, financialYear };

  const report = await reportsService.getCancelledInvoiceReport(dealerId, filters);

  return ResponseBuilder.success(
    res,
    report,
    'Cancelled invoices report retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// PRODUCT SALES REPORT
// ======================================================

/**
 * GET /api/v1/reports/product-wise
 * Get product-wise sales report
 */
export const getProductSalesReport = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear } = req.query;

  const filters = { fromDate, toDate, financialYear };

  const report = await reportsService.getProductSalesReport(dealerId, filters);

  return ResponseBuilder.success(
    res,
    report,
    'Product sales report retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// CUSTOMER REPORT
// ======================================================

/**
 * GET /api/v1/reports/customers
 * Get customer report
 */
export const getCustomerReport = asyncHandler(async (req, res, next) => {
  const dealerId = req.user.dealerId;
  const { fromDate, toDate, financialYear, limit = 100 } = req.query;

  const filters = { fromDate, toDate, financialYear, limit };

  const report = await reportsService.getCustomerReport(dealerId, filters);

  return ResponseBuilder.success(
    res,
    report,
    'Customer report retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// EXPORT REPORT TO CSV
// ======================================================

/**
 * GET /api/v1/reports/export
 * Export report to CSV
 */
export const exportReport = asyncHandler(async (req, res, next) => {
  const { type, financialYear, fromDate, toDate } = req.query;

  if (!type || !['gst', 'sales', 'payments', 'products', 'customers'].includes(type)) {
    throw new AppError('Invalid report type', 400, 'INVALID_REPORT_TYPE');
  }

  const dealerId = req.user.dealerId;
  const filters = { financialYear, fromDate, toDate };

  try {
    let data;
    let filename;

    switch (type) {
      case 'gst':
        data = await reportsService.getGstReport(dealerId, filters);
        filename = `GST_Report_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'sales':
        data = await reportsService.getSalesRegister(dealerId, filters);
        filename = `Sales_Register_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'payments':
        data = await reportsService.getPaymentReport(dealerId, filters);
        filename = `Payment_Report_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'products':
        data = await reportsService.getProductSalesReport(dealerId, filters);
        filename = `Product_Sales_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'customers':
        data = await reportsService.getCustomerReport(dealerId, filters);
        filename = `Customer_Report_${new Date().toISOString().split('T')[0]}.csv`;
        break;
    }

    // Set response headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Convert data to CSV
    const csv = convertToCSV(data);
    res.send(csv);

    logger.info('Report exported', {
      dealerId,
      type,
      filename,
    });
  } catch (error) {
    logger.error('Report export failed', {
      error: error.message,
      dealerId,
      type,
    });
    throw error;
  }
});

// ======================================================
// HELPER FUNCTIONS
// ======================================================

/**
 * Convert data array to CSV format
 * @param {Object|Array} data - Data to convert
 * @returns {string} CSV formatted string
 */
const convertToCSV = (data) => {
  if (Array.isArray(data)) {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csv = [
      headers.join(','),
      ...data.map((row) =>
        headers.map((header) => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',')
            ? `"${value}"`
            : value;
        }).join(',')
      ),
    ];

    return csv.join('\n');
  }

  // Handle object response (like GST report with summary and invoices)
  if (data.summary) {
    const summary = data.summary;
    const invoices = data.invoices || [];

    const headers = Object.keys(invoices[0] || {});
    const csv = [
      'GST REPORT SUMMARY',
      '',
      ...Object.entries(summary).map(([key, value]) => `${key},${value}`),
      '',
      'DETAILED INVOICES',
      headers.join(','),
      ...invoices.map((row) =>
        headers.map((header) => row[header]).join(',')
      ),
    ];

    return csv.join('\n');
  }

  return '';
};

export default {
  getGstReport,
  getSalesRegister,
  getPaymentReport,
  getCancelledInvoiceReport,
  getProductSalesReport,
  getCustomerReport,
  exportReport,
};

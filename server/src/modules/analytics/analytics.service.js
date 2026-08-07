/**
 * Analytics Service
 *
 * Core business logic for analytics operations.
 * Provides detailed sales analytics and insights.
 *
 * @module services/analytics
 */

import Invoice from '../../models/Invoice.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';

// ======================================================
// MONTHLY SALES ANALYTICS
// ======================================================

/**
 * Get monthly sales analytics
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Date filters
 * @returns {Array} Monthly sales data
 */
export const getMonthlySales = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear } = filters;

  const baseFilter = {
    dealer: dealerId,
    isDeleted: false,
    status: 'GENERATED',
  };

  // Apply date filters
  if (fromDate || toDate) {
    baseFilter.invoiceDate = {};
    if (fromDate) baseFilter.invoiceDate.$gte = new Date(fromDate);
    if (toDate) baseFilter.invoiceDate.$lte = new Date(toDate);
  }

  if (financialYear) {
    baseFilter.financialYear = financialYear;
  }

  try {
    const sales = await Invoice.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: {
            year: { $year: '$invoiceDate' },
            month: { $month: '$invoiceDate' },
          },
          invoiceCount: { $sum: 1 },
          revenue: { $sum: '$totals.grandTotal' },
          tax: { $sum: '$totals.totalTax' },
          averageValue: { $avg: '$totals.grandTotal' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Format response
    const formatted = sales.map((s) => ({
      month: `${s._id.year}-${String(s._id.month).padStart(2, '0')}`,
      invoiceCount: s.invoiceCount,
      revenue: Math.round(s.revenue),
      tax: Math.round(s.tax),
      averageInvoiceValue: Math.round(s.averageValue),
    }));

    logger.info('Monthly sales retrieved', {
      dealerId,
      months: formatted.length,
    });

    return formatted;
  } catch (error) {
    logger.error('Failed to get monthly sales', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// YEARLY SALES ANALYTICS
// ======================================================

/**
 * Get yearly sales analytics
 * @param {string} dealerId - Dealer ID
 * @returns {Array} Yearly sales data
 */
export const getYearlySales = async (dealerId) => {
  try {
    const sales = await Invoice.aggregate([
      {
        $match: {
          dealer: dealerId,
          isDeleted: false,
          status: 'GENERATED',
        },
      },
      {
        $group: {
          _id: { $year: '$invoiceDate' },
          invoiceCount: { $sum: 1 },
          revenue: { $sum: '$totals.grandTotal' },
          tax: { $sum: '$totals.totalTax' },
          averageValue: { $avg: '$totals.grandTotal' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const formatted = sales.map((s) => ({
      year: s._id,
      invoiceCount: s.invoiceCount,
      revenue: Math.round(s.revenue),
      tax: Math.round(s.tax),
      averageInvoiceValue: Math.round(s.averageValue),
    }));

    logger.info('Yearly sales retrieved', {
      dealerId,
      years: formatted.length,
    });

    return formatted;
  } catch (error) {
    logger.error('Failed to get yearly sales', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// PRODUCT-WISE SALES ANALYTICS
// ======================================================

/**
 * Get product-wise sales analytics
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Date filters
 * @returns {Array} Product sales data
 */
export const getProductSales = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear, limit = 10 } = filters;

  const baseFilter = {
    dealer: dealerId,
    isDeleted: false,
    status: 'GENERATED',
  };

  if (fromDate || toDate) {
    baseFilter.invoiceDate = {};
    if (fromDate) baseFilter.invoiceDate.$gte = new Date(fromDate);
    if (toDate) baseFilter.invoiceDate.$lte = new Date(toDate);
  }

  if (financialYear) {
    baseFilter.financialYear = financialYear;
  }

  try {
    const sales = await Invoice.aggregate([
      { $match: baseFilter },
      { $unwind: '$products' },
      {
        $group: {
          _id: '$products.productName',
          unitsSold: { $sum: '$products.quantity' },
          revenue: { $sum: '$products.lineTotal' },
          tax: { $sum: '$products.totalTax' },
          averagePrice: { $avg: '$products.sellingPrice' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: parseInt(limit) },
    ]);

    const formatted = sales.map((s) => ({
      productName: s._id,
      unitsSold: s.unitsSold,
      revenue: Math.round(s.revenue),
      tax: Math.round(s.tax),
      averagePrice: Math.round(s.averagePrice),
    }));

    logger.info('Product sales retrieved', {
      dealerId,
      products: formatted.length,
    });

    return formatted;
  } catch (error) {
    logger.error('Failed to get product sales', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// BRAND-WISE SALES ANALYTICS
// ======================================================

/**
 * Get brand-wise sales analytics
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Date filters
 * @returns {Array} Brand sales data
 */
export const getBrandSales = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear, limit = 10 } = filters;

  const baseFilter = {
    dealer: dealerId,
    isDeleted: false,
    status: 'GENERATED',
  };

  if (fromDate || toDate) {
    baseFilter.invoiceDate = {};
    if (fromDate) baseFilter.invoiceDate.$gte = new Date(fromDate);
    if (toDate) baseFilter.invoiceDate.$lte = new Date(toDate);
  }

  if (financialYear) {
    baseFilter.financialYear = financialYear;
  }

  try {
    const sales = await Invoice.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$tractor.brand',
          invoiceCount: { $sum: 1 },
          revenue: { $sum: '$totals.grandTotal' },
          tax: { $sum: '$totals.totalTax' },
          averageValue: { $avg: '$totals.grandTotal' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: parseInt(limit) },
    ]);

    const formatted = sales.map((s) => ({
      brand: s._id || 'Unknown',
      invoiceCount: s.invoiceCount,
      revenue: Math.round(s.revenue),
      tax: Math.round(s.tax),
      averageInvoiceValue: Math.round(s.averageValue),
    }));

    logger.info('Brand sales retrieved', {
      dealerId,
      brands: formatted.length,
    });

    return formatted;
  } catch (error) {
    logger.error('Failed to get brand sales', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// FINANCE-WISE SALES ANALYTICS
// ======================================================

/**
 * Get finance-wise sales analytics
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Date filters
 * @returns {Array} Finance sales data
 */
export const getFinanceSales = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear } = filters;

  const baseFilter = {
    dealer: dealerId,
    isDeleted: false,
    status: 'GENERATED',
  };

  if (fromDate || toDate) {
    baseFilter.invoiceDate = {};
    if (fromDate) baseFilter.invoiceDate.$gte = new Date(fromDate);
    if (toDate) baseFilter.invoiceDate.$lte = new Date(toDate);
  }

  if (financialYear) {
    baseFilter.financialYear = financialYear;
  }

  try {
    const sales = await Invoice.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$finance.financeType',
          invoiceCount: { $sum: 1 },
          revenue: { $sum: '$totals.grandTotal' },
          financeCharges: { $sum: '$finance.financeCharges' },
          totalAmount: {
            $sum: { $add: ['$totals.grandTotal', '$finance.financeCharges'] },
          },
        },
      },
      { $sort: { revenue: -1 } },
    ]);

    const formatted = sales.map((s) => ({
      financeType: s._id || 'CASH',
      invoiceCount: s.invoiceCount,
      revenue: Math.round(s.revenue),
      financeCharges: Math.round(s.financeCharges),
      totalAmount: Math.round(s.totalAmount),
    }));

    logger.info('Finance sales retrieved', {
      dealerId,
      types: formatted.length,
    });

    return formatted;
  } catch (error) {
    logger.error('Failed to get finance sales', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// PAYMENT MODE ANALYTICS
// ======================================================

/**
 * Get payment mode analytics
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Date filters
 * @returns {Array} Payment mode data
 */
export const getPaymentModeAnalytics = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear } = filters;

  const baseFilter = {
    dealer: dealerId,
  };

  if (fromDate || toDate) {
    baseFilter.paymentDate = {};
    if (fromDate) baseFilter.paymentDate.$gte = new Date(fromDate);
    if (toDate) baseFilter.paymentDate.$lte = new Date(toDate);
  }

  try {
    // Import PaymentHistory model
    const PaymentHistory = (await import('../../models/PaymentHistory.js')).default;

    const payments = await PaymentHistory.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$paymentMode',
          transactionCount: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          averageAmount: { $avg: '$amount' },
        },
      },
      { $sort: { totalAmount: -1 } },
    ]);

    const formatted = payments.map((p) => ({
      paymentMode: p._id || 'Unknown',
      transactionCount: p.transactionCount,
      totalAmount: Math.round(p.totalAmount),
      averageAmount: Math.round(p.averageAmount),
      percentage: 0, // Will be calculated after
    }));

    // Calculate percentages
    const totalAmount = formatted.reduce((sum, p) => sum + p.totalAmount, 0);
    formatted.forEach((p) => {
      p.percentage = totalAmount > 0 ? ((p.totalAmount / totalAmount) * 100).toFixed(2) : 0;
    });

    logger.info('Payment mode analytics retrieved', {
      dealerId,
      modes: formatted.length,
    });

    return formatted;
  } catch (error) {
    logger.error('Failed to get payment mode analytics', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// CUSTOMER ACQUISITION ANALYTICS
// ======================================================

/**
 * Get customer acquisition analytics
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Date filters
 * @returns {Object} Customer analytics
 */
export const getCustomerAnalytics = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear } = filters;

  const baseFilter = {
    dealer: dealerId,
    isDeleted: false,
  };

  if (fromDate || toDate) {
    baseFilter.invoiceDate = {};
    if (fromDate) baseFilter.invoiceDate.$gte = new Date(fromDate);
    if (toDate) baseFilter.invoiceDate.$lte = new Date(toDate);
  }

  if (financialYear) {
    baseFilter.financialYear = financialYear;
  }

  try {
    const [uniqueCustomers, repeatingCustomers, highValueCustomers] = await Promise.all([
      Invoice.aggregate([
        { $match: baseFilter },
        { $group: { _id: '$customer.mobile' } },
        { $count: 'total' },
      ]),
      Invoice.aggregate([
        { $match: baseFilter },
        { $group: { _id: '$customer.mobile', count: { $sum: 1 } } },
        { $match: { count: { $gt: 1 } } },
        { $count: 'total' },
      ]),
      Invoice.aggregate([
        { $match: baseFilter },
        { $group: { _id: '$customer.mobile', totalSpent: { $sum: '$totals.grandTotal' } } },
        { $sort: { totalSpent: -1 } },
        { $limit: 10 },
      ]),
    ]);

    logger.info('Customer analytics retrieved', {
      dealerId,
    });

    return {
      uniqueCustomers: uniqueCustomers[0]?.total || 0,
      repeatingCustomers: repeatingCustomers[0]?.total || 0,
      highValueCustomers: highValueCustomers.map((c) => ({
        customer: c._id,
        totalSpent: Math.round(c.totalSpent),
      })),
    };
  } catch (error) {
    logger.error('Failed to get customer analytics', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

export default {
  getMonthlySales,
  getYearlySales,
  getProductSales,
  getBrandSales,
  getFinanceSales,
  getPaymentModeAnalytics,
  getCustomerAnalytics,
};

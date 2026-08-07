/**
 * Reports Service
 *
 * Core business logic for report generation operations.
 * Provides compliant GST, sales, payment, and custom reports.
 *
 * @module services/reports
 */

import Invoice from '../../models/Invoice.js';
import PaymentHistory from '../../models/PaymentHistory.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';

// ======================================================
// GST REPORT SERVICE
// ======================================================

/**
 * Generate GST compliance report
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filters (financialYear, month, fromDate, toDate)
 * @returns {Object} GST report data
 */
export const getGstReport = async (dealerId, filters = {}) => {
  const { financialYear, month, fromDate, toDate } = filters;

  const baseFilter = {
    dealer: dealerId,
    isDeleted: false,
    status: 'GENERATED',
  };

  // Build date filter
  if (month && financialYear) {
    // Convert financial year and month to actual date range
    const year = parseInt(financialYear.split('-')[0]);
    const monthNum = parseInt(month);
    const startDate = new Date(monthNum < 4 ? year : year - 1, monthNum - 1, 1);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 1);
    baseFilter.invoiceDate = { $gte: startDate, $lt: endDate };
  } else if (fromDate || toDate) {
    baseFilter.invoiceDate = {};
    if (fromDate) baseFilter.invoiceDate.$gte = new Date(fromDate);
    if (toDate) baseFilter.invoiceDate.$lte = new Date(toDate);
  } else if (financialYear) {
    baseFilter.financialYear = financialYear;
  }

  try {
    const [gstSummary, invoiceDetails] = await Promise.all([
      Invoice.aggregate([
        { $match: baseFilter },
        {
          $group: {
            _id: null,
            totalInvoices: { $sum: 1 },
            totalTaxableAmount: { $sum: '$totals.subtotal' },
            totalCGST: { $sum: '$totals.totalCGST' },
            totalSGST: { $sum: '$totals.totalSGST' },
            totalIGST: { $sum: '$totals.totalIGST' },
            totalTax: { $sum: '$totals.totalTax' },
            grandTotal: { $sum: '$totals.grandTotal' },
          },
        },
      ]),
      Invoice.find(baseFilter)
        .select('invoiceNumber invoiceDate customer.fullName totals.subtotal totals.totalCGST totals.totalSGST totals.totalIGST totals.totalTax totals.grandTotal')
        .sort({ invoiceDate: -1 })
        .lean(),
    ]);

    const summary = gstSummary[0] || {
      totalInvoices: 0,
      totalTaxableAmount: 0,
      totalCGST: 0,
      totalSGST: 0,
      totalIGST: 0,
      totalTax: 0,
      grandTotal: 0,
    };

    logger.info('GST report generated', {
      dealerId,
      invoiceCount: summary.totalInvoices,
    });

    return {
      summary: {
        totalInvoices: summary.totalInvoices,
        totalTaxableAmount: Math.round(summary.totalTaxableAmount),
        totalCGST: Math.round(summary.totalCGST),
        totalSGST: Math.round(summary.totalSGST),
        totalIGST: Math.round(summary.totalIGST),
        totalTax: Math.round(summary.totalTax),
        grandTotal: Math.round(summary.grandTotal),
      },
      invoices: invoiceDetails.map((inv) => ({
        invoiceNumber: inv.invoiceNumber,
        date: inv.invoiceDate,
        customer: inv.customer?.fullName,
        taxableAmount: Math.round(inv.totals?.subtotal || 0),
        cgst: Math.round(inv.totals?.totalCGST || 0),
        sgst: Math.round(inv.totals?.totalSGST || 0),
        igst: Math.round(inv.totals?.totalIGST || 0),
        tax: Math.round(inv.totals?.totalTax || 0),
        grandTotal: Math.round(inv.totals?.grandTotal || 0),
      })),
    };
  } catch (error) {
    logger.error('Failed to generate GST report', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// SALES REGISTER REPORT SERVICE
// ======================================================

/**
 * Generate sales register report
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filters
 * @returns {Array} Sales register data
 */
export const getSalesRegister = async (dealerId, filters = {}) => {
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
    const invoices = await Invoice.find(baseFilter)
      .select(
        'invoiceNumber invoiceDate customer.fullName customer.mobile tractor.productName products totals.subtotal totals.totalCGST totals.totalSGST totals.totalIGST totals.grandTotal'
      )
      .sort({ invoiceDate: -1 })
      .lean();

    const register = invoices.map((inv) => ({
      invoiceNumber: inv.invoiceNumber,
      date: inv.invoiceDate,
      customer: inv.customer?.fullName,
      mobile: inv.customer?.mobile,
      product: inv.tractor?.productName,
      units: inv.products?.reduce((sum, p) => sum + p.quantity, 0) || 0,
      taxableAmount: Math.round(inv.totals?.subtotal || 0),
      cgst: Math.round(inv.totals?.totalCGST || 0),
      sgst: Math.round(inv.totals?.totalSGST || 0),
      igst: Math.round(inv.totals?.totalIGST || 0),
      tax: Math.round((inv.totals?.totalCGST || 0) + (inv.totals?.totalSGST || 0) + (inv.totals?.totalIGST || 0)),
      amount: Math.round(inv.totals?.grandTotal || 0),
    }));

    logger.info('Sales register generated', {
      dealerId,
      invoiceCount: register.length,
    });

    return register;
  } catch (error) {
    logger.error('Failed to generate sales register', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// PAYMENT REPORT SERVICE
// ======================================================

/**
 * Generate payment report
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filters
 * @returns {Array} Payment report data
 */
export const getPaymentReport = async (dealerId, filters = {}) => {
  const { status, paymentMode, fromDate, toDate } = filters;

  const baseFilter = {
    dealer: dealerId,
  };

  if (fromDate || toDate) {
    baseFilter.paymentDate = {};
    if (fromDate) baseFilter.paymentDate.$gte = new Date(fromDate);
    if (toDate) baseFilter.paymentDate.$lte = new Date(toDate);
  }

  if (paymentMode) {
    baseFilter.paymentMode = paymentMode;
  }

  try {
    const payments = await PaymentHistory.find(baseFilter)
      .populate('invoice', 'invoiceNumber customer.fullName totals.grandTotal')
      .populate('user', 'firstName lastName')
      .select('invoice paymentMode amount reference status paymentDate user')
      .sort({ paymentDate: -1 })
      .lean();

    const report = payments.map((p) => ({
      invoiceNumber: p.invoice?.invoiceNumber,
      customer: p.invoice?.invoice?.customer?.fullName,
      invoiceAmount: Math.round(p.invoice?.totals?.grandTotal || 0),
      paymentMode: p.paymentMode,
      amount: Math.round(p.amount),
      reference: p.reference,
      status: p.status,
      date: p.paymentDate,
      user: `${p.user?.firstName} ${p.user?.lastName}`,
    }));

    logger.info('Payment report generated', {
      dealerId,
      paymentCount: report.length,
    });

    return report;
  } catch (error) {
    logger.error('Failed to generate payment report', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// CANCELLED INVOICE REPORT SERVICE
// ======================================================

/**
 * Generate cancelled invoices report
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filters
 * @returns {Array} Cancelled invoices report
 */
export const getCancelledInvoiceReport = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear } = filters;

  const baseFilter = {
    dealer: dealerId,
    isDeleted: false,
    status: 'CANCELLED',
  };

  if (fromDate || toDate) {
    baseFilter.cancelledAt = {};
    if (fromDate) baseFilter.cancelledAt.$gte = new Date(fromDate);
    if (toDate) baseFilter.cancelledAt.$lte = new Date(toDate);
  }

  if (financialYear) {
    baseFilter.financialYear = financialYear;
  }

  try {
    const invoices = await Invoice.find(baseFilter)
      .select(
        'invoiceNumber invoiceDate cancelledAt customer.fullName tractor.productName totals.grandTotal cancelledBy'
      )
      .populate('cancelledBy', 'firstName lastName')
      .sort({ cancelledAt: -1 })
      .lean();

    const report = invoices.map((inv) => ({
      invoiceNumber: inv.invoiceNumber,
      invoiceDate: inv.invoiceDate,
      customer: inv.customer?.fullName,
      product: inv.tractor?.productName,
      amount: Math.round(inv.totals?.grandTotal || 0),
      cancelledDate: inv.cancelledAt,
      cancelledBy: `${inv.cancelledBy?.firstName} ${inv.cancelledBy?.lastName}`,
    }));

    logger.info('Cancelled invoice report generated', {
      dealerId,
      count: report.length,
    });

    return report;
  } catch (error) {
    logger.error('Failed to generate cancelled invoice report', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// PRODUCT SALES REPORT SERVICE
// ======================================================

/**
 * Generate product-wise sales report
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filters
 * @returns {Array} Product sales report
 */
export const getProductSalesReport = async (dealerId, filters = {}) => {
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
    const report = await Invoice.aggregate([
      { $match: baseFilter },
      { $unwind: '$products' },
      {
        $group: {
          _id: '$products.productName',
          totalUnits: { $sum: '$products.quantity' },
          totalRevenue: { $sum: '$products.lineTotal' },
          totalTax: { $sum: { $add: ['$products.cgstAmount', '$products.sgstAmount'] } },
          avgPrice: { $avg: '$products.sellingPrice' },
          invoiceCount: { $sum: 1 },
        },
      },
      { $sort: { totalRevenue: -1 } },
    ]);

    const formatted = report.map((r) => ({
      productName: r._id,
      units: r.totalUnits,
      revenue: Math.round(r.totalRevenue),
      tax: Math.round(r.totalTax),
      avgPrice: Math.round(r.avgPrice),
      invoiceCount: r.invoiceCount,
    }));

    logger.info('Product sales report generated', {
      dealerId,
      products: formatted.length,
    });

    return formatted;
  } catch (error) {
    logger.error('Failed to generate product sales report', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// CUSTOMER REPORT SERVICE
// ======================================================

/**
 * Generate customer report
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filters
 * @returns {Array} Customer report
 */
export const getCustomerReport = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear, limit = 100 } = filters;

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
    const report = await Invoice.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: {
            name: '$customer.fullName',
            mobile: '$customer.mobile',
            district: '$customer.district',
          },
          invoiceCount: { $sum: 1 },
          totalSpent: { $sum: '$totals.grandTotal' },
          totalTax: { $sum: '$totals.totalTax' },
          lastPurchase: { $max: '$invoiceDate' },
        },
      },
      { $sort: { totalSpent: -1 } },
      { $limit: parseInt(limit) },
    ]);

    const formatted = report.map((r) => ({
      name: r._id?.name,
      mobile: r._id?.mobile,
      district: r._id?.district,
      invoiceCount: r.invoiceCount,
      totalSpent: Math.round(r.totalSpent),
      tax: Math.round(r.totalTax),
      lastPurchase: r.lastPurchase,
      avgValue: Math.round(r.totalSpent / r.invoiceCount),
    }));

    logger.info('Customer report generated', {
      dealerId,
      customers: formatted.length,
    });

    return formatted;
  } catch (error) {
    logger.error('Failed to generate customer report', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

export default {
  getGstReport,
  getSalesRegister,
  getPaymentReport,
  getCancelledInvoiceReport,
  getProductSalesReport,
  getCustomerReport,
};

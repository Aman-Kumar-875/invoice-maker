/**
 * Dashboard Service
 *
 * Core business logic for dashboard operations.
 * Provides KPIs, recent activities, and summary statistics.
 *
 * @module services/dashboard
 */

import Invoice from '../../models/Invoice.js';
import AuditLog from '../../models/AuditLog.js';
import PaymentHistory from '../../models/PaymentHistory.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';

// ======================================================
// DASHBOARD SUMMARY SERVICE
// ======================================================

/**
 * Get dashboard summary with all KPIs
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Date range filters
 * @returns {Object} Dashboard summary data
 */
export const getDashboardSummary = async (dealerId, filters = {}) => {
  const { fromDate, toDate, financialYear } = filters;

  // Build base filter
  const baseFilter = {
    dealer: dealerId,
    isDeleted: false,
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
    // Get invoice counts by status
    const statusCounts = await Invoice.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Get payment status counts
    const paymentCounts = await Invoice.aggregate([
      { $match: { ...baseFilter, status: 'GENERATED' } },
      {
        $group: {
          _id: '$paymentStatus',
          count: { $sum: 1 },
        },
      },
    ]);

    // Get revenue totals
    const revenueTotals = await Invoice.aggregate([
      { $match: { ...baseFilter, status: 'GENERATED' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totals.grandTotal' },
          totalTax: { $sum: '$totals.totalTax' },
        },
      },
    ]);

    // Get pending payments
    const pendingPayments = await Invoice.aggregate([
      { $match: { ...baseFilter, status: 'GENERATED', paymentStatus: { $in: ['UNPAID', 'PARTIAL'] } } },
      {
        $group: {
          _id: null,
          totalPending: { $sum: { $subtract: ['$totals.grandTotal', '$payment.paidAmount'] } },
          count: { $sum: 1 },
        },
      },
    ]);

    // Today's revenue
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayRevenue = await Invoice.aggregate([
      {
        $match: {
          ...baseFilter,
          status: 'GENERATED',
          invoiceDate: { $gte: today, $lt: tomorrow },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totals.grandTotal' },
        },
      },
    ]);

    // Get average invoice value
    const avgInvoiceValue = await Invoice.aggregate([
      { $match: { ...baseFilter, status: 'GENERATED' } },
      {
        $group: {
          _id: null,
          avgValue: { $avg: '$totals.grandTotal' },
        },
      },
    ]);

    // Parse results
    const statusMap = {};
    statusCounts.forEach((s) => {
      statusMap[s._id] = s.count;
    });

    const paymentMap = {};
    paymentCounts.forEach((p) => {
      paymentMap[p._id] = p.count;
    });

    const revenue = revenueTotals[0] || { totalRevenue: 0, totalTax: 0 };
    const pending = pendingPayments[0] || { totalPending: 0, count: 0 };
    const today_revenue = todayRevenue[0] || { total: 0 };
    const avg_value = avgInvoiceValue[0] || { avgValue: 0 };

    logger.info('Dashboard summary retrieved', {
      dealerId,
      totalInvoices: statusMap.GENERATED || 0,
    });

    return {
      // Invoice counts
      totalInvoices: Object.values(statusMap).reduce((a, b) => a + b, 0),
      draftInvoices: statusMap.DRAFT || 0,
      generatedInvoices: statusMap.GENERATED || 0,
      cancelledInvoices: statusMap.CANCELLED || 0,
      voidInvoices: statusMap.VOID || 0,

      // Revenue
      totalRevenue: Math.round(revenue.totalRevenue),
      totalTax: Math.round(revenue.totalTax),
      todayRevenue: Math.round(today_revenue.total),
      averageInvoiceValue: Math.round(avg_value.avgValue),

      // Payments
      paidInvoices: paymentMap.PAID || 0,
      partialPayments: paymentMap.PARTIAL || 0,
      unpaidInvoices: paymentMap.UNPAID || 0,
      pendingPayments: Math.round(pending.totalPending),
      pendingPaymentsCount: pending.count || 0,

      // Additional metrics
      completionRate: statusMap.GENERATED
        ? ((statusMap.GENERATED / Object.values(statusMap).reduce((a, b) => a + b, 0)) * 100).toFixed(2)
        : 0,
      collectionRate: statusMap.GENERATED
        ? (((paymentMap.PAID || 0) / statusMap.GENERATED) * 100).toFixed(2)
        : 0,
    };
  } catch (error) {
    logger.error('Failed to get dashboard summary', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// RECENT INVOICES SERVICE
// ======================================================

/**
 * Get recently created or updated invoices
 * @param {string} dealerId - Dealer ID
 * @param {number} limit - Number of invoices to return
 * @returns {Array} Recent invoices
 */
export const getRecentInvoices = async (dealerId, limit = 10) => {
  try {
    const invoices = await Invoice.find({
      dealer: dealerId,
      isDeleted: false,
    })
      .select(
        'invoiceNumber customer.fullName customer.mobile tractor.productName totals.grandTotal status paymentStatus createdAt'
      )
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .lean();

    return invoices;
  } catch (error) {
    logger.error('Failed to get recent invoices', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// RECENT ACTIVITIES SERVICE
// ======================================================

/**
 * Get recent audit activities
 * @param {string} dealerId - Dealer ID
 * @param {number} limit - Number of activities to return
 * @returns {Array} Recent activities
 */
export const getRecentActivities = async (dealerId, limit = 20) => {
  try {
    const activities = await AuditLog.find({
      dealer: dealerId,
    })
      .populate('user', 'firstName lastName email')
      .select('action timestamp user details entityType entityId')
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .lean();

    // Map activities to user-friendly format
    const formattedActivities = activities.map((activity) => ({
      id: activity._id,
      action: activity.action,
      description: formatActivityDescription(activity.action, activity.details),
      user: activity.user?.firstName + ' ' + activity.user?.lastName,
      timestamp: activity.timestamp,
      entityType: activity.entityType,
      entityId: activity.entityId,
    }));

    return formattedActivities;
  } catch (error) {
    logger.error('Failed to get recent activities', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// DASHBOARD METRICS SERVICE
// ======================================================

/**
 * Get comprehensive dashboard metrics
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filters
 * @returns {Object} Comprehensive metrics
 */
export const getDashboardMetrics = async (dealerId, filters = {}) => {
  try {
    const [summary, recent, activities] = await Promise.all([
      getDashboardSummary(dealerId, filters),
      getRecentInvoices(dealerId, 10),
      getRecentActivities(dealerId, 15),
    ]);

    return {
      summary,
      recentInvoices: recent,
      recentActivities: activities,
      generatedAt: new Date(),
    };
  } catch (error) {
    logger.error('Failed to get dashboard metrics', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// HELPER FUNCTIONS
// ======================================================

/**
 * Format activity action to user-friendly description
 * @param {string} action - Action type
 * @param {Object} details - Action details
 * @returns {string} Formatted description
 */
const formatActivityDescription = (action, details) => {
  const descriptions = {
    INVOICE_CREATED: `Draft invoice created`,
    INVOICE_GENERATED: `Invoice ${details?.invoiceNumber} generated`,
    INVOICE_CANCELLED: `Invoice ${details?.invoiceNumber} cancelled`,
    PAYMENT_UPDATED: `Payment updated - ${details?.paymentMode}`,
    PDF_GENERATED: `PDF generated for invoice ${details?.invoiceNumber}`,
    INVOICE_SHARED_EMAIL: `Invoice shared via email`,
    INVOICE_SHARED_WHATSAPP: `Invoice shared via WhatsApp`,
    USER_CREATED: `User created`,
    USER_ACTIVATED: `User activated`,
    USER_DEACTIVATED: `User deactivated`,
    SETTINGS_UPDATED: `Settings updated`,
  };

  return descriptions[action] || action;
};

export default {
  getDashboardSummary,
  getRecentInvoices,
  getRecentActivities,
  getDashboardMetrics,
};

/**
 * Payment Controller
 *
 * Handles invoice payment operations.
 * Features:
 * - Payment updates with full audit trail
 * - Partial payment support
 * - Multiple payment modes
 * - Payment history tracking
 *
 * @module controllers/payment
 */

import { HTTP_STATUS } from '../../constants/index.js';
import ResponseBuilder from '../../utils/ResponseBuilder.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';
import Invoice from '../../models/Invoice.js';
import PaymentHistory from '../../models/PaymentHistory.js';
import AuditLog from '../../models/AuditLog.js';

// ======================================================
// UPDATE PAYMENT
// ======================================================

/**
 * PATCH /api/v1/invoices/:id/payment
 * Update invoice payment status and details
 */
export const updatePayment = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { paymentMode, amount, status, reference, remarks } = req.body;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Get invoice
  const invoice = await Invoice.findOne({
    _id: id,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  // Check access for invoice_user
  if (req.user.role === 'invoice_user' && invoice.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403, 'ACCESS_DENIED');
  }

  // Can only update payment for generated invoices
  if (invoice.status !== 'GENERATED') {
    throw new AppError(
      'Payment can only be updated for generated invoices',
      400,
      'INVOICE_NOT_GENERATED'
    );
  }

  // Validate payment amount
  if (amount <= 0) {
    throw new AppError('Payment amount must be greater than 0', 400, 'INVALID_PAYMENT_AMOUNT');
  }

  if (amount > invoice.totals.grandTotal) {
    throw new AppError(
      'Payment amount cannot exceed grand total',
      400,
      'PAYMENT_EXCEEDS_TOTAL'
    );
  }

  try {
    // Calculate previous paid amount
    const previousPaidAmount = invoice.payment?.paidAmount || 0;
    const newPaidAmount = previousPaidAmount + amount;

    // Determine payment status
    let finalPaymentStatus = status;
    if (status === 'PAID' && newPaidAmount < invoice.totals.grandTotal) {
      finalPaymentStatus = 'PARTIAL';
    }

    // Store previous payment state for audit
    const previousPayment = { ...invoice.payment };

    // Update payment information
    invoice.payment = {
      paymentMode,
      amount: newPaidAmount,
      status: finalPaymentStatus,
      reference: reference || null,
      remarks: remarks || null,
      lastUpdatedAt: new Date(),
      lastUpdatedBy: userId,
      paidAmount: newPaidAmount,
    };

    // Update invoice payment status
    invoice.paymentStatus = finalPaymentStatus;

    // Record payment in history
    const paymentRecord = await PaymentHistory.create({
      invoice: id,
      dealer: dealerId,
      user: userId,
      paymentMode,
      amount,
      reference: reference || null,
      remarks: remarks || null,
      previousStatus: previousPayment?.status || 'UNPAID',
      newStatus: finalPaymentStatus,
      previousPaidAmount,
      newPaidAmount,
      paymentDate: new Date(),
    });

    // Save invoice
    await invoice.save();

    // Create audit log
    await AuditLog.create({
      entityType: 'INVOICE',
      entityId: id,
      dealer: dealerId,
      user: userId,
      action: 'PAYMENT_UPDATED',
      details: {
        message: 'Invoice payment updated',
        invoiceNumber: invoice.invoiceNumber,
        amount,
        paymentMode,
        previousStatus: previousPayment?.status || 'UNPAID',
        newStatus: finalPaymentStatus,
        paymentRecord: paymentRecord._id,
      },
    });

    logger.info('Invoice payment updated', {
      invoiceId: id,
      dealerId,
      userId,
      amount,
      paymentMode,
      newStatus: finalPaymentStatus,
    });

    return ResponseBuilder.success(
      res,
      {
        invoiceNumber: invoice.invoiceNumber,
        paymentStatus: finalPaymentStatus,
        paidAmount: newPaidAmount,
        grandTotal: invoice.totals.grandTotal,
        balance: invoice.totals.grandTotal - newPaidAmount,
        payment: invoice.payment,
      },
      'Payment updated successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    logger.error('Payment update failed', {
      invoiceId: id,
      error: error.message,
    });
    throw error;
  }
});

// ======================================================
// GET PAYMENT HISTORY
// ======================================================

/**
 * GET /api/v1/invoices/:id/payment-history
 * Get complete payment history for an invoice
 */
export const getPaymentHistory = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Get invoice
  const invoice = await Invoice.findOne({
    _id: id,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  // Check access for invoice_user
  if (req.user.role === 'invoice_user' && invoice.createdBy.toString() !== userId) {
    throw new AppError('Access denied', 403, 'ACCESS_DENIED');
  }

  // Get payment history
  const paymentHistory = await PaymentHistory.find({
    invoice: id,
    dealer: dealerId,
  })
    .populate('user', 'firstName lastName email')
    .sort({ paymentDate: -1 })
    .lean();

  // Calculate summary
  const totalPaid = paymentHistory.reduce((sum, payment) => sum + payment.amount, 0);
  const balance = invoice.totals.grandTotal - totalPaid;

  return ResponseBuilder.success(
    res,
    {
      invoiceNumber: invoice.invoiceNumber,
      grandTotal: invoice.totals.grandTotal,
      totalPaid,
      balance,
      paymentStatus: invoice.paymentStatus,
      payments: paymentHistory,
      summary: {
        totalPayments: paymentHistory.length,
        totalAmount: totalPaid,
        outstandingAmount: balance,
        isFullyPaid: balance <= 0,
      },
    },
    'Payment history retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// GET PAYMENT STATISTICS
// ======================================================

/**
 * GET /api/v1/invoices/payment/stats
 * Get payment statistics for dashboard
 */
export const getPaymentStats = asyncHandler(async (req, res, next) => {
  const { financialYear, fromDate, toDate } = req.query;
  const dealerId = req.user.dealerId;

  const filter = {
    dealer: dealerId,
    isDeleted: false,
    status: 'GENERATED',
  };

  if (financialYear) {
    filter.financialYear = financialYear;
  }

  if (fromDate || toDate) {
    filter.invoiceDate = {};
    if (fromDate) filter.invoiceDate.$gte = new Date(fromDate);
    if (toDate) filter.invoiceDate.$lte = new Date(toDate);
  }

  // Get payment status distribution
  const [paymentStats, totalRevenue, collectionStats] = await Promise.all([
    Invoice.aggregate([
      { $match: filter },
      { $group: { _id: '$paymentStatus', count: { $sum: 1 } } },
    ]),
    Invoice.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          total: { $sum: '$totals.grandTotal' },
        },
      },
    ]),
    PaymentHistory.aggregate([
      {
        $match: {
          dealer: dealerId,
          paymentDate: {
            $gte: fromDate ? new Date(fromDate) : new Date(new Date().getFullYear(), 0, 1),
            $lte: toDate ? new Date(toDate) : new Date(),
          },
        },
      },
      {
        $group: {
          _id: '$paymentMode',
          amount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  return ResponseBuilder.success(
    res,
    {
      byPaymentStatus: paymentStats,
      totalRevenue: totalRevenue[0]?.total || 0,
      collectionByMode: collectionStats,
    },
    'Payment statistics retrieved successfully',
    HTTP_STATUS.OK
  );
});

// ======================================================
// ADVANCED PAYMENT OPERATIONS
// ======================================================

/**
 * POST /api/v1/invoices/:id/payment/refund
 * Record partial or full refund
 */
export const recordRefund = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  const { refundAmount, reason, remarks } = req.body;
  const dealerId = req.user.dealerId;
  const userId = req.user.id;

  // Get invoice
  const invoice = await Invoice.findOne({
    _id: id,
    dealer: dealerId,
    isDeleted: false,
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404, 'INVOICE_NOT_FOUND');
  }

  if (!invoice.payment || invoice.payment.paidAmount <= 0) {
    throw new AppError('No payments found to refund', 400, 'NO_PAYMENT_TO_REFUND');
  }

  if (refundAmount > invoice.payment.paidAmount) {
    throw new AppError(
      'Refund amount cannot exceed paid amount',
      400,
      'REFUND_EXCEEDS_PAID_AMOUNT'
    );
  }

  try {
    // Update payment
    const previousPaidAmount = invoice.payment.paidAmount;
    invoice.payment.paidAmount -= refundAmount;
    invoice.payment.refundedAmount = (invoice.payment.refundedAmount || 0) + refundAmount;
    invoice.payment.refundDate = new Date();

    // Determine new payment status
    if (invoice.payment.paidAmount === 0) {
      invoice.paymentStatus = 'UNPAID';
    } else if (invoice.payment.paidAmount < invoice.totals.grandTotal) {
      invoice.paymentStatus = 'PARTIAL';
    }

    // Record refund in history
    await PaymentHistory.create({
      invoice: id,
      dealer: dealerId,
      user: userId,
      paymentMode: invoice.payment.paymentMode,
      amount: -refundAmount,
      reference: `REFUND_${reason}`,
      remarks: remarks || null,
      previousPaidAmount,
      newPaidAmount: invoice.payment.paidAmount,
      paymentDate: new Date(),
      isRefund: true,
    });

    // Save invoice
    await invoice.save();

    // Create audit log
    await AuditLog.create({
      entityType: 'INVOICE',
      entityId: id,
      dealer: dealerId,
      user: userId,
      action: 'PAYMENT_REFUNDED',
      details: {
        message: 'Payment refunded',
        invoiceNumber: invoice.invoiceNumber,
        refundAmount,
        reason,
        previousPaidAmount,
        newPaidAmount: invoice.payment.paidAmount,
      },
    });

    logger.info('Payment refunded', {
      invoiceId: id,
      dealerId,
      userId,
      refundAmount,
      reason,
    });

    return ResponseBuilder.success(
      res,
      {
        invoiceNumber: invoice.invoiceNumber,
        refundAmount,
        paymentStatus: invoice.paymentStatus,
        paidAmount: invoice.payment.paidAmount,
        refundedAmount: invoice.payment.refundedAmount,
      },
      'Refund recorded successfully',
      HTTP_STATUS.OK
    );
  } catch (error) {
    logger.error('Refund recording failed', {
      invoiceId: id,
      error: error.message,
    });
    throw error;
  }
});

export default {
  updatePayment,
  getPaymentHistory,
  getPaymentStats,
  recordRefund,
};

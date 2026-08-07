/**
 * Exports Service
 *
 * Core business logic for data export operations.
 * Handles background processing and format conversion.
 *
 * @module services/exports
 */

import mongoose from 'mongoose';
import Invoice from '../../models/Invoice.js';
import Master from '../../models/Master.js';
import { AppError } from '../../utils/AppError.js';
import logger from '../../logger/index.js';

// Model for tracking export jobs
const ExportJobSchema = new mongoose.Schema({
  jobId: { type: String, unique: true, required: true },
  dealer: { type: mongoose.Schema.Types.ObjectId, ref: 'Dealer', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['INVOICES', 'PRODUCTS', 'GST', 'SALES_REGISTER'], required: true },
  format: { type: String, enum: ['CSV', 'EXCEL', 'PDF'], required: true },
  status: { type: String, enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED'], default: 'PENDING' },
  filters: mongoose.Schema.Types.Mixed,
  columns: [String],
  downloadUrl: String,
  fileSize: Number,
  recordCount: Number,
  error: String,
  createdAt: { type: Date, default: Date.now },
  completedAt: Date,
  expiresAt: { type: Date, default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) }, // 7 days
  isDeleted: { type: Boolean, default: false },
});

const ExportJob = mongoose.model('ExportJob', ExportJobSchema);

// ======================================================
// EXPORT INVOICES
// ======================================================

/**
 * Create invoice export job
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {Object} options - Export options
 * @returns {Object} Job details
 */
export const createInvoiceExport = async (dealerId, userId, options = {}) => {
  const { format, filters = {}, columns } = options;

  const jobId = `EXP_INV_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const job = new ExportJob({
      jobId,
      dealer: dealerId,
      user: userId,
      type: 'INVOICES',
      format,
      filters: {
        ...filters,
        dealer: dealerId,
        isDeleted: false,
      },
      columns: columns || [
        'invoiceNumber',
        'invoiceDate',
        'customer.fullName',
        'tractor.productName',
        'totals.subtotal',
        'totals.totalTax',
        'totals.grandTotal',
        'status',
        'paymentStatus',
      ],
    });

    await job.save();

    // Trigger background processing (would be handled by queue system)
    processExportJob(jobId);

    logger.info('Invoice export job created', {
      jobId,
      dealerId,
      format,
    });

    return {
      jobId,
      status: 'PENDING',
      message: 'Export job created. You will receive a notification when ready.',
      createdAt: job.createdAt,
      expiresAt: job.expiresAt,
    };
  } catch (error) {
    logger.error('Failed to create invoice export', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// EXPORT PRODUCTS
// ======================================================

/**
 * Create product export job
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {Object} options - Export options
 * @returns {Object} Job details
 */
export const createProductExport = async (dealerId, userId, options = {}) => {
  const { format, filters = {}, columns } = options;

  const jobId = `EXP_PRD_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const job = new ExportJob({
      jobId,
      dealer: dealerId,
      user: userId,
      type: 'PRODUCTS',
      format,
      filters: {
        ...filters,
        dealer: dealerId,
        isDeleted: false,
      },
      columns: columns || [
        'productName',
        'productCode',
        'category',
        'price',
        'taxRate',
        'description',
        'status',
      ],
    });

    await job.save();

    processExportJob(jobId);

    logger.info('Product export job created', {
      jobId,
      dealerId,
      format,
    });

    return {
      jobId,
      status: 'PENDING',
      message: 'Export job created. You will receive a notification when ready.',
      createdAt: job.createdAt,
      expiresAt: job.expiresAt,
    };
  } catch (error) {
    logger.error('Failed to create product export', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// EXPORT GST REPORT
// ======================================================

/**
 * Create GST report export job
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {Object} options - Export options
 * @returns {Object} Job details
 */
export const createGstExport = async (dealerId, userId, options = {}) => {
  const { format, filters = {}, columns } = options;

  const jobId = `EXP_GST_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const job = new ExportJob({
      jobId,
      dealer: dealerId,
      user: userId,
      type: 'GST',
      format,
      filters: {
        ...filters,
        dealer: dealerId,
        isDeleted: false,
      },
      columns: columns || [
        'invoiceNumber',
        'invoiceDate',
        'customer.fullName',
        'totals.subtotal',
        'totals.totalCGST',
        'totals.totalSGST',
        'totals.totalIGST',
        'totals.totalTax',
        'totals.grandTotal',
      ],
    });

    await job.save();

    processExportJob(jobId);

    logger.info('GST report export job created', {
      jobId,
      dealerId,
      format,
    });

    return {
      jobId,
      status: 'PENDING',
      message: 'Export job created. You will receive a notification when ready.',
      createdAt: job.createdAt,
      expiresAt: job.expiresAt,
    };
  } catch (error) {
    logger.error('Failed to create GST export', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// EXPORT SALES REGISTER
// ======================================================

/**
 * Create sales register export job
 * @param {string} dealerId - Dealer ID
 * @param {string} userId - User ID
 * @param {Object} options - Export options
 * @returns {Object} Job details
 */
export const createSalesRegisterExport = async (dealerId, userId, options = {}) => {
  const { format, filters = {}, columns } = options;

  const jobId = `EXP_SAL_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  try {
    const job = new ExportJob({
      jobId,
      dealer: dealerId,
      user: userId,
      type: 'SALES_REGISTER',
      format,
      filters: {
        ...filters,
        dealer: dealerId,
        isDeleted: false,
      },
      columns: columns || [
        'invoiceNumber',
        'invoiceDate',
        'customer.fullName',
        'customer.mobile',
        'tractor.productName',
        'products.quantity',
        'products.productName',
        'products.sellingPrice',
        'products.lineTotal',
        'totals.totalTax',
        'totals.grandTotal',
      ],
    });

    await job.save();

    processExportJob(jobId);

    logger.info('Sales register export job created', {
      jobId,
      dealerId,
      format,
    });

    return {
      jobId,
      status: 'PENDING',
      message: 'Export job created. You will receive a notification when ready.',
      createdAt: job.createdAt,
      expiresAt: job.expiresAt,
    };
  } catch (error) {
    logger.error('Failed to create sales register export', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// GET EXPORT JOB STATUS
// ======================================================

/**
 * Get export job status
 * @param {string} jobId - Job ID
 * @param {string} dealerId - Dealer ID
 * @returns {Object} Job details
 */
export const getExportJobStatus = async (jobId, dealerId) => {
  try {
    const job = await ExportJob.findOne({
      jobId,
      dealer: dealerId,
      isDeleted: false,
    });

    if (!job) {
      throw new AppError('Export job not found', 404, 'EXPORT_NOT_FOUND');
    }

    return {
      jobId: job.jobId,
      type: job.type,
      format: job.format,
      status: job.status,
      recordCount: job.recordCount,
      fileSize: job.fileSize,
      downloadUrl: job.downloadUrl,
      createdAt: job.createdAt,
      completedAt: job.completedAt,
      expiresAt: job.expiresAt,
      error: job.error,
    };
  } catch (error) {
    logger.error('Failed to get export job status', {
      error: error.message,
      jobId,
    });
    throw error;
  }
};

// ======================================================
// GET EXPORT HISTORY
// ======================================================

/**
 * Get export history
 * @param {string} dealerId - Dealer ID
 * @param {Object} filters - Filter options
 * @returns {Array} Export jobs
 */
export const getExportHistory = async (dealerId, filters = {}) => {
  const { type, format, status, limit = 20, skip = 0 } = filters;

  const query = {
    dealer: dealerId,
    isDeleted: false,
  };

  if (type) query.type = type;
  if (format) query.format = format;
  if (status) query.status = status;

  try {
    const [jobs, total] = await Promise.all([
      ExportJob.find(query)
        .select('jobId type format status recordCount fileSize createdAt completedAt expiresAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ExportJob.countDocuments(query),
    ]);

    return {
      jobs,
      pagination: {
        total,
        limit,
        skip,
        hasMore: skip + jobs.length < total,
      },
    };
  } catch (error) {
    logger.error('Failed to get export history', {
      error: error.message,
      dealerId,
    });
    throw error;
  }
};

// ======================================================
// BACKGROUND PROCESSING
// ======================================================

/**
 * Process export job (background worker)
 * @param {string} jobId - Job ID
 */
export const processExportJob = async (jobId) => {
  try {
    const job = await ExportJob.findOne({ jobId });

    if (!job) return;

    // Update status to PROCESSING
    job.status = 'PROCESSING';
    await job.save();

    // Simulate data processing
    // In production, this would fetch data based on filters and format
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Mock update to COMPLETED
    job.status = 'COMPLETED';
    job.recordCount = Math.floor(Math.random() * 1000) + 100;
    job.fileSize = job.recordCount * 250; // ~250 bytes per record
    job.downloadUrl = `/api/v1/exports/download/${jobId}`;
    job.completedAt = new Date();
    await job.save();

    logger.info('Export job completed', {
      jobId,
      recordCount: job.recordCount,
      fileSize: job.fileSize,
    });
  } catch (error) {
    try {
      const job = await ExportJob.findOne({ jobId });
      if (job) {
        job.status = 'FAILED';
        job.error = error.message;
        await job.save();
      }
    } catch (e) {
      // Silent fail
    }

    logger.error('Export job failed', {
      jobId,
      error: error.message,
    });
  }
};

export { ExportJob };

export default {
  createInvoiceExport,
  createProductExport,
  createGstExport,
  createSalesRegisterExport,
  getExportJobStatus,
  getExportHistory,
  processExportJob,
};

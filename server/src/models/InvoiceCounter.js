import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

// ======================================================
// INVOICE COUNTER SCHEMA
// ======================================================

const invoiceCounterSchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // COUNTER IDENTITY
  // ======================================================
  financialYear: {
    type: String,
    required: [true, 'Financial year is required'],
    trim: true,
    match: [/^\d{4}-\d{2}$/, 'Invalid financial year format. Expected YYYY-YY (e.g., 2026-27)'],
    
  },
  documentType: {
    type: String,
    enum: {
      values: ['invoice', 'credit_note', 'debit_note', 'proforma', 'quotation', 'purchase_order'],
      message: 'Invalid document type: {VALUE}',
    },
    default: 'invoice',
    
  },

  // ======================================================
  // SEQUENCE
  // ======================================================
  invoicePrefix: {
    type: String,
    trim: true,
    uppercase: true,
    default: 'INV',
    maxlength: [10, 'Prefix cannot exceed 10 characters'],
  },
  currentSequence: {
    type: Number,
    required: true,
    default: 0,
    min: [0, 'Sequence cannot be negative'],
  },
  lastGeneratedInvoice: {
    type: String,
    trim: true,
    default: null,
  },
  lastGeneratedAt: {
    type: Date,
    default: null,
  },

  // ======================================================
  // METADATA
  // ======================================================
  totalGenerated: {
    type: Number,
    default: 0,
    min: 0,
  },
  firstGeneratedAt: {
    type: Date,
    default: null,
  },

  // ======================================================
  // STATUS
  // ======================================================
  ...statusField,

  // ======================================================
  // REMARKS
  // ======================================================
  remarks: { type: String, trim: true, default: null },

}, {
  timestamps: true,
});

// ======================================================
// PLUGINS
// ======================================================
invoiceCounterSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Unique constraint: one counter per dealer per financial year per document type
invoiceCounterSchema.index({ dealer: 1, financialYear: 1, documentType: 1 }, { unique: true });

// Compound indexes for common queries
invoiceCounterSchema.index({ dealer: 1, documentType: 1, status: 1 });
invoiceCounterSchema.index({ dealer: 1, financialYear: 1 });

// Single-field indexes
invoiceCounterSchema.index({ financialYear: 1 });
invoiceCounterSchema.index({ status: 1 });
invoiceCounterSchema.index({ createdAt: -1 });

// Soft delete filter
invoiceCounterSchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
invoiceCounterSchema.pre('find', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

invoiceCounterSchema.pre('findOne', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

invoiceCounterSchema.pre('findOneAndUpdate', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

// ======================================================
// METHODS
// ======================================================

/**
 * Generate the next invoice number atomically.
 * This method should be called within a transaction.
 *
 * @param {string} prefix - Invoice prefix (e.g., 'INV')
 * @param {number} padding - Number padding (e.g., 5)
 * @returns {string} Formatted invoice number (e.g., 'INV/2026-27/00001')
 */
invoiceCounterSchema.methods.generateInvoiceNumber = function (prefix, padding = 5) {
  const sequence = this.currentSequence + 1;
  const paddedSequence = sequence.toString().padStart(padding, '0');
  const invoiceNumber = `${prefix}/${this.financialYear}/${paddedSequence}`;

  return {
    invoiceNumber,
    sequence,
  };
};

/**
 * Increment the counter atomically.
 * This should be called using findOneAndUpdate with $inc operator.
 *
 * @param {string} invoiceNumber - The generated invoice number
 * @returns {Promise<Object>} Updated counter document
 */
invoiceCounterSchema.methods.increment = async function (invoiceNumber) {
  const updated = await this.constructor.findOneAndUpdate(
    { _id: this._id },
    {
      $inc: { currentSequence: 1, totalGenerated: 1 },
      $set: {
        lastGeneratedInvoice: invoiceNumber,
        lastGeneratedAt: new Date(),
      },
    },
    { new: true }
  );

  return updated;
};

/**
 * Reset counter to a specific sequence (for financial year change).
 * Only Super Admin should call this.
 *
 * @param {number} newSequence - New starting sequence (usually 0 or 1)
 * @returns {Promise<Object>} Updated counter document
 */
invoiceCounterSchema.methods.resetSequence = async function (newSequence = 0) {
  this.currentSequence = newSequence;
  this.totalGenerated = 0;
  this.lastGeneratedInvoice = null;
  this.lastGeneratedAt = null;
  this.firstGeneratedAt = null;
  return this.save();
};

// ======================================================
// STATICS
// ======================================================

/**
 * Get or create counter for a dealer, financial year, and document type.
 * This is the primary method for obtaining a counter.
 *
 * @param {string} dealerId - Dealer ObjectId
 * @param {string} financialYear - Financial year (e.g., '2026-27')
 * @param {string} documentType - Document type (default: 'invoice')
 * @param {string} prefix - Invoice prefix (default: 'INV')
 * @returns {Promise<Object>} Counter document
 */
invoiceCounterSchema.statics.getOrCreate = async function (dealerId, financialYear, documentType = 'invoice', prefix = 'INV') {
  const counter = await this.findOneAndUpdate(
    { dealer: dealerId, financialYear, documentType },
    {
      $setOnInsert: {
        dealer: dealerId,
        financialYear,
        documentType,
        invoicePrefix: prefix,
        currentSequence: 0,
        status: STATUS.ACTIVE,
      },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  return counter;
};

/**
 * Get counter for a specific dealer, financial year, and document type.
 *
 * @param {string} dealerId - Dealer ObjectId
 * @param {string} financialYear - Financial year
 * @param {string} documentType - Document type
 * @returns {Promise<Object>} Counter document
 */
invoiceCounterSchema.statics.findByDealerAndYear = function (dealerId, financialYear, documentType = 'invoice') {
  return this.findOne({
    dealer: dealerId,
    financialYear,
    documentType,
    status: STATUS.ACTIVE,
    isDeleted: false,
  });
};

/**
 * Get all counters for a dealer.
 *
 * @param {string} dealerId - Dealer ObjectId
 * @param {string} documentType - Optional document type filter
 * @returns {Promise<Array>} Array of counter documents
 */
invoiceCounterSchema.statics.findByDealer = function (dealerId, documentType = null) {
  const filter = { dealer: dealerId, status: STATUS.ACTIVE, isDeleted: false };

  if (documentType) {
    filter.documentType = documentType;
  }

  return this.find(filter).sort({ financialYear: -1, documentType: 1 });
};

/**
 * Get current financial year in YYYY-YY format.
 * Financial year in India starts on April 1.
 *
 * @param {Date} date - Date to calculate financial year for (default: now)
 * @returns {string} Financial year (e.g., '2026-27')
 */
invoiceCounterSchema.statics.getCurrentFinancialYear = function (date = new Date()) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1-indexed

  // If month is April (4) or later, it's the current year's financial year
  // If month is before April, it's the previous year's financial year
  if (month >= 4) {
    return `${year}-${(year + 1).toString().slice(-2)}`;
  } else {
    return `${year - 1}-${year.toString().slice(-2)}`;
  }
};

/**
 * Get financial year for a specific date.
 *
 * @param {Date} date - Date to calculate financial year for
 * @returns {string} Financial year
 */
invoiceCounterSchema.statics.getFinancialYearForDate = function (date) {
  return invoiceCounterSchema.getCurrentFinancialYear(date);
};

/**
 * Generate next invoice number atomically.
 * This is the safest method - uses MongoDB's atomic operations.
 *
 * @param {string} dealerId - Dealer ObjectId
 * @param {string} financialYear - Financial year
 * @param {string} documentType - Document type
 * @param {string} prefix - Invoice prefix
 * @param {number} padding - Number padding
 * @returns {Promise<Object>} Object with invoiceNumber and sequence
 */
invoiceCounterSchema.statics.generateNextNumber = async function (
  dealerId,
  financialYear,
  documentType = 'invoice',
  prefix = 'INV',
  padding = 5
) {
  // Get or create counter
  const counter = await this.getOrCreate(dealerId, financialYear, documentType, prefix);

  // Generate invoice number
  const { invoiceNumber, sequence } = counter.generateInvoiceNumber(prefix, padding);

  // Atomically increment the counter
  const updatedCounter = await counter.increment(invoiceNumber);

  return {
    invoiceNumber,
    sequence,
    counter: updatedCounter,
  };
};

export default mongoose.model('InvoiceCounter', invoiceCounterSchema);
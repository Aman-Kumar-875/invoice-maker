import mongoose from 'mongoose';
import { dealerReference } from './fragments/common.js';

/**
 * AI Extraction Log
 *
 * Stores only structured extracted data from AI processing.
 * NEVER stores uploaded images.
 * NEVER stores Aadhaar numbers.
 *
 * Purpose:
 * - Audit trail for AI extractions
 * - Debugging failed extractions
 * - Performance tracking
 * - Future ML model improvement
 */
const aiExtractionSchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // EXTRACTION IDENTITY
  // ======================================================
  sessionId: {
    type: String,
    trim: true,
    default: null,
    
  },
  extractionType: {
    type: String,
    enum: ['full_invoice', 'chassis_only', 'aadhaar_only'],
    default: 'full_invoice',
  },

  // ======================================================
  // EXTRACTED DATA (structured only, no images)
  // ======================================================
  extractedData: {
    customer: {
      name: { type: String, trim: true, default: null },
      fatherOrHusbandName: { type: String, trim: true, default: null },
      dateOfBirth: { type: String, trim: true, default: null },
      gender: { type: String, trim: true, default: null },
      mobileNumber: { type: String, trim: true, default: null },
      address: { type: String, trim: true, default: null },
      villageOrPostOffice: { type: String, trim: true, default: null },
      tehsil: { type: String, trim: true, default: null },
      district: { type: String, trim: true, default: null },
      state: { type: String, trim: true, default: null },
      pincode: { type: String, trim: true, default: null },
    },
    tractor: {
      manufacturer: { type: String, trim: true, default: null },
      model: { type: String, trim: true, default: null },
      engineNumber: { type: String, trim: true, uppercase: true, default: null },
      chassisNumber: { type: String, trim: true, uppercase: true, default: null },
      manufacturingYear: { type: String, trim: true, default: null },
      powerKW: { type: String, trim: true, default: null },
      powerHP: { type: String, trim: true, default: null },
      color: { type: String, trim: true, default: null },
      cubicCapacity: { type: String, trim: true, default: null },
      fuelType: { type: String, trim: true, default: null },
    },
  },

  // ======================================================
  // CONFIDENCE & QUALITY
  // ======================================================
  confidence: {
    overall: { type: Number, min: 0, max: 100, default: null },
    customer: { type: Number, min: 0, max: 100, default: null },
    tractor: { type: Number, min: 0, max: 100, default: null },
  },
  fieldsExtracted: {
    type: Number,
    default: 0,
    min: 0,
  },
  fieldsTotal: {
    type: Number,
    default: 0,
    min: 0,
  },
  extractionDuration: {
    type: Number, // milliseconds
    default: null,
  },

  // ======================================================
  // AI RESPONSE (for debugging, no images or Aadhaar numbers)
  // ======================================================
  rawResponse: {
    type: String,
    default: null,
    select: false, // Not returned by default queries
  },
  modelUsed: {
    type: String,
    trim: true,
    default: null,
  },
  promptTokens: {
    type: Number,
    default: null,
  },
  completionTokens: {
    type: Number,
    default: null,
  },
  totalTokens: {
    type: Number,
    default: null,
  },

  // ======================================================
  // STATUS
  // ======================================================
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILED', 'PARTIAL'],
    default: 'SUCCESS',
    
  },
  errorMessage: {
    type: String,
    trim: true,
    default: null,
  },
  errorCode: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // AUDIT
  // ======================================================
  extractedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    
  },
  ipAddress: {
    type: String,
    trim: true,
    default: null,
  },
  userAgent: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // INVOICE REFERENCE (if invoice was created from this extraction)
  // ======================================================
  invoiceCreated: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Invoice',
    default: null,
  },

  // ======================================================
  // IMAGE METADATA (NOT the images themselves)
  // ======================================================
  images: {
    aadhaarFront: {
      fileName: { type: String, trim: true, default: null },
      mimeType: { type: String, trim: true, default: null },
      size: { type: Number, default: null },
    },
    aadhaarBack: {
      fileName: { type: String, trim: true, default: null },
      mimeType: { type: String, trim: true, default: null },
      size: { type: Number, default: null },
    },
    chassisPlate: {
      fileName: { type: String, trim: true, default: null },
      mimeType: { type: String, trim: true, default: null },
      size: { type: Number, default: null },
    },
  },

  // ======================================================
  // REMARKS
  // ======================================================
  remarks: { type: String, trim: true, default: null },

}, {
  timestamps: true,
});

// ======================================================
// INDEXES
// ======================================================

// Primary query: extraction history for a dealer
aiExtractionSchema.index({ dealer: 1, createdAt: -1 });

// Status-based queries
aiExtractionSchema.index({ dealer: 1, status: 1, createdAt: -1 });

// User-based queries
aiExtractionSchema.index({ extractedBy: 1, createdAt: -1 });

// Session lookup
aiExtractionSchema.index({ sessionId: 1 });

// Invoice reference
aiExtractionSchema.index({ invoiceCreated: 1 });

// ======================================================
// METHODS
// ======================================================

aiExtractionSchema.methods.getExtractionRate = function () {
  if (this.fieldsTotal === 0) return 0;
  return Math.round((this.fieldsExtracted / this.fieldsTotal) * 100);
};

aiExtractionSchema.methods.linkToInvoice = function (invoiceId) {
  this.invoiceCreated = invoiceId;
  return this.save();
};

// ======================================================
// STATICS
// ======================================================

aiExtractionSchema.statics.getSuccessRate = async function (dealerId) {
  const [total, success] = await Promise.all([
    this.countDocuments({ dealer: dealerId }),
    this.countDocuments({ dealer: dealerId, status: 'SUCCESS' }),
  ]);
  return total > 0 ? Math.round((success / total) * 100) : 0;
};

aiExtractionSchema.statics.getRecentByUser = function (userId, limit = 10) {
  return this.find({ extractedBy: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('-rawResponse');
};

export default mongoose.model('AiExtraction', aiExtractionSchema);
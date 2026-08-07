import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference } from './fragments/common.js';

/**
 * Master collection for dealer-configurable reference data.
 *
 * Uses a single collection with 'type' discriminator instead of separate collections.
 * This allows dealers to manage all their reference data through a unified API
 * without creating new collections for each type.
 *
 * Types: product, customer, bank, transport, state, hsn
 * Future types can be added without schema changes.
 */
const masterSchema = new mongoose.Schema({
  // ======================================================
  // TENANT
  // ======================================================
  ...dealerReference,

  // ======================================================
  // TYPE DISCRIMINATOR
  // ======================================================
  type: {
    type: String,
    enum: {
      values: ['product', 'customer', 'bank', 'transport', 'state', 'hsn'],
      message: 'Invalid master type: {VALUE}',
    },
    required: [true, 'Master type is required'],
    
  },

  // ======================================================
  // IDENTITY
  // ======================================================
  code: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [200, 'Name cannot exceed 200 characters'],
    
  },
  description: {
    type: String,
    trim: true,
    default: null,
  },

  // ======================================================
  // STATUS
  // ======================================================
  ...statusField,

  // ======================================================
  // PRODUCT FIELDS (type === 'product')
  // ======================================================
  product: {
    hsnCode: { type: String, trim: true, uppercase: true, default: null },
    unit: { type: String, trim: true, default: 'Nos' },
    rate: { type: Number, default: 0, min: 0 },
    purchaseRate: { type: Number, default: 0, min: 0 },
    gstRate: { type: Number, default: 0, min: 0, max: 100 },
    cessPercent: { type: Number, default: 0, min: 0, max: 100 },
    taxType: {
      type: String,
      enum: [null, 'gst', 'igst'],
      default: null,
    },
    isService: { type: Boolean, default: false },
    category: { type: String, trim: true, default: null },
    brand: { type: String, trim: true, default: null },
    model: { type: String, trim: true, default: null },
    openingStock: { type: Number, default: 0 },
    currentStock: { type: Number, default: 0 },
    minStockAlert: { type: Number, default: 0 },
    location: { type: String, trim: true, default: null },
  },

  // ======================================================
  // CUSTOMER FIELDS (type === 'customer')
  // ======================================================
  customer: {
    gstin: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
      match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format'],
    },
    pan: { type: String, trim: true, uppercase: true, default: null },
    phone: { type: String, trim: true, default: null },
    mobile: { type: String, trim: true, default: null },
    email: { type: String, trim: true, lowercase: true, default: null },
    address: { type: String, trim: true, default: null },
    city: { type: String, trim: true, default: null },
    district: { type: String, trim: true, default: null },
    state: { type: String, trim: true, default: null },
    pincode: { type: String, trim: true, default: null },
    creditLimit: { type: Number, default: 0, min: 0 },
    creditDays: { type: Number, default: 0, min: 0 },
    priceCategory: {
      type: String,
      enum: [null, 'retail', 'wholesale', 'distributor'],
      default: null,
    },
  },

  // ======================================================
  // BANK FIELDS (type === 'bank')
  // ======================================================
  bank: {
    accountNumber: { type: String, trim: true, default: null },
    ifscCode: { type: String, trim: true, uppercase: true, default: null },
    branch: { type: String, trim: true, default: null },
    accountType: {
      type: String,
      enum: [null, 'savings', 'current'],
      default: null,
    },
    upiId: { type: String, trim: true, default: null },
    beneficiaryName: { type: String, trim: true, default: null },
  },

  // ======================================================
  // TRANSPORT FIELDS (type === 'transport')
  // ======================================================
  transport: {
    mode: { type: String, trim: true, default: 'Road' },
    providerName: { type: String, trim: true, default: null },
    providerPhone: { type: String, trim: true, default: null },
    vehicleNumber: { type: String, trim: true, uppercase: true, default: null },
    lrNumber: { type: String, trim: true, default: null },
    fromLocation: { type: String, trim: true, default: null },
    toLocation: { type: String, trim: true, default: null },
  },

  // ======================================================
  // STATE FIELDS (type === 'state')
  // ======================================================
  state: {
    stateCode: { type: String, trim: true, default: null },
    gstStateCode: { type: Number, default: null },
    region: { type: String, trim: true, default: null },
    isUnionTerritory: { type: Boolean, default: false },
  },

  // ======================================================
  // HSN FIELDS (type === 'hsn')
  // ======================================================
  hsn: {
    description: { type: String, trim: true, default: null },
    gstRate: { type: Number, default: 0, min: 0, max: 100 },
    cessPercent: { type: Number, default: 0, min: 0 },
    unit: { type: String, trim: true, default: null },
    chapter: { type: String, trim: true, default: null },
  },

  // ======================================================
  // METADATA
  // ======================================================
  metadata: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    default: {},
  },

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
masterSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// Primary query: get all masters of a type for a dealer
masterSchema.index({ dealer: 1, type: 1, status: 1, name: 1 });

// Search by name or code within a dealer and type
masterSchema.index({ dealer: 1, type: 1, name: 1 });

// Unique: dealer + type + code (if code is provided)
masterSchema.index({ dealer: 1, type: 1, code: 1 }, {
  unique: true,
  partialFilterExpression: { code: { $ne: null } },
});

// Customer GSTIN lookup
masterSchema.index({ dealer: 1, type: 1, 'customer.gstin': 1 });

// Product HSN lookup
masterSchema.index({ dealer: 1, type: 1, 'product.hsnCode': 1 });

// Soft delete filter
masterSchema.index({ dealer: 1, type: 1, isDeleted: 1 });

// ======================================================
// METHODS
// ======================================================

masterSchema.methods.isProduct = function () {
  return this.type === 'product';
};

masterSchema.methods.isCustomer = function () {
  return this.type === 'customer';
};

masterSchema.methods.isActive = function () {
  return this.status === 'ACTIVE';
};

// ======================================================
// STATICS
// ======================================================

masterSchema.statics.findActiveByType = function (dealerId, type) {
  return this.find({
    dealer: dealerId,
    type,
    status: 'ACTIVE',
  }).sort({ name: 1 });
};

masterSchema.statics.findByCode = function (dealerId, type, code) {
  return this.findOne({
    dealer: dealerId,
    type,
    code: code.toUpperCase().trim(),
  });
};

export default mongoose.model('Master', masterSchema);
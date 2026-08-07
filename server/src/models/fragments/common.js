/**
 * Reusable schema fragments for consistent MongoDB schema design.
 * Every business collection should use these fragments.
 */

import mongoose from 'mongoose';

/**
 * Soft delete fields.
 * Use on every business collection.
 */
export const softDeleteFields = {
  isDeleted: {
    type: Boolean,
    default: false,
    
  },
  deletedAt: {
    type: Date,
    default: null,
  },
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
};

/**
 * Audit trail fields.
 * Tracks who created, updated, and deleted records.
 */
export const auditFields = {
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
    
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
};

/**
 * Multi-tenant dealer reference.
 * Every dealer-scoped collection must include this.
 */
export const dealerReference = {
  dealer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dealer',
    required: [true, 'Dealer reference is required'],
    
  },
};

/**
 * Address sub-document schema.
 * Reusable for dealer addresses, customer addresses, etc.
 */
export const addressSchema = new mongoose.Schema({
  line1: { type: String, trim: true, default: null },
  line2: { type: String, trim: true, default: null },
  city: { type: String, trim: true, default: null },
  district: { type: String, trim: true, default: null },
  state: { type: String, trim: true, default: null },
  pincode: {
    type: String,
    trim: true,
    default: null,
    match: [/^[1-9][0-9]{5}$/, 'Invalid pincode format'],
  },
  country: { type: String, trim: true, default: 'India' },
}, { _id: false });

/**
 * Contact information sub-document.
 */
export const contactSchema = new mongoose.Schema({
  phone: { type: String, trim: true, default: null },
  mobile: { type: String, trim: true, default: null },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    default: null,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
  },
  website: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Bank details sub-document.
 */
export const bankDetailsSchema = new mongoose.Schema({
  bankName: { type: String, trim: true, default: null },
  branch: { type: String, trim: true, default: null },
  accountNumber: { type: String, trim: true, default: null },
  ifscCode: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    match: [/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code format'],
  },
  accountType: {
    type: String,
    enum: [null, 'savings', 'current'],
    default: null,
  },
  upiId: { type: String, trim: true, default: null },
}, { _id: false });

/**
 * Status enum for business records.
 * Use instead of boolean isActive to allow future states.
 */
export const STATUS = Object.freeze({
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  SUSPENDED: 'SUSPENDED',
  ARCHIVED: 'ARCHIVED',
  DRAFT: 'DRAFT',
  FINAL: 'FINAL',
  CANCELLED: 'CANCELLED',
});

/**
 * Common status field configuration.
 */
export const statusField = {
  status: {
    type: String,
    enum: Object.values(STATUS),
    default: STATUS.ACTIVE,
    
  },
};

/**
 * Mongoose plugin for soft delete.
 * Automatically filters out deleted documents in queries.
 */
export const softDeletePlugin = (schema) => {
  // Add soft delete fields
  schema.add(softDeleteFields);

  // Add audit fields
  schema.add(auditFields);

  // Pre-find hooks to exclude deleted documents
  const addSoftDeleteFilter = function () {
    const query = this.getQuery();
    // Only add filter if not explicitly querying for deleted documents
    if (query.isDeleted === undefined) {
      this.where({ isDeleted: false });
    }
  };

  schema.pre('find', addSoftDeleteFilter);
  schema.pre('findOne', addSoftDeleteFilter);
  schema.pre('findOneAndUpdate', addSoftDeleteFilter);
  schema.pre('countDocuments', addSoftDeleteFilter);
  schema.pre('count', addSoftDeleteFilter);

  // Instance method for soft delete
  schema.methods.softDelete = async function (userId) {
    this.isDeleted = true;
    this.deletedAt = new Date();
    this.deletedBy = userId;
    return this.save();
  };

  // Static method to restore soft-deleted documents
  schema.statics.restore = async function (id) {
    return this.findByIdAndUpdate(
      id,
      { isDeleted: false, deletedAt: null, deletedBy: null },
      { new: true }
    );
  };
};

/**
 * Pre-save trim plugin.
 * Trims all string fields before saving.
 */
export const trimPlugin = (schema) => {
  schema.pre('save', function (next) {
    const obj = this;
    const walk = (obj) => {
      for (const key of Object.keys(obj)) {
        if (typeof obj[key] === 'string') {
          obj[key] = obj[key].trim();
        } else if (obj[key] && typeof obj[key] === 'object') {
          walk(obj[key]);
        }
      }
    };
    walk(obj);
    next();
  });
};
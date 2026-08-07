import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import config from '../config/index.js';
import { addressSchema, contactSchema, bankDetailsSchema, softDeletePlugin, STATUS, statusField } from './fragments/common.js';

const dealerSchema = new mongoose.Schema({
  // ======================================================
  // IDENTITY
  // ======================================================
  name: {
    type: String,
    required: [true, 'Dealer name is required'],
    trim: true,
    maxlength: [200, 'Dealer name cannot exceed 200 characters'],
    
  },
  gstin: {
    type: String,
    required: [true, 'GSTIN is required'],
    unique: true,
    trim: true,
    uppercase: true,
    match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format'],
    
  },
  tradeName: {
    type: String,
    trim: true,
    default: null,
  },
  legalName: {
    type: String,
    trim: true,
    default: null,
  },
  pan: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    match: [/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format'],
  },

  // ======================================================
  // CONTACT & ADDRESS
  // ======================================================
  address: { type: addressSchema, default: () => ({}) },
  contact: { type: contactSchema, default: () => ({}) },

  // ======================================================
  // FINANCIAL
  // ======================================================
  bankDetails: { type: bankDetailsSchema, default: () => ({}) },

  // ======================================================
  // INVOICE CONFIGURATION
  // ======================================================
  invoiceConfig: {
    prefix: { type: String, trim: true, uppercase: true, default: 'INV' },
    nextNumber: { type: Number, default: 1, min: 1 },
    suffix: { type: String, trim: true, uppercase: true, default: '' },
    numberPadding: { type: Number, default: 5, min: 3, max: 10 },
    footerText: { type: String, trim: true, default: null },
    termsAndConditions: { type: String, trim: true, default: null },
    defaultTransportMode: { type: String, trim: true, default: 'Road' },
    defaultPlaceOfSupply: { type: String, trim: true, default: null },
    showGstBreakup: { type: Boolean, default: true },
    showAmountInWords: { type: Boolean, default: true },
    invoiceCopyCount: { type: Number, default: 1, min: 1, max: 5 },
  },

  // ======================================================
  // SUBSCRIPTION & STATUS
  // ======================================================
  ...statusField,
  subscription: {
    plan: {
      type: String,
      enum: [null, 'free', 'basic', 'professional', 'enterprise'],
      default: 'free',
    },
    startedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    isTrial: { type: Boolean, default: true },
  },
  maxUsers: { type: Number, default: 5, min: 1 },
  maxInvoicesPerMonth: { type: Number, default: 100, min: 0 },
  features: {
    aiExtraction: { type: Boolean, default: true },
    bulkInvoice: { type: Boolean, default: false },
    whatsappSharing: { type: Boolean, default: false },
    emailSharing: { type: Boolean, default: false },
    apiAccess: { type: Boolean, default: false },
    customBranding: { type: Boolean, default: false },
  },

  // ======================================================
  // BRANDING
  // ======================================================
  branding: {
    logo: { type: String, trim: true, default: null },
    stamp: { type: String, trim: true, default: null },
    signature: { type: String, trim: true, default: null },
    primaryColor: { type: String, trim: true, default: '#1a73e8' },
    secondaryColor: { type: String, trim: true, default: '#34a853' },
  },

  // ======================================================
  // REMARKS
  // ======================================================
  remarks: { type: String, trim: true, default: null },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ======================================================
// PLUGINS
// ======================================================
dealerSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================
dealerSchema.index({ 'contact.email': 1 });
dealerSchema.index({ 'contact.phone': 1 });
dealerSchema.index({ status: 1, createdAt: -1 });
dealerSchema.index({ 'subscription.plan': 1, 'subscription.expiresAt': 1 });

// ======================================================
// VIRTUALS
// ======================================================
dealerSchema.virtual('users', {
  ref: 'User',
  localField: '_id',
  foreignField: 'dealer',
});

dealerSchema.virtual('invoiceCount', {
  ref: 'Invoice',
  localField: '_id',
  foreignField: 'dealer',
  count: true,
});

// ======================================================
// METHODS
// ======================================================
dealerSchema.methods.getNextInvoiceNumber = function () {
  const { prefix, nextNumber, suffix, numberPadding } = this.invoiceConfig;
  const padded = nextNumber.toString().padStart(numberPadding, '0');
  return `${prefix}${padded}${suffix}`;
};

dealerSchema.methods.incrementInvoiceNumber = async function () {
  this.invoiceConfig.nextNumber += 1;
  return this.save();
};

dealerSchema.methods.isSubscriptionActive = function () {
  if (this.subscription.plan === 'free') return true;
  if (!this.subscription.expiresAt) return false;
  return new Date() < this.subscription.expiresAt;
};

// ======================================================
// STATICS
// ======================================================
dealerSchema.statics.findByGstin = function (gstin) {
  return this.findOne({ gstin: gstin.toUpperCase().trim() });
};

export default mongoose.model('Dealer', dealerSchema);
import mongoose from 'mongoose';
import { softDeletePlugin, STATUS, statusField, dealerReference, addressSchema, contactSchema, bankDetailsSchema } from './fragments/common.js';

// ======================================================
// VALIDATORS
// ======================================================

const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
const HEX_COLOR_REGEX = /^#[0-9A-F]{6}$/i;
const UPI_REGEX = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/;

const validateGst = (v) => !v || GST_REGEX.test(v);
const validatePan = (v) => !v || PAN_REGEX.test(v);
const validateIfsc = (v) => !v || IFSC_REGEX.test(v);
const validatePincode = (v) => !v || PINCODE_REGEX.test(v);
const validateHexColor = (v) => !v || HEX_COLOR_REGEX.test(v);
const validateUrl = (v) => !v || v.startsWith('https://');
const validateUpi = (v) => !v || UPI_REGEX.test(v);

// ======================================================
// DEALER SETTING SCHEMA
// ======================================================

const dealerSettingSchema = new mongoose.Schema({
  // ======================================================
  // TENANT (One-to-One with Dealer)
  // ======================================================
  ...dealerReference,

  // ======================================================
  // BUSINESS INFORMATION
  // ======================================================
  businessName: {
    type: String,
    required: [true, 'Business name is required'],
    trim: true,
    maxlength: [120, 'Business name cannot exceed 120 characters'],
  },
  legalBusinessName: {
    type: String,
    trim: true,
    default: null,
  },
  dealerCode: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
  },
  gstNumber: {
    type: String,
    required: [true, 'GST number is required'],
    trim: true,
    uppercase: true,
    validate: {
      validator: validateGst,
      message: 'Invalid GST number format',
    },
  },
  panNumber: {
    type: String,
    trim: true,
    uppercase: true,
    default: null,
    validate: {
      validator: validatePan,
      message: 'Invalid PAN format',
    },
  },
  address: { type: addressSchema, required: true },

  // ======================================================
  // CONTACT DETAILS
  // ======================================================
  contact: {
    type: contactSchema,
    required: true,
  },
  alternateMobile: {
    type: String,
    trim: true,
    default: null,
    match: [/^[6-9]\d{9}$/, 'Invalid mobile number'],
  },
  supportMobile: {
    type: String,
    trim: true,
    default: null,
    match: [/^[6-9]\d{9}$/, 'Invalid mobile number'],
  },
  supportEmail: {
    type: String,
    trim: true,
    lowercase: true,
    default: null,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email format'],
  },
  website: {
    type: String,
    trim: true,
    default: null,
    validate: {
      validator: validateUrl,
      message: 'Website URL must start with https://',
    },
  },

  // ======================================================
  // BRANDING
  // ======================================================
  branding: {
    logoUrl: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: validateUrl,
        message: 'Logo URL must start with https://',
      },
    },
    stampUrl: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: validateUrl,
        message: 'Stamp URL must start with https://',
      },
    },
    signatureUrl: {
      type: String,
      trim: true,
      default: null,
      validate: {
        validator: validateUrl,
        message: 'Signature URL must start with https://',
      },
    },
    brandColor: {
      type: String,
      trim: true,
      uppercase: true,
      default: '#1A73E8',
      validate: {
        validator: validateHexColor,
        message: 'Invalid HEX color format',
      },
    },
    secondaryColor: {
      type: String,
      trim: true,
      uppercase: true,
      default: '#34A853',
      validate: {
        validator: validateHexColor,
        message: 'Invalid HEX color format',
      },
    },
  },

  // ======================================================
  // BANK DETAILS
  // ======================================================
  bankDetails: {
    type: bankDetailsSchema,
    required: true,
  },

  // ======================================================
  // INVOICE CONFIGURATION
  // ======================================================
  invoiceConfig: {
    prefix: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'INV',
    },
    suffix: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    nextNumber: {
      type: Number,
      default: 1,
      min: 1,
    },
    numberPadding: {
      type: Number,
      default: 5,
      min: 3,
      max: 10,
    },
    financialYearStartMonth: {
      type: Number,
      default: 4, // April
      min: 1,
      max: 12,
    },
    currency: {
      type: String,
      trim: true,
      uppercase: true,
      default: 'INR',
    },
    currencySymbol: {
      type: String,
      trim: true,
      default: '₹',
    },
    dateFormat: {
      type: String,
      trim: true,
      default: 'DD/MM/YYYY',
      enum: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD', 'DD-MM-YYYY'],
    },
    timeFormat: {
      type: String,
      trim: true,
      default: '12 Hour',
      enum: ['12 Hour', '24 Hour'],
    },
  },

  // ======================================================
  // DEFAULT TAX SETTINGS
  // ======================================================
  taxSettings: {
    defaultCgst: {
      type: Number,
      default: 2.5,
      min: 0,
      max: 100,
    },
    defaultSgst: {
      type: Number,
      default: 2.5,
      min: 0,
      max: 100,
    },
    defaultIgst: {
      type: Number,
      default: 5,
      min: 0,
      max: 100,
    },
    defaultReverseCharge: {
      type: Boolean,
      default: false,
    },
    roundOffEnabled: {
      type: Boolean,
      default: true,
    },
  },

  // ======================================================
  // DEFAULT INVOICE SETTINGS
  // ======================================================
  defaultInvoiceSettings: {
    transportationMode: {
      type: String,
      trim: true,
      default: 'Road',
    },
    supplyState: {
      type: String,
      trim: true,
      default: null,
    },
    placeOfSupply: {
      type: String,
      trim: true,
      default: null,
    },
    defaultQuantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    defaultProductDescription: {
      type: String,
      trim: true,
      default: 'Complete with standard tools and accessories',
    },
  },

  // ======================================================
  // PRINT SETTINGS
  // ======================================================
  printSettings: {
    showLogo: {
      type: Boolean,
      default: true,
    },
    showStamp: {
      type: Boolean,
      default: false,
    },
    showSignature: {
      type: Boolean,
      default: false,
    },
    showBankDetails: {
      type: Boolean,
      default: true,
    },
    showTermsAndConditions: {
      type: Boolean,
      default: true,
    },
    showFooter: {
      type: Boolean,
      default: true,
    },
    printDuplicateLabel: {
      type: Boolean,
      default: false,
    },
  },

  // ======================================================
  // FOOTER
  // ======================================================
  footer: {
    heading: {
      type: String,
      trim: true,
      default: null,
    },
    text: {
      type: String,
      trim: true,
      default: null,
    },
    authorizedDealerText: {
      type: String,
      trim: true,
      default: null,
    },
  },

  // ======================================================
  // TERMS & CONDITIONS
  // ======================================================
  termsAndConditions: [{
    order: {
      type: Number,
      default: 0,
    },
    text: {
      type: String,
      trim: true,
      required: true,
    },
  }],

  // ======================================================
  // EMAIL SETTINGS (Future Ready)
  // ======================================================
  emailSettings: {
    smtpEnabled: {
      type: Boolean,
      default: false,
    },
    smtpHost: {
      type: String,
      trim: true,
      default: null,
    },
    smtpPort: {
      type: Number,
      default: null,
    },
    smtpUsername: {
      type: String,
      trim: true,
      default: null,
    },
    smtpPassword: {
      type: String,
      trim: true,
      select: false,
      default: null,
    },
    smtpFromEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: null,
    },
    smtpFromName: {
      type: String,
      trim: true,
      default: null,
    },
  },

  // ======================================================
  // WHATSAPP SETTINGS (Future Ready)
  // ======================================================
  whatsappSettings: {
    enabled: {
      type: Boolean,
      default: false,
    },
    businessNumber: {
      type: String,
      trim: true,
      default: null,
    },
    apiKey: {
      type: String,
      trim: true,
      select: false,
      default: null,
    },
  },

  // ======================================================
  // SMS SETTINGS (Future Ready)
  // ======================================================
  smsSettings: {
    enabled: {
      type: Boolean,
      default: false,
    },
    provider: {
      type: String,
      trim: true,
      default: null,
    },
    apiKey: {
      type: String,
      trim: true,
      select: false,
      default: null,
    },
    senderId: {
      type: String,
      trim: true,
      default: null,
    },
  },

  // ======================================================
  // PDF SETTINGS (Future Ready)
  // ======================================================
  pdfSettings: {
    pageSize: {
      type: String,
      trim: true,
      default: 'A4',
      enum: ['A4', 'A5', 'Letter', 'Legal'],
    },
    orientation: {
      type: String,
      trim: true,
      default: 'Portrait',
      enum: ['Portrait', 'Landscape'],
    },
    marginTop: {
      type: Number,
      default: 20,
    },
    marginBottom: {
      type: Number,
      default: 20,
    },
    marginLeft: {
      type: Number,
      default: 20,
    },
    marginRight: {
      type: Number,
      default: 20,
    },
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
dealerSettingSchema.plugin(softDeletePlugin);

// ======================================================
// INDEXES
// ======================================================

// One-to-one relationship
dealerSettingSchema.index({ dealer: 1 }, { unique: true });

// GST lookup
dealerSettingSchema.index({ gstNumber: 1 }, { unique: true });

// Status queries
dealerSettingSchema.index({ status: 1 });

// Time-based queries
dealerSettingSchema.index({ createdAt: -1 });

// Soft delete filter
dealerSettingSchema.index({ isDeleted: 1 });

// ======================================================
// PRE-FIND HOOKS (soft delete filter)
// ======================================================
dealerSettingSchema.pre('find', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

dealerSettingSchema.pre('findOne', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

dealerSettingSchema.pre('findOneAndUpdate', function () {
  const query = this.getQuery();
  if (query.isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
});

// ======================================================
// METHODS
// ======================================================

dealerSettingSchema.methods.getNextInvoiceNumber = function () {
  const { prefix, nextNumber, suffix, numberPadding } = this.invoiceConfig;
  const padded = nextNumber.toString().padStart(numberPadding, '0');
  return `${prefix}${padded}${suffix}`;
};

dealerSettingSchema.methods.incrementInvoiceNumber = async function () {
  this.invoiceConfig.nextNumber += 1;
  return this.save();
};

dealerSettingSchema.methods.getFormattedAddress = function () {
  const parts = [
    this.address.line1,
    this.address.line2,
    this.address.city,
    this.address.district,
    this.address.state,
    this.address.pincode,
    this.address.country,
  ].filter(Boolean);

  return parts.join(', ');
};

dealerSettingSchema.methods.getBankDetailsForInvoice = function () {
  return {
    bankName: this.bankDetails.bankName,
    branch: this.bankDetails.branch,
    accountNumber: this.bankDetails.accountNumber,
    ifscCode: this.bankDetails.ifscCode,
    accountType: this.bankDetails.accountType,
    upiId: this.bankDetails.upiId,
    accountHolder: this.bankDetails.accountHolder,
  };
};

// ======================================================
// STATICS
// ======================================================

dealerSettingSchema.statics.findByDealer = function (dealerId) {
  return this.findOne({ dealer: dealerId });
};

dealerSettingSchema.statics.createForDealer = function (dealerId, data = {}) {
  return this.create({
    dealer: dealerId,
    ...data,
  });
};

export default mongoose.model('DealerSetting', dealerSettingSchema);
/**
 * Invoice Validation Schemas
 *
 * Comprehensive validation for all invoice operations.
 * Uses Joi for schema validation with detailed error messages.
 *
 * @module validations/invoice
 */

import Joi from 'joi';

// ======================================================
// COMMON SCHEMAS
// ======================================================

const customerSchema = Joi.object({
  fullName: Joi.string().required().trim().min(2).max(100),
  relationType: Joi.string()
    .valid(null, 'S/O', 'D/O', 'W/O', 'C/O')
    .allow(null)
    .optional(),
  relationName: Joi.string().trim().max(100).allow(null).optional(),
  mobile: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .messages({ 'string.pattern.base': 'Invalid mobile number format' })
    .optional()
    .allow(null),
  gender: Joi.string()
    .valid(null, 'Male', 'Female', 'Other')
    .allow(null)
    .optional(),
  dob: Joi.string().isoDate().optional().allow(null),
  age: Joi.number().integer().min(0).max(120).optional().allow(null),
  address: Joi.string().trim().max(500).optional().allow(null),
  village: Joi.string().trim().max(100).optional().allow(null),
  postOffice: Joi.string().trim().max(100).optional().allow(null),
  tehsil: Joi.string().trim().max(100).optional().allow(null),
  district: Joi.string().trim().max(100).optional().allow(null),
  state: Joi.string().trim().max(50).optional().allow(null),
  stateCode: Joi.string().uppercase().length(2).optional().allow(null),
  pinCode: Joi.string()
    .pattern(/^[1-9][0-9]{5}$/)
    .optional()
    .allow(null),
  aadhaarVerified: Joi.boolean().optional(),
});

const tractorSchema = Joi.object({
  productId: Joi.string().optional().allow(null),
  productName: Joi.string().required().trim().min(2).max(100),
  brand: Joi.string().trim().max(50).optional().allow(null),
  model: Joi.string().trim().max(50).optional().allow(null),
  description: Joi.string().trim().max(500).optional().allow(null),
  engineNumber: Joi.string().required().trim().uppercase(),
  chassisNumber: Joi.string().required().trim().uppercase(),
  horsePower: Joi.string().trim().optional().allow(null),
  fuelType: Joi.string().trim().optional().allow(null),
  transmission: Joi.string().trim().optional().allow(null),
  driveType: Joi.string().trim().optional().allow(null),
  manufacturingYear: Joi.string().optional().allow(null),
  colorId: Joi.string().optional().allow(null),
  colorName: Joi.string().trim().max(50).optional().allow(null),
  colorCode: Joi.string().uppercase().optional().allow(null),
  hsn: Joi.string().uppercase().optional().allow(null),
  quantity: Joi.number().positive().default(1),
  unit: Joi.string()
    .valid('Nos', 'Set', 'Pair', 'Unit', 'Piece', 'Each')
    .default('Nos'),
});

const productLineItemSchema = Joi.object({
  productId: Joi.string().optional().allow(null),
  productName: Joi.string().required().trim(),
  brand: Joi.string().trim().optional().allow(null),
  model: Joi.string().trim().optional().allow(null),
  hsn: Joi.string().uppercase().optional().allow(null),
  unit: Joi.string().default('Nos'),
  quantity: Joi.number().positive().required(),
  basePrice: Joi.number().min(0).required(),
  sellingPrice: Joi.number().min(0).required(),
  discountType: Joi.string()
    .valid(null, 'percentage', 'flat')
    .allow(null)
    .optional(),
  discountValue: Joi.number().min(0).default(0),
  discountAmount: Joi.number().min(0).optional(),
  taxableAmount: Joi.number().min(0).required(),
  cgstRate: Joi.number().min(0).max(100).default(0),
  cgstAmount: Joi.number().min(0).default(0),
  sgstRate: Joi.number().min(0).max(100).default(0),
  sgstAmount: Joi.number().min(0).default(0),
  igstRate: Joi.number().min(0).max(100).default(0),
  igstAmount: Joi.number().min(0).default(0),
  totalTax: Joi.number().min(0).optional(),
  lineTotal: Joi.number().min(0).required(),
});

const accessorySchema = Joi.object({
  accessoryId: Joi.string().optional().allow(null),
  name: Joi.string().required().trim(),
  quantity: Joi.number().positive().required(),
  unitPrice: Joi.number().positive().required(),
  lineTotal: Joi.number().positive().required(),
});

const financeSchema = Joi.object({
  financeType: Joi.string().valid('CASH', 'FINANCE').default('CASH'),
  financeAmount: Joi.number().min(0).optional(),
  financeCharges: Joi.number().min(0).default(0),
  roundOff: Joi.number().optional(),
  remarks: Joi.string().trim().max(500).optional().allow(null),
});

const paymentSchema = Joi.object({
  paymentMode: Joi.string()
    .valid('CASH', 'CHEQUE', 'NEFT', 'RTGS', 'UPI', 'CARD')
    .required(),
  amount: Joi.number().min(0).required(),
  reference: Joi.string().trim().optional().allow(null),
  status: Joi.string()
    .valid('UNPAID', 'PARTIAL', 'PAID', 'CANCELLED')
    .default('UNPAID'),
  remarks: Joi.string().trim().max(500).optional().allow(null),
});

// ======================================================
// CREATE DRAFT INVOICE VALIDATION
// ======================================================

export const createDraftInvoiceSchema = Joi.object({
  customer: customerSchema.required(),
  tractor: tractorSchema.required(),
  products: Joi.array()
    .items(productLineItemSchema)
    .min(1)
    .required()
    .messages({
      'array.min': 'At least one product is required',
    }),
  accessories: Joi.array().items(accessorySchema).optional(),
  finance: financeSchema.optional(),
  payment: paymentSchema.optional(),
  remarks: Joi.string().trim().max(1000).optional().allow(null),
  financialYear: Joi.string()
    .pattern(/^\d{4}-\d{4}$/)
    .optional(),
});

// ======================================================
// UPDATE DRAFT INVOICE VALIDATION
// ======================================================

export const updateDraftInvoiceSchema = Joi.object({
  customer: customerSchema.optional(),
  tractor: tractorSchema.optional(),
  products: Joi.array()
    .items(productLineItemSchema)
    .min(1)
    .optional(),
  accessories: Joi.array().items(accessorySchema).optional(),
  finance: financeSchema.optional(),
  payment: paymentSchema.optional(),
  remarks: Joi.string().trim().max(1000).optional().allow(null),
}).min(1);

// ======================================================
// LIST INVOICES QUERY VALIDATION
// ======================================================

export const listInvoicesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  search: Joi.string().trim().max(100).optional().allow(''),
  status: Joi.string()
    .valid('DRAFT', 'GENERATED', 'CANCELLED', 'VOID')
    .optional(),
  paymentStatus: Joi.string()
    .valid('UNPAID', 'PARTIAL', 'PAID', 'CANCELLED')
    .optional(),
  financialYear: Joi.string()
    .pattern(/^\d{4}-\d{4}$/)
    .optional(),
  fromDate: Joi.date().iso().optional(),
  toDate: Joi.date().iso().optional(),
  sortBy: Joi.string()
    .valid('createdAt', 'invoiceDate', 'invoiceNumber', 'grandTotal', 'paymentStatus')
    .default('createdAt'),
  sortOrder: Joi.number().valid(-1, 1).default(-1),
});

// ======================================================
// GENERATE INVOICE VALIDATION
// ======================================================

export const generateInvoiceSchema = Joi.object({
  // No required body fields for generation
});

// ======================================================
// CANCEL INVOICE VALIDATION
// ======================================================

export const cancelInvoiceSchema = Joi.object({
  reason: Joi.string()
    .trim()
    .min(10)
    .max(500)
    .required()
    .messages({
      'string.min': 'Cancellation reason must be at least 10 characters',
      'any.required': 'Cancellation reason is required',
    }),
});

// ======================================================
// DUPLICATE INVOICE VALIDATION
// ======================================================

export const duplicateInvoiceSchema = Joi.object({
  // No required body fields for duplication
});

// ======================================================
// PDF OPERATIONS VALIDATION
// ======================================================

export const generatePdfSchema = Joi.object({
  // Optional body fields
});

export const sharePdfEmailSchema = Joi.object({
  recipientEmail: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Invalid email address',
      'any.required': 'Recipient email is required',
    }),
});

export const sharePdfWhatsappSchema = Joi.object({
  mobileNumber: Joi.string()
    .pattern(/^[6-9]\d{9}$/)
    .required()
    .messages({
      'string.pattern.base': 'Invalid mobile number',
      'any.required': 'Mobile number is required',
    }),
});

// ======================================================
// PAYMENT VALIDATION
// ======================================================

export const updatePaymentSchema = Joi.object({
  paymentMode: Joi.string()
    .valid('CASH', 'CHEQUE', 'NEFT', 'RTGS', 'UPI', 'CARD')
    .required(),
  amount: Joi.number()
    .positive()
    .required()
    .messages({
      'number.positive': 'Amount must be greater than 0',
    }),
  reference: Joi.string().trim().max(100).optional().allow(null),
  status: Joi.string()
    .valid('UNPAID', 'PARTIAL', 'PAID')
    .required(),
  remarks: Joi.string().trim().max(500).optional().allow(null),
});

// ======================================================
// AI EXTRACTION VALIDATION
// ======================================================

export const extractAadhaarSchema = Joi.object({
  // Files are validated by middleware
  documentType: Joi.string().valid('AADHAAR', 'CHASSIS').required(),
});

export const verifyExtractionSchema = Joi.object({
  extractionId: Joi.string()
    .required()
    .messages({
      'any.required': 'Extraction ID is required',
    }),
  verifiedData: Joi.object().required(),
  corrections: Joi.array()
    .items(
      Joi.object({
        field: Joi.string().required(),
        originalValue: Joi.any().optional(),
        correctedValue: Joi.any().required(),
        reason: Joi.string().optional(),
      })
    )
    .optional(),
});

// ======================================================
// VALIDATION MIDDLEWARE FACTORY
// ======================================================

/**
 * Create validation middleware from schema
 * @param {Joi.Schema} schema - Joi validation schema
 * @param {string} source - Where to validate (body, query, params)
 * @returns {Function} Express middleware
 */
export const validate = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
      messages: {
        'any.required': '{#label} is required',
        'string.empty': '{#label} cannot be empty',
        'number.base': '{#label} must be a number',
      },
    });

    if (error) {
      const errors = error.details.reduce((acc, err) => {
        acc[err.path.join('.')] = err.message;
        return acc;
      }, {});

      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Validation failed',
          details: errors,
        },
      });
    }

    req[source] = value;
    next();
  };
};

export default {
  validate,
  createDraftInvoiceSchema,
  updateDraftInvoiceSchema,
  listInvoicesQuerySchema,
  generateInvoiceSchema,
  cancelInvoiceSchema,
  duplicateInvoiceSchema,
  generatePdfSchema,
  sharePdfEmailSchema,
  sharePdfWhatsappSchema,
  updatePaymentSchema,
  extractAadhaarSchema,
  verifyExtractionSchema,
};

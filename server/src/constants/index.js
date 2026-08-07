export const ROLES = Object.freeze({
  SUPER_ADMIN: 'super_admin',
  DEALER_ADMIN: 'dealer_admin',
  INVOICE_USER: 'invoice_user',
});

export const ROLES_ARRAY = Object.freeze(Object.values(ROLES));

export const HTTP_STATUS = Object.freeze({
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
});

export const INVOICE_STATUS = Object.freeze({
  DRAFT: 'draft',
  FINAL: 'final',
});

export const MASTER_TYPES = Object.freeze({
  PRODUCT: 'product',
  CUSTOMER: 'customer',
  BANK: 'bank',
  TRANSPORT: 'transport',
  STATE: 'state',
  HSN: 'hsn',
});

export const MASTER_TYPES_ARRAY = Object.freeze(Object.values(MASTER_TYPES));

export const AUDIT_ACTIONS = Object.freeze({
  LOGIN: 'login',
  LOGOUT: 'logout',
  CREATE_INVOICE: 'create_invoice',
  EDIT_INVOICE: 'edit_invoice',
  DOWNLOAD_INVOICE: 'download_invoice',
  AI_EXTRACTION: 'ai_extraction',
  CREATE_MASTER: 'create_master',
  EDIT_MASTER: 'edit_master',
  CREATE_USER: 'create_user',
  EDIT_USER: 'edit_user',
  UPDATE_SETTINGS: 'update_settings',
  CREATE_DEALER: 'create_dealer',
  UPDATE_DEALER: 'update_dealer',
});

export const AI_EXTRACTION_STATUS = Object.freeze({
  SUCCESS: 'success',
  FAILED: 'failed',
});

export const GST_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const PINCODE_REGEX = /^[1-9][0-9]{5}$/;

export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
});

export const TAX = Object.freeze({
  GST_RATES: [0, 5, 12, 18, 28],
  DEFAULT_GST_RATE: 18,
  CGST_HALF: 0.5,
  SGST_HALF: 0.5,
});

export const COLLECTION_NAMES = Object.freeze({
  USERS: 'users',
  DEALERS: 'dealers',
  INVOICES: 'invoices',
  MASTERS: 'masters',
  AI_EXTRACTIONS: 'aiextractions',
  AUDIT_LOGS: 'auditlogs',
});

export const ERROR_CODES = Object.freeze({
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  RATE_LIMIT: 'RATE_LIMIT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  FILE_UPLOAD_ERROR: 'FILE_UPLOAD_ERROR',
  AI_EXTRACTION_ERROR: 'AI_EXTRACTION_ERROR',
  PDF_GENERATION_ERROR: 'PDF_GENERATION_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  THIRD_PARTY_ERROR: 'THIRD_PARTY_ERROR',
});

export const MESSAGES = Object.freeze({
  SERVER_STARTED: 'Server started successfully',
  DB_CONNECTED: 'MongoDB connected successfully',
  DB_DISCONNECTED: 'MongoDB disconnected',
  SHUTDOWN: 'Server shutting down',
  ROUTE_NOT_FOUND: 'Route not found',
  INTERNAL_ERROR: 'Internal server error',
  TOO_MANY_REQUESTS: 'Too many requests, please try again later',
  INVALID_TOKEN: 'Invalid or expired token',
  UNAUTHORIZED: 'Authentication required',
  FORBIDDEN: 'You do not have permission to perform this action',
});
/**
 * REST API Standards
 *
 * Comprehensive API design standards for the Multi-Tenant Tractor Dealer Invoice SaaS.
 * All APIs must follow these standards for consistency, scalability, and maintainability.
 */

// ======================================================
// API BASE CONFIGURATION
// ======================================================

export const API_CONFIG = Object.freeze({
  BASE_URL: '/api/v1',
  FUTURE_VERSIONS: ['/api/v2', '/api/v3'], // Future versions coexist
  HEALTH_CHECK: '/api/health',
  VERSION: 'v1',
});

// ======================================================
// HTTP METHODS
// ======================================================

export const HTTP_METHODS = Object.freeze({
  GET: 'GET',      // Retrieve data
  POST: 'POST',    // Create resource
  PUT: 'PUT',      // Replace complete resource
  PATCH: 'PATCH',  // Partial update
  DELETE: 'DELETE', // Soft delete
});

// ======================================================
// HTTP STATUS CODES
// ======================================================

export const HTTP_STATUS = Object.freeze({
  // Success
  OK: 200,                    // GET success, PUT/PATCH success
  CREATED: 201,               // POST success
  ACCEPTED: 202,              // Async operation accepted
  NO_CONTENT: 204,            // DELETE success

  // Client Errors
  BAD_REQUEST: 400,           // Invalid request
  UNAUTHORIZED: 401,          // Authentication required
  FORBIDDEN: 403,             // Permission denied
  NOT_FOUND: 404,             // Resource not found
  METHOD_NOT_ALLOWED: 405,    // HTTP method not allowed
  CONFLICT: 409,              // Duplicate entry
  UNPROCESSABLE_ENTITY: 422,  // Validation error
  TOO_MANY_REQUESTS: 429,     // Rate limit exceeded
  LOCKED: 423,                // Account locked

  // Server Errors
  INTERNAL_SERVER_ERROR: 500, // Generic server error
  NOT_IMPLEMENTED: 501,       // Feature not implemented
  BAD_GATEWAY: 502,           // Upstream service error
  SERVICE_UNAVAILABLE: 503,   // Service temporarily unavailable
});

// ======================================================
// ERROR CODES
// ======================================================

export const ERROR_CODES = Object.freeze({
  // Authentication & Authorization
  AUTH_001: 'AUTH_001', // Invalid credentials
  AUTH_002: 'AUTH_002', // Token expired
  AUTH_003: 'AUTH_003', // Invalid token
  AUTH_004: 'AUTH_004', // Account locked
  AUTH_005: 'AUTH_005', // Session invalid
  AUTH_006: 'AUTH_006', // Permission denied

  // Validation
  VAL_001: 'VAL_001', // Validation failed
  VAL_002: 'VAL_002', // Invalid email
  VAL_003: 'VAL_003', // Invalid mobile
  VAL_004: 'VAL_004', // Invalid GST
  VAL_005: 'VAL_005', // Invalid PAN
  VAL_006: 'VAL_006', // Invalid HSN
  VAL_007: 'VAL_007', // Invalid IFSC
  VAL_008: 'VAL_008', // Invalid pincode

  // Resource
  RES_001: 'RES_001', // Resource not found
  RES_002: 'RES_002', // Resource already exists
  RES_003: 'RES_003', // Resource in use
  RES_004: 'RES_004', // Resource deleted

  // Business
  BIZ_001: 'BIZ_001', // Dealer inactive
  BIZ_002: 'BIZ_002', // User inactive
  BIZ_003: 'BIZ_003', // Invoice already generated
  BIZ_004: 'BIZ_004', // Cannot cancel paid invoice
  BIZ_005: 'BIZ_005', // Insufficient stock

  // System
  SYS_001: 'SYS_001', // Internal server error
  SYS_002: 'SYS_002', // Database error
  SYS_003: 'SYS_003', // External service error
  SYS_004: 'SYS_004', // Rate limit exceeded
  SYS_005: 'SYS_005', // Maintenance mode

  // File Upload
  FILE_001: 'FILE_001', // Invalid file type
  FILE_002: 'FILE_002', // File too large
  FILE_003: 'FILE_003', // Upload failed
  FILE_004: 'FILE_004', // Too many files

  // AI
  AI_001: 'AI_001', // AI extraction failed
  AI_002: 'AI_002', // Low confidence
  AI_003: 'AI_003', // Processing timeout

  // Security
  SEC_001: 'SEC_001', // NoSQL injection detected
  SEC_002: 'SEC_002', // XSS attempt detected
  SEC_003: 'SEC_003', // CSRF token invalid
  SEC_004: 'SEC_004', // Dealer isolation violation
});

// ======================================================
// STANDARD RESPONSE FORMATS
// ======================================================

/**
 * Success Response Format
 */
export const SuccessResponseSchema = {
  success: true,
  message: 'string',
  data: 'any',
  meta: {
    page: 'number',
    limit: 'number',
    total: 'number',
    totalPages: 'number',
  },
};

/**
 * Error Response Format
 */
export const ErrorResponseSchema = {
  success: false,
  message: 'string',
  errorCode: 'string',
  errors: [
    {
      field: 'string',
      message: 'string',
    },
  ],
  timestamp: 'ISO-8601',
  requestId: 'string',
};

/**
 * Paginated Response Format
 */
export const PaginatedResponseSchema = {
  success: true,
  message: 'string',
  data: [],
  meta: {
    page: 1,
    limit: 20,
    total: 100,
    totalPages: 5,
  },
};

// ======================================================
// URL NAMING CONVENTIONS
// ======================================================

/**
 * Resource naming rules:
 * - Use lowercase
 * - Use hyphens for multi-word names
 * - Use plural nouns
 * - Avoid camelCase and underscores
 */

export const RESOURCE_NAMES = Object.freeze({
  // Core resources
  AUTH: 'auth',
  DEALERS: 'dealers',
  USERS: 'users',
  PRODUCTS: 'products',
  ACCESSORIES: 'accessories',
  COLORS: 'colors',
  FINANCE: 'finance',
  TRANSPORT: 'transport',
  STATES: 'states',
  INVOICES: 'invoices',
  MASTERS: 'masters',
  
  // Sub-resources
  DEALER_SETTINGS: 'dealer-settings',
  INVOICE_COUNTERS: 'invoice-counters',
  INVOICE_ITEMS: 'invoice-items',
  
  // Actions
  LOGIN: 'login',
  LOGOUT: 'logout',
  REFRESH: 'refresh',
  FORGOT_PASSWORD: 'forgot-password',
  RESET_PASSWORD: 'reset-password',
  CHANGE_PASSWORD: 'change-password',
  GENERATE: 'generate',
  CANCEL: 'cancel',
  VOID: 'void',
  PDF: 'pdf',
  SHARE: 'share',
  PRINT: 'print',
  SEARCH: 'search',
  EXPORT: 'export',
  IMPORT: 'import',
});

// ======================================================
// API ENDPOINTS
// ======================================================

export const API_ENDPOINTS = Object.freeze({
  // ======================================================
  // AUTHENTICATION
  // ======================================================
  
  AUTH: {
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    CHANGE_PASSWORD: '/auth/change-password',
    VERIFY_EMAIL: '/auth/verify-email',
    VERIFY_MOBILE: '/auth/verify-mobile',
  },

  // ======================================================
  // DEALERS
  // ======================================================
  
  DEALERS: {
    LIST: '/dealers',
    CREATE: '/dealers',
    GET: '/dealers/:id',
    UPDATE: '/dealers/:id',
    DELETE: '/dealers/:id',
    SETTINGS: '/dealers/:id/settings',
    USERS: '/dealers/:id/users',
    INVOICES: '/dealers/:id/invoices',
    STATS: '/dealers/:id/stats',
  },

  // ======================================================
  // USERS
  // ======================================================
  
  USERS: {
    LIST: '/users',
    CREATE: '/users',
    GET: '/users/:id',
    UPDATE: '/users/:id',
    DELETE: '/users/:id',
    ACTIVATE: '/users/:id/activate',
    DEACTIVATE: '/users/:id/deactivate',
    RESET_PASSWORD: '/users/:id/reset-password',
    CHANGE_ROLE: '/users/:id/change-role',
    SESSIONS: '/users/:id/sessions',
  },

  // ======================================================
  // PRODUCTS
  // ======================================================
  
  PRODUCTS: {
    LIST: '/products',
    CREATE: '/products',
    GET: '/products/:id',
    UPDATE: '/products/:id',
    DELETE: '/products/:id',
    SEARCH: '/products/search',
    IMPORT: '/products/import',
    EXPORT: '/products/export',
  },

  // ======================================================
  // ACCESSORIES
  // ======================================================
  
  ACCESSORIES: {
    LIST: '/accessories',
    CREATE: '/accessories',
    GET: '/accessories/:id',
    UPDATE: '/accessories/:id',
    DELETE: '/accessories/:id',
    SEARCH: '/accessories/search',
  },

  // ======================================================
  // COLORS
  // ======================================================
  
  COLORS: {
    LIST: '/colors',
    CREATE: '/colors',
    GET: '/colors/:id',
    UPDATE: '/colors/:id',
    DELETE: '/colors/:id',
  },

  // ======================================================
  // FINANCE
  // ======================================================
  
  FINANCE: {
    LIST: '/finance',
    CREATE: '/finance',
    GET: '/finance/:id',
    UPDATE: '/finance/:id',
    DELETE: '/finance/:id',
  },

  // ======================================================
  // TRANSPORT
  // ======================================================
  
  TRANSPORT: {
    LIST: '/transport',
    CREATE: '/transport',
    GET: '/transport/:id',
    UPDATE: '/transport/:id',
    DELETE: '/transport/:id',
  },

  // ======================================================
  // INVOICES
  // ======================================================
  
  INVOICES: {
    LIST: '/invoices',
    CREATE: '/invoices',
    GET: '/invoices/:id',
    UPDATE: '/invoices/:id',
    DELETE: '/invoices/:id',
    GENERATE: '/invoices/:id/generate',
    CANCEL: '/invoices/:id/cancel',
    VOID: '/invoices/:id/void',
    PDF: '/invoices/:id/pdf',
    SHARE: '/invoices/:id/share',
    PRINT: '/invoices/:id/print',
    EMAIL: '/invoices/:id/email',
    WHATSAPP: '/invoices/:id/whatsapp',
    PAYMENT: '/invoices/:id/payment',
    SEARCH: '/invoices/search',
    EXPORT: '/invoices/export',
  },

  // ======================================================
  // MASTERS
  // ======================================================
  
  MASTERS: {
    LIST: '/masters',
    CREATE: '/masters',
    GET: '/masters/:id',
    UPDATE: '/masters/:id',
    DELETE: '/masters/:id',
    TYPES: '/masters/types',
    BY_TYPE: '/masters/type/:type',
  },

  // ======================================================
  // STATES (Global Master)
  // ======================================================
  
  STATES: {
    LIST: '/states',
    GET: '/states/:id',
    SEARCH: '/states/search',
    BY_CODE: '/states/code/:code',
    BY_GST: '/states/gst/:gstCode',
  },

  // ======================================================
  // AI
  // ======================================================
  
  AI: {
    EXTRACT: '/ai/extract',
    EXTRACT_STATUS: '/ai/extract/:id',
    HISTORY: '/ai/history',
  },

  // ======================================================
  // REPORTS
  // ======================================================
  
  REPORTS: {
    DASHBOARD: '/reports/dashboard',
    INVOICES: '/reports/invoices',
    SALES: '/reports/sales',
    PAYMENTS: '/reports/payments',
    AI: '/reports/ai',
    EXPORT: '/reports/export',
  },

  // ======================================================
  // SETTINGS
  // ======================================================
  
  SETTINGS: {
    GET: '/settings',
    UPDATE: '/settings',
    BUSINESS_INFO: '/settings/business-info',
    BANK: '/settings/bank',
    INVOICE_CONFIG: '/settings/invoice-config',
    TAX: '/settings/tax',
    PRINT: '/settings/print',
    EMAIL: '/settings/email',
    WHATSAPP: '/settings/whatsapp',
    SMS: '/settings/sms',
  },

  // ======================================================
  // AUDIT
  // ======================================================
  
  AUDIT: {
    LOGS: '/audit/logs',
    EXPORT: '/audit/export',
  },
});

// ======================================================
// QUERY PARAMETERS
// ======================================================

export const QUERY_PARAMS = Object.freeze({
  // Pagination
  PAGE: 'page',
  LIMIT: 'limit',
  
  // Sorting
  SORT_BY: 'sortBy',
  SORT_ORDER: 'sortOrder', // 'asc' | 'desc'
  
  // Filtering
  SEARCH: 'search',
  STATUS: 'status',
  START_DATE: 'startDate',
  END_DATE: 'endDate',
  
  // Relations
  INCLUDE: 'include', // Comma-separated list of relations
  
  // Fields
  FIELDS: 'fields', // Comma-separated list of fields to return
});

// ======================================================
// FIELD NAMING CONVENTIONS
// ======================================================

/**
 * Use camelCase for all JSON fields
 * Never use snake_case or PascalCase
 */
export const FIELD_NAMING = Object.freeze({
  CAMEL_CASE: 'camelCase',
  EXAMPLES: {
    invoiceNumber: 'invoiceNumber',
    dealerId: 'dealerId',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    isDeleted: 'isDeleted',
    gstNumber: 'gstNumber',
    panNumber: 'panNumber',
  },
});

// ======================================================
// DATE FORMAT
// ======================================================

export const DATE_FORMAT = Object.freeze({
  STORAGE: 'UTC', // Store in UTC
  API_RESPONSE: 'ISO-8601', // Return ISO-8601 format
  EXAMPLES: {
    DATE: '2026-07-27T01:22:00.000Z',
    DATE_ONLY: '2026-07-27',
    TIME_ONLY: '01:22:00',
  },
});

// ======================================================
// BOOLEAN VALUES
// ======================================================

export const BOOLEAN_VALUES = Object.freeze({
  TRUE: true,
  FALSE: false,
  // Never use: 0, 1, 'yes', 'no', 'true', 'false'
});

// ======================================================
// NULL HANDLING
// ======================================================

export const NULL_HANDLING = Object.freeze({
  RETURN_NULL: true, // Return null for unknown optional values
  OMIT_EMPTY: false, // Don't omit empty values
  EXAMPLES: {
    NULL: null,
    EMPTY_STRING: '', // Only when meaningful
  },
});

// ======================================================
// ID FORMAT
// ======================================================

export const ID_FORMAT = Object.freeze({
  TYPE: 'MongoDB ObjectId',
  RETURN_AS: 'string', // Always return as string in API
  EXAMPLES: {
    OBJECT_ID: '507f1f77bcf86cd799439011',
  },
});

// ======================================================
// PAGINATION STANDARDS
// ======================================================

export const PAGINATION = Object.freeze({
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
  MIN_LIMIT: 1,
  
  QUERY_PARAMS: {
    PAGE: 'page',
    LIMIT: 'limit',
  },
  
  RESPONSE_META: {
    PAGE: 'page',
    LIMIT: 'limit',
    TOTAL: 'total',
    TOTAL_PAGES: 'totalPages',
  },
});

// ======================================================
// SORTING STANDARDS
// ======================================================

export const SORTING = Object.freeze({
  DEFAULT_SORT_BY: 'createdAt',
  DEFAULT_SORT_ORDER: 'desc',
  
  QUERY_PARAMS: {
    SORT_BY: 'sortBy',
    SORT_ORDER: 'sortOrder',
  },
  
  SORT_ORDER_VALUES: ['asc', 'desc'],
});

// ======================================================
// SEARCH STANDARDS
// ======================================================

export const SEARCH = Object.freeze({
  QUERY_PARAM: 'search',
  MIN_LENGTH: 2,
  MAX_LENGTH: 100,
  DEBOUNCE_MS: 300,
});

// ======================================================
// FILTERING STANDARDS
// ======================================================

export const FILTERING = Object.freeze({
  ALLOWED_OPERATORS: ['eq', 'ne', 'gt', 'gte', 'lt', 'lte', 'in', 'nin'],
  QUERY_PARAM: 'filter',
});

// ======================================================
// VERSIONING STRATEGY
// ======================================================

export const VERSIONING = Object.freeze({
  STRATEGY: 'URL', // URL versioning: /api/v1, /api/v2
  CURRENT_VERSION: 'v1',
  DEPRECATION_HEADER: 'X-API-Deprecated',
  SUNSET_HEADER: 'Sunset',
  
  RULES: {
    NEVER_BREAK_EXISTING: true,
    GRADUAL_DEPRECATION: true,
    BACKWARD_COMPATIBLE: true,
  },
});

// ======================================================
// CORS STANDARDS
// ======================================================

export const CORS = Object.freeze({
  ALLOWED_ORIGINS: {
    DEVELOPMENT: ['http://localhost:3000', 'http://localhost:5173'],
    STAGING: ['https://staging.example.com'],
    PRODUCTION: ['https://app.example.com', 'https://admin.example.com'],
  },
  ALLOWED_METHODS: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  ALLOWED_HEADERS: ['Content-Type', 'Authorization', 'X-Request-ID'],
  EXPOSED_HEADERS: ['X-Request-ID', 'X-RateLimit-Remaining'],
  CREDENTIALS: true,
  MAX_AGE: 86400, // 24 hours
});

// ======================================================
// RATE LIMITING STANDARDS
// ======================================================

export const RATE_LIMITS = Object.freeze({
  GENERAL: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100,
  },
  AUTH: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 5,
  },
  REFRESH: {
    WINDOW_MS: 60 * 60 * 1000, // 1 hour
    MAX_REQUESTS: 10,
  },
  UPLOAD: {
    WINDOW_MS: 60 * 60 * 1000, // 1 hour
    MAX_REQUESTS: 20,
  },
});

// ======================================================
// API DOCUMENTATION STANDARDS
// ======================================================

export const API_DOCUMENTATION = Object.freeze({
  FORMAT: 'OpenAPI 3.0',
  ENDPOINT: '/api/docs',
  JSON: '/api/docs.json',
  
  REQUIRED_SECTIONS: {
    SUMMARY: 'Brief description',
    DESCRIPTION: 'Detailed description',
    PARAMETERS: 'All parameters with types',
    REQUEST_BODY: 'Request body schema',
    RESPONSES: 'All possible responses',
    EXAMPLES: 'Request/response examples',
    ERRORS: 'Possible error codes',
  },
});

// ======================================================
// API GOVERNANCE
// ======================================================

export const API_GOVERNANCE = Object.freeze({
  VERSIONING_REQUIRED: true,
  DOCUMENTATION_REQUIRED: true,
  TESTING_REQUIRED: true,
  REVIEW_REQUIRED: true,
  
  CHANGE_MANAGEMENT: {
    MINOR_CHANGES: 'Add new endpoints, add optional fields',
    MAJOR_CHANGES: 'Remove endpoints, change field types, break compatibility',
    PATCH_CHANGES: 'Bug fixes, security patches',
  },
  
  DEPRECATION_POLICY: {
    NOTICE_PERIOD: '90 days',
    SUNSET_HEADER: true,
    MIGRATION_GUIDE: true,
  },
});

// ======================================================
// EXAMPLES
// ======================================================

export const API_EXAMPLES = Object.freeze({
  SUCCESS_RESPONSE: {
    success: true,
    message: 'Invoice created successfully',
    data: {
      id: '507f1f77bcf86cd799439011',
      invoiceNumber: 'INV/2026-27/00001',
      grandTotal: 150000,
    },
    meta: {
      page: 1,
      limit: 20,
      total: 100,
      totalPages: 5,
    },
  },

  ERROR_RESPONSE: {
    success: false,
    message: 'Validation failed',
    errorCode: 'VAL_001',
    errors: [
      {
        field: 'email',
        message: 'Invalid email format',
      },
      {
        field: 'mobile',
        message: 'Invalid mobile number',
      },
    ],
    timestamp: '2026-07-27T01:22:00.000Z',
    requestId: 'req_1234567890_abc123',
  },

  PAGINATED_RESPONSE: {
    success: true,
    message: 'Invoices retrieved successfully',
    data: [
      {
        id: '507f1f77bcf86cd799439011',
        invoiceNumber: 'INV/2026-27/00001',
        grandTotal: 150000,
      },
    ],
    meta: {
      page: 1,
      limit: 20,
      total: 100,
      totalPages: 5,
    },
  },
});

export default {
  API_CONFIG,
  HTTP_METHODS,
  HTTP_STATUS,
  ERROR_CODES,
  SuccessResponseSchema,
  ErrorResponseSchema,
  PaginatedResponseSchema,
  RESOURCE_NAMES,
  API_ENDPOINTS,
  QUERY_PARAMS,
  FIELD_NAMING,
  DATE_FORMAT,
  BOOLEAN_VALUES,
  NULL_HANDLING,
  ID_FORMAT,
  PAGINATION,
  SORTING,
  SEARCH,
  FILTERING,
  VERSIONING,
  CORS,
  RATE_LIMITS,
  API_DOCUMENTATION,
  API_GOVERNANCE,
  API_EXAMPLES,
};
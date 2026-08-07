/**
 * Permission Constants
 *
 * Centralized permission definitions for RBAC.
 * All permissions follow the pattern: MODULE_ACTION
 */

// ======================================================
// AUTH PERMISSIONS
// ======================================================

export const AUTH_PERMISSIONS = Object.freeze({
  LOGIN: 'auth:login',
  REFRESH: 'auth:refresh',
  LOGOUT: 'auth:logout',
  CHANGE_PASSWORD: 'auth:change_password',
  FORGOT_PASSWORD: 'auth:forgot_password',
  RESET_PASSWORD: 'auth:reset_password',
});

// ======================================================
// DEALER PERMISSIONS
// ======================================================

export const DEALER_PERMISSIONS = Object.freeze({
  CREATE: 'dealer:create',
  VIEW: 'dealer:view',
  UPDATE: 'dealer:update',
  DELETE: 'dealer:delete',
  SUSPEND: 'dealer:suspend',
  ACTIVATE: 'dealer:activate',
  MANAGE_SUBSCRIPTION: 'dealer:manage_subscription',
});

// ======================================================
// USER PERMISSIONS
// ======================================================

export const USER_PERMISSIONS = Object.freeze({
  CREATE: 'user:create',
  VIEW: 'user:view',
  UPDATE: 'user:update',
  DELETE: 'user:delete',
  ACTIVATE: 'user:activate',
  DEACTIVATE: 'user:deactivate',
  CHANGE_ROLE: 'user:change_role',
  RESET_PASSWORD: 'user:reset_password',
});

// ======================================================
// PRODUCT PERMISSIONS
// ======================================================

export const PRODUCT_PERMISSIONS = Object.freeze({
  CREATE: 'product:create',
  VIEW: 'product:view',
  UPDATE: 'product:update',
  DELETE: 'product:delete',
  ACTIVATE: 'product:activate',
  DEACTIVATE: 'product:deactivate',
});

// ======================================================
// ACCESSORY PERMISSIONS
// ======================================================

export const ACCESSORY_PERMISSIONS = Object.freeze({
  CREATE: 'accessory:create',
  VIEW: 'accessory:view',
  UPDATE: 'accessory:update',
  DELETE: 'accessory:delete',
  ACTIVATE: 'accessory:activate',
  DEACTIVATE: 'accessory:deactivate',
});

// ======================================================
// COLOR PERMISSIONS
// ======================================================

export const COLOR_PERMISSIONS = Object.freeze({
  CREATE: 'color:create',
  VIEW: 'color:view',
  UPDATE: 'color:update',
  DELETE: 'color:delete',
  ACTIVATE: 'color:activate',
  DEACTIVATE: 'color:deactivate',
});

// ======================================================
// FINANCE PERMISSIONS
// ======================================================

export const FINANCE_PERMISSIONS = Object.freeze({
  CREATE: 'finance:create',
  VIEW: 'finance:view',
  UPDATE: 'finance:update',
  DELETE: 'finance:delete',
  ACTIVATE: 'finance:activate',
  DEACTIVATE: 'finance:deactivate',
});

// ======================================================
// TRANSPORT PERMISSIONS
// ======================================================

export const TRANSPORT_PERMISSIONS = Object.freeze({
  CREATE: 'transport:create',
  VIEW: 'transport:view',
  UPDATE: 'transport:update',
  DELETE: 'transport:delete',
  ACTIVATE: 'transport:activate',
  DEACTIVATE: 'transport:deactivate',
});

// ======================================================
// INVOICE PERMISSIONS
// ======================================================

export const INVOICE_PERMISSIONS = Object.freeze({
  CREATE: 'invoice:create',
  VIEW: 'invoice:view',
  VIEW_ALL: 'invoice:view_all',
  UPDATE: 'invoice:update',
  UPDATE_DRAFT: 'invoice:update_draft',
  GENERATE: 'invoice:generate',
  CANCEL: 'invoice:cancel',
  VOID: 'invoice:void',
  DELETE: 'invoice:delete',
  GENERATE_PDF: 'invoice:generate_pdf',
  SHARE: 'invoice:share',
  PRINT: 'invoice:print',
  EMAIL: 'invoice:email',
  WHATSAPP: 'invoice:whatsapp',
  PAYMENT_UPDATE: 'invoice:payment_update',
});

// ======================================================
// REPORT PERMISSIONS
// ======================================================

export const REPORT_PERMISSIONS = Object.freeze({
  VIEW_DASHBOARD: 'report:view_dashboard',
  VIEW_INVOICE_REPORT: 'report:view_invoice',
  VIEW_SALES_REPORT: 'report:view_sales',
  VIEW_PAYMENT_REPORT: 'report:view_payment',
  VIEW_AI_REPORT: 'report:view_ai',
  EXPORT_DATA: 'report:export_data',
});

// ======================================================
// SETTINGS PERMISSIONS
// ======================================================

export const SETTINGS_PERMISSIONS = Object.freeze({
  VIEW: 'settings:view',
  UPDATE: 'settings:update',
  UPDATE_BIZ_INFO: 'settings:update_biz_info',
  UPDATE_BANK: 'settings:update_bank',
  UPDATE_INVOICE_CONFIG: 'settings:update_invoice_config',
  UPDATE_TAX: 'settings:update_tax',
  UPDATE_PRINT: 'settings:update_print',
  UPDATE_EMAIL: 'settings:update_email',
  UPDATE_WHATSAPP: 'settings:update_whatsapp',
  UPDATE_SMS: 'settings:update_sms',
});

// ======================================================
// MASTER PERMISSIONS
// ======================================================

export const MASTER_PERMISSIONS = Object.freeze({
  VIEW_STATE: 'master:view_state',
  VIEW_HSN: 'master:view_hsn',
  MANAGE_GLOBAL_MASTER: 'master:manage_global',
});

// ======================================================
// AUDIT PERMISSIONS
// ======================================================

export const AUDIT_PERMISSIONS = Object.freeze({
  VIEW_OWN: 'audit:view_own',
  VIEW_DEALER: 'audit:view_dealer',
  VIEW_ALL: 'audit:view_all',
  EXPORT: 'audit:export',
});

// ======================================================
// SYSTEM PERMISSIONS
// ======================================================

export const SYSTEM_PERMISSIONS = Object.freeze({
  VIEW_DASHBOARD: 'system:view_dashboard',
  MANAGE_SETTINGS: 'system:manage_settings',
  VIEW_LOGS: 'system:view_logs',
});

// ======================================================
// ALL PERMISSIONS
// ======================================================

export const ALL_PERMISSIONS = {
  ...AUTH_PERMISSIONS,
  ...DEALER_PERMISSIONS,
  ...USER_PERMISSIONS,
  ...PRODUCT_PERMISSIONS,
  ...ACCESSORY_PERMISSIONS,
  ...COLOR_PERMISSIONS,
  ...FINANCE_PERMISSIONS,
  ...TRANSPORT_PERMISSIONS,
  ...INVOICE_PERMISSIONS,
  ...REPORT_PERMISSIONS,
  ...SETTINGS_PERMISSIONS,
  ...MASTER_PERMISSIONS,
  ...AUDIT_PERMISSIONS,
  ...SYSTEM_PERMISSIONS,
};

// ======================================================
// ROLE PERMISSIONS MATRIX
// ======================================================

export const ROLE_PERMISSIONS = Object.freeze({
  super_admin: Object.values(ALL_PERMISSIONS),

  dealer_admin: [
    // Auth
    AUTH_PERMISSIONS.LOGOUT,
    AUTH_PERMISSIONS.CHANGE_PASSWORD,
    AUTH_PERMISSIONS.FORGOT_PASSWORD,
    AUTH_PERMISSIONS.RESET_PASSWORD,

    // Dealer (own only)
    DEALER_PERMISSIONS.VIEW,
    DEALER_PERMISSIONS.UPDATE,

    // Users
    USER_PERMISSIONS.CREATE,
    USER_PERMISSIONS.VIEW,
    USER_PERMISSIONS.UPDATE,
    USER_PERMISSIONS.DELETE,
    USER_PERMISSIONS.ACTIVATE,
    USER_PERMISSIONS.DEACTIVATE,
    USER_PERMISSIONS.RESET_PASSWORD,

    // Products
    PRODUCT_PERMISSIONS.CREATE,
    PRODUCT_PERMISSIONS.VIEW,
    PRODUCT_PERMISSIONS.UPDATE,
    PRODUCT_PERMISSIONS.DELETE,
    PRODUCT_PERMISSIONS.ACTIVATE,
    PRODUCT_PERMISSIONS.DEACTIVATE,

    // Accessories
    ACCESSORY_PERMISSIONS.CREATE,
    ACCESSORY_PERMISSIONS.VIEW,
    ACCESSORY_PERMISSIONS.UPDATE,
    ACCESSORY_PERMISSIONS.DELETE,
    ACCESSORY_PERMISSIONS.ACTIVATE,
    ACCESSORY_PERMISSIONS.DEACTIVATE,

    // Colors
    COLOR_PERMISSIONS.CREATE,
    COLOR_PERMISSIONS.VIEW,
    COLOR_PERMISSIONS.UPDATE,
    COLOR_PERMISSIONS.DELETE,
    COLOR_PERMISSIONS.ACTIVATE,
    COLOR_PERMISSIONS.DEACTIVATE,

    // Finance
    FINANCE_PERMISSIONS.CREATE,
    FINANCE_PERMISSIONS.VIEW,
    FINANCE_PERMISSIONS.UPDATE,
    FINANCE_PERMISSIONS.DELETE,
    FINANCE_PERMISSIONS.ACTIVATE,
    FINANCE_PERMISSIONS.DEACTIVATE,

    // Transport
    TRANSPORT_PERMISSIONS.CREATE,
    TRANSPORT_PERMISSIONS.VIEW,
    TRANSPORT_PERMISSIONS.UPDATE,
    TRANSPORT_PERMISSIONS.DELETE,
    TRANSPORT_PERMISSIONS.ACTIVATE,
    TRANSPORT_PERMISSIONS.DEACTIVATE,

    // Invoices
    INVOICE_PERMISSIONS.CREATE,
    INVOICE_PERMISSIONS.VIEW,
    INVOICE_PERMISSIONS.VIEW_ALL,
    INVOICE_PERMISSIONS.UPDATE,
    INVOICE_PERMISSIONS.UPDATE_DRAFT,
    INVOICE_PERMISSIONS.GENERATE,
    INVOICE_PERMISSIONS.CANCEL,
    INVOICE_PERMISSIONS.VOID,
    INVOICE_PERMISSIONS.GENERATE_PDF,
    INVOICE_PERMISSIONS.SHARE,
    INVOICE_PERMISSIONS.PRINT,
    INVOICE_PERMISSIONS.EMAIL,
    INVOICE_PERMISSIONS.WHATSAPP,
    INVOICE_PERMISSIONS.PAYMENT_UPDATE,

    // Reports
    REPORT_PERMISSIONS.VIEW_DASHBOARD,
    REPORT_PERMISSIONS.VIEW_INVOICE_REPORT,
    REPORT_PERMISSIONS.VIEW_SALES_REPORT,
    REPORT_PERMISSIONS.VIEW_PAYMENT_REPORT,
    REPORT_PERMISSIONS.VIEW_AI_REPORT,
    REPORT_PERMISSIONS.EXPORT_DATA,

    // Settings
    SETTINGS_PERMISSIONS.VIEW,
    SETTINGS_PERMISSIONS.UPDATE,
    SETTINGS_PERMISSIONS.UPDATE_BIZ_INFO,
    SETTINGS_PERMISSIONS.UPDATE_BANK,
    SETTINGS_PERMISSIONS.UPDATE_INVOICE_CONFIG,
    SETTINGS_PERMISSIONS.UPDATE_TAX,
    SETTINGS_PERMISSIONS.UPDATE_PRINT,
    SETTINGS_PERMISSIONS.UPDATE_EMAIL,
    SETTINGS_PERMISSIONS.UPDATE_WHATSAPP,
    SETTINGS_PERMISSIONS.UPDATE_SMS,

    // Masters (read-only)
    MASTER_PERMISSIONS.VIEW_STATE,
    MASTER_PERMISSIONS.VIEW_HSN,

    // Audit
    AUDIT_PERMISSIONS.VIEW_OWN,
    AUDIT_PERMISSIONS.VIEW_DEALER,
    AUDIT_PERMISSIONS.EXPORT,
  ],

  invoice_user: [
    // Auth
    AUTH_PERMISSIONS.LOGOUT,
    AUTH_PERMISSIONS.CHANGE_PASSWORD,
    AUTH_PERMISSIONS.FORGOT_PASSWORD,
    AUTH_PERMISSIONS.RESET_PASSWORD,

    // Products (view only)
    PRODUCT_PERMISSIONS.VIEW,

    // Accessories (view only)
    ACCESSORY_PERMISSIONS.VIEW,

    // Colors (view only)
    COLOR_PERMISSIONS.VIEW,

    // Finance (view only)
    FINANCE_PERMISSIONS.VIEW,

    // Transport (view only)
    TRANSPORT_PERMISSIONS.VIEW,

    // Invoices
    INVOICE_PERMISSIONS.CREATE,
    INVOICE_PERMISSIONS.VIEW,
    INVOICE_PERMISSIONS.UPDATE_DRAFT,
    INVOICE_PERMISSIONS.GENERATE,
    INVOICE_PERMISSIONS.GENERATE_PDF,
    INVOICE_PERMISSIONS.SHARE,
    INVOICE_PERMISSIONS.PRINT,
    INVOICE_PERMISSIONS.EMAIL,
    INVOICE_PERMISSIONS.WHATSAPP,

    // Reports (limited)
    REPORT_PERMISSIONS.VIEW_DASHBOARD,
    REPORT_PERMISSIONS.VIEW_INVOICE_REPORT,

    // Settings (view only)
    SETTINGS_PERMISSIONS.VIEW,

    // Masters (read-only)
    MASTER_PERMISSIONS.VIEW_STATE,
    MASTER_PERMISSIONS.VIEW_HSN,

    // Audit (own only)
    AUDIT_PERMISSIONS.VIEW_OWN,
  ],
});

// ======================================================
// HELPER FUNCTIONS
// ======================================================

/**
 * Check if a role has a specific permission.
 */
export const hasPermission = (role, permission) => {
  const permissions = ROLE_PERMISSIONS[role];
  if (!permissions) return false;
  return permissions.includes(permission);
};

/**
 * Get all permissions for a role.
 */
export const getPermissionsForRole = (role) => {
  return ROLE_PERMISSIONS[role] || [];
};

/**
 * Check if user has any of the specified permissions.
 */
export const hasAnyPermission = (role, permissions) => {
  const userPermissions = ROLE_PERMISSIONS[role] || [];
  return permissions.some(permission => userPermissions.includes(permission));
};

/**
 * Check if user has all of the specified permissions.
 */
export const hasAllPermissions = (role, permissions) => {
  const userPermissions = ROLE_PERMISSIONS[role] || [];
  return permissions.every(permission => userPermissions.includes(permission));
};

export default ALL_PERMISSIONS;
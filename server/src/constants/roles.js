export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  DEALER_ADMIN: 'dealer_admin',
  INVOICE_USER: 'invoice_user',
  ACCOUNTANT: 'accountant',
  VIEWER: 'viewer',
};

export const PERMISSIONS = {
  INVOICE: {
    VIEW: 'invoice:view',
    CREATE: 'invoice:create',
    UPDATE: 'invoice:update',
    GENERATE: 'invoice:generate',
    CANCEL: 'invoice:cancel',
  },
  PRODUCT: {
    VIEW: 'product:view',
    CREATE: 'product:create',
    UPDATE: 'product:update',
  },
};

export default { ROLES, PERMISSIONS };

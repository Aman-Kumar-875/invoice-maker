export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  dealer_admin: 'Dealer Admin',
  invoice_user: 'Invoice User',
  accountant: 'Accountant',
  viewer: 'Viewer',
};

export const ROLE_PERMISSIONS = {
  super_admin: ['*'],
  dealer_admin: ['invoice:*', 'product:*', 'report:*', 'settings:*'],
  invoice_user: ['invoice:read', 'invoice:create', 'invoice:update'],
};

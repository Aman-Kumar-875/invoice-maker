export const APP_ROUTES = {
  public: {
    login: '/login',
  },
  private: {
    dashboard: '/dashboard',
    invoices: '/invoices',
    newInvoice: '/invoices/new',
    editInvoice: (id = ':id') => `/invoices/${id}/edit`,
    products: '/products',
    accessories: '/accessories',
    finance: '/finance',
    transport: '/transport',
    reports: '/reports',
    settings: '/settings',
    profile: '/profile',
  },
  admin: {
    dealers: '/dealers',
    system: '/system',
    audit: '/audit',
    users: '/users',
  },
};

export const ROUTE_NAMES = {
  home: 'Dashboard',
  login: 'Login',
};

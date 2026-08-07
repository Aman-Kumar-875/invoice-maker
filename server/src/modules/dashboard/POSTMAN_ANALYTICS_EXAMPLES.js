/**
 * POSTMAN EXAMPLES - Dashboard, Analytics & Reports APIs
 *
 * Copy and paste these examples into Postman for quick testing.
 * Replace {{baseUrl}}, {{dealerId}}, and {{token}} with actual values.
 *
 * Base URL: http://localhost:3000 (local) or your deployed server
 * Authorization Header: Bearer {JWT_TOKEN}
 */

// ======================================================
// DASHBOARD API EXAMPLES
// ======================================================

/**
 * 1. GET DASHBOARD SUMMARY
 * 
 * Load KPIs with date filtering
 */
const dashboardSummary = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/dashboard/summary',
  headers: {
    'Authorization': 'Bearer {{token}}',
    'Content-Type': 'application/json',
  },
  params: {
    // Optional: All parameters are optional
    fromDate: '2024-01-01',
    toDate: '2024-12-31',
    financialYear: '2024-2025',
  },
};

/**
 * Response Success (200 OK)
 */
const dashboardSummaryResponse = {
  success: true,
  message: 'Dashboard summary retrieved successfully',
  statusCode: 200,
  data: {
    totalInvoices: 245,
    draftInvoices: 18,
    generatedInvoices: 210,
    cancelledInvoices: 17,
    voidInvoices: 0,
    totalRevenue: 185000000,
    totalTax: 5200000,
    todayRevenue: 2500000,
    averageInvoiceValue: 880952,
    paidInvoices: 198,
    partialPayments: 21,
    unpaidInvoices: 12,
    pendingPayments: 850000,
    pendingPaymentsCount: 26,
    completionRate: '85.71',
    collectionRate: '94.29',
  },
};

/**
 * 2. GET RECENT INVOICES
 * 
 * Load last N invoices with customer details
 */
const dashboardRecentInvoices = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/dashboard/recent-invoices',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    limit: 10, // 1-100, default 10
  },
};

/**
 * Response
 */
const dashboardRecentInvoicesResponse = {
  success: true,
  message: 'Recent invoices retrieved successfully',
  data: [
    {
      _id: '652a1b3c4f5d6e7a8b9c0d1e',
      invoiceNumber: 'INV/2024-2025/00245',
      customer: {
        fullName: 'Rajesh Kumar',
        mobile: '9876543210',
      },
      tractor: {
        productName: 'Swaraj 735',
      },
      totals: {
        grandTotal: 850000,
      },
      status: 'GENERATED',
      paymentStatus: 'PAID',
      createdAt: '2024-07-27T10:30:00Z',
    },
    {
      _id: '652a1b3c4f5d6e7a8b9c0d1f',
      invoiceNumber: 'INV/2024-2025/00244',
      customer: {
        fullName: 'Suresh Patel',
      },
      tractor: {
        productName: 'Swaraj 745',
      },
      totals: {
        grandTotal: 950000,
      },
      status: 'GENERATED',
      paymentStatus: 'PARTIAL',
      createdAt: '2024-07-27T09:15:00Z',
    },
  ],
};

/**
 * 3. GET RECENT ACTIVITIES
 * 
 * Activity feed - invoice changes, payments, audits
 */
const dashboardRecentActivities = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/dashboard/recent-activities',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    limit: 20, // 1-100, default 20
  },
};

/**
 * Response
 */
const dashboardRecentActivitiesResponse = {
  success: true,
  message: 'Recent activities retrieved successfully',
  data: [
    {
      id: '652a1b3c4f5d6e7a8b9c0d1e',
      action: 'INVOICE_GENERATED',
      description: 'Invoice INV/2024-2025/00245 generated',
      user: 'John Doe',
      timestamp: '2024-07-27T10:35:00Z',
      entityType: 'INVOICE',
      entityId: '652a1b3c...',
    },
    {
      id: '652a1b3c4f5d6e7a8b9c0d1d',
      action: 'PAYMENT_UPDATED',
      description: 'Payment updated - Amount: ₹500000 - Mode: CASH',
      user: 'Jane Smith',
      timestamp: '2024-07-27T11:00:00Z',
      entityType: 'INVOICE',
      entityId: '652a1b3c...',
    },
  ],
};

/**
 * 4. GET COMPLETE DASHBOARD
 * 
 * All data in single call - Summary + Recent + Activities
 */
const dashboardComplete = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/dashboard',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * Response
 */
const dashboardCompleteResponse = {
  success: true,
  message: 'Dashboard retrieved successfully',
  data: {
    summary: {
      totalInvoices: 245,
      generatedInvoices: 210,
      totalRevenue: 185000000,
      collectionRate: '94.29',
    },
    recentInvoices: [...],
    recentActivities: [...],
    generatedAt: '2024-07-27T11:15:00Z',
  },
};

/**
 * 5. GET QUICK STATS
 * 
 * Minimal data for sidebar widgets
 */
const dashboardQuickStats = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/dashboard/quick-stats',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

// ======================================================
// ANALYTICS API EXAMPLES
// ======================================================

/**
 * 1. MONTHLY SALES ANALYTICS
 * 
 * Sales trend by month
 */
const analyticsMonthlySales = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/analytics/monthly-sales',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    fromDate: '2024-01-01',
    toDate: '2024-12-31',
    // OR
    financialYear: '2024-2025',
  },
};

/**
 * Response
 */
const analyticsMonthlySalesResponse = {
  success: true,
  message: 'Monthly sales retrieved successfully',
  data: [
    {
      month: '2024-01',
      invoiceCount: 20,
      revenue: 17500000,
      tax: 875000,
      averageInvoiceValue: 875000,
    },
    {
      month: '2024-02',
      invoiceCount: 18,
      revenue: 15800000,
      tax: 790000,
      averageInvoiceValue: 877778,
    },
  ],
};

/**
 * 2. YEARLY SALES ANALYTICS
 * 
 * Year-over-year comparison
 */
const analyticsYearlySales = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/analytics/yearly-sales',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * Response
 */
const analyticsYearlySalesResponse = {
  success: true,
  message: 'Yearly sales retrieved successfully',
  data: [
    {
      year: 2023,
      invoiceCount: 120,
      revenue: 105000000,
      tax: 5250000,
      averageInvoiceValue: 875000,
    },
    {
      year: 2024,
      invoiceCount: 210,
      revenue: 185000000,
      tax: 9250000,
      averageInvoiceValue: 880952,
    },
  ],
};

/**
 * 3. PRODUCT SALES ANALYTICS
 * 
 * Top products by revenue
 */
const analyticsProductSales = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/analytics/product-sales',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    fromDate: '2024-01-01',
    toDate: '2024-12-31',
    limit: 10, // Top 10 products
  },
};

/**
 * Response
 */
const analyticsProductSalesResponse = {
  success: true,
  message: 'Product sales retrieved successfully',
  data: [
    {
      productName: 'Swaraj 735',
      unitsSold: 85,
      revenue: 74250000,
      tax: 3712500,
      averagePrice: 873529,
    },
    {
      productName: 'Swaraj 745',
      unitsSold: 45,
      revenue: 42000000,
      tax: 2100000,
      averagePrice: 933333,
    },
  ],
};

/**
 * 4. BRAND SALES ANALYTICS
 * 
 * Sales by brand/manufacturer
 */
const analyticsBrandSales = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/analytics/brand-sales',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    limit: 10,
  },
};

/**
 * Response
 */
const analyticsBrandSalesResponse = {
  success: true,
  message: 'Brand sales retrieved successfully',
  data: [
    {
      brand: 'Swaraj',
      invoiceCount: 150,
      revenue: 135000000,
      tax: 6750000,
      averageInvoiceValue: 900000,
    },
    {
      brand: 'Mahindra',
      invoiceCount: 60,
      revenue: 50000000,
      tax: 2500000,
      averageInvoiceValue: 833333,
    },
  ],
};

/**
 * 5. FINANCE COMPANY SALES
 * 
 * Sales by finance company
 */
const analyticsFinanceSales = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/analytics/finance-sales',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * Response
 */
const analyticsFinanceSalesResponse = {
  success: true,
  message: 'Finance sales retrieved successfully',
  data: [
    {
      financeType: 'CASH',
      invoiceCount: 120,
      revenue: 105000000,
      financeCharges: 0,
      totalAmount: 105000000,
    },
    {
      financeType: 'FINANCE',
      invoiceCount: 90,
      revenue: 80000000,
      financeCharges: 1800000,
      totalAmount: 81800000,
    },
  ],
};

/**
 * 6. PAYMENT MODE ANALYTICS
 * 
 * Cash vs Check vs NEFT vs UPI breakdown
 */
const analyticsPaymentMode = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/analytics/payment-mode',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    fromDate: '2024-01-01',
    toDate: '2024-12-31',
  },
};

/**
 * Response
 */
const analyticsPaymentModeResponse = {
  success: true,
  message: 'Payment mode analytics retrieved successfully',
  data: [
    {
      paymentMode: 'CASH',
      transactionCount: 150,
      totalAmount: 120000000,
      averageAmount: 800000,
      percentage: '68.57',
    },
    {
      paymentMode: 'CHEQUE',
      transactionCount: 40,
      totalAmount: 35000000,
      averageAmount: 875000,
      percentage: '20.00',
    },
    {
      paymentMode: 'NEFT',
      transactionCount: 25,
      totalAmount: 20000000,
      averageAmount: 800000,
      percentage: '11.43',
    },
  ],
};

/**
 * 7. CUSTOMER ANALYTICS
 * 
 * Customer acquisition & retention metrics
 */
const analyticsCustomers = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/analytics/customers',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

// ======================================================
// REPORTS API EXAMPLES
// ======================================================

/**
 * 1. GST REPORT
 * 
 * GST compliance report for financial/tax purposes
 */
const reportsGst = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/reports/gst',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    financialYear: '2024-2025',
    // Optional: Get specific month
    month: 3,
    // OR: Use date range
    fromDate: '2024-01-01',
    toDate: '2024-12-31',
  },
};

/**
 * Response - GST Report
 */
const reportsGstResponse = {
  success: true,
  message: 'GST report retrieved successfully',
  data: {
    summary: {
      totalInvoices: 210,
      totalTaxableAmount: 175000000,
      totalCGST: 4375000,
      totalSGST: 4375000,
      totalIGST: 0,
      totalTax: 8750000,
      grandTotal: 183750000,
    },
    invoices: [
      {
        invoiceNumber: 'INV/2024-2025/00210',
        date: '2024-07-27T00:00:00Z',
        customer: 'Rajesh Kumar',
        taxableAmount: 850000,
        cgst: 42500,
        sgst: 42500,
        igst: 0,
        tax: 85000,
        grandTotal: 935000,
      },
    ],
  },
};

/**
 * 2. SALES REGISTER
 * 
 * Detailed sales register for accounting
 */
const reportsSalesRegister = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/reports/sales-register',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    financialYear: '2024-2025',
    fromDate: '2024-01-01',
    toDate: '2024-12-31',
  },
};

/**
 * Response - Sales Register (Line Items)
 */
const reportsSalesRegisterResponse = {
  success: true,
  message: 'Sales register retrieved successfully',
  data: [
    {
      invoiceNumber: 'INV/2024-2025/00210',
      date: '2024-07-27T00:00:00Z',
      customer: 'Rajesh Kumar',
      mobile: '9876543210',
      product: 'Swaraj 735',
      units: 1,
      taxableAmount: 850000,
      cgst: 42500,
      sgst: 42500,
      igst: 0,
      tax: 85000,
      amount: 935000,
    },
  ],
};

/**
 * 3. PAYMENT REPORT
 * 
 * Payment tracking - collection status
 */
const reportsPayments = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/reports/payments',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    status: 'PAID', // PAID, PARTIAL, UNPAID
    paymentMode: 'CASH', // CASH, CHEQUE, NEFT, UPI, etc
    fromDate: '2024-01-01',
    toDate: '2024-12-31',
  },
};

/**
 * Response - Payment Report
 */
const reportsPaymentsResponse = {
  success: true,
  message: 'Payment report retrieved successfully',
  data: [
    {
      invoiceNumber: 'INV/2024-2025/00210',
      customer: 'Rajesh Kumar',
      invoiceAmount: 935000,
      paymentMode: 'CASH',
      amount: 500000,
      reference: 'PARTIAL_ADV',
      status: 'PAID',
      date: '2024-07-27T00:00:00Z',
      user: 'Jane Smith',
    },
  ],
};

/**
 * 4. CANCELLED INVOICE REPORT
 * 
 * Track voided/cancelled invoices
 */
const reportsCancelled = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/reports/cancelled',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    fromDate: '2024-01-01',
    toDate: '2024-12-31',
  },
};

/**
 * Response - Cancelled Invoices
 */
const reportsCancelledResponse = {
  success: true,
  message: 'Cancelled invoices report retrieved successfully',
  data: [
    {
      invoiceNumber: 'INV/2024-2025/00001',
      invoiceDate: '2024-07-01T00:00:00Z',
      customer: 'Ramesh Singh',
      product: 'Swaraj 745',
      amount: 950000,
      cancelledDate: '2024-07-02T00:00:00Z',
      cancelledBy: 'John Doe',
    },
  ],
};

/**
 * 5. PRODUCT-WISE SALES REPORT
 * 
 * Product performance report
 */
const reportsProductWise = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/reports/product-wise',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    financialYear: '2024-2025',
  },
};

/**
 * Response - Product Sales Report
 */
const reportsProductWiseResponse = {
  success: true,
  message: 'Product sales report retrieved successfully',
  data: [
    {
      productName: 'Swaraj 735',
      units: 85,
      revenue: 74250000,
      tax: 3712500,
      avgPrice: 873529,
      invoiceCount: 85,
    },
  ],
};

/**
 * 6. CUSTOMER REPORT
 * 
 * Customer performance - spend, frequency
 */
const reportsCustomers = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/reports/customers',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    limit: 100,
    financialYear: '2024-2025',
  },
};

/**
 * Response - Customer Report
 */
const reportsCustomersResponse = {
  success: true,
  message: 'Customer report retrieved successfully',
  data: [
    {
      name: 'Rajesh Kumar',
      mobile: '9876543210',
      district: 'Jaipur',
      invoiceCount: 5,
      totalSpent: 4500000,
      tax: 225000,
      lastPurchase: '2024-07-27T00:00:00Z',
      avgValue: 900000,
    },
  ],
};

/**
 * 7. EXPORT REPORT TO CSV
 * 
 * Download report as CSV for Excel/offline use
 */
const reportsExport = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/reports/export',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
  params: {
    type: 'gst', // gst | sales | payments | products | customers
    financialYear: '2024-2025',
  },
};

/**
 * Response: Binary CSV file
 * Content-Type: text/csv
 * Content-Disposition: attachment; filename="GST_Report_2024-07-27.csv"
 */

// ======================================================
// CURL EXAMPLES FOR QUICK TESTING
// ======================================================

/**
 * Get Dashboard Summary
 */
const curlDashboardSummary = `
curl -X GET "http://localhost:3000/api/v1/dashboard/summary?fromDate=2024-01-01&toDate=2024-12-31" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json"
`;

/**
 * Get Monthly Sales
 */
const curlMonthlySales = `
curl -X GET "http://localhost:3000/api/v1/analytics/monthly-sales?financialYear=2024-2025" \\
  -H "Authorization: Bearer YOUR_TOKEN"
`;

/**
 * Get GST Report
 */
const curlGstReport = `
curl -X GET "http://localhost:3000/api/v1/reports/gst?financialYear=2024-2025" \\
  -H "Authorization: Bearer YOUR_TOKEN"
`;

/**
 * Export Payment Report
 */
const curlExportPayments = `
curl -X GET "http://localhost:3000/api/v1/reports/export?type=payments&fromDate=2024-01-01&toDate=2024-12-31" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -o payment_report.csv
`;

export {
  dashboardSummary,
  dashboardRecentInvoices,
  dashboardRecentActivities,
  dashboardComplete,
  dashboardQuickStats,
  analyticsMonthlySales,
  analyticsYearlySales,
  analyticsProductSales,
  analyticsBrandSales,
  analyticsFinanceSales,
  analyticsPaymentMode,
  analyticsCustomers,
  reportsGst,
  reportsSalesRegister,
  reportsPayments,
  reportsCancelled,
  reportsProductWise,
  reportsCustomers,
  reportsExport,
  curlDashboardSummary,
  curlMonthlySales,
  curlGstReport,
  curlExportPayments,
};

/**
 * POSTMAN EXAMPLES - Exports, Audit & System APIs
 *
 * Copy and paste these examples into Postman for quick testing.
 * Replace {{baseUrl}}, {{token}} with actual values.
 */

// ======================================================
// EXPORTS API EXAMPLES
// ======================================================

/**
 * 1. EXPORT INVOICES
 * Create background export job for invoices
 */
const exportInvoices = {
  method: 'POST',
  url: '{{baseUrl}}/api/v1/exports/invoices',
  headers: {
    'Authorization': 'Bearer {{token}}',
    'Content-Type': 'application/json',
  },
  body: {
    mode: 'raw',
    raw: JSON.stringify({
      format: 'EXCEL',
      filters: {
        status: 'GENERATED',
        fromDate: '2024-01-01',
        toDate: '2024-12-31',
      },
      columns: [
        'invoiceNumber',
        'invoiceDate',
        'customer.fullName',
        'customer.mobile',
        'tractor.productName',
        'totals.subtotal',
        'totals.totalTax',
        'totals.grandTotal',
        'status',
        'paymentStatus',
      ],
    }),
  },
};

/**
 * Response (202 Accepted)
 */
const exportInvoicesResponse = {
  success: true,
  message: 'Invoice export job created successfully',
  statusCode: 202,
  data: {
    jobId: 'EXP_INV_1722085200000_a1b2c3d4e',
    status: 'PENDING',
    message: 'Export job created. You will receive a notification when ready.',
    createdAt: '2024-07-27T12:00:00Z',
    expiresAt: '2024-08-03T12:00:00Z',
  },
};

/**
 * 2. EXPORT PRODUCTS
 * Create product export job
 */
const exportProducts = {
  method: 'POST',
  url: '{{baseUrl}}/api/v1/exports/products',
  headers: {
    'Authorization': 'Bearer {{token}}',
    'Content-Type': 'application/json',
  },
  body: {
    mode: 'raw',
    raw: JSON.stringify({
      format: 'CSV',
      filters: {
        category: 'Tractor',
      },
      columns: [
        'productName',
        'productCode',
        'category',
        'price',
        'taxRate',
        'status',
      ],
    }),
  },
};

/**
 * 3. EXPORT GST REPORT
 * Create GST compliance report export
 */
const exportGst = {
  method: 'POST',
  url: '{{baseUrl}}/api/v1/exports/gst',
  headers: {
    'Authorization': 'Bearer {{token}}',
    'Content-Type': 'application/json',
  },
  body: {
    mode: 'raw',
    raw: JSON.stringify({
      format: 'EXCEL',
      filters: {
        financialYear: '2024-2025',
        month: 3,
      },
      columns: [
        'invoiceNumber',
        'invoiceDate',
        'customer.fullName',
        'totals.subtotal',
        'totals.totalCGST',
        'totals.totalSGST',
        'totals.totalIGST',
        'totals.totalTax',
        'totals.grandTotal',
      ],
    }),
  },
};

/**
 * 4. EXPORT SALES REGISTER
 * Create sales register export
 */
const exportSalesRegister = {
  method: 'POST',
  url: '{{baseUrl}}/api/v1/exports/sales-register',
  headers: {
    'Authorization': 'Bearer {{token}}',
    'Content-Type': 'application/json',
  },
  body: {
    mode: 'raw',
    raw: JSON.stringify({
      format: 'EXCEL',
      filters: {
        fromDate: '2024-01-01',
        toDate: '2024-12-31',
      },
    }),
  },
};

/**
 * 5. GET EXPORT STATUS
 * Check status of export job
 */
const getExportStatus = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/exports/status/EXP_INV_1722085200000_a1b2c3d4e',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * Response - COMPLETED
 */
const getExportStatusResponseCompleted = {
  success: true,
  message: 'Export job status retrieved successfully',
  data: {
    jobId: 'EXP_INV_1722085200000_a1b2c3d4e',
    type: 'INVOICES',
    format: 'EXCEL',
    status: 'COMPLETED',
    recordCount: 250,
    fileSize: 62500,
    downloadUrl: '/api/v1/exports/download/EXP_INV_1722085200000_a1b2c3d4e',
    createdAt: '2024-07-27T12:00:00Z',
    completedAt: '2024-07-27T12:05:00Z',
    expiresAt: '2024-08-03T12:00:00Z',
  },
};

/**
 * Response - PROCESSING
 */
const getExportStatusResponseProcessing = {
  success: true,
  message: 'Export job status retrieved successfully',
  data: {
    jobId: 'EXP_INV_1722085200000_a1b2c3d4e',
    type: 'INVOICES',
    format: 'EXCEL',
    status: 'PROCESSING',
    recordCount: null,
    fileSize: null,
    downloadUrl: null,
    createdAt: '2024-07-27T12:00:00Z',
    completedAt: null,
    expiresAt: '2024-08-03T12:00:00Z',
  },
};

/**
 * 6. GET EXPORT HISTORY
 * List all exports with filters
 */
const getExportHistory = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/exports/history?type=INVOICES&format=EXCEL&status=COMPLETED&limit=10',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * Response
 */
const getExportHistoryResponse = {
  success: true,
  message: 'Export history retrieved successfully',
  data: {
    jobs: [
      {
        jobId: 'EXP_INV_1722085200000_a1b2c3d4e',
        type: 'INVOICES',
        format: 'EXCEL',
        status: 'COMPLETED',
        recordCount: 250,
        fileSize: 62500,
        createdAt: '2024-07-27T12:00:00Z',
        completedAt: '2024-07-27T12:05:00Z',
      },
      {
        jobId: 'EXP_SAL_1722084900000_b2c3d4e5f',
        type: 'SALES_REGISTER',
        format: 'CSV',
        status: 'COMPLETED',
        recordCount: 245,
        fileSize: 48500,
        createdAt: '2024-07-27T11:55:00Z',
        completedAt: '2024-07-27T11:59:00Z',
      },
    ],
    pagination: {
      total: 15,
      limit: 10,
      skip: 0,
      hasMore: false,
    },
  },
};

/**
 * 7. DOWNLOAD EXPORT FILE
 * Download completed export
 */
const downloadExport = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/exports/download/EXP_INV_1722085200000_a1b2c3d4e',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

// Returns binary file with headers:
// Content-Type: application/octet-stream
// Content-Disposition: attachment; filename="INVOICES_EXP_INV_1722085200000_a1b2c3d4e.xlsx"

// ======================================================
// AUDIT API EXAMPLES
// ======================================================

/**
 * 1. LIST AUDIT LOGS
 * Get audit logs with filters
 */
const listAuditLogs = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/audit?module=INVOICE&action=GENERATED&limit=20',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * Response
 */
const listAuditLogsResponse = {
  success: true,
  message: 'Audit logs retrieved successfully',
  data: {
    logs: [
      {
        id: '652a1b3c4f5d6e7a8b9c0d1e',
        timestamp: '2024-07-27T12:05:30Z',
        user: 'John Doe',
        userEmail: 'john@example.com',
        dealer: 'ABC Tractors',
        module: 'INVOICE',
        action: 'GENERATED',
        entityType: 'Invoice',
        entityId: 'INV/2024-2025/00245',
        ip: '192.168.1.100',
        device: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        description: 'Invoice INV/2024-2025/00245 generated successfully',
      },
      {
        id: '652a1b3c4f5d6e7a8b9c0d1d',
        timestamp: '2024-07-27T12:00:00Z',
        user: 'Jane Smith',
        userEmail: 'jane@example.com',
        dealer: 'ABC Tractors',
        module: 'PAYMENT',
        action: 'PAYMENT_RECORDED',
        entityType: 'Payment',
        entityId: 'INV/2024-2025/00245',
        ip: '192.168.1.101',
        device: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
        description: 'Payment ₹500,000 recorded via CASH',
      },
    ],
    pagination: {
      total: 1245,
      limit: 20,
      skip: 0,
      hasMore: true,
    },
  },
};

/**
 * 2. FILTER BY DATE RANGE
 * Get audit logs within date range
 */
const auditLogsByDateRange = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/audit?fromDate=2024-07-01&toDate=2024-07-31&limit=50',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * 3. FILTER BY USER
 * Get specific user's actions
 */
const auditLogsByUser = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/audit?user=john@example.com&limit=20',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * 4. GET AUDIT LOG DETAIL
 * Get complete audit event information
 */
const getAuditDetail = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/audit/652a1b3c4f5d6e7a8b9c0d1e',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * Response
 */
const getAuditDetailResponse = {
  success: true,
  message: 'Audit log details retrieved successfully',
  data: {
    id: '652a1b3c4f5d6e7a8b9c0d1e',
    timestamp: '2024-07-27T12:05:30Z',
    user: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+91-9876543210',
    },
    dealer: {
      name: 'ABC Tractors',
      code: 'ABC123',
    },
    module: 'INVOICE',
    action: 'GENERATED',
    entityType: 'Invoice',
    entityId: 'INV/2024-2025/00245',
    network: {
      ip: '192.168.1.100',
      device: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      userAgent: 'Chrome/126.0.0.0',
    },
    changes: {
      status: {
        from: 'DRAFT',
        to: 'GENERATED',
      },
      invoiceNumber: {
        from: null,
        to: 'INV/2024-2025/00245',
      },
    },
    description: 'Invoice INV/2024-2025/00245 generated successfully',
    status: 'SUCCESS',
  },
};

/**
 * 5. GET AUDIT SUMMARY
 * Get audit statistics and summary
 */
const getAuditSummary = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/audit/summary?fromDate=2024-07-01&toDate=2024-07-31',
  headers: {
    'Authorization': 'Bearer {{token}}',
  },
};

/**
 * Response
 */
const getAuditSummaryResponse = {
  success: true,
  message: 'Audit summary retrieved successfully',
  data: {
    summary: {
      totalActions: 1245,
      failedActions: 12,
      successRate: '99.04',
    },
    byModule: [
      {
        _id: 'INVOICE',
        count: 450,
      },
      {
        _id: 'PAYMENT',
        count: 380,
      },
      {
        _id: 'AI',
        count: 250,
      },
      {
        _id: 'SETTINGS',
        count: 165,
      },
    ],
    topUsers: [
      {
        _id: 'john@example.com',
        count: 320,
      },
      {
        _id: 'jane@example.com',
        count: 285,
      },
      {
        _id: 'admin@example.com',
        count: 245,
      },
    ],
    recentActivity: [
      {
        timestamp: '2024-07-27T12:05:30Z',
        module: 'INVOICE',
        action: 'GENERATED',
        user: 'John Doe',
      },
    ],
  },
};

// ======================================================
// SYSTEM API EXAMPLES
// ======================================================

/**
 * 1. HEALTH CHECK
 * Public endpoint - no authentication required
 */
const healthCheck = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/system/health',
  headers: {
    'Content-Type': 'application/json',
  },
};

/**
 * Response - UP
 */
const healthCheckResponseUp = {
  success: true,
  message: 'System health check completed',
  statusCode: 200,
  data: {
    status: 'UP',
    timestamp: '2024-07-27T12:10:00Z',
    api: {
      name: 'tractor-invoice-ai',
      version: '1.0.0',
      uptime: 86400,
      environment: 'production',
    },
    database: {
      status: 'CONNECTED',
      name: 'tractor_invoice_db',
    },
    memory: {
      heapUsed: 256,
      heapTotal: 512,
      rss: 384,
      percentage: '50.00',
    },
    system: {
      platform: 'linux',
      nodeVersion: 'v18.16.0',
      uptime: 604800,
    },
  },
};

/**
 * Response - DOWN
 */
const healthCheckResponseDown = {
  success: false,
  message: 'System health check completed',
  statusCode: 503,
  data: {
    status: 'DOWN',
    error: 'Database connection failed',
    timestamp: '2024-07-27T12:10:00Z',
  },
};

/**
 * 2. SYSTEM METRICS
 * Admin only - requires super_admin role
 */
const systemMetrics = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/system/metrics',
  headers: {
    'Authorization': 'Bearer {{token}}',
    'Content-Type': 'application/json',
  },
};

/**
 * Response
 */
const systemMetricsResponse = {
  success: true,
  message: 'System metrics retrieved successfully',
  statusCode: 200,
  data: {
    timestamp: '2024-07-27T12:10:00Z',
    cpu: {
      user: 1250,
      system: 450,
      loadAverage: [1.2, 1.5, 1.3],
    },
    memory: {
      heapUsed: 256,
      heapTotal: 512,
      external: 64,
      rss: 384,
      percentage: '50.00',
    },
    database: {
      connected: true,
      collections: 15,
      name: 'tractor_invoice_db',
    },
    process: {
      pid: 12345,
      uptime: 86400,
      version: 'v18.16.0',
    },
    system: {
      cpuCount: 8,
      totalMemory: 16384,
      freeMemory: 8192,
      platform: 'linux',
    },
  },
};

/**
 * 3. VERSION INFO
 * Public endpoint - no authentication required
 */
const versionInfo = {
  method: 'GET',
  url: '{{baseUrl}}/api/v1/system/version',
  headers: {
    'Content-Type': 'application/json',
  },
};

/**
 * Response
 */
const versionInfoResponse = {
  success: true,
  message: 'Version information retrieved successfully',
  statusCode: 200,
  data: {
    application: 'tractor-invoice-ai',
    version: '1.0.0',
    buildNumber: 'BUILD_12345',
    releaseDate: '2024-07-27',
    description: 'Tractor Dealer Invoice AI SaaS',
    author: 'Tech Team',
    license: 'Proprietary',
    nodeVersion: 'v18.16.0',
    environment: 'production',
  },
};

// ======================================================
// CURL EXAMPLES
// ======================================================

const curlExportInvoices = `
curl -X POST "http://localhost:3000/api/v1/exports/invoices" \\
  -H "Authorization: Bearer YOUR_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "format": "EXCEL",
    "filters": {"status": "GENERATED"},
    "columns": ["invoiceNumber", "customer.fullName", "totals.grandTotal"]
  }'
`;

const curlGetExportStatus = `
curl -X GET "http://localhost:3000/api/v1/exports/status/EXP_INV_1722085200000_a1b2c3d4e" \\
  -H "Authorization: Bearer YOUR_TOKEN"
`;

const curlListAuditLogs = `
curl -X GET "http://localhost:3000/api/v1/audit?module=INVOICE&limit=20" \\
  -H "Authorization: Bearer YOUR_TOKEN"
`;

const curlHealthCheck = `
curl -X GET "http://localhost:3000/api/v1/system/health"
`;

const curlSystemMetrics = `
curl -X GET "http://localhost:3000/api/v1/system/metrics" \\
  -H "Authorization: Bearer YOUR_TOKEN"
`;

export {
  // Exports
  exportInvoices,
  exportInvoicesResponse,
  exportProducts,
  exportGst,
  exportSalesRegister,
  getExportStatus,
  getExportStatusResponseCompleted,
  getExportStatusResponseProcessing,
  getExportHistory,
  getExportHistoryResponse,
  downloadExport,
  // Audit
  listAuditLogs,
  listAuditLogsResponse,
  auditLogsByDateRange,
  auditLogsByUser,
  getAuditDetail,
  getAuditDetailResponse,
  getAuditSummary,
  getAuditSummaryResponse,
  // System
  healthCheck,
  healthCheckResponseUp,
  healthCheckResponseDown,
  systemMetrics,
  systemMetricsResponse,
  versionInfo,
  versionInfoResponse,
  // CURL
  curlExportInvoices,
  curlGetExportStatus,
  curlListAuditLogs,
  curlHealthCheck,
  curlSystemMetrics,
};

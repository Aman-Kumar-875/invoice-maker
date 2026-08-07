# Production-Ready Exports, Audit & System APIs

## Multi-Tenant Tractor Dealer Invoice SaaS

Complete data export, audit logging, and system monitoring APIs with background processing, compliance tracking, and health checks.

---

## Table of Contents

1. [Exports API](#exports-api)
2. [Audit API](#audit-api)
3. [System API](#system-api)
4. [Integration Guide](#integration-guide)
5. [Example Responses](#example-responses)

---

## Exports API

**Base URL**: `/api/v1/exports`

### Overview

Background processing for large data exports in multiple formats (CSV, Excel, PDF). Returns job ID immediately, with status tracking and download history.

### 1. Export Invoices

```
POST /api/v1/exports/invoices
```

**Purpose**: Export invoices with custom columns and filters

**Request Body**:
```json
{
  "format": "EXCEL",
  "filters": {
    "status": "GENERATED",
    "fromDate": "2024-01-01",
    "toDate": "2024-12-31"
  },
  "columns": [
    "invoiceNumber",
    "invoiceDate",
    "customer.fullName",
    "tractor.productName",
    "totals.grandTotal",
    "status"
  ]
}
```

**Response** (202 Accepted):
```json
{
  "success": true,
  "data": {
    "jobId": "EXP_INV_1722085200000_a1b2c3d4e",
    "status": "PENDING",
    "message": "Export job created. You will receive a notification when ready.",
    "createdAt": "2024-07-27T12:00:00Z",
    "expiresAt": "2024-08-03T12:00:00Z"
  }
}
```

**Supported Formats**: CSV, EXCEL, PDF

---

### 2. Export Products

```
POST /api/v1/exports/products
```

**Request Body**:
```json
{
  "format": "CSV",
  "filters": { "category": "Tractor" },
  "columns": [
    "productName",
    "productCode",
    "price",
    "taxRate"
  ]
}
```

---

### 3. Export GST Report

```
POST /api/v1/exports/gst
```

**Request Body**:
```json
{
  "format": "EXCEL",
  "filters": {
    "financialYear": "2024-2025",
    "month": 3
  },
  "columns": [
    "invoiceNumber",
    "totals.subtotal",
    "totals.totalCGST",
    "totals.totalSGST",
    "totals.totalIGST",
    "totals.grandTotal"
  ]
}
```

---

### 4. Export Sales Register

```
POST /api/v1/exports/sales-register
```

**Request Body**:
```json
{
  "format": "EXCEL",
  "filters": {
    "fromDate": "2024-01-01",
    "toDate": "2024-12-31"
  }
}
```

---

### 5. Get Export Status

```
GET /api/v1/exports/status/{jobId}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "jobId": "EXP_INV_1722085200000_a1b2c3d4e",
    "type": "INVOICES",
    "format": "EXCEL",
    "status": "COMPLETED",
    "recordCount": 250,
    "fileSize": 62500,
    "downloadUrl": "/api/v1/exports/download/EXP_INV_1722085200000_a1b2c3d4e",
    "createdAt": "2024-07-27T12:00:00Z",
    "completedAt": "2024-07-27T12:05:00Z",
    "expiresAt": "2024-08-03T12:00:00Z"
  }
}
```

**Status Values**: PENDING, PROCESSING, COMPLETED, FAILED

---

### 6. Get Export History

```
GET /api/v1/exports/history
```

**Query Parameters**:
- `type`: INVOICES, PRODUCTS, GST, SALES_REGISTER
- `format`: CSV, EXCEL, PDF
- `status`: PENDING, PROCESSING, COMPLETED, FAILED
- `limit`: 1-100 (default 20)
- `skip`: Offset for pagination

**Response**:
```json
{
  "success": true,
  "data": {
    "jobs": [
      {
        "jobId": "EXP_INV_1722085200000_a1b2c3d4e",
        "type": "INVOICES",
        "format": "EXCEL",
        "status": "COMPLETED",
        "recordCount": 250,
        "fileSize": 62500,
        "createdAt": "2024-07-27T12:00:00Z",
        "completedAt": "2024-07-27T12:05:00Z"
      }
    ],
    "pagination": {
      "total": 15,
      "limit": 20,
      "skip": 0,
      "hasMore": false
    }
  }
}
```

---

### 7. Download Export File

```
GET /api/v1/exports/download/{jobId}
```

**Returns**: Binary file (CSV, Excel, or PDF)

**Content-Disposition**: `attachment; filename="INVOICES_EXP_INV_1722085200000_a1b2c3d4e.xlsx"`

**Rules**:
- Only COMPLETED exports can be downloaded
- Files expire after 7 days
- Automatic cleanup of expired files

---

## Audit API

**Base URL**: `/api/v1/audit`

### Overview

Complete audit trail of all system activities. Track user actions, module changes, and compliance events per dealer.

### 1. List Audit Logs

```
GET /api/v1/audit
```

**Query Parameters**:
- `user`: User ID or email filter
- `module`: INVOICE, PAYMENT, SETTINGS, AI, REPORT
- `action`: Specific action (e.g., CREATED, UPDATED, DELETED)
- `fromDate`: ISO date string
- `toDate`: ISO date string
- `limit`: 1-100 (default 50)
- `skip`: Offset for pagination

**Response**:
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": "652a1b3c4f5d6e7a8b9c0d1e",
        "timestamp": "2024-07-27T12:05:30Z",
        "user": "John Doe",
        "userEmail": "john@example.com",
        "dealer": "ABC Tractors",
        "module": "INVOICE",
        "action": "GENERATED",
        "entityType": "Invoice",
        "entityId": "INV/2024-2025/00245",
        "ip": "192.168.1.100",
        "device": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        "description": "Invoice INV/2024-2025/00245 generated successfully"
      },
      {
        "id": "652a1b3c4f5d6e7a8b9c0d1d",
        "timestamp": "2024-07-27T12:00:00Z",
        "user": "Jane Smith",
        "userEmail": "jane@example.com",
        "dealer": "ABC Tractors",
        "module": "PAYMENT",
        "action": "PAYMENT_RECORDED",
        "entityType": "Payment",
        "entityId": "INV/2024-2025/00245",
        "ip": "192.168.1.101",
        "device": "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)",
        "description": "Payment ₹500,000 recorded via CASH"
      }
    ],
    "pagination": {
      "total": 1245,
      "limit": 50,
      "skip": 0,
      "hasMore": true
    }
  }
}
```

---

### 2. Get Audit Log Detail

```
GET /api/v1/audit/{id}
```

**Returns**: Complete audit event with all details

**Response**:
```json
{
  "success": true,
  "data": {
    "id": "652a1b3c4f5d6e7a8b9c0d1e",
    "timestamp": "2024-07-27T12:05:30Z",
    "user": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91-9876543210"
    },
    "dealer": {
      "name": "ABC Tractors",
      "code": "ABC123"
    },
    "module": "INVOICE",
    "action": "GENERATED",
    "entityType": "Invoice",
    "entityId": "INV/2024-2025/00245",
    "network": {
      "ip": "192.168.1.100",
      "device": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      "userAgent": "Chrome/126.0.0.0"
    },
    "changes": {
      "status": {
        "from": "DRAFT",
        "to": "GENERATED"
      },
      "invoiceNumber": {
        "from": null,
        "to": "INV/2024-2025/00245"
      }
    },
    "description": "Invoice INV/2024-2025/00245 generated successfully",
    "status": "SUCCESS"
  }
}
```

---

### 3. Get Audit Summary

```
GET /api/v1/audit/summary
```

**Query Parameters**:
- `fromDate`: ISO date string
- `toDate`: ISO date string
- `module`: Filter by module

**Response**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalActions": 1245,
      "failedActions": 12,
      "successRate": "99.04"
    },
    "byModule": [
      {
        "_id": "INVOICE",
        "count": 450
      },
      {
        "_id": "PAYMENT",
        "count": 380
      },
      {
        "_id": "AI",
        "count": 250
      }
    ],
    "topUsers": [
      {
        "_id": "user_id_1",
        "count": 320
      },
      {
        "_id": "user_id_2",
        "count": 285
      }
    ],
    "recentActivity": [
      {
        "timestamp": "2024-07-27T12:05:30Z",
        "module": "INVOICE",
        "action": "GENERATED",
        "user": "John Doe"
      }
    ]
  }
}
```

---

## System API

**Base URL**: `/api/v1/system`

### Overview

System health monitoring, performance metrics, and version information. Public endpoints for health checks, admin-only endpoints for detailed metrics.

### 1. Health Check

```
GET /api/v1/system/health
```

**Access**: Public (No authentication required)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "status": "UP",
    "timestamp": "2024-07-27T12:10:00Z",
    "api": {
      "name": "tractor-invoice-ai",
      "version": "1.0.0",
      "uptime": 86400,
      "environment": "production"
    },
    "database": {
      "status": "CONNECTED",
      "name": "tractor_invoice_db"
    },
    "memory": {
      "heapUsed": 256,
      "heapTotal": 512,
      "rss": 384,
      "percentage": "50.00"
    },
    "system": {
      "platform": "linux",
      "nodeVersion": "v18.16.0",
      "uptime": 604800
    }
  }
}
```

**Health Status Values**:
- UP: All systems operational
- DOWN: Database or critical service unavailable

---

### 2. System Metrics

```
GET /api/v1/system/metrics
```

**Access**: Super Admin Only (Requires authentication + super_admin role)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "timestamp": "2024-07-27T12:10:00Z",
    "cpu": {
      "user": 1250,
      "system": 450,
      "loadAverage": [1.2, 1.5, 1.3]
    },
    "memory": {
      "heapUsed": 256,
      "heapTotal": 512,
      "external": 64,
      "rss": 384,
      "percentage": "50.00"
    },
    "database": {
      "connected": true,
      "collections": 15,
      "name": "tractor_invoice_db"
    },
    "process": {
      "pid": 12345,
      "uptime": 86400,
      "version": "v18.16.0"
    },
    "system": {
      "cpuCount": 8,
      "totalMemory": 16384,
      "freeMemory": 8192,
      "platform": "linux"
    }
  }
}
```

---

### 3. Version Info

```
GET /api/v1/system/version
```

**Access**: Public (No authentication required)

**Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "application": "tractor-invoice-ai",
    "version": "1.0.0",
    "buildNumber": "BUILD_12345",
    "releaseDate": "2024-07-27",
    "description": "Tractor Dealer Invoice AI SaaS",
    "author": "Tech Team",
    "license": "Proprietary",
    "nodeVersion": "v18.16.0",
    "environment": "production"
  }
}
```

---

## Integration Guide

### 1. Register Routes in app.js

```javascript
// server/src/app.js

import exportsRoutes from './modules/exports/exports.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';
import systemRoutes from './modules/system/system.routes.js';

// Register routes (before error handler)
app.use('/api/v1/exports', exportsRoutes);
app.use('/api/v1/audit', auditRoutes);
app.use('/api/v1/system', systemRoutes);
```

### 2. Database Indexes

```javascript
// For optimal performance

// ExportJob indexes
db.exportjobs.createIndex({ dealer: 1, createdAt: -1 });
db.exportjobs.createIndex({ jobId: 1 }, { unique: true });
db.exportjobs.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// AuditLog indexes (if not already created)
db.auditlogs.createIndex({ dealer: 1, timestamp: -1 });
db.auditlogs.createIndex({ user: 1, timestamp: -1 });
db.auditlogs.createIndex({ module: 1, timestamp: -1 });
db.auditlogs.createIndex({ timestamp: 1 }, { expireAfterSeconds: 7776000 }); // 90 days TTL
```

### 3. Background Job Processing

For production, use a job queue (Bull, RabbitMQ, or AWS SQS):

```javascript
// Example with Bull queue
import Queue from 'bull';
import * as exportsService from './modules/exports/exports.service.js';

const exportQueue = new Queue('exports', {
  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
  },
});

exportQueue.process(async (job) => {
  await exportsService.processExportJob(job.data.jobId);
});

// Queue a job
await exportQueue.add({ jobId: job.jobId }, { delay: 1000 });
```

### 4. Environment Variables

```env
# System
NODE_ENV=production
BUILD_NUMBER=BUILD_12345
RELEASE_DATE=2024-07-27

# Export expiration (days)
EXPORT_EXPIRY_DAYS=7

# Audit log retention (days)
AUDIT_LOG_RETENTION=90

# Redis for job queue (if using)
REDIS_HOST=localhost
REDIS_PORT=6379
```

---

## Permissions Required

### Exports API
- `invoice:export` - Export invoices
- `report:export_data` - Export reports/GST/sales register

### Audit API
- `settings:view_audit` - View audit logs

### System API
- `/health` - Public (no permission needed)
- `/version` - Public (no permission needed)
- `/metrics` - `system:view_metrics` + super_admin role

---

## Security Features

✅ Multi-tenancy: Exports/audits filtered by dealerId  
✅ RBAC: Permission checks on all endpoints  
✅ Dealer Isolation: Dealers see only their own data  
✅ Super Admin Override: Super admin can see all audit logs  
✅ Expiration: Exports auto-delete after 7 days  
✅ TTL Indexes: Audit logs auto-expire after 90 days  

---

## Performance Considerations

### Export Processing
- Background job queue for large exports
- Streaming file delivery to prevent memory issues
- Indexed queries by jobId for quick status lookup

### Audit Logging
- Aggregation pipelines for summary statistics
- TTL indexes to manage storage
- Pagination for large result sets

### System Monitoring
- Lightweight health checks
- Admin-only detailed metrics
- Resource-efficient monitoring

---

## Error Handling

### Common Errors

```json
{
  "success": false,
  "error": {
    "message": "Invalid format. Use CSV, EXCEL, or PDF",
    "code": "INVALID_FORMAT",
    "statusCode": 400
  }
}
```

**Error Codes**:
- `INVALID_FORMAT` - Unsupported export format
- `EXPORT_NOT_FOUND` - Job ID doesn't exist or expired
- `EXPORT_NOT_READY` - Export still processing
- `AUDIT_NOT_FOUND` - Audit log ID not found
- `UNAUTHORIZED` - Missing authentication
- `FORBIDDEN` - Insufficient permissions

---

## Testing with Postman

### Export Invoice
```
POST http://localhost:3000/api/v1/exports/invoices
Authorization: Bearer {{token}}
Content-Type: application/json

{
  "format": "EXCEL",
  "filters": { "status": "GENERATED" },
  "columns": ["invoiceNumber", "customer.fullName", "totals.grandTotal"]
}
```

### Get Export Status
```
GET http://localhost:3000/api/v1/exports/status/EXP_INV_1722085200000_a1b2c3d4e
Authorization: Bearer {{token}}
```

### List Audit Logs
```
GET http://localhost:3000/api/v1/audit?module=INVOICE&limit=10
Authorization: Bearer {{token}}
```

### Health Check
```
GET http://localhost:3000/api/v1/system/health
```

---

**Version**: 1.0.0  
**Last Updated**: July 27, 2024  
**Maintained By**: Platform Team

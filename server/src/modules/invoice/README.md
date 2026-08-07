# Production-Ready Invoice API System

## Multi-Tenant Tractor Dealer Invoice SaaS

A comprehensive, enterprise-grade Invoice Management System with AI-powered document extraction, built for multi-tenant dealer environments.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Core Features](#core-features)
3. [Module Structure](#module-structure)
4. [API Endpoints](#api-endpoints)
5. [Authentication & Authorization](#authentication--authorization)
6. [Multi-Tenancy](#multi-tenancy)
7. [Data Models](#data-models)
8. [Usage Examples](#usage-examples)
9. [Integration Guide](#integration-guide)

---

## Architecture Overview

### Layered Architecture

```
┌─────────────────────────────────────────┐
│     Express Routes                      │
│     (invoice.routes.js, ai.routes.js)   │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│     Controllers                         │
│     (invoice.controller.js, etc.)       │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│     Services                            │
│     (invoice.service.js, ai.service.js) │
│     (Business Logic Layer)              │
└──────────────────┬──────────────────────┘
                   │
┌──────────────────▼──────────────────────┐
│     Models & Database                   │
│     (MongoDB + Mongoose)                │
└─────────────────────────────────────────┘
```

### Key Design Principles

- **Separation of Concerns**: Routes → Controllers → Services → Models
- **SOLID Principles**: Single Responsibility, Dependency Injection
- **Multi-Tenancy**: Dealer isolation at database query level
- **Security**: RBAC, Input Validation, Audit Logging
- **Scalability**: Stateless design, async operations, batch processing

---

## Core Features

### 1. Invoice Draft Management
- Create unlimited draft invoices
- Edit drafts until generation
- Duplicate existing invoices
- Soft-delete drafts
- Auto-save capability

### 2. Invoice Generation
- Convert draft to generated invoice
- Automatic invoice number generation
- Sequential counter management
- GST/Tax calculation
- Multiple snapshots (Dealer, Customer, Tractor)

### 3. Lifecycle Operations
- Status tracking (DRAFT → GENERATED → CANCELLED)
- Cancellation with audit trail
- Void operations (future)
- Reopen draft (future)

### 4. AI-Powered Extraction
- **Aadhaar Extraction**
  - Front & back image processing
  - Customer details extraction
  - No Aadhaar number storage
  - Confidence scoring

- **Chassis Extraction**
  - Plate recognition
  - Vehicle specification extraction
  - Engine & Chassis number detection

### 5. PDF Operations
- Dynamic PDF generation (never stored)
- Email sharing with attachment
- WhatsApp integration
- Print history tracking
- Download management

### 6. Payment Management
- Multiple payment modes (CASH, CHEQUE, NEFT, RTGS, UPI, CARD)
- Partial payment support
- Payment history tracking
- Refund management
- Payment status automation

### 7. Search & Reporting
- Advanced multi-field search
- Financial year filtering
- Date range filtering
- Payment status filtering
- Export capabilities

### 8. Audit & Compliance
- Complete audit trail
- User action tracking
- Timestamp recording
- Change history
- Compliance ready

---

## Module Structure

```
server/src/modules/
├── invoice/
│   ├── invoice.service.js          # Business logic layer
│   ├── invoice.controller.js       # Request handlers
│   ├── invoice.routes.js           # API endpoints
│   ├── invoice.validation.js       # Input validation schemas
│   ├── pdf.controller.js           # PDF operations
│   ├── payment.controller.js       # Payment operations
│   ├── AI_DOCUMENTATION.js         # API documentation
│   └── README.md                   # Module README
│
├── ai/
│   ├── ai.service.js               # AI extraction logic
│   ├── ai.controller.js            # AI endpoints
│   ├── ai.routes.js                # AI routes
│   └── ai.validation.js            # AI validation
│
└── models/
    ├── Invoice.js                  # Invoice schema
    ├── AiExtraction.js             # AI extraction records
    ├── PaymentHistory.js           # Payment tracking
    ├── AuditLog.js                 # Audit trail
    └── InvoiceCounter.js           # Sequential numbering
```

---

## API Endpoints

### Invoice Endpoints

#### Core CRUD Operations

```
GET    /api/v1/invoices              # List all invoices
POST   /api/v1/invoices              # Create draft invoice
GET    /api/v1/invoices/:id          # Get single invoice
PUT    /api/v1/invoices/:id          # Update draft invoice
DELETE /api/v1/invoices/:id          # Delete draft invoice
```

#### Lifecycle Operations

```
POST   /api/v1/invoices/:id/generate           # Generate invoice
POST   /api/v1/invoices/:id/cancel             # Cancel invoice
POST   /api/v1/invoices/:id/void               # Void invoice (future)
POST   /api/v1/invoices/:id/reopen             # Reopen draft (future)
POST   /api/v1/invoices/:id/duplicate          # Duplicate invoice
GET    /api/v1/invoices/:id/timeline           # Get invoice timeline
```

#### Batch Operations

```
POST   /api/v1/invoices/batch/generate         # Batch generate
POST   /api/v1/invoices/batch/cancel           # Batch cancel
```

#### Search & Statistics

```
GET    /api/v1/invoices/search                 # Advanced search
GET    /api/v1/invoices/stats/dashboard        # Dashboard stats
```

#### PDF Operations

```
POST   /api/v1/invoices/:id/pdf                # Generate PDF
GET    /api/v1/invoices/:id/pdf                # Download PDF
POST   /api/v1/invoices/:id/share/email        # Share via email
POST   /api/v1/invoices/:id/share/whatsapp     # Share via WhatsApp
GET    /api/v1/invoices/:id/print-history      # Print history
```

#### Payment Operations

```
PATCH  /api/v1/invoices/:id/payment            # Update payment
GET    /api/v1/invoices/:id/payment-history    # Payment history
```

### AI Extraction Endpoints

```
POST   /api/v1/ai/extract/aadhaar              # Extract from Aadhaar
POST   /api/v1/ai/extract/chassis              # Extract from chassis
POST   /api/v1/ai/extract                      # Extract both
POST   /api/v1/ai/extract/verify               # Verify extraction
GET    /api/v1/ai/extract/:extractionId        # Get status
GET    /api/v1/ai/extract                      # Extraction history
POST   /api/v1/ai/extract/batch/verify         # Batch verify
GET    /api/v1/ai/stats                        # AI statistics
GET    /api/v1/ai/quality-metrics              # Quality metrics
```

---

## Authentication & Authorization

### Token-Based Authentication

All endpoints require Bearer token in header:
```
Authorization: Bearer <JWT_TOKEN>
```

### Role-Based Access Control (RBAC)

#### Available Roles
- `dealer_admin` - Full access
- `invoice_user` - Limited access (own invoices only)
- `accountant` - View and payment operations
- `viewer` - Read-only access

#### Permission System

**Invoice Permissions:**
```
invoice:view              # View own invoices
invoice:view_all          # View all invoices
invoice:create            # Create drafts
invoice:update            # Update invoices
invoice:update_draft      # Update draft only
invoice:delete            # Delete invoices
invoice:generate          # Generate invoices
invoice:cancel            # Cancel invoices
invoice:void              # Void invoices
invoice:payment           # Update payments
invoice:pdf               # Generate/download PDF
invoice:share             # Share invoices
```

**AI Permissions:**
```
ai:extract                # Extract from documents
ai:verify                 # Verify extraction
ai:view                   # View extraction history
```

### Authorization Middleware

```javascript
router.post(
  '/:id/generate',
  authorize('invoice:generate'),  // Check permission
  validateIdempotencyKey,
  validate(generateInvoiceSchema, 'body'),
  controller.generateInvoice
);
```

---

## Multi-Tenancy

### Dealer Isolation

Every invoice is associated with a dealer:

```javascript
const filter = {
  dealer: req.user.dealerId,  // Mandatory isolation
  isDeleted: false
};
```

### Invoice User Isolation

Invoice users can only see their own invoices:

```javascript
if (req.user.role === 'invoice_user') {
  filter.createdBy = req.user.id;
}
```

### Security Guarantees

- Query-level filtering prevents data leakage
- No cross-dealer invoice access
- User role isolation enforced
- Audit trail tracks all access

---

## Data Models

### Invoice Model

```javascript
{
  _id: ObjectId,
  invoiceNumber: String,           // INV/2024-2025/00001
  invoiceDate: Date,
  invoiceSequence: Number,
  financialYear: String,           // 2024-2025
  status: String,                  // DRAFT | GENERATED | CANCELLED
  
  // Customer Information
  customer: {
    fullName: String,
    mobile: String,
    gender: String,
    dob: Date,
    address: String,
    district: String,
    state: String,
    pinCode: String,
    aadhaarVerified: Boolean
  },
  
  // Tractor Information
  tractor: {
    productName: String,
    engineNumber: String,
    chassisNumber: String,
    horsePower: String,
    colorName: String
  },
  
  // Line Items
  products: [{
    productName: String,
    quantity: Number,
    basePrice: Number,
    sellingPrice: Number,
    discountType: String,          // flat | percentage
    discountAmount: Number,
    taxableAmount: Number,
    cgstAmount: Number,
    sgstAmount: Number,
    igstAmount: Number,
    lineTotal: Number
  }],
  
  // Financial Summary
  totals: {
    subtotal: Number,
    totalDiscount: Number,
    totalCGST: Number,
    totalSGST: Number,
    totalIGST: Number,
    grandTotal: Number
  },
  
  // Payment Information
  payment: {
    paymentMode: String,           // CASH | CHEQUE | NEFT | RTGS | UPI
    paidAmount: Number,
    status: String,                // UNPAID | PARTIAL | PAID
    reference: String,
    lastUpdatedAt: Date,
    lastUpdatedBy: ObjectId
  },
  paymentStatus: String,           // UNPAID | PARTIAL | PAID | CANCELLED
  
  // Audit Information
  dealer: ObjectId,
  createdBy: ObjectId,
  generatedBy: ObjectId,
  cancelledBy: ObjectId,
  createdAt: Date,
  updatedAt: Date,
  generatedAt: Date,
  cancelledAt: Date,
  deletedAt: Date,
  isDeleted: Boolean
}
```

### AI Extraction Model

```javascript
{
  _id: ObjectId,
  dealer: ObjectId,
  user: ObjectId,
  provider: String,                // NVIDIA, Google, AWS
  model: String,                   // Model version
  documentType: String,            // AADHAAR | CHASSIS
  status: String,                  // COMPLETED | FAILED
  extractedData: {
    fullName: String,
    dob: Date,
    address: String,
    // Never contains Aadhaar number or image reference
  },
  confidence: Number,              // 0.0 to 1.0
  verificationStatus: String,      // PENDING | VERIFIED
  verifiedBy: ObjectId,
  verifiedAt: Date,
  corrections: [{
    field: String,
    originalValue: Mixed,
    correctedValue: Mixed,
    reason: String
  }],
  processingTime: Number,          // milliseconds
  createdAt: Date
}
```

---

## Usage Examples

### 1. Create Draft Invoice

```javascript
POST /api/v1/invoices
Authorization: Bearer <token>

{
  "customer": {
    "fullName": "Rajesh Kumar",
    "mobile": "9876543210",
    "gender": "Male",
    "address": "123 Main Street",
    "district": "Jaipur",
    "state": "Rajasthan",
    "pinCode": "302001"
  },
  "tractor": {
    "productName": "Swaraj 735",
    "engineNumber": "ENG123456",
    "chassisNumber": "CHS789012",
    "horsePower": "50HP"
  },
  "products": [{
    "productName": "Swaraj 735",
    "quantity": 1,
    "basePrice": 750000,
    "sellingPrice": 700000,
    "discountType": "flat",
    "discountValue": 50000,
    "taxableAmount": 650000,
    "cgstRate": 5,
    "sgstRate": 5
  }]
}
```

### 2. Generate Invoice

```javascript
POST /api/v1/invoices/652a1b3c4d5e6f7g8h9i0j/generate
Authorization: Bearer <token>
Idempotency-Key: unique-key-123

{}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "652a1b3c4d5e6f7g8h9i0j",
    "invoiceNumber": "INV/2024-2025/00001",
    "grandTotal": 800000,
    "status": "GENERATED",
    "generatedAt": "2024-07-27T10:35:00Z"
  }
}
```

### 3. Extract from Aadhaar

```javascript
POST /api/v1/ai/extract/aadhaar
Authorization: Bearer <token>

Form Data:
  aadhaarFront: <image_file>
  aadhaarBack: <image_file>
```

### 4. Update Payment

```javascript
PATCH /api/v1/invoices/652a1b3c4d5e6f7g8h9i0j/payment
Authorization: Bearer <token>
Idempotency-Key: unique-key-456

{
  "paymentMode": "CASH",
  "amount": 100000,
  "status": "PARTIAL",
  "reference": "CHQ123456",
  "remarks": "Advance payment received"
}
```

### 5. Search Invoices

```javascript
GET /api/v1/invoices/search?q=rajesh&status=GENERATED&page=1&limit=20
Authorization: Bearer <token>
```

### 6. List Invoices with Filters

```javascript
GET /api/v1/invoices?
  page=1&
  limit=20&
  status=GENERATED&
  paymentStatus=PARTIAL&
  financialYear=2024-2025&
  fromDate=2024-01-01&
  toDate=2024-12-31&
  sortBy=grandTotal&
  sortOrder=-1

Authorization: Bearer <token>
```

---

## Integration Guide

### 1. Register Routes

```javascript
// server/src/app.js
import invoiceRoutes from './modules/invoice/invoice.routes.js';
import aiRoutes from './modules/ai/ai.routes.js';

app.use('/api/v1/invoices', invoiceRoutes);
app.use('/api/v1/ai', aiRoutes);
```

### 2. Setup Middleware

```javascript
// Authentication
app.use(authenticateMiddleware);

// Authorization
app.use(authorizationMiddleware);

// Validation
app.use(validationMiddleware);

// Error Handling
app.use(errorHandlingMiddleware);
```

### 3. Configure Database

```javascript
// Ensure models are registered
import Invoice from './models/Invoice.js';
import AiExtraction from './models/AiExtraction.js';
import PaymentHistory from './models/PaymentHistory.js';
import AuditLog from './models/AuditLog.js';
```

### 4. Setup File Upload (for AI Extraction)

```javascript
import multer from 'multer';

const upload = multer({
  dest: '/tmp/uploads',
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

app.post('/api/v1/ai/extract', upload.single('image'), aiController.extract);
```

---

## Error Handling

### Standard Error Response

```json
{
  "success": false,
  "error": {
    "code": "INVOICE_NOT_FOUND",
    "message": "Invoice not found",
    "details": {
      "invoiceId": "652a1b3c4d5e6f7g8h9i0j"
    }
  }
}
```

### Error Codes

| Code | Status | Description |
|------|--------|-------------|
| INVOICE_NOT_FOUND | 404 | Invoice does not exist |
| INVOICE_NOT_DRAFT | 400 | Operation only allowed on drafts |
| INVOICE_NOT_GENERATED | 400 | Operation only allowed on generated invoices |
| PERMISSION_DENIED | 403 | User lacks required permission |
| VALIDATION_ERROR | 400 | Input validation failed |
| INSUFFICIENT_BALANCE | 400 | Payment amount exceeds total |
| DUPLICATE_INVOICE | 409 | Invoice number already exists |

---

## Performance Considerations

### Indexes

```javascript
// Create indexes for common queries
db.invoices.createIndex({ dealer: 1, isDeleted: 1 });
db.invoices.createIndex({ dealer: 1, status: 1 });
db.invoices.createIndex({ dealer: 1, paymentStatus: 1 });
db.invoices.createIndex({ dealer: 1, invoiceNumber: 1 });
db.invoices.createIndex({ dealer: 1, createdBy: 1 });
```

### Pagination Optimization

- Use skip/limit for large datasets
- Maximum limit: 100 records per page
- Default page size: 20 records

### Batch Operations

- Process maximum 100 items per batch
- Return partial success/failure breakdown
- Maintain transaction integrity per item

---

## Security Best Practices

1. **Input Validation**: All inputs validated against schemas
2. **SQL Injection Prevention**: Parameterized queries via Mongoose
3. **CSRF Protection**: CSRF tokens for state-changing operations
4. **Rate Limiting**: Implement rate limiting on sensitive endpoints
5. **Audit Logging**: All actions logged with user, timestamp, details
6. **Data Encryption**: PII encrypted at rest
7. **HTTPS Enforcement**: All APIs over HTTPS only
8. **Idempotency Keys**: Prevent duplicate operations

---

## Monitoring & Logging

### Log Levels

```javascript
logger.info('Invoice created', { invoiceId, dealerId });
logger.warn('Invoice generation slow', { duration: 5000 });
logger.error('PDF generation failed', { error: message });
logger.debug('Query execution', { query, time: 250 });
```

### Metrics to Track

- Invoice generation time
- AI extraction confidence scores
- Payment processing success rate
- API response times
- Error rates by endpoint

---

## Future Enhancements

- [ ] Void invoice operations
- [ ] Reopen draft invoices
- [ ] Recurring invoices
- [ ] Invoice templates
- [ ] Advanced reporting
- [ ] Integration with accounting software
- [ ] Mobile app support
- [ ] Real-time notifications
- [ ] Advanced analytics
- [ ] Machine learning for duplicate detection

---

## Support & Maintenance

### Common Issues

**Issue**: Invoice number duplication
- **Solution**: Check InvoiceCounter state, reset if necessary

**Issue**: AI extraction low confidence
- **Solution**: Improve image quality, use multiple angles

**Issue**: Payment calculation errors
- **Solution**: Verify GST rates in dealer settings

### Maintenance Tasks

- Daily: Review error logs
- Weekly: Check invoice counter state
- Monthly: Archive old audit logs
- Quarterly: Review and optimize indexes

---

## License

Proprietary - Multi-Tenant Tractor Dealer Invoice SaaS

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-07-27 | Initial production release |

---

**Last Updated**: July 27, 2024
**Maintained By**: Backend Architecture Team

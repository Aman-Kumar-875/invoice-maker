/**
 * POSTMAN COLLECTION EXAMPLES
 * Invoice & AI Extraction API
 * 
 * This file contains example requests for testing the Invoice and AI Extraction APIs
 * Import these examples into Postman for quick testing
 */

// ======================================================
// ENVIRONMENT VARIABLES
// ======================================================
/*
{
  "baseUrl": "http://localhost:3000",
  "token": "Bearer <your_jwt_token>",
  "dealerId": "652a1b3c4d5e6f7g8h9i0j",
  "invoiceId": "652a1b3c4d5e6f7g8h9i0k"
}
*/

// ======================================================
// INVOICE ENDPOINTS
// ======================================================

// 1. LIST INVOICES
/*
GET http://{{baseUrl}}/api/v1/invoices?page=1&limit=20&status=GENERATED

Headers:
Authorization: {{token}}
Accept: application/json

Query Params:
- page: 1
- limit: 20
- status: GENERATED
- paymentStatus: PARTIAL
- financialYear: 2024-2025
- fromDate: 2024-01-01
- toDate: 2024-12-31
- sortBy: createdAt
- sortOrder: -1
*/

// 2. CREATE DRAFT INVOICE
/*
POST http://{{baseUrl}}/api/v1/invoices

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "customer": {
    "fullName": "Rajesh Kumar",
    "relationType": "S/O",
    "relationName": "Ramesh Kumar",
    "mobile": "9876543210",
    "gender": "Male",
    "dob": "1980-05-15",
    "age": 44,
    "address": "123 Main Street, Farm Area",
    "village": "Nagariyali",
    "postOffice": "Nagariyali",
    "tehsil": "Lalsot",
    "district": "Dausa",
    "state": "Rajasthan",
    "stateCode": "RJ",
    "pinCode": "303804",
    "aadhaarVerified": false
  },
  "tractor": {
    "productName": "Swaraj 735",
    "brand": "Swaraj",
    "model": "735",
    "engineNumber": "ENG20240727001",
    "chassisNumber": "CHS20240727001",
    "horsePower": "50 HP",
    "fuelType": "Diesel",
    "transmission": "Manual",
    "colorName": "Red",
    "hsn": "871200",
    "quantity": 1,
    "unit": "Nos"
  },
  "products": [
    {
      "productName": "Swaraj 735 Tractor",
      "hsn": "871200",
      "quantity": 1,
      "basePrice": 750000,
      "sellingPrice": 700000,
      "discountType": "flat",
      "discountValue": 50000,
      "discountAmount": 50000,
      "taxableAmount": 650000,
      "cgstRate": 5,
      "cgstAmount": 32500,
      "sgstRate": 5,
      "sgstAmount": 32500,
      "totalTax": 65000,
      "lineTotal": 715000
    }
  ],
  "accessories": [
    {
      "name": "GPS System",
      "quantity": 1,
      "unitPrice": 10000,
      "lineTotal": 10000
    }
  ],
  "finance": {
    "financeType": "FINANCE",
    "financeAmount": 500000,
    "financeCharges": 15000,
    "roundOff": 0
  },
  "payment": {
    "paymentMode": "CASH",
    "amount": 0,
    "status": "UNPAID"
  },
  "remarks": "Ordered through dealer website"
}
*/

// 3. GET SINGLE INVOICE
/*
GET http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}

Headers:
Authorization: {{token}}
Accept: application/json
*/

// 4. UPDATE DRAFT INVOICE
/*
PUT http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "customer": {
    "mobile": "9876543211",
    "address": "456 Second Street, Updated Address"
  },
  "remarks": "Updated remarks"
}
*/

// 5. DELETE DRAFT INVOICE
/*
DELETE http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}

Headers:
Authorization: {{token}}
*/

// 6. DUPLICATE INVOICE
/*
POST http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/duplicate

Headers:
Authorization: {{token}}
Idempotency-Key: {{$randomUUID}}

Body: {}
*/

// 7. GENERATE INVOICE
/*
POST http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/generate

Headers:
Authorization: {{token}}
Idempotency-Key: {{$randomUUID}}

Body: {}

Expected Response:
{
  "success": true,
  "data": {
    "id": "652a1b3c4d5e6f7g8h9i0k",
    "invoiceNumber": "INV/2024-2025/00001",
    "grandTotal": 800000,
    "status": "GENERATED",
    "generatedAt": "2024-07-27T10:35:00Z"
  }
}
*/

// 8. CANCEL INVOICE
/*
POST http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/cancel

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "reason": "Customer requested cancellation due to changed requirements"
}
*/

// 9. SEARCH INVOICES
/*
GET http://{{baseUrl}}/api/v1/invoices/search?q=rajesh&status=GENERATED

Headers:
Authorization: {{token}}
Accept: application/json

Query Params:
- q: rajesh (min 2 chars)
- status: GENERATED
- paymentStatus: PARTIAL
*/

// 10. GET INVOICE TIMELINE
/*
GET http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/timeline

Headers:
Authorization: {{token}}
Accept: application/json
*/

// 11. BATCH GENERATE INVOICES
/*
POST http://{{baseUrl}}/api/v1/invoices/batch/generate

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "invoiceIds": [
    "652a1b3c4d5e6f7g8h9i0k",
    "652a1b3c4d5e6f7g8h9i0l",
    "652a1b3c4d5e6f7g8h9i0m"
  ]
}
*/

// 12. BATCH CANCEL INVOICES
/*
POST http://{{baseUrl}}/api/v1/invoices/batch/cancel

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "invoiceIds": [
    "652a1b3c4d5e6f7g8h9i0n",
    "652a1b3c4d5e6f7g8h9i0o"
  ],
  "reason": "Batch cancellation due to market change"
}
*/

// 13. GET DASHBOARD STATS
/*
GET http://{{baseUrl}}/api/v1/invoices/stats/dashboard?financialYear=2024-2025

Headers:
Authorization: {{token}}
Accept: application/json
*/

// ======================================================
// PDF OPERATIONS
// ======================================================

// 14. GENERATE PDF
/*
POST http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/pdf

Headers:
Authorization: {{token}}
Idempotency-Key: {{$randomUUID}}

Response: PDF binary stream
*/

// 15. DOWNLOAD PDF
/*
GET http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/pdf

Headers:
Authorization: {{token}}

Response: PDF binary stream
*/

// 16. SHARE VIA EMAIL
/*
POST http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/share/email

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "recipientEmail": "customer@example.com"
}
*/

// 17. SHARE VIA WHATSAPP
/*
POST http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/share/whatsapp

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "mobileNumber": "9876543210"
}
*/

// 18. GET PRINT HISTORY
/*
GET http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/print-history

Headers:
Authorization: {{token}}
Accept: application/json
*/

// ======================================================
// PAYMENT OPERATIONS
// ======================================================

// 19. UPDATE PAYMENT
/*
PATCH http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/payment

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "paymentMode": "CASH",
  "amount": 200000,
  "status": "PARTIAL",
  "reference": "ADV001",
  "remarks": "Advance payment received"
}
*/

// 20. GET PAYMENT HISTORY
/*
GET http://{{baseUrl}}/api/v1/invoices/{{invoiceId}}/payment-history

Headers:
Authorization: {{token}}
Accept: application/json
*/

// ======================================================
// AI EXTRACTION ENDPOINTS
// ======================================================

// 21. EXTRACT FROM AADHAAR
/*
POST http://{{baseUrl}}/api/v1/ai/extract/aadhaar

Headers:
Authorization: {{token}}

Form Data (multipart/form-data):
- aadhaarFront: <image_file> (required)
- aadhaarBack: <image_file> (optional)

Example Response:
{
  "success": true,
  "data": {
    "extractionId": "652a1b3c4d5e6f7g8h9i0j",
    "data": {
      "fullName": "Rajesh Kumar",
      "dob": "1980-05-15",
      "gender": "Male",
      "address": "123 Main Street",
      "district": "Dausa",
      "state": "Rajasthan",
      "pinCode": "303804"
    },
    "confidence": 0.95,
    "status": "COMPLETED",
    "verificationRequired": false
  }
}
*/

// 22. EXTRACT FROM CHASSIS
/*
POST http://{{baseUrl}}/api/v1/ai/extract/chassis

Headers:
Authorization: {{token}}

Form Data (multipart/form-data):
- chassisImage: <image_file> (required)

Example Response:
{
  "success": true,
  "data": {
    "extractionId": "652a1b3c4d5e6f7g8h9i0k",
    "data": {
      "engineNumber": "ENG123456",
      "chassisNumber": "CHS789012",
      "horsePower": "50HP",
      "manufacturingYear": "2023"
    },
    "confidence": 0.92,
    "status": "COMPLETED",
    "verificationRequired": false
  }
}
*/

// 23. EXTRACT FROM BOTH AADHAAR AND CHASSIS
/*
POST http://{{baseUrl}}/api/v1/ai/extract

Headers:
Authorization: {{token}}

Form Data (multipart/form-data):
- aadhaarFront: <image_file> (optional)
- aadhaarBack: <image_file> (optional)
- chassisImage: <image_file> (optional)

Example Response:
{
  "success": true,
  "data": {
    "aadhaar": { ... },
    "chassis": { ... }
  }
}
*/

// 24. VERIFY EXTRACTION
/*
POST http://{{baseUrl}}/api/v1/ai/extract/verify

Headers:
Authorization: {{token}}
Content-Type: application/json

Body:
{
  "extractionId": "652a1b3c4d5e6f7g8h9i0j",
  "verifiedData": {
    "fullName": "Rajesh Kumar Singh",
    "dob": "1980-05-15",
    "gender": "Male",
    "address": "123 Main Street, Farm Area",
    "district": "Dausa",
    "state": "Rajasthan",
    "pinCode": "303804"
  },
  "corrections": [
    {
      "field": "fullName",
      "originalValue": "Rajesh Kumar",
      "correctedValue": "Rajesh Kumar Singh",
      "reason": "Added surname for clarity"
    }
  ]
}
*/

// 25. GET EXTRACTION STATUS
/*
GET http://{{baseUrl}}/api/v1/ai/extract/652a1b3c4d5e6f7g8h9i0j

Headers:
Authorization: {{token}}
Accept: application/json
*/

// 26. GET EXTRACTION HISTORY
/*
GET http://{{baseUrl}}/api/v1/ai/extract?
    status=COMPLETED&
    documentType=AADHAAR&
    verificationStatus=PENDING&
    page=1&
    limit=20

Headers:
Authorization: {{token}}
Accept: application/json
*/

// 27. BATCH VERIFY EXTRACTIONS
/*
POST http://{{baseUrl}}/api/v1/ai/extract/batch/verify

Headers:
Authorization: {{token}}
Content-Type: application/json
Idempotency-Key: {{$randomUUID}}

Body:
{
  "extractions": [
    {
      "extractionId": "652a1b3c4d5e6f7g8h9i0j",
      "verifiedData": { ... },
      "corrections": [ ... ]
    },
    {
      "extractionId": "652a1b3c4d5e6f7g8h9i0k",
      "verifiedData": { ... }
    }
  ]
}
*/

// 28. GET AI STATISTICS
/*
GET http://{{baseUrl}}/api/v1/ai/stats

Headers:
Authorization: {{token}}
Accept: application/json
*/

// 29. GET AI QUALITY METRICS
/*
GET http://{{baseUrl}}/api/v1/ai/quality-metrics?period=30d

Headers:
Authorization: {{token}}
Accept: application/json

Query Params:
- period: 7d | 30d | 90d | 1y
*/

// ======================================================
// COMMON RESPONSE FORMATS
// ======================================================

/*
SUCCESS RESPONSE (2xx):
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "meta": { ... }
}

PAGINATED RESPONSE:
{
  "success": true,
  "data": [ ... ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}

ERROR RESPONSE (4xx, 5xx):
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": { ... }
  }
}
*/

// ======================================================
// AUTHENTICATION FLOW
// ======================================================

/*
1. Login endpoint (from auth module):
   POST /api/v1/auth/login
   Body: { email, password }
   Response: { token, refreshToken, user }

2. Store token in environment:
   Set {{token}} = "Bearer " + response.token

3. Use token in all subsequent requests:
   Headers: Authorization: {{token}}

4. Token refresh (when expired):
   POST /api/v1/auth/refresh
   Body: { refreshToken }
   Response: { token }
*/

// ======================================================
// RATE LIMITING
// ======================================================

/*
Rate Limit Headers:
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1627407600

When rate limited (429):
Retry-After: 60 (seconds)
*/

// ======================================================
// IDEMPOTENCY
// ======================================================

/*
For state-changing operations (POST, PUT, PATCH, DELETE),
include Idempotency-Key header:

Idempotency-Key: {{$randomUUID}}

Same key + same request = same result (idempotent)
Prevents duplicate operations
Key valid for 24 hours
*/

export default {};

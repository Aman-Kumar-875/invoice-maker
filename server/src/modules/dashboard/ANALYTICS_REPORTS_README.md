# Production-Ready Dashboard, Analytics & Reports APIs

## Multi-Tenant Tractor Dealer Invoice SaaS

Complete analytics and reporting system with real-time KPIs, detailed sales insights, and GST compliance reports.

---

## Table of Contents

1. [Dashboard APIs](#dashboard-apis)
2. [Analytics APIs](#analytics-apis)
3. [Reports APIs](#reports-apis)
4. [Integration Guide](#integration-guide)
5. [Example Responses](#example-responses)
6. [Filters & Parameters](#filters--parameters)

---

## Dashboard APIs

**Base URL**: `/api/v1/dashboard`

### 1. Get Dashboard Summary

```
GET /api/v1/dashboard/summary
```

**Purpose**: Load dashboard KPIs

**Query Parameters**:
- `fromDate` (optional): ISO date string
- `toDate` (optional): ISO date string
- `financialYear` (optional): YYYY-YYYY format

**Response**:
```json
{
  "success": true,
  "data": {
    "totalInvoices": 245,
    "draftInvoices": 18,
    "generatedInvoices": 210,
    "cancelledInvoices": 17,
    "voidInvoices": 0,
    "totalRevenue": 185000000,
    "totalTax": 5200000,
    "todayRevenue": 2500000,
    "averageInvoiceValue": 880952,
    "paidInvoices": 198,
    "partialPayments": 21,
    "unpaidInvoices": 12,
    "pendingPayments": 850000,
    "pendingPaymentsCount": 26,
    "completionRate": "85.71",
    "collectionRate": "94.29"
  }
}
```

**Rules**:
- Dealer sees only own dashboard
- Super Admin may view global dashboard
- Aggregation pipeline required
- Real-time calculation

---

### 2. Get Recent Invoices

```
GET /api/v1/dashboard/recent-invoices
```

**Query Parameters**:
- `limit` (optional): number, default 10, max 100

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "_id": "652a1b3c...",
      "invoiceNumber": "INV/2024-2025/00245",
      "customer": {
        "fullName": "Rajesh Kumar"
      },
      "customer": {
        "mobile": "9876543210"
      },
      "tractor": {
        "productName": "Swaraj 735"
      },
      "totals": {
        "grandTotal": 850000
      },
      "status": "GENERATED",
      "paymentStatus": "PAID",
      "createdAt": "2024-07-27T10:30:00Z"
    }
  ]
}
```

---

### 3. Get Recent Activities

```
GET /api/v1/dashboard/recent-activities
```

**Query Parameters**:
- `limit` (optional): number, default 20, max 100

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "652a1b3c...",
      "action": "INVOICE_GENERATED",
      "description": "Invoice INV/2024-2025/00245 generated",
      "user": "John Doe",
      "timestamp": "2024-07-27T10:35:00Z",
      "entityType": "INVOICE",
      "entityId": "652a1b3c..."
    },
    {
      "id": "652a1b3c...",
      "action": "PAYMENT_UPDATED",
      "description": "Payment updated - CASH",
      "user": "Jane Smith",
      "timestamp": "2024-07-27T11:00:00Z",
      "entityType": "INVOICE",
      "entityId": "652a1b3c..."
    }
  ]
}
```

---

### 4. Get Complete Dashboard

```
GET /api/v1/dashboard
```

**Combines**: Summary + Recent Invoices + Recent Activities

**Response**:
```json
{
  "success": true,
  "data": {
    "summary": { ... },
    "recentInvoices": [ ... ],
    "recentActivities": [ ... ],
    "generatedAt": "2024-07-27T11:15:00Z"
  }
}
```

---

### 5. Get Quick Stats

```
GET /api/v1/dashboard/quick-stats
```

**Use Case**: Sidebar widgets, quick overview

**Response**:
```json
{
  "success": true,
  "data": {
    "totalInvoices": 245,
    "todayRevenue": 2500000,
    "pendingPayments": 850000,
    "collectionRate": "94.29"
  }
}
```

---

## Analytics APIs

**Base URL**: `/api/v1/analytics`

### 1. Monthly Sales Analytics

```
GET /api/v1/analytics/monthly-sales
```

**Query Parameters**:
- `fromDate`: ISO date
- `toDate`: ISO date
- `financialYear`: YYYY-YYYY

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "month": "2024-01",
      "invoiceCount": 20,
      "revenue": 17500000,
      "tax": 875000,
      "averageInvoiceValue": 875000
    },
    {
      "month": "2024-02",
      "invoiceCount": 18,
      "revenue": 15800000,
      "tax": 790000,
      "averageInvoiceValue": 877778
    }
  ]
}
```

---

### 2. Yearly Sales Analytics

```
GET /api/v1/analytics/yearly-sales
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "year": 2023,
      "invoiceCount": 120,
      "revenue": 105000000,
      "tax": 5250000,
      "averageInvoiceValue": 875000
    },
    {
      "year": 2024,
      "invoiceCount": 210,
      "revenue": 185000000,
      "tax": 9250000,
      "averageInvoiceValue": 880952
    }
  ]
}
```

---

### 3. Product-Wise Sales

```
GET /api/v1/analytics/product-sales
```

**Query Parameters**:
- `fromDate`, `toDate`, `financialYear`
- `limit`: default 10, max 100

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "productName": "Swaraj 735",
      "unitsSold": 85,
      "revenue": 74250000,
      "tax": 3712500,
      "averagePrice": 873529
    },
    {
      "productName": "Swaraj 745",
      "unitsSold": 45,
      "revenue": 42000000,
      "tax": 2100000,
      "averagePrice": 933333
    }
  ]
}
```

---

### 4. Brand-Wise Sales

```
GET /api/v1/analytics/brand-sales
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "brand": "Swaraj",
      "invoiceCount": 150,
      "revenue": 135000000,
      "tax": 6750000,
      "averageInvoiceValue": 900000
    },
    {
      "brand": "Mahindra",
      "invoiceCount": 60,
      "revenue": 50000000,
      "tax": 2500000,
      "averageInvoiceValue": 833333
    }
  ]
}
```

---

### 5. Finance-Wise Sales

```
GET /api/v1/analytics/finance-sales
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "financeType": "CASH",
      "invoiceCount": 120,
      "revenue": 105000000,
      "financeCharges": 0,
      "totalAmount": 105000000
    },
    {
      "financeType": "FINANCE",
      "invoiceCount": 90,
      "revenue": 80000000,
      "financeCharges": 1800000,
      "totalAmount": 81800000
    }
  ]
}
```

---

### 6. Payment Mode Analytics

```
GET /api/v1/analytics/payment-mode
```

**Query Parameters**:
- `fromDate`, `toDate`

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "paymentMode": "CASH",
      "transactionCount": 150,
      "totalAmount": 120000000,
      "averageAmount": 800000,
      "percentage": "68.57"
    },
    {
      "paymentMode": "CHEQUE",
      "transactionCount": 40,
      "totalAmount": 35000000,
      "averageAmount": 875000,
      "percentage": "20.00"
    },
    {
      "paymentMode": "NEFT",
      "transactionCount": 25,
      "totalAmount": 20000000,
      "averageAmount": 800000,
      "percentage": "11.43"
    }
  ]
}
```

---

### 7. Customer Analytics

```
GET /api/v1/analytics/customers
```

**Response**:
```json
{
  "success": true,
  "data": {
    "uniqueCustomers": 180,
    "repeatingCustomers": 45,
    "highValueCustomers": [
      {
        "customer": "9876543210",
        "totalSpent": 8500000
      }
    ]
  }
}
```

---

## Reports APIs

**Base URL**: `/api/v1/reports`

### 1. GST Report

```
GET /api/v1/reports/gst
```

**Query Parameters**:
- `financialYear`: YYYY-YYYY
- `month`: optional (1-12)
- `fromDate`, `toDate`: ISO date

**Response**:
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalInvoices": 210,
      "totalTaxableAmount": 175000000,
      "totalCGST": 4375000,
      "totalSGST": 4375000,
      "totalIGST": 0,
      "totalTax": 8750000,
      "grandTotal": 183750000
    },
    "invoices": [
      {
        "invoiceNumber": "INV/2024-2025/00210",
        "date": "2024-07-27",
        "customer": "Rajesh Kumar",
        "taxableAmount": 850000,
        "cgst": 42500,
        "sgst": 42500,
        "igst": 0,
        "tax": 85000,
        "grandTotal": 935000
      }
    ]
  }
}
```

**GST Compliance**: CGST + SGST for intra-state, IGST for inter-state

---

### 2. Sales Register

```
GET /api/v1/reports/sales-register
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "invoiceNumber": "INV/2024-2025/00210",
      "date": "2024-07-27",
      "customer": "Rajesh Kumar",
      "mobile": "9876543210",
      "product": "Swaraj 735",
      "units": 1,
      "taxableAmount": 850000,
      "cgst": 42500,
      "sgst": 42500,
      "igst": 0,
      "tax": 85000,
      "amount": 935000
    }
  ]
}
```

**Export Format**: CSV ready

---

### 3. Payment Report

```
GET /api/v1/reports/payments
```

**Query Parameters**:
- `status`: PAID, UNPAID, PARTIAL
- `paymentMode`: CASH, CHEQUE, NEFT, RTGS, UPI
- `fromDate`, `toDate`

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "invoiceNumber": "INV/2024-2025/00210",
      "customer": "Rajesh Kumar",
      "invoiceAmount": 935000,
      "paymentMode": "CASH",
      "amount": 500000,
      "reference": "PARTIAL_ADV",
      "status": "PAID",
      "date": "2024-07-27",
      "user": "Jane Smith"
    }
  ]
}
```

---

### 4. Cancelled Invoice Report

```
GET /api/v1/reports/cancelled
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "invoiceNumber": "INV/2024-2025/00001",
      "invoiceDate": "2024-07-01",
      "customer": "Ramesh Singh",
      "product": "Swaraj 745",
      "amount": 950000,
      "cancelledDate": "2024-07-02",
      "cancelledBy": "John Doe"
    }
  ]
}
```

---

### 5. Product Sales Report

```
GET /api/v1/reports/product-wise
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "productName": "Swaraj 735",
      "units": 85,
      "revenue": 74250000,
      "tax": 3712500,
      "avgPrice": 873529,
      "invoiceCount": 85
    }
  ]
}
```

---

### 6. Customer Report

```
GET /api/v1/reports/customers
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "name": "Rajesh Kumar",
      "mobile": "9876543210",
      "district": "Jaipur",
      "invoiceCount": 5,
      "totalSpent": 4500000,
      "tax": 225000,
      "lastPurchase": "2024-07-27",
      "avgValue": 900000
    }
  ]
}
```

---

### 7. Export Report

```
GET /api/v1/reports/export
```

**Query Parameters**:
- `type`: gst | sales | payments | products | customers (required)
- `financialYear`, `fromDate`, `toDate`

**Returns**: CSV file download

**Use Case**: Download reports for accounting, GST filing, archival

---

## Integration Guide

### 1. Register Routes

```javascript
// server/src/app.js
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import analyticsRoutes from './modules/analytics/analytics.routes.js';
import reportsRoutes from './modules/reports/reports.routes.js';

app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1/reports', reportsRoutes);
```

### 2. Setup Database Indexes

```javascript
// For optimal performance
db.invoices.createIndex({ dealer: 1, status: 1, invoiceDate: 1 });
db.invoices.createIndex({ dealer: 1, paymentStatus: 1 });
db.invoices.createIndex({ dealer: 1, financialYear: 1 });
db.paymenthistory.createIndex({ dealer: 1, paymentDate: 1 });
db.paymenthistory.createIndex({ dealer: 1, paymentMode: 1 });
```

### 3. Frontend Integration

```javascript
// React example
import { useQuery } from 'react-query';

const Dashboard = () => {
  const { data: dashboard } = useQuery(
    ['dashboard'],
    async () => {
      const res = await fetch('/api/v1/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.json();
    }
  );

  const { data: analytics } = useQuery(
    ['analytics', 'monthly-sales'],
    async () => {
      const res = await fetch('/api/v1/analytics/monthly-sales', {
        headers: { Authorization: `Bearer ${token}` }
      });
      return res.json();
    }
  );

  return (
    <div>
      <h2>Dashboard</h2>
      <KPICards data={dashboard.data.summary} />
      <AnalyticsChart data={analytics.data} />
    </div>
  );
};
```

---

## Filters & Parameters

### Date Range Filters

All endpoints support:
```
fromDate=2024-01-01&toDate=2024-12-31
```

### Financial Year Filter

```
financialYear=2024-2025
```

**Format**: Fiscal year in India (Apr-Mar)

### Pagination

Default limit: 10-20
Maximum limit: 100

---

## Performance Considerations

### Response Times

- Dashboard Summary: <200ms
- Recent Invoices: <150ms
- Monthly Sales: <300ms
- GST Report: <500ms

### Caching Strategy

```javascript
// Cache for 5 minutes
router.get('/dashboard', cache('5 minutes'), getDashboard);
```

### Optimization Tips

1. Use date range filters to limit data
2. Paginate large result sets
3. Index on dealer + status + date
4. Use aggregation pipelines for complex queries

---

## Security & Access Control

### Permissions

| Endpoint | Permission |
|----------|-----------|
| /dashboard/* | invoice:view OR invoice:view_all |
| /analytics/* | report:view_sales OR invoice:view_all |
| /reports/gst | report:view_invoice OR invoice:view_all |
| /reports/export | report:export_data OR invoice:view_all |

### Dealer Isolation

All queries filtered by:
```javascript
{ dealer: dealerId, isDeleted: false }
```

---

## Troubleshooting

### Slow Queries

- Check indexes are created
- Limit date range
- Use pagination

### Missing Data

- Verify invoice status is GENERATED
- Check dealer isolation filter
- Review financialYear format

### Export Issues

- Ensure report type is valid
- Check file permissions
- Verify CSV encoding

---

## Future Enhancements

- [ ] Real-time dashboard websockets
- [ ] Advanced forecasting
- [ ] AI-powered insights
- [ ] Custom report builder
- [ ] PDF report generation
- [ ] Email scheduling
- [ ] Data visualization (charts, graphs)
- [ ] Mobile dashboard widget

---

**Version**: 1.0.0  
**Last Updated**: July 27, 2024  
**Maintained By**: Analytics Team

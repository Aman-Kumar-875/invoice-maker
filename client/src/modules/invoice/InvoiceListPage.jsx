import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  InputAdornment,
  Button,
  Skeleton,
} from '@mui/material';
import { Search as SearchIcon, Add as AddIcon, Receipt as ReceiptIcon } from '@mui/icons-material';
import { invoiceAPI } from '../../api/client';
import dayjs from 'dayjs';

export const InvoiceListPage = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const response = await invoiceAPI.list({ page, limit: 20, search });
      setInvoices(response.data.data || []);
      setPagination(response.data.pagination);
    } catch {
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchInvoices(), 300);
    return () => clearTimeout(timer);
  }, [fetchInvoices]);

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">Invoices</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/invoices/new')}
          size="small"
        >
          New
        </Button>
      </Box>

      <TextField
        fullWidth
        placeholder="Search by invoice number, customer name, chassis..."
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        size="small"
        sx={{ mb: 2 }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start"><SearchIcon /></InputAdornment>
          ),
        }}
      />

      {loading ? (
        Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} variant="rounded" height={72} sx={{ mb: 1 }} />
        ))
      ) : invoices.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <ReceiptIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
            <Typography color="text.secondary">
              {search ? 'No invoices match your search' : 'No invoices yet'}
            </Typography>
            {!search && (
              <Button
                variant="contained"
                size="small"
                sx={{ mt: 2 }}
                onClick={() => navigate('/invoices/new')}
              >
                Create First Invoice
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          {invoices.map((invoice) => (
            <Card
              key={invoice._id}
              sx={{ mb: 1, cursor: 'pointer' }}
              onClick={() => navigate(`/invoices/${invoice._id}/edit`)}
            >
              <CardContent sx={{ py: 1.5, px: 2, '&:last-child': { pb: 1.5 } }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {invoice.invoiceNumber}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {invoice.customer?.name || 'No name'} • {dayjs(invoice.invoiceDate).format('DD/MM/YYYY')}
                    </Typography>
                    {invoice.tractor?.chassisNumber && (
                      <Typography variant="caption" color="text.disabled" display="block">
                        Chassis: {invoice.tractor.chassisNumber}
                      </Typography>
                    )}
                  </Box>
                  <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                    <Typography variant="body2" fontWeight={700} color="primary.main">
                      ₹{(invoice.grandTotal || 0).toLocaleString('en-IN')}
                    </Typography>
                    <Typography variant="caption" color="text.disabled">
                      {invoice.items?.length || 0} item(s)
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ))}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, mt: 2, mb: 4 }}>
              <Button
                size="small"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Typography variant="body2" sx={{ alignSelf: 'center' }}>
                Page {pagination.page} of {pagination.totalPages}
              </Typography>
              <Button
                size="small"
                disabled={!pagination.hasNextPage}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default InvoiceListPage;
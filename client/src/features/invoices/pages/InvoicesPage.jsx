import { Box, Button, Chip, Grid, Paper, Stack, Typography } from '@mui/material';
import { Add as AddIcon, Receipt as ReceiptIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { APP_ROUTES } from '../../../constants/routes';

const recentInvoices = [
  { id: 'INV-1001', customer: 'Mohan Traders', amount: '₹48,200', status: 'Generated' },
  { id: 'INV-1002', customer: 'Sharma Motors', amount: '₹31,900', status: 'Draft' },
  { id: 'INV-1003', customer: 'Rajat Farms', amount: '₹87,450', status: 'Pending' },
];

export const InvoicesPage = () => {
  const navigate = useNavigate();

  return (
    <Box>
      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={700}>Invoices</Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>Track, review, and generate your dealer invoices.</Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate(APP_ROUTES.private.newInvoice)}>
          New Invoice
        </Button>
      </Stack>

      <Grid container spacing={2}>
        {recentInvoices.map((invoice) => (
          <Grid item xs={12} md={4} key={invoice.id}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography fontWeight={600}>{invoice.id}</Typography>
                <Chip label={invoice.status} color={invoice.status === 'Generated' ? 'success' : invoice.status === 'Pending' ? 'warning' : 'default'} size="small" />
              </Stack>
              <Typography color="text.secondary">{invoice.customer}</Typography>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 2 }}>
                <ReceiptIcon color="primary" />
                <Typography fontWeight={600}>{invoice.amount}</Typography>
              </Stack>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default InvoicesPage;

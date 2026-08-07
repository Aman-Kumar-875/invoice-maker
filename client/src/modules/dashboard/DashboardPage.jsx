import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Skeleton,
} from '@mui/material';
import {
  Receipt as ReceiptIcon,
  Add as AddIcon,
  CameraAlt as CameraAltIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material';
import { invoiceAPI } from '../../api/client';
import { useAuth } from '../../store/AuthContext';
import dayjs from 'dayjs';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { isSuperAdmin, isDealerAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await invoiceAPI.list({ limit: 5 });
        const invoices = response.data.data || [];
        setRecentInvoices(invoices);

        // Calculate basic stats
        const totalInvoices = response.data.pagination?.total || 0;
        const totalAmount = invoices.reduce((sum, inv) => sum + (inv.grandTotal || 0), 0);

        setStats({ totalInvoices, totalAmount });
      } catch {
        // Silently handle - just show empty state
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const quickActions = [
    {
      label: 'New Invoice',
      icon: <AddIcon sx={{ fontSize: 32 }} />,
      color: 'primary.main',
      bgColor: 'primary.light',
      onClick: () => navigate('/invoices/new'),
      roles: ['super_admin', 'dealer_admin', 'invoice_user'],
    },
    {
      label: 'AI Extract',
      icon: <CameraAltIcon sx={{ fontSize: 32 }} />,
      color: 'secondary.main',
      bgColor: 'secondary.light',
      onClick: () => navigate('/ai-extract'),
      roles: ['super_admin', 'dealer_admin', 'invoice_user'],
    },
    {
      label: 'All Invoices',
      icon: <ReceiptIcon sx={{ fontSize: 32 }} />,
      color: 'warning.main',
      bgColor: 'warning.light',
      onClick: () => navigate('/invoices'),
      roles: ['super_admin', 'dealer_admin', 'invoice_user'],
    },
    {
      label: 'Products',
      icon: <TrendingUpIcon sx={{ fontSize: 32 }} />,
      color: 'error.main',
      bgColor: 'error.light',
      onClick: () => navigate('/masters/product'),
      roles: ['super_admin', 'dealer_admin'],
    },
  ].filter((a) => {
    if (isSuperAdmin) return true;
    if (isDealerAdmin) return a.roles.includes('dealer_admin') || a.roles.includes('invoice_user');
    return a.roles.includes('invoice_user');
  });

  return (
    <Box>
      <Typography variant="h4" mb={3}>
        Dashboard
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={6}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              {loading ? (
                <Skeleton variant="text" width="60%" sx={{ mx: 'auto' }} />
              ) : (
                <>
                  <Typography variant="h3" color="primary.main" fontWeight={700}>
                    {stats?.totalInvoices || 0}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Invoices
                  </Typography>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={6}>
          <Card>
            <CardContent sx={{ textAlign: 'center', py: 3 }}>
              {loading ? (
                <Skeleton variant="text" width="60%" sx={{ mx: 'auto' }} />
              ) : (
                <>
                  <Typography variant="h3" color="secondary.main" fontWeight={700}>
                    ₹{stats?.totalAmount?.toLocaleString('en-IN') || '0'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Total Amount
                  </Typography>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Typography variant="h5" mb={1.5}>
        Quick Actions
      </Typography>
      <Grid container spacing={2} mb={4}>
        {quickActions.map((action) => (
          <Grid item xs={6} sm={3} key={action.label}>
            <Card
              sx={{
                cursor: 'pointer',
                transition: 'transform 0.2s',
                '&:hover': { transform: 'translateY(-2px)' },
              }}
              onClick={action.onClick}
            >
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <Box sx={{ color: action.color, mb: 1 }}>{action.icon}</Box>
                <Typography variant="body2" fontWeight={500}>
                  {action.label}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Recent Invoices */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Typography variant="h5">Recent Invoices</Typography>
        <Button size="small" onClick={() => navigate('/invoices')}>
          View All
        </Button>
      </Box>

      {loading ? (
        Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} variant="rounded" height={60} sx={{ mb: 1 }} />
        ))
      ) : recentInvoices.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <ReceiptIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
            <Typography color="text.secondary">No invoices yet</Typography>
            <Button
              variant="contained"
              size="small"
              sx={{ mt: 2 }}
              onClick={() => navigate('/invoices/new')}
            >
              Create First Invoice
            </Button>
          </CardContent>
        </Card>
      ) : (
        recentInvoices.map((invoice) => (
          <Card
            key={invoice._id}
            sx={{ mb: 1, cursor: 'pointer' }}
            onClick={() => navigate(`/invoices/${invoice._id}/edit`)}
          >
            <CardContent sx={{ py: 1.5, px: 2, '&:last-child': { pb: 1.5 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" fontWeight={600}>
                    {invoice.invoiceNumber}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {invoice.customer?.name} • {dayjs(invoice.invoiceDate).format('DD/MM/YYYY')}
                  </Typography>
                </Box>
                <Typography variant="body2" fontWeight={600} color="primary.main">
                  ₹{(invoice.grandTotal || 0).toLocaleString('en-IN')}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ))
      )}
    </Box>
  );
};

export default DashboardPage;
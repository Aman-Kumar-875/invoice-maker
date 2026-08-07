import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  Autocomplete,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import {
  Edit as EditIcon,
  Download as DownloadIcon,
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
} from '@mui/icons-material';
import { invoiceAPI, masterAPI } from '../../api/client';
import dayjs from 'dayjs';

export const EditInvoicePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [products, setProducts] = useState([]);
  const [formData, setFormData] = useState(null);

  useEffect(() => {
    const loadInvoice = async () => {
      try {
        const response = await invoiceAPI.get(id);
        const inv = response.data.data;
        setInvoice(inv);
        setFormData(inv);

        // Load products
        const productsRes = await masterAPI.getActive('product');
        setProducts(productsRes.data.data || []);
      } catch {
        setError('Invoice not found');
      } finally {
        setLoading(false);
      }
    };
    loadInvoice();
  }, [id]);

  const updateField = (section, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const updateItem = (index, field, value) => {
    const updated = { ...formData };
    const items = [...updated.items];
    items[index] = { ...items[index], [field]: value };

    if (field === 'quantity' || field === 'rate') {
      const qty = field === 'quantity' ? value : items[index].quantity;
      const rate = field === 'rate' ? value : items[index].rate;
      items[index].amount = (qty || 0) * (rate || 0);
    }

    if (field === 'gstRate' || field === 'amount') {
      const amt = field === 'amount' ? value : items[index].amount;
      const gstRate = field === 'gstRate' ? value : items[index].gstRate;
      items[index].gstAmount = (amt * gstRate) / 100;
    }

    updated.items = items;
    updated.totalAmount = items.reduce((sum, item) => sum + (item.amount || 0), 0);
    updated.totalGst = items.reduce((sum, item) => sum + (item.gstAmount || 0), 0);
    updated.grandTotal = updated.totalAmount + updated.totalGst;
    setFormData(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const response = await invoiceAPI.update(id, formData);
      setInvoice(response.data.data);
      setFormData(response.data.data);
      setEditMode(false);
      setSuccess('Invoice updated successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        <Typography>Loading invoice...</Typography>
      </Box>
    );
  }

  if (!invoice) {
    return (
      <Box sx={{ maxWidth: 800, mx: 'auto' }}>
        <Alert severity="error">Invoice not found</Alert>
        <Button sx={{ mt: 2 }} onClick={() => navigate('/invoices')}>Back to Invoices</Button>
      </Box>
    );
  }

  const data = formData || invoice;

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1 }}>
        <Button startIcon={<ArrowBackIcon />} size="small" onClick={() => navigate('/invoices')}>
          Back
        </Button>
        <Typography variant="h4" sx={{ flex: 1 }}>
          Invoice {invoice.invoiceNumber}
        </Typography>
        {!editMode ? (
          <Button variant="contained" startIcon={<EditIcon />} onClick={() => setEditMode(true)}>
            Edit
          </Button>
        ) : (
          <Button variant="contained" color="secondary" startIcon={<SaveIcon />} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save'}
          </Button>
        )}
        <Button variant="outlined" startIcon={<DownloadIcon />}>
          PDF
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {!editMode ? (
        /* VIEW MODE */
        <>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h5" mb={1}>Invoice {invoice.invoiceNumber}</Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Date: {dayjs(invoice.invoiceDate).format('DD/MM/YYYY')}
              </Typography>

              <Typography variant="subtitle2" color="text.secondary" mb={0.5}>Customer</Typography>
              <Typography variant="body2" mb={0.5}>{invoice.customer?.name}</Typography>
              {invoice.customer?.mobileNumber && (
                <Typography variant="body2" color="text.secondary" mb={0.5}>{invoice.customer.mobileNumber}</Typography>
              )}
              {invoice.customer?.address && (
                <Typography variant="body2" color="text.secondary" mb={1}>{invoice.customer.address}</Typography>
              )}

              <Typography variant="subtitle2" color="text.secondary" mb={0.5} mt={1}>Tractor</Typography>
              <Typography variant="body2" mb={0.5}>
                {[invoice.tractor?.manufacturer, invoice.tractor?.model].filter(Boolean).join(' ')}
              </Typography>
              {invoice.tractor?.chassisNumber && (
                <Typography variant="body2" color="text.secondary" mb={0.5}>Chassis: {invoice.tractor.chassisNumber}</Typography>
              )}
            </CardContent>
          </Card>

          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h5" mb={2}>Items</Typography>
              {invoice.items?.map((item, i) => (
                <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', mb: 1, pb: 1, borderBottom: i < invoice.items.length - 1 ? '1px solid' : 'none', borderColor: 'divider' }}>
                  <Box>
                    <Typography variant="body2" fontWeight={500}>{item.productName}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.quantity} x ₹{item.rate?.toLocaleString('en-IN')}
                      {item.gstRate > 0 && ` • GST ${item.gstRate}%`}
                    </Typography>
                  </Box>
                  <Typography variant="body2" fontWeight={600}>
                    ₹{item.amount?.toLocaleString('en-IN')}
                  </Typography>
                </Box>
              ))}
              <Box sx={{ borderTop: '2px solid', borderColor: 'primary.main', pt: 1, mt: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Total Amount</Typography>
                  <Typography variant="body2">₹{(invoice.totalAmount || 0).toLocaleString('en-IN')}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body2">Total GST</Typography>
                  <Typography variant="body2">₹{(invoice.totalGst || 0).toLocaleString('en-IN')}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="body1" fontWeight={700}>Grand Total</Typography>
                  <Typography variant="body1" fontWeight={700} color="primary.main">₹{(invoice.grandTotal || 0).toLocaleString('en-IN')}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </>
      ) : (
        /* EDIT MODE */
        <>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h5" mb={2}>Customer Details</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <TextField fullWidth label="Name" value={data.customer?.name || ''} onChange={(e) => updateField('customer', 'name', e.target.value)} size="small" />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label="Mobile" value={data.customer?.mobileNumber || ''} onChange={(e) => updateField('customer', 'mobileNumber', e.target.value)} size="small" />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label="GSTIN" value={data.customer?.gstin || ''} onChange={(e) => updateField('customer', 'gstin', e.target.value)} size="small" />
                </Grid>
                <Grid item xs={12}>
                  <TextField fullWidth label="Address" multiline rows={2} value={data.customer?.address || ''} onChange={(e) => updateField('customer', 'address', e.target.value)} size="small" />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h5" mb={2}>Tractor Details</Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <TextField fullWidth label="Manufacturer" value={data.tractor?.manufacturer || ''} onChange={(e) => updateField('tractor', 'manufacturer', e.target.value)} size="small" />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label="Model" value={data.tractor?.model || ''} onChange={(e) => updateField('tractor', 'model', e.target.value)} size="small" />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label="Chassis" value={data.tractor?.chassisNumber || ''} onChange={(e) => updateField('tractor', 'chassisNumber', e.target.value)} size="small" />
                </Grid>
                <Grid item xs={6}>
                  <TextField fullWidth label="Engine" value={data.tractor?.engineNumber || ''} onChange={(e) => updateField('tractor', 'engineNumber', e.target.value)} size="small" />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h5" mb={2}>Items</Typography>
              {data.items?.map((item, i) => (
                <Box key={i} sx={{ p: 1.5, mb: 1, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
                  <Grid container spacing={1}>
                    <Grid item xs={6} sm={3}>
                      <TextField fullWidth label="Product" value={item.productName} onChange={(e) => updateItem(i, 'productName', e.target.value)} size="small" />
                    </Grid>
                    <Grid item xs={3} sm={2}>
                      <TextField fullWidth label="Qty" type="number" value={item.quantity} onChange={(e) => updateItem(i, 'quantity', Number(e.target.value))} size="small" inputProps={{ min: 1 }} />
                    </Grid>
                    <Grid item xs={3} sm={2}>
                      <TextField fullWidth label="Rate" type="number" value={item.rate} onChange={(e) => updateItem(i, 'rate', Number(e.target.value))} size="small" InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
                    </Grid>
                    <Grid item xs={4} sm={2}>
                      <TextField fullWidth label="Amount" type="number" value={item.amount} InputProps={{ readOnly: true }} size="small" />
                    </Grid>
                    <Grid item xs={4} sm={1.5}>
                      <TextField fullWidth label="GST%" type="number" value={item.gstRate} onChange={(e) => updateItem(i, 'gstRate', Number(e.target.value))} size="small" />
                    </Grid>
                    <Grid item xs={4} sm={1.5}>
                      <TextField fullWidth label="GST" type="number" value={item.gstAmount} InputProps={{ readOnly: true }} size="small" />
                    </Grid>
                  </Grid>
                </Box>
              ))}
              <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2, mt: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                  <Typography variant="body2">Total: ₹{(data.totalAmount || 0).toLocaleString('en-IN')}</Typography>
                  <Typography variant="body2">GST: ₹{(data.totalGst || 0).toLocaleString('en-IN')}</Typography>
                  <Typography variant="body1" fontWeight={700} color="primary.main">Grand: ₹{(data.grandTotal || 0).toLocaleString('en-IN')}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </>
      )}
    </Box>
  );
};

export default EditInvoicePage;
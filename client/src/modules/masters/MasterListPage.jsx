import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  InputAdornment,
  Chip,
  Skeleton,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
} from '@mui/icons-material';
import { masterAPI } from '../../api/client';

const masterLabels = {
  product: 'Products',
  customer: 'Customers',
  bank: 'Banks',
  transport: 'Transport Modes',
  state: 'States',
  hsn: 'HSN Codes',
};

const MasterForm = ({ type, initial, onSave, onClose }) => {
  const [form, setForm] = useState(initial || { name: '', code: '', isActive: true });

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleNestedChange = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Name *"
            value={form.name || ''}
            onChange={(e) => handleChange('name', e.target.value)}
            required
            size="small"
            autoFocus
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            label="Code"
            value={form.code || ''}
            onChange={(e) => handleChange('code', e.target.value)}
            size="small"
          />
        </Grid>

        {type === 'product' && (
          <>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth label="HSN Code" value={form.product?.hsnCode || ''} onChange={(e) => handleNestedChange('product', 'hsnCode', e.target.value)} size="small" />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth label="Unit" value={form.product?.unit || 'Nos'} onChange={(e) => handleNestedChange('product', 'unit', e.target.value)} size="small" />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth label="Rate" type="number" value={form.product?.rate || 0} onChange={(e) => handleNestedChange('product', 'rate', Number(e.target.value))} size="small" InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField fullWidth label="GST %" type="number" value={form.product?.gstRate || 0} onChange={(e) => handleNestedChange('product', 'gstRate', Number(e.target.value))} size="small" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Description" value={form.product?.description || ''} onChange={(e) => handleNestedChange('product', 'description', e.target.value)} size="small" multiline rows={2} />
            </Grid>
          </>
        )}

        {type === 'customer' && (
          <>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="GSTIN" value={form.customer?.gstin || ''} onChange={(e) => handleNestedChange('customer', 'gstin', e.target.value)} size="small" />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Phone" value={form.customer?.phone || ''} onChange={(e) => handleNestedChange('customer', 'phone', e.target.value)} size="small" />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Address" value={form.customer?.address || ''} onChange={(e) => handleNestedChange('customer', 'address', e.target.value)} size="small" multiline rows={2} />
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField fullWidth label="City" value={form.customer?.city || ''} onChange={(e) => handleNestedChange('customer', 'city', e.target.value)} size="small" />
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField fullWidth label="State" value={form.customer?.state || ''} onChange={(e) => handleNestedChange('customer', 'state', e.target.value)} size="small" />
            </Grid>
            <Grid item xs={6} sm={4}>
              <TextField fullWidth label="Pincode" value={form.customer?.pincode || ''} onChange={(e) => handleNestedChange('customer', 'pincode', e.target.value)} size="small" />
            </Grid>
          </>
        )}
      </Grid>

      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end', mt: 3 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button type="submit" variant="contained">Save</Button>
      </Box>
    </Box>
  );
};

export const MasterListPage = () => {
  const { type } = useParams();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await masterAPI.list({ type, search, limit: 50 });
      setItems(response.data.data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [type, search]);

  useEffect(() => {
    const timer = setTimeout(() => fetchItems(), 300);
    return () => clearTimeout(timer);
  }, [fetchItems]);

  const handleSave = async (formData) => {
    setError('');
    setSuccess('');
    try {
      if (editingItem) {
        await masterAPI.update(editingItem._id, formData);
        setSuccess('Updated successfully');
      } else {
        await masterAPI.create({ ...formData, type });
        setSuccess('Created successfully');
      }
      setDialogOpen(false);
      setEditingItem(null);
      fetchItems();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save');
    }
  };

  const openEdit = (item) => {
    setEditingItem(item);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditingItem(null);
    setDialogOpen(true);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1 }}>
        <Button startIcon={<ArrowBackIcon />} size="small" onClick={() => navigate('/dashboard')}>
          Back
        </Button>
        <Typography variant="h4" sx={{ flex: 1 }}>
          {masterLabels[type] || type}
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate} size="small">
          Add
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <TextField
        fullWidth
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        size="small"
        sx={{ mb: 2 }}
        InputProps={{
          startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment>,
        }}
      />

      {loading ? (
        Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} variant="rounded" height={52} sx={{ mb: 1 }} />)
      ) : items.length === 0 ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Typography color="text.secondary">No {masterLabels[type]?.toLowerCase() || 'items'} found</Typography>
            <Button variant="contained" size="small" sx={{ mt: 2 }} onClick={openCreate}>
              Add First
            </Button>
          </CardContent>
        </Card>
      ) : (
        items.map((item) => (
          <Card key={item._id} sx={{ mb: 1 }}>
            <CardContent sx={{ py: 1.5, px: 2, '&:last-child': { pb: 1.5 } }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Box>
                  <Typography variant="body2" fontWeight={500}>{item.name}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.code && `${item.code} • `}
                    {type === 'product' && item.product?.rate && `₹${item.product.rate}`}
                    {type === 'product' && item.product?.gstRate > 0 && ` • GST ${item.product.gstRate}%`}
                    {type === 'customer' && item.customer?.phone && `${item.customer.phone}`}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {!item.isActive && <Chip label="Inactive" size="small" color="default" />}
                  <IconButton size="small" onClick={() => openEdit(item)}>
                    <EditIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => { setDialogOpen(false); setEditingItem(null); }} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingItem ? `Edit ${masterLabels[type]?.slice(0, -1) || 'Item'}` : `Add ${masterLabels[type]?.slice(0, -1) || 'Item'}`}
        </DialogTitle>
        <DialogContent>
          <MasterForm
            type={type}
            initial={editingItem}
            onSave={handleSave}
            onClose={() => { setDialogOpen(false); setEditingItem(null); }}
          />
        </DialogContent>
      </Dialog>
    </Box>
  );
};

export default MasterListPage;
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  IconButton,
  Alert,
  Autocomplete,
  InputAdornment,
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon, Receipt as ReceiptIcon } from '@mui/icons-material';
import { invoiceAPI, masterAPI, dealerAPI } from '../../api/client';
import { useAuth } from '../../store/AuthContext';

const emptyItem = {
  productName: '',
  hsnCode: '',
  unit: 'Nos',
  quantity: 1,
  rate: 0,
  amount: 0,
  gstRate: 0,
  gstAmount: 0,
};

export const CreateInvoicePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [customer, setCustomer] = useState({
    name: '',
    fatherOrHusbandName: '',
    address: '',
    villageOrPostOffice: '',
    tehsil: '',
    district: '',
    state: '',
    pincode: '',
    mobileNumber: '',
    gstin: '',
  });
  const [tractor, setTractor] = useState({
    manufacturer: '',
    model: '',
    engineNumber: '',
    chassisNumber: '',
    manufacturingYear: '',
    powerKW: '',
  });
  const [items, setItems] = useState([{ ...emptyItem }]);
  const [transportMode, setTransportMode] = useState('Road');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [placeOfSupply, setPlaceOfSupply] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [products, setProducts] = useState([]);

  // Load AI extracted data if coming from AI extract
  useEffect(() => {
    const stored = sessionStorage.getItem('extractedData');
    if (stored) {
      try {
        const data = JSON.parse(stored);
        if (data.customer) {
          setCustomer((prev) => ({
            ...prev,
            name: data.customer.name || '',
            fatherOrHusbandName: data.customer.fatherOrHusbandName || '',
            address: data.customer.address || '',
            villageOrPostOffice: data.customer.villageOrPostOffice || '',
            tehsil: data.customer.tehsil || '',
            district: data.customer.district || '',
            state: data.customer.state || '',
            pincode: data.customer.pincode || '',
            mobileNumber: data.customer.mobileNumber || '',
          }));
        }
        if (data.tractor) {
          setTractor((prev) => ({
            ...prev,
            manufacturer: data.tractor.manufacturer || '',
            model: data.tractor.model || '',
            engineNumber: data.tractor.engineNumber || '',
            chassisNumber: data.tractor.chassisNumber || '',
            manufacturingYear: data.tractor.manufacturingYear || '',
            powerKW: data.tractor.powerKW || '',
          }));
        }
      } catch {
        // ignore parse errors
      }
      sessionStorage.removeItem('extractedData');
    }
  }, []);

  // Load next invoice number and products
  useEffect(() => {
    const loadData = async () => {
      try {
        const [invNumRes, productsRes] = await Promise.all([
          dealerAPI.getNextInvoiceNumber(),
          masterAPI.getActive('product'),
        ]);
        setInvoiceNumber(invNumRes.data.data.invoiceNumber);
        setProducts(productsRes.data.data || []);
      } catch {
        // Use fallback
      }
    };
    loadData();
  }, []);

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };

    // Auto-calculate amount
    if (field === 'quantity' || field === 'rate') {
      const qty = field === 'quantity' ? value : updated[index].quantity;
      const rate = field === 'rate' ? value : updated[index].rate;
      updated[index].amount = (qty || 0) * (rate || 0);
    }

    // Auto-calculate GST
    if (field === 'gstRate' || field === 'amount') {
      const amt = field === 'amount' ? value : updated[index].amount;
      const gstRate = field === 'gstRate' ? value : updated[index].gstRate;
      updated[index].gstAmount = (amt * gstRate) / 100;
    }

    setItems(updated);
  };

  const addItem = () => setItems([...items, { ...emptyItem }]);
  const removeItem = (index) => {
    if (items.length === 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleProductSelect = (index, product) => {
    const updated = [...items];
    updated[index] = {
      ...updated[index],
      productName: product?.name || '',
      hsnCode: product?.product?.hsnCode || '',
      unit: product?.product?.unit || 'Nos',
      rate: product?.product?.rate || 0,
      gstRate: product?.product?.gstRate || 0,
    };
    // Recalculate
    const qty = updated[index].quantity || 1;
    const rate = updated[index].rate || 0;
    updated[index].amount = qty * rate;
    updated[index].gstAmount = (updated[index].amount * updated[index].gstRate) / 100;
    setItems(updated);
  };

  const calculateTotal = () => {
    const totalAmount = items.reduce((sum, item) => sum + (item.amount || 0), 0);
    const totalGst = items.reduce((sum, item) => sum + (item.gstAmount || 0), 0);
    return { totalAmount, totalGst, grandTotal: totalAmount + totalGst };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customer.name) {
      setError('Customer name is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { totalAmount, totalGst, grandTotal } = calculateTotal();
      const invoiceData = {
        invoiceDate,
        customer,
        tractor,
        items: items.map((item) => ({
          ...item,
          quantity: Number(item.quantity),
          rate: Number(item.rate),
          amount: Number(item.amount),
          gstRate: Number(item.gstRate),
          gstAmount: Number(item.gstAmount),
        })),
        totalAmount,
        totalGst,
        grandTotal,
        transportMode,
        vehicleNumber,
        placeOfSupply,
      };

      const response = await invoiceAPI.create(invoiceData);
      const invoice = response.data.data;
      navigate(`/invoices/${invoice._id}/edit`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create invoice');
    } finally {
      setLoading(false);
    }
  };

  const { totalAmount, totalGst, grandTotal } = calculateTotal();

  return (
    <Box sx={{ maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h4" mb={3}>
        New Invoice
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit}>
        {/* Invoice Header */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6 }}>
                <TextField
                  fullWidth
                  label="Invoice Number"
                  value={invoiceNumber}
                  InputProps={{ readOnly: true }}
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 6 }}>
                <TextField
                  fullWidth
                  label="Date"
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  size="small"
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Customer Details */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h5" mb={2}>Customer Details</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Customer Name *"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  required
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Father/Husband Name"
                  value={customer.fatherOrHusbandName}
                  onChange={(e) => setCustomer({ ...customer, fatherOrHusbandName: e.target.value })}
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label="Mobile Number"
                  type="tel"
                  value={customer.mobileNumber}
                  onChange={(e) => setCustomer({ ...customer, mobileNumber: e.target.value })}
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={2}
                  value={customer.address}
                  onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                  size="small"
                />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField fullWidth label="Village/PO" value={customer.villageOrPostOffice} onChange={(e) => setCustomer({ ...customer, villageOrPostOffice: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField fullWidth label="Tehsil" value={customer.tehsil} onChange={(e) => setCustomer({ ...customer, tehsil: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField fullWidth label="District" value={customer.district} onChange={(e) => setCustomer({ ...customer, district: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField fullWidth label="State" value={customer.state} onChange={(e) => setCustomer({ ...customer, state: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField fullWidth label="Pincode" value={customer.pincode} onChange={(e) => setCustomer({ ...customer, pincode: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 3 }}>
                <TextField fullWidth label="GSTIN" value={customer.gstin} onChange={(e) => setCustomer({ ...customer, gstin: e.target.value })} size="small" />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Tractor Details */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h5" mb={2}>Tractor Details</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Manufacturer" value={tractor.manufacturer} onChange={(e) => setTractor({ ...tractor, manufacturer: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Model" value={tractor.model} onChange={(e) => setTractor({ ...tractor, model: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Engine Number" value={tractor.engineNumber} onChange={(e) => setTractor({ ...tractor, engineNumber: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Chassis Number" value={tractor.chassisNumber} onChange={(e) => setTractor({ ...tractor, chassisNumber: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Year" value={tractor.manufacturingYear} onChange={(e) => setTractor({ ...tractor, manufacturingYear: e.target.value })} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Power (kW)" value={tractor.powerKW} onChange={(e) => setTractor({ ...tractor, powerKW: e.target.value })} size="small" />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Invoice Items */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h5">Items</Typography>
              <Button size="small" startIcon={<AddIcon />} onClick={addItem}>
                Add Item
              </Button>
            </Box>

            {items.map((item, index) => (
              <Box
                key={index}
                sx={{
                  p: 2,
                  mb: 1.5,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  position: 'relative',
                }}
              >
                <Grid container spacing={1.5}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Autocomplete
                      freeSolo
                      size="small"
                      options={products}
                      getOptionLabel={(option) => option?.name || ''}
                      value={products.find((p) => p.name === item.productName) || null}
                      onChange={(_e, val) => handleProductSelect(index, val)}
                      renderInput={(params) => (
                        <TextField {...params} label="Product" placeholder="Search or type" />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 4, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="HSN"
                      value={item.hsnCode}
                      onChange={(e) => updateItem(index, 'hsnCode', e.target.value)}
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 4, sm: 1.5 }}>
                    <TextField
                      fullWidth
                      label="Qty"
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                      size="small"
                      inputProps={{ min: 1 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 4, sm: 1.5 }}>
                    <TextField
                      fullWidth
                      label="Rate"
                      type="number"
                      value={item.rate}
                      onChange={(e) => updateItem(index, 'rate', Number(e.target.value))}
                      size="small"
                      InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                    />
                  </Grid>
                  <Grid size={{ xs: 4, sm: 2 }}>
                    <TextField
                      fullWidth
                      label="Amount"
                      type="number"
                      value={item.amount}
                      InputProps={{ readOnly: true }}
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 4, sm: 1 }}>
                    <TextField
                      fullWidth
                      label="GST%"
                      type="number"
                      value={item.gstRate}
                      onChange={(e) => updateItem(index, 'gstRate', Number(e.target.value))}
                      size="small"
                      inputProps={{ min: 0, max: 100 }}
                    />
                  </Grid>
                  <Grid size={{ xs: 4, sm: 1 }}>
                    <TextField
                      fullWidth
                      label="GST"
                      type="number"
                      value={item.gstAmount}
                      InputProps={{ readOnly: true }}
                      size="small"
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 0.5 }} sx={{ display: 'flex', alignItems: 'center' }}>
                    <IconButton size="small" color="error" onClick={() => removeItem(index)} disabled={items.length === 1}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Grid>
                </Grid>
              </Box>
            ))}

            {/* Totals */}
            <Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2, mt: 1 }}>
              <Grid container spacing={1} sx={{ justifyContent: 'flex-end' }}>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'right' }}>
                    Total Amount:
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, sm: 2 }}>
                  <Typography variant="body2" fontWeight={600} sx={{ textAlign: 'right' }}>
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'right' }}>
                    Total GST:
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, sm: 2 }}>
                  <Typography variant="body2" fontWeight={600} sx={{ textAlign: 'right' }}>
                    ₹{totalGst.toLocaleString('en-IN')}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                  <Typography variant="body1" fontWeight={700} sx={{ textAlign: 'right' }}>
                    Grand Total:
                  </Typography>
                </Grid>
                <Grid size={{ xs: 6, sm: 2 }}>
                  <Typography variant="body1" fontWeight={700} color="primary.main" sx={{ textAlign: 'right' }}>
                    ₹{grandTotal.toLocaleString('en-IN')}
                  </Typography>
                </Grid>
              </Grid>
            </Box>
          </CardContent>
        </Card>

        {/* Transport Info */}
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h5" mb={2}>Transport</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Transport Mode" value={transportMode} onChange={(e) => setTransportMode(e.target.value)} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Vehicle Number" value={vehicleNumber} onChange={(e) => setVehicleNumber(e.target.value)} size="small" />
              </Grid>
              <Grid size={{ xs: 6, sm: 4 }}>
                <TextField fullWidth label="Place of Supply" value={placeOfSupply} onChange={(e) => setPlaceOfSupply(e.target.value)} size="small" />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Button
          type="submit"
          fullWidth
          variant="contained"
          size="large"
          disabled={loading}
          startIcon={<ReceiptIcon />}
          sx={{ mb: 4 }}
        >
          {loading ? 'Creating Invoice...' : 'Generate Invoice'}
        </Button>
      </Box>
    </Box>
  );
};

export default CreateInvoicePage;
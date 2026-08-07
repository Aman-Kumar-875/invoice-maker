import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Alert,
  Tabs,
  Tab,
  Divider,
} from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { dealerAPI, authAPI } from '../../api/client';
import { useAuth } from '../../store/AuthContext';

export const SettingsPage = () => {
  const { user, isSuperAdmin } = useAuth();
  const [tab, setTab] = useState(0);
  const [dealer, setDealer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    const loadDealer = async () => {
      try {
        const response = await dealerAPI.getMyInfo();
        setDealer(response.data.data);
      } catch {
        // Not available for super admin without dealer
      } finally {
        setLoading(false);
      }
    };
    if (!isSuperAdmin) {
      loadDealer();
    } else {
      setLoading(false);
    }
  }, [isSuperAdmin]);

  const handleSaveDealer = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const response = await dealerAPI.updateMySettings(dealer);
      setDealer(response.data.data);
      setSuccess('Settings saved successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      setError('Both password fields are required');
      return;
    }
    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters');
      return;
    }

    setPasswordSaving(true);
    setError('');
    setSuccess('');
    try {
      await authAPI.changePassword({ currentPassword, newPassword });
      setSuccess('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password');
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) return <Typography>Loading...</Typography>;

  return (
    <Box sx={{ maxWidth: 700, mx: 'auto' }}>
      <Typography variant="h4" mb={3}>Settings</Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ mb: 3 }}>
        {!isSuperAdmin && <Tab label="Dealer Settings" />}
        <Tab label="Change Password" />
      </Tabs>

      {tab === 0 && !isSuperAdmin && dealer && (
        <Card>
          <CardContent>
            <Typography variant="h5" mb={2}>Dealer Information</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth label="Dealer Name" value={dealer.name || ''} onChange={(e) => setDealer({ ...dealer, name: e.target.value })} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="GSTIN" value={dealer.gstin || ''} InputProps={{ readOnly: true }} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Phone" value={dealer.contact?.phone || ''} onChange={(e) => setDealer({ ...dealer, contact: { ...dealer.contact, phone: e.target.value } })} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Email" value={dealer.contact?.email || ''} onChange={(e) => setDealer({ ...dealer, contact: { ...dealer.contact, email: e.target.value } })} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="City" value={dealer.address?.city || ''} onChange={(e) => setDealer({ ...dealer, address: { ...dealer.address, city: e.target.value } })} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="State" value={dealer.address?.state || ''} onChange={(e) => setDealer({ ...dealer, address: { ...dealer.address, state: e.target.value } })} size="small" />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Pincode" value={dealer.address?.pincode || ''} onChange={(e) => setDealer({ ...dealer, address: { ...dealer.address, pincode: e.target.value } })} size="small" />
              </Grid>
            </Grid>

            <Divider sx={{ my: 3 }} />
            <Typography variant="h5" mb={2}>Invoice Configuration</Typography>
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <TextField fullWidth label="Prefix" value={dealer.invoiceConfig?.prefix || 'INV'} onChange={(e) => setDealer({ ...dealer, invoiceConfig: { ...dealer.invoiceConfig, prefix: e.target.value } })} size="small" />
              </Grid>
              <Grid item xs={4}>
                <TextField fullWidth label="Suffix" value={dealer.invoiceConfig?.suffix || ''} onChange={(e) => setDealer({ ...dealer, invoiceConfig: { ...dealer.invoiceConfig, suffix: e.target.value } })} size="small" />
              </Grid>
              <Grid item xs={4}>
                <TextField fullWidth label="Next Number" value={dealer.invoiceConfig?.nextNumber || 1} type="number" onChange={(e) => setDealer({ ...dealer, invoiceConfig: { ...dealer.invoiceConfig, nextNumber: Number(e.target.value) } })} size="small" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Footer Text" multiline rows={2} value={dealer.invoiceConfig?.footerText || ''} onChange={(e) => setDealer({ ...dealer, invoiceConfig: { ...dealer.invoiceConfig, footerText: e.target.value } })} size="small" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="Terms & Conditions" multiline rows={2} value={dealer.invoiceConfig?.termsAndConditions || ''} onChange={(e) => setDealer({ ...dealer, invoiceConfig: { ...dealer.invoiceConfig, termsAndConditions: e.target.value } })} size="small" />
              </Grid>
            </Grid>

            <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSaveDealer} disabled={saving} sx={{ mt: 3 }}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </CardContent>
        </Card>
      )}

      {tab === (isSuperAdmin ? 0 : 1) && (
        <Card>
          <CardContent>
            <Typography variant="h5" mb={2}>Change Password</Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth label="Current Password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} size="small" />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth label="New Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} size="small" helperText="Minimum 6 characters" />
              </Grid>
            </Grid>
            <Button variant="contained" onClick={handleChangePassword} disabled={passwordSaving} sx={{ mt: 2 }}>
              {passwordSaving ? 'Changing...' : 'Change Password'}
            </Button>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default SettingsPage;
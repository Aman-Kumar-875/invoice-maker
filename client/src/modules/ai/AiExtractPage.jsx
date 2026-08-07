import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Alert,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  CameraAlt as CameraAltIcon,
  CheckCircle as CheckCircleIcon,
  Upload as UploadIcon,
  AutoAwesome as AutoAwesomeIcon,
} from '@mui/icons-material';
import { aiAPI } from '../../api/client';

const ImageUploadCard = ({ label, file, onChange, accept }) => (
  <Card
    sx={{
      cursor: 'pointer',
      border: file ? '2px solid' : '2px dashed',
      borderColor: file ? 'success.main' : 'divider',
      bgcolor: file ? 'success.50' : 'transparent',
      transition: 'all 0.2s',
      '&:hover': { borderColor: 'primary.main' },
    }}
    onClick={() => document.getElementById(`upload-${label}`).click()}
  >
    <CardContent sx={{ textAlign: 'center', py: 3 }}>
      <input
        type="file"
        id={`upload-${label}`}
        accept={accept || 'image/*'}
        style={{ display: 'none' }}
        onChange={(e) => onChange(e.target.files[0])}
      />
      {file ? (
        <>
          <CheckCircleIcon sx={{ fontSize: 40, color: 'success.main', mb: 1 }} />
          <Typography variant="body2" color="success.main" fontWeight={500}>
            {file.name}
          </Typography>
        </>
      ) : (
        <>
          <UploadIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
          <Typography variant="body2" color="text.secondary">
            Tap to upload
          </Typography>
        </>
      )}
      <Typography variant="caption" display="block" color="text.disabled" sx={{ mt: 0.5 }}>
        {label}
      </Typography>
    </CardContent>
  </Card>
);

export const AiExtractPage = () => {
  const navigate = useNavigate();
  const [aadhaarFront, setAadhaarFront] = useState(null);
  const [aadhaarBack, setAadhaarBack] = useState(null);
  const [chassisPlate, setChassisPlate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [extractedData, setExtractedData] = useState(null);

  const allUploaded = aadhaarFront && aadhaarBack && chassisPlate;

  const handleExtract = async () => {
    if (!allUploaded) {
      setError('Please upload all 3 images');
      return;
    }

    setLoading(true);
    setError('');
    setExtractedData(null);

    try {
      const formData = new FormData();
      formData.append('aadhaarFront', aadhaarFront);
      formData.append('aadhaarBack', aadhaarBack);
      formData.append('chassisPlate', chassisPlate);

      const response = await aiAPI.extract(formData);
      setExtractedData(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'AI extraction failed. Please enter details manually.');
    } finally {
      setLoading(false);
    }
  };

  const handleProceedToInvoice = () => {
    // Store extracted data and navigate to invoice creation
    sessionStorage.setItem('extractedData', JSON.stringify(extractedData));
    navigate('/invoices/new?fromAi=true');
  };

  return (
    <Box sx={{ maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h4" mb={3}>
        AI Document Extraction
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Upload customer Aadhaar and tractor chassis plate images. AI will extract details for the invoice.
      </Typography>

      <Grid container spacing={2} mb={3}>
        <Grid size={{ xs: 4 }}>
          <ImageUploadCard
            label="Aadhaar Front"
            file={aadhaarFront}
            onChange={setAadhaarFront}
          />
        </Grid>
        <Grid size={{ xs: 4 }}>
          <ImageUploadCard
            label="Aadhaar Back"
            file={aadhaarBack}
            onChange={setAadhaarBack}
          />
        </Grid>
        <Grid size={{ xs: 4 }}>
          <ImageUploadCard
            label="Chassis Plate"
            file={chassisPlate}
            onChange={setChassisPlate}
          />
        </Grid>
      </Grid>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {loading && (
        <Box sx={{ mb: 2 }}>
          <LinearProgress />
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block', textAlign: 'center' }}>
            AI is extracting data from images...
          </Typography>
        </Box>
      )}

      <Button
        fullWidth
        variant="contained"
        size="large"
        onClick={handleExtract}
        disabled={!allUploaded || loading}
        startIcon={<AutoAwesomeIcon />}
        sx={{ mb: 2 }}
      >
        {loading ? 'Extracting...' : 'Extract Data'}
      </Button>

      {extractedData && (
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="h5" mb={2} color="success.main">
              <CheckCircleIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
              Extraction Complete
            </Typography>

            <Typography variant="subtitle2" color="text.secondary" mb={0.5}>
              Customer
            </Typography>
            <Typography variant="body2" mb={1.5}>
              {extractedData.customer?.name || 'Not found'}
              {extractedData.customer?.mobileNumber && ` • ${extractedData.customer.mobileNumber}`}
            </Typography>

            <Typography variant="subtitle2" color="text.secondary" mb={0.5}>
              Tractor
            </Typography>
            <Typography variant="body2" mb={1.5}>
              {[
                extractedData.tractor?.manufacturer,
                extractedData.tractor?.model,
                extractedData.tractor?.chassisNumber,
              ]
                .filter(Boolean)
                .join(' • ') || 'Not found'}
            </Typography>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              <Chip
                icon={<CheckCircleIcon />}
                label={`Customer: ${extractedData.customer?.name ? '✓' : '✗'}`}
                size="small"
                color={extractedData.customer?.name ? 'success' : 'default'}
              />
              <Chip
                icon={<CheckCircleIcon />}
                label={`Tractor: ${extractedData.tractor?.chassisNumber ? '✓' : '✗'}`}
                size="small"
                color={extractedData.tractor?.chassisNumber ? 'success' : 'default'}
              />
            </Box>
          </CardContent>
        </Card>
      )}

      {extractedData && (
        <Button
          fullWidth
          variant="contained"
          color="secondary"
          size="large"
          onClick={handleProceedToInvoice}
        >
          Proceed to Create Invoice
        </Button>
      )}

      <Button
        fullWidth
        variant="text"
        sx={{ mt: 1 }}
        onClick={() => navigate('/invoices/new')}
      >
        Or enter details manually
      </Button>
    </Box>
  );
};

export default AiExtractPage;
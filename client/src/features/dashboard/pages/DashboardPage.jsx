import { Box, Grid, Paper, Typography, Stack } from '@mui/material';
import { PageHeader } from '../../../components';

const stats = [
  { label: 'Invoices', value: '1,248' },
  { label: 'Revenue', value: '₹24.8L' },
  { label: 'Pending', value: '84' },
  { label: 'Generated', value: '1,164' },
];

export const DashboardPage = () => {
  return (
    <Box>
      <PageHeader title="Dashboard" subtitle="A quick overview of your invoice operations." />

      <Grid container spacing={2}>
        {stats.map((item) => (
          <Grid item xs={12} sm={6} md={3} key={item.label}>
            <Paper sx={{ p: 3, height: '100%' }}>
              <Typography variant="body2" color="text.secondary">{item.label}</Typography>
              <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                {item.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" fontWeight={600}>Overview</Typography>
        <Typography color="text.secondary" sx={{ mt: 1 }}>
          This dashboard shell is now organized under the feature-based frontend architecture with reusable layout and routing.
        </Typography>
      </Paper>
    </Box>
  );
};

export default DashboardPage;

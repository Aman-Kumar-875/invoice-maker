import { Box, Chip, Grid, Paper, Stack, Typography } from '@mui/material';

const products = [
  { name: 'Tractor 450', category: 'Agriculture', stock: '24 in stock' },
  { name: 'Loader Kit', category: 'Accessories', stock: '6 in stock' },
  { name: 'Engine Oil', category: 'Consumables', stock: '48 in stock' },
];

export const ProductsPage = () => {
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Products</Typography>
      <Grid container spacing={2}>
        {products.map((product) => (
          <Grid item xs={12} md={4} key={product.name}>
            <Paper sx={{ p: 3 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                <Typography fontWeight={600}>{product.name}</Typography>
                <Chip label={product.category} size="small" color="primary" />
              </Stack>
              <Typography color="text.secondary">{product.stock}</Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ProductsPage;

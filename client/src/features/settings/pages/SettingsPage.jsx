import { Box, Card, CardContent, Stack, Switch, Typography } from '@mui/material';

const settingsItems = [
  { label: 'Auto-generate invoice numbers', enabled: true },
  { label: 'Email invoice copies', enabled: false },
  { label: 'Enable AI extraction', enabled: true },
];

export const SettingsPage = () => {
  return (
    <Box>
      <Typography variant="h4" fontWeight={700} sx={{ mb: 3 }}>Settings</Typography>
      <Card>
        <CardContent>
          <Stack spacing={2}>
            {settingsItems.map((item) => (
              <Stack key={item.label} direction="row" justifyContent="space-between" alignItems="center">
                <Typography>{item.label}</Typography>
                <Switch checked={item.enabled} />
              </Stack>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SettingsPage;

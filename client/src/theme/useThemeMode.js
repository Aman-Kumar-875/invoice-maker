import { useMemo, useState } from 'react';
import { createTheme, ThemeProvider as MuiThemeProvider, CssBaseline } from '@mui/material';
import { designTokens } from './tokens';

export const useThemeMode = () => {
  const [mode, setMode] = useState('light');

  const theme = useMemo(() => createTheme({
    palette: {
      mode,
      primary: { main: designTokens.colors.primary },
      secondary: { main: designTokens.colors.secondary },
      success: { main: designTokens.colors.success },
      warning: { main: designTokens.colors.warning },
      error: { main: designTokens.colors.error },
      info: { main: designTokens.colors.info },
    },
    components: {
      MuiButton: { styleOverrides: { root: { minHeight: 44, borderRadius: 8 } } },
      MuiCard: { styleOverrides: { root: { borderRadius: 12 } } },
    },
  }), [mode]);

  return { theme, mode, setMode };
};

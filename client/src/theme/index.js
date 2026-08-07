import { createTheme } from '@mui/material/styles';
import { designTokens } from './tokens';

const theme = createTheme({
  palette: {
    primary: {
      main: designTokens.colors.primary,
      light: designTokens.colors.primaryLight,
      dark: designTokens.colors.primaryDark,
      contrastText: designTokens.colors.textInverse,
    },
    secondary: {
      main: designTokens.colors.secondary,
      light: '#4ade80',
      dark: '#15803d',
      contrastText: designTokens.colors.textInverse,
    },
    success: { main: designTokens.colors.success },
    warning: { main: designTokens.colors.warning },
    error: { main: designTokens.colors.error },
    info: { main: designTokens.colors.info },
    background: {
      default: designTokens.colors.background,
      paper: designTokens.colors.paper,
    },
    text: {
      primary: designTokens.colors.textPrimary,
      secondary: designTokens.colors.textSecondary,
    },
    divider: designTokens.colors.divider,
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: designTokens.typography.heading1,
    h2: designTokens.typography.heading2,
    h3: designTokens.typography.heading3,
    h4: designTokens.typography.heading4,
    h5: designTokens.typography.heading5,
    h6: designTokens.typography.heading5,
    body1: designTokens.typography.bodyLarge,
    body2: designTokens.typography.body,
    caption: designTokens.typography.caption,
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: designTokens.shape.radius,
  },
  spacing: 4,
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          minHeight: 44,
          borderRadius: designTokens.shape.radiusSm,
          padding: '10px 18px',
          boxShadow: 'none',
          textTransform: 'none',
          fontWeight: 600,
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: designTokens.shape.radiusSm,
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: designTokens.shape.radiusLg,
          border: '1px solid',
          borderColor: designTokens.colors.divider,
          boxShadow: '0 1px 3px rgba(15, 23, 42, 0.08)',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: designTokens.shape.radiusLg,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: designTokens.shape.radiusLg,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '12px 16px',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontWeight: 600,
        },
      },
    },
  },
});

export default theme;
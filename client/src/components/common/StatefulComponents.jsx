import {
  Box,
  Button,
  CircularProgress,
  Skeleton as MuiSkeleton,
  Avatar as MuiAvatar,
  Chip as MuiChip,
  Badge as MuiBadge,
  Alert,
  AlertTitle,
  Stack,
  Typography,
  Snackbar as MuiSnackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Drawer as MuiDrawer,
  Modal as MuiModal,
  Paper,
  Divider,
} from '@mui/material';
import { CheckCircleOutlineRounded, ErrorOutlineRounded, SearchOffRounded, WifiOffRounded } from '@mui/icons-material';

export const ButtonBase = ({ loading, disabled, children, ...props }) => (
  <Button disabled={disabled || loading} {...props}>
    {loading ? <CircularProgress size={18} color="inherit" /> : children}
  </Button>
);

export const Loader = ({ label = 'Loading...' }) => (
  <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="center" sx={{ py: 3 }}>
    <CircularProgress size={20} />
    <Typography variant="body2" color="text.secondary">{label}</Typography>
  </Stack>
);

export const SkeletonCard = ({ lines = 3 }) => (
  <Paper sx={{ p: 2, borderRadius: 2 }}>
    <MuiSkeleton variant="text" width="60%" sx={{ mb: 1 }} />
    <MuiSkeleton variant="rectangular" height={90} sx={{ mb: 1 }} />
    {Array.from({ length: lines }).map((_, index) => (
      <MuiSkeleton key={index} variant="text" sx={{ mb: 0.75 }} />
    ))}
  </Paper>
);

export const SkeletonTable = ({ rows = 5, columns = 5 }) => (
  <Box sx={{ display: 'grid', gap: 1 }}>
    {Array.from({ length: rows }).map((_, rowIndex) => (
      <Box key={rowIndex} sx={{ display: 'grid', gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 1 }}>
        {Array.from({ length: columns }).map((__, columnIndex) => (
          <MuiSkeleton key={`${rowIndex}-${columnIndex}`} variant="text" height={36} />
        ))}
      </Box>
    ))}
  </Box>
);

export const EmptyState = ({ title = 'No items found', description, action }) => (
  <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
    <SearchOffRounded color="disabled" sx={{ fontSize: 42, mb: 1 }} />
    <Typography variant="h6" fontWeight={600}>{title}</Typography>
    {description && <Typography color="text.secondary" sx={{ mt: 1 }}>{description}</Typography>}
    {action && <Box sx={{ mt: 2 }}>{action}</Box>}
  </Box>
);

export const ErrorState = ({ title = 'Something went wrong', description, onRetry }) => (
  <Box sx={{ textAlign: 'center', py: 6, px: 2 }}>
    <ErrorOutlineRounded color="error" sx={{ fontSize: 42, mb: 1 }} />
    <Typography variant="h6" fontWeight={600}>{title}</Typography>
    {description && <Typography color="text.secondary" sx={{ mt: 1 }}>{description}</Typography>}
    {onRetry && <Button variant="contained" sx={{ mt: 2 }} onClick={onRetry}>Retry</Button>}
  </Box>
);

export const NoData = ({ title = 'No data available' }) => (
  <Box sx={{ textAlign: 'center', py: 4 }}>
    <Typography variant="body1" color="text.secondary">{title}</Typography>
  </Box>
);

export const NetworkError = ({ message = 'Network error. Please try again.' }) => (
  <Alert severity="warning" icon={<WifiOffRounded />} sx={{ mb: 2 }}>
    {message}
  </Alert>
);

export const SuccessAnimation = ({ title = 'Success', description }) => (
  <Box sx={{ textAlign: 'center', py: 4 }}>
    <CheckCircleOutlineRounded color="success" sx={{ fontSize: 48 }} />
    <Typography variant="h6" fontWeight={600} sx={{ mt: 1 }}>{title}</Typography>
    {description && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{description}</Typography>}
  </Box>
);

export const Snackbar = ({ open, message, severity = 'success', onClose }) => (
  <MuiSnackbar open={open} autoHideDuration={3000} onClose={onClose} anchorOrigin={{ vertical: 'top', right: 'right' }}>
    <Alert onClose={onClose} severity={severity} sx={{ width: '100%' }}>{message}</Alert>
  </MuiSnackbar>
);

export const ConfirmDialog = ({ open, title, description, onConfirm, onClose, confirmLabel = 'Confirm', cancelLabel = 'Cancel' }) => (
  <Dialog open={open} onClose={onClose}>
    <DialogTitle>{title}</DialogTitle>
    <DialogContent>
      <DialogContentText>{description}</DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose}>{cancelLabel}</Button>
      <Button variant="contained" onClick={onConfirm}>{confirmLabel}</Button>
    </DialogActions>
  </Dialog>
);

export const Drawer = ({ open, onClose, title, children, anchor = 'right' }) => (
  <MuiDrawer open={open} onClose={onClose} anchor={anchor}>
    <Box sx={{ width: { xs: 280, md: 360 }, p: 2 }}>
      {title && <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>{title}</Typography>}
      {children}
    </Box>
  </MuiDrawer>
);

export const Modal = ({ open, onClose, title, children, maxWidth = 'sm' }) => (
  <MuiModal open={open} onClose={onClose}>
    <Box sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: { xs: '90%', md: 560 }, maxWidth, bgcolor: 'background.paper', borderRadius: 3, p: 3, boxShadow: 24 }}>
      {title && <Typography variant="h6" fontWeight={600} sx={{ mb: 2 }}>{title}</Typography>}
      {children}
    </Box>
  </MuiModal>
);

export const Avatar = ({ name, src, size = 36 }) => (
  <MuiAvatar src={src} sx={{ width: size, height: size }}>
    {name?.charAt(0)?.toUpperCase() || 'U'}
  </MuiAvatar>
);

export const Chip = ({ label, color = 'default', ...rest }) => <MuiChip label={label} color={color} {...rest} />;
export const Badge = ({ count, children, ...rest }) => <MuiBadge badgeContent={count} {...rest}>{children}</MuiBadge>;

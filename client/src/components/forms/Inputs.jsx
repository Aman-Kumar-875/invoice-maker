import { forwardRef } from 'react';
import {
  TextField,
  InputAdornment,
  IconButton,
  FormHelperText,
  FormControl,
  InputLabel,
  OutlinedInput,
  Typography,
  Box,
} from '@mui/material';
import { Visibility, VisibilityOff, Email, Phone, AttachMoney } from '@mui/icons-material';
import { useState } from 'react';

export const Input = forwardRef(function Input(props, ref) {
  const { label, helperText, error, fullWidth = true, ...rest } = props;
  return (
    <TextField
      inputRef={ref}
      label={label}
      helperText={helperText}
      error={Boolean(error)}
      fullWidth={fullWidth}
      {...rest}
    />
  );
});

export const PasswordInput = forwardRef(function PasswordInput(props, ref) {
  const [showPassword, setShowPassword] = useState(false);
  const { label = 'Password', helperText, error, fullWidth = true, ...rest } = props;

  return (
    <TextField
      inputRef={ref}
      label={label}
      type={showPassword ? 'text' : 'password'}
      helperText={helperText}
      error={Boolean(error)}
      fullWidth={fullWidth}
      InputProps={{
        endAdornment: (
          <InputAdornment position="end">
            <IconButton aria-label="toggle password visibility" onClick={() => setShowPassword((value) => !value)} edge="end">
              {showPassword ? <VisibilityOff /> : <Visibility />}
            </IconButton>
          </InputAdornment>
        ),
      }}
      {...rest}
    />
  );
});

export const Textarea = forwardRef(function Textarea(props, ref) {
  const { label, helperText, error, rows = 4, fullWidth = true, ...rest } = props;
  return (
    <TextField
      inputRef={ref}
      label={label}
      multiline
      minRows={rows}
      helperText={helperText}
      error={Boolean(error)}
      fullWidth={fullWidth}
      {...rest}
    />
  );
});

export const NumberInput = forwardRef(function NumberInput(props, ref) {
  const { label, helperText, error, fullWidth = true, ...rest } = props;
  return (
    <TextField
      inputRef={ref}
      label={label}
      type="number"
      helperText={helperText}
      error={Boolean(error)}
      fullWidth={fullWidth}
      {...rest}
    />
  );
});

export const CurrencyInput = forwardRef(function CurrencyInput(props, ref) {
  const { label, helperText, error, fullWidth = true, ...rest } = props;
  return (
    <TextField
      inputRef={ref}
      label={label}
      type="number"
      helperText={helperText}
      error={Boolean(error)}
      fullWidth={fullWidth}
      InputProps={{
        startAdornment: <InputAdornment position="start"><AttachMoney /></InputAdornment>,
      }}
      {...rest}
    />
  );
});

export const PhoneInput = forwardRef(function PhoneInput(props, ref) {
  const { label = 'Phone', helperText, error, fullWidth = true, ...rest } = props;
  return (
    <TextField
      inputRef={ref}
      label={label}
      type="tel"
      helperText={helperText}
      error={Boolean(error)}
      fullWidth={fullWidth}
      InputProps={{
        startAdornment: <InputAdornment position="start"><Phone /></InputAdornment>,
      }}
      {...rest}
    />
  );
});

export const EmailInput = forwardRef(function EmailInput(props, ref) {
  const { label = 'Email', helperText, error, fullWidth = true, ...rest } = props;
  return (
    <TextField
      inputRef={ref}
      label={label}
      type="email"
      helperText={helperText}
      error={Boolean(error)}
      fullWidth={fullWidth}
      InputProps={{
        startAdornment: <InputAdornment position="start"><Email /></InputAdornment>,
      }}
      {...rest}
    />
  );
});

export const DatePicker = (props) => {
  const { label, helperText, error, fullWidth = true, ...rest } = props;
  return (
    <TextField
      label={label}
      type="date"
      helperText={helperText}
      error={Boolean(error)}
      fullWidth={fullWidth}
      InputLabelProps={{ shrink: true }}
      {...rest}
    />
  );
};

export const FormSection = ({ title, description, children, sx }) => (
  <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: { xs: 2, md: 3 }, mb: 2, ...sx }}>
    {title && <Typography variant="h6" fontWeight={600} sx={{ mb: 0.5 }}>{title}</Typography>}
    {description && <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{description}</Typography>}
    {children}
  </Box>
);

export const FormCard = ({ title, subtitle, children, actions }) => (
  <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: { xs: 2, md: 3 }, bgcolor: 'background.paper' }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2 }}>
      <Box>
        {title && <Typography variant="h6" fontWeight={600}>{title}</Typography>}
        {subtitle && <Typography variant="body2" color="text.secondary">{subtitle}</Typography>}
      </Box>
      {actions}
    </Box>
    {children}
  </Box>
);

export const FormActions = ({ children, sticky = true }) => (
  <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', justifyContent: 'flex-end', mt: 3, position: sticky ? { xs: 'sticky', md: 'static' } : 'static', bottom: { xs: 72, md: 0 }, bgcolor: 'background.paper', py: { xs: 1, md: 0 } }}>
    {children}
  </Box>
);

export const FormError = ({ message }) => (
  message ? <Typography color="error" variant="body2" sx={{ mt: 1 }}>{message}</Typography> : null
);

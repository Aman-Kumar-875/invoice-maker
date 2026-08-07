import {
  Box,
  Stack,
  Typography,
  Breadcrumbs as MuiBreadcrumbs,
  Link,
  Pagination as MuiPagination,
  TextField,
  InputAdornment,
  Tooltip,
  Popover,
  Accordion as MuiAccordion,
  AccordionSummary,
  AccordionDetails,
  Tabs as MuiTabs,
  Tab,
  Paper,
} from '@mui/material';
import { ExpandMore, Search, NavigateNext } from '@mui/icons-material';
import { useState } from 'react';

export const Breadcrumb = ({ items = [] }) => (
  <MuiBreadcrumbs separator={<NavigateNext fontSize="small" />} aria-label="breadcrumb">
    {items.map((item, index) => (
      <Link key={index} underline="hover" color={index === items.length - 1 ? 'text.primary' : 'inherit'} href={item.href || '#'}>
        {item.label}
      </Link>
    ))}
  </MuiBreadcrumbs>
);

export const Pagination = ({ count = 1, page = 1, onChange }) => <MuiPagination count={count} page={page - 1} onChange={(_, value) => onChange?.(value)} />;

export const SearchBox = ({ value, onChange, placeholder = 'Search', debounce = 250 }) => {
  const [inputValue, setInputValue] = useState(value || '');

  const handleChange = (event) => {
    const nextValue = event.target.value;
    setInputValue(nextValue);
    onChange?.(nextValue);
  };

  return (
    <TextField
      value={inputValue}
      onChange={handleChange}
      size="small"
      placeholder={placeholder}
      InputProps={{
        startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment>,
      }}
    />
  );
};

export const FilterBar = ({ title, children }) => (
  <Paper sx={{ p: 2, borderRadius: 2, mb: 2 }}>
    {title && <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>{title}</Typography>}
    <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} flexWrap="wrap">
      {children}
    </Stack>
  </Paper>
);

export const TooltipWrapper = ({ title, children }) => <Tooltip title={title}>{children}</Tooltip>;

export const PopoverWrapper = ({ open, onClose, anchorEl, children }) => (
  <Popover open={open} anchorEl={anchorEl} onClose={onClose} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
    <Box sx={{ p: 2 }}>{children}</Box>
  </Popover>
);

export const Accordion = ({ title, children, defaultExpanded = false }) => (
  <MuiAccordion defaultExpanded={defaultExpanded}>
    <AccordionSummary expandIcon={<ExpandMore />}>
      <Typography fontWeight={600}>{title}</Typography>
    </AccordionSummary>
    <AccordionDetails>{children}</AccordionDetails>
  </MuiAccordion>
);

export const Tabs = ({ tabs = [], value, onChange }) => (
  <Box sx={{ borderBottom: '1px solid', borderColor: 'divider', mb: 2 }}>
    <MuiTabs value={value} onChange={onChange} variant="scrollable" scrollButtons="auto">
      {tabs.map((tab) => <Tab key={tab.value} label={tab.label} value={tab.value} />)}
    </MuiTabs>
  </Box>
);

import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Checkbox,
  Chip,
  Typography,
  Stack,
  IconButton,
} from '@mui/material';
import { MoreVert, Visibility, Edit, Delete, ContentCopy, Print, Download, Share } from '@mui/icons-material';
import { Loader, EmptyState } from '../common/StatefulComponents';
import { formatCurrency } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/formatDate';

const defaultActions = [
  { key: 'view', label: 'View', icon: <Visibility fontSize="small" /> },
  { key: 'edit', label: 'Edit', icon: <Edit fontSize="small" /> },
  { key: 'delete', label: 'Delete', icon: <Delete fontSize="small" /> },
  { key: 'duplicate', label: 'Duplicate', icon: <ContentCopy fontSize="small" /> },
  { key: 'print', label: 'Print', icon: <Print fontSize="small" /> },
  { key: 'download', label: 'Download', icon: <Download fontSize="small" /> },
  { key: 'share', label: 'Share', icon: <Share fontSize="small" /> },
];

const renderCellValue = (column, value) => {
  if (column.type === 'currency') return formatCurrency(value);
  if (column.type === 'date') return formatDate(value);
  if (column.type === 'status') return <Chip label={value} size="small" color={column.colorMap?.[value] || 'default'} />;
  if (column.type === 'badge') return <Chip label={value} size="small" variant="outlined" />;
  if (column.type === 'avatar') return <Stack direction="row" spacing={1} alignItems="center"><Box component="img" src={value?.src} sx={{ width: 32, height: 32, borderRadius: '50%' }} /><Typography variant="body2">{value?.label || '-'}</Typography></Stack>;
  if (column.type === 'image') return <Box component="img" src={value} sx={{ width: 48, height: 36, objectFit: 'cover', borderRadius: 1 }} />;
  if (column.type === 'number') return <Typography variant="body2">{Number(value || 0).toLocaleString()}</Typography>;
  return <Typography variant="body2">{value ?? '-'}</Typography>;
};

export const DataTable = ({
  columns = [],
  rows = [],
  loading = false,
  pagination,
  page,
  pageSize,
  total,
  sorting,
  filters,
  search,
  selection,
  actions = defaultActions,
  onRowAction,
}) => {
  if (loading) return <Loader label="Loading table data" />;
  if (!rows.length) return <EmptyState title="No records found" description="Try adjusting the filters or search criteria." />;

  return (
    <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {selection && (
                <TableCell padding="checkbox">
                  <Checkbox />
                </TableCell>
              )}
              {columns.map((column) => (
                <TableCell key={column.key} align={column.align || 'left'}>
                  <Typography variant="subtitle2" fontWeight={600}>{column.label}</Typography>
                </TableCell>
              ))}
              {actions?.length > 0 && <TableCell align="right">Actions</TableCell>}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={row.id || index} hover>
                {selection && (
                  <TableCell padding="checkbox">
                    <Checkbox />
                  </TableCell>
                )}
                {columns.map((column) => (
                  <TableCell key={column.key} align={column.align || 'left'}>
                    {renderCellValue(column, row[column.key])}
                  </TableCell>
                ))}
                {actions?.length > 0 && (
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                      {actions.slice(0, 3).map((action) => (
                        <IconButton key={action.key} size="small" onClick={() => onRowAction?.(action.key, row)}>
                          {action.icon}
                        </IconButton>
                      ))}
                    </Stack>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
};

export default DataTable;

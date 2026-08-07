import { useCallback, useMemo, useState } from 'react';
import { Box, Button, Stack, Typography, Chip, Alert } from '@mui/material';
import { CloudUpload, Delete, Image as ImageIcon } from '@mui/icons-material';

export const FileUpload = ({ label = 'Upload file', accept = 'image/*', multiple = false, onChange, disabled, helperText, error }) => {
  const [files, setFiles] = useState([]);

  const handleChange = useCallback((event) => {
    const selected = Array.from(event.target.files || []);
    setFiles(selected);
    onChange?.(selected);
  }, [onChange]);

  const preview = useMemo(() => files.length > 0 && files[0].type.startsWith('image/'), [files]);

  return (
    <Box sx={{ border: '1px dashed', borderColor: error ? 'error.main' : 'divider', borderRadius: 2, p: 2 }}>
      <Stack spacing={1.5}>
        <Button component="label" variant="outlined" startIcon={<CloudUpload />} disabled={disabled}>
          {label}
          <input type="file" hidden accept={accept} multiple={multiple} onChange={handleChange} />
        </Button>
        {helperText && <Typography variant="body2" color={error ? 'error' : 'text.secondary'}>{helperText}</Typography>}
        {files.length > 0 && (
          <Stack direction="row" spacing={1} flexWrap="wrap">
            {files.map((file) => (
              <Chip key={file.name} label={file.name} onDelete={() => setFiles((items) => items.filter((item) => item.name !== file.name))} />
            ))}
          </Stack>
        )}
        {preview && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
            <ImageIcon fontSize="small" />
            <Typography variant="body2">Image ready for preview</Typography>
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export const ImagePreview = ({ src, alt = 'preview', width = 240, height = 140 }) => {
  if (!src) {
    return (
      <Box sx={{ width, height, borderRadius: 2, border: '1px dashed', borderColor: 'divider', display: 'grid', placeItems: 'center', bgcolor: 'grey.100' }}>
        <Typography variant="body2" color="text.secondary">No image yet</Typography>
      </Box>
    );
  }

  return <Box component="img" src={src} alt={alt} sx={{ width, height, objectFit: 'cover', borderRadius: 2 }} />;
};

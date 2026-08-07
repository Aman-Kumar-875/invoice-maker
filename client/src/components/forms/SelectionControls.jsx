import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  Checkbox,
  ListItemText,
  OutlinedInput,
  FormControlLabel,
  RadioGroup,
  Radio,
  Switch,
  Autocomplete,
  TextField,
} from '@mui/material';

export const SelectField = ({ label, value, onChange, options = [], helperText, error, fullWidth = true, ...rest }) => (
  <FormControl fullWidth={fullWidth} error={Boolean(error)}>
    <InputLabel>{label}</InputLabel>
    <Select label={label} value={value ?? ''} onChange={onChange} {...rest}>
      {options.map((option) => (
        <MenuItem key={option.value ?? option} value={option.value ?? option}>
          {option.label ?? option}
        </MenuItem>
      ))}
    </Select>
    {helperText && <FormHelperText>{helperText}</FormHelperText>}
  </FormControl>
);

export const MultiSelect = ({ label, value = [], onChange, options = [], helperText, error, fullWidth = true, ...rest }) => (
  <FormControl fullWidth={fullWidth} error={Boolean(error)}>
    <InputLabel>{label}</InputLabel>
    <Select
      label={label}
      multiple
      value={value}
      onChange={onChange}
      input={<OutlinedInput label={label} />}
      renderValue={(selected) => selected.join(', ')}
      {...rest}
    >
      {options.map((option) => (
        <MenuItem key={option.value ?? option} value={option.value ?? option}>
          <Checkbox checked={value.indexOf(option.value ?? option) > -1} />
          <ListItemText primary={option.label ?? option} />
        </MenuItem>
      ))}
    </Select>
    {helperText && <FormHelperText>{helperText}</FormHelperText>}
  </FormControl>
);

export const AutocompleteField = ({ label, options = [], value, onChange, helperText, error, ...rest }) => (
  <Autocomplete
    options={options}
    value={value}
    onChange={onChange}
    renderInput={(params) => (
      <TextField {...params} label={label} helperText={helperText} error={Boolean(error)} />
    )}
    {...rest}
  />
);

export const RadioGroupField = ({ label, value, onChange, options = [], helperText, error, row = false, ...rest }) => (
  <FormControl error={Boolean(error)}>
    <InputLabel shrink>{label}</InputLabel>
    <RadioGroup value={value} onChange={onChange} row={row} {...rest}>
      {options.map((option) => (
        <FormControlLabel key={option.value} value={option.value} control={<Radio />} label={option.label} />
      ))}
    </RadioGroup>
    {helperText && <FormHelperText>{helperText}</FormHelperText>}
  </FormControl>
);

export const CheckboxField = ({ label, checked, onChange, helperText, error, ...rest }) => (
  <FormControl error={Boolean(error)}>
    <FormControlLabel control={<Checkbox checked={Boolean(checked)} onChange={onChange} {...rest} />} label={label} />
    {helperText && <FormHelperText>{helperText}</FormHelperText>}
  </FormControl>
);

export const SwitchField = ({ label, checked, onChange, helperText, error, ...rest }) => (
  <FormControl error={Boolean(error)}>
    <FormControlLabel control={<Switch checked={Boolean(checked)} onChange={onChange} {...rest} />} label={label} />
    {helperText && <FormHelperText>{helperText}</FormHelperText>}
  </FormControl>
);

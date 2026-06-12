import React from 'react';
import TextField from '@mui/material/TextField';
import { SxProps, Theme } from '@mui/material/styles';

interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  type?: string;
  fullWidth?: boolean;
  size?: 'small' | 'medium';
  sx?: SxProps<Theme>;
  required?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
  rows = 3,
  type = 'text',
  fullWidth = true,
  size = 'small',
  sx,
  required = false,
}) => {
  return (
    <TextField
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      multiline={multiline}
      rows={multiline ? rows : undefined}
      type={type}
      fullWidth={fullWidth}
      size={size}
      required={required}
      variant="outlined"
      sx={{
        '& .MuiOutlinedInput-root': {
          fontSize: '0.875rem',
          backgroundColor: '#fff',
          '& fieldset': { borderColor: '#d1d5db' },
          '&:hover fieldset': { borderColor: '#6366f1' },
          '&.Mui-focused fieldset': { borderColor: '#6366f1' },
        },
        '& .MuiInputLabel-root': {
          fontSize: '0.875rem',
          '&.Mui-focused': { color: '#6366f1' },
        },
        ...sx,
      }}
    />
  );
};

export default FormField;

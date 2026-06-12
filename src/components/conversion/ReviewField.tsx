import React from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FieldBadge from './FieldBadge';
import type { FieldConfidence } from '@/types/conversion';

interface ReviewFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  confidence: FieldConfidence;
  hint?: string;
  multiline?: boolean;
  rows?: number;
  placeholder?: string;
  type?: string;
}

const BG: Record<FieldConfidence, string> = {
  confirmed: '#fff',
  uncertain: '#fffbeb',
  missing:   '#fef2f2',
};

const BORDER: Record<FieldConfidence, string> = {
  confirmed: '#d1d5db',
  uncertain: '#fcd34d',
  missing:   '#fca5a5',
};

const ReviewField: React.FC<ReviewFieldProps> = ({
  label, value, onChange, confidence, hint,
  multiline = false, rows = 3, placeholder, type = 'text',
}) => (
  <Box sx={{ position: 'relative' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.4 }}>
      <Typography sx={{ fontSize: '0.73rem', fontWeight: 600, color: '#374151' }}>
        {label}
      </Typography>
      <FieldBadge confidence={confidence} hint={hint} size={14} />
    </Box>
    <TextField
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      multiline={multiline}
      rows={multiline ? rows : undefined}
      type={type}
      fullWidth
      size="small"
      variant="outlined"
      sx={{
        '& .MuiOutlinedInput-root': {
          fontSize: '0.8125rem',
          backgroundColor: BG[confidence],
          '& fieldset': { borderColor: BORDER[confidence] },
          '&:hover fieldset': { borderColor: confidence === 'missing' ? '#f87171' : confidence === 'uncertain' ? '#fbbf24' : '#6366f1' },
          '&.Mui-focused fieldset': { borderColor: '#6366f1', borderWidth: 1.5 },
        },
      }}
    />
    {confidence !== 'confirmed' && hint && (
      <Typography sx={{ fontSize: '0.69rem', color: confidence === 'missing' ? '#dc2626' : '#d97706', mt: 0.3, lineHeight: 1.4 }}>
        ⚠ {hint}
      </Typography>
    )}
  </Box>
);

export default ReviewField;

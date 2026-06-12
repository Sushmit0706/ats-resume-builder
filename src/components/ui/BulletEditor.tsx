import React from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import AddIcon from '@mui/icons-material/Add';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import type { BulletPoint } from '@/types/resume';

interface BulletEditorProps {
  bullets: BulletPoint[];
  onAdd: () => void;
  onUpdate: (bulletId: string, text: string) => void;
  onRemove: (bulletId: string) => void;
  placeholder?: string;
}

const BulletEditor: React.FC<BulletEditorProps> = ({
  bullets,
  onAdd,
  onUpdate,
  onRemove,
  placeholder = 'Add a bullet point...',
}) => {
  return (
    <Box>
      {bullets.map((bullet, index) => (
        <Box key={bullet.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.5, mb: 1 }}>
          <Box
            sx={{
              mt: 1.2,
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: '#6366f1',
              flexShrink: 0,
            }}
          />
          <TextField
            value={bullet.text}
            onChange={(e) => onUpdate(bullet.id, e.target.value)}
            placeholder={placeholder}
            multiline
            fullWidth
            size="small"
            variant="outlined"
            sx={{
              '& .MuiOutlinedInput-root': {
                fontSize: '0.8125rem',
                backgroundColor: '#fafafa',
                '& fieldset': { borderColor: '#e5e7eb' },
                '&:hover fieldset': { borderColor: '#6366f1' },
                '&.Mui-focused fieldset': { borderColor: '#6366f1', borderWidth: 1 },
              },
            }}
          />
          <IconButton
            size="small"
            onClick={() => onRemove(bullet.id)}
            disabled={bullets.length === 1}
            sx={{
              mt: 0.5,
              color: '#ef4444',
              '&:hover': { backgroundColor: '#fee2e2' },
              '&.Mui-disabled': { color: '#d1d5db' },
            }}
          >
            <RemoveCircleOutlineIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon sx={{ fontSize: 14 }} />}
        onClick={onAdd}
        sx={{
          mt: 0.5,
          fontSize: '0.75rem',
          color: '#6366f1',
          textTransform: 'none',
          fontWeight: 500,
          '&:hover': { backgroundColor: '#f5f3ff' },
        }}
      >
        Add Bullet
      </Button>
    </Box>
  );
};

export default BulletEditor;

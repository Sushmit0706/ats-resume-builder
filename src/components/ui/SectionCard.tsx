import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Collapse from '@mui/material/Collapse';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';

interface SectionCardProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  icon?: React.ReactNode;
}

const SectionCard: React.FC<SectionCardProps> = ({
  title,
  children,
  defaultOpen = true,
  icon,
}) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <Box
      sx={{
        border: '1px solid #e5e7eb',
        borderRadius: '10px',
        overflow: 'hidden',
        backgroundColor: '#fff',
        mb: 2,
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}
    >
      <Box
        onClick={() => setOpen((prev) => !prev)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          py: 1.5,
          cursor: 'pointer',
          backgroundColor: open ? '#f5f3ff' : '#fafafa',
          borderBottom: open ? '1px solid #e5e7eb' : 'none',
          transition: 'background-color 0.2s',
          '&:hover': { backgroundColor: '#ede9fe' },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {icon && (
            <Box sx={{ color: '#6366f1', display: 'flex', alignItems: 'center' }}>{icon}</Box>
          )}
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: '0.875rem',
              color: '#374151',
              letterSpacing: '0.01em',
            }}
          >
            {title}
          </Typography>
        </Box>
        <IconButton size="small" sx={{ color: '#6366f1', p: 0 }}>
          {open ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
        </IconButton>
      </Box>
      <Collapse in={open}>
        <Box sx={{ p: 2.5 }}>{children}</Box>
      </Collapse>
    </Box>
  );
};

export default SectionCard;

import React from 'react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import type { FieldConfidence } from '@/types/conversion';

interface FieldBadgeProps {
  confidence: FieldConfidence;
  hint?: string;
  size?: number;
}

const CONFIG: Record<FieldConfidence, { color: string; Icon: React.ElementType; label: string }> = {
  confirmed: { color: '#10b981', Icon: CheckCircleIcon,  label: 'Confirmed' },
  uncertain: { color: '#f59e0b', Icon: WarningAmberIcon, label: 'Uncertain — please verify' },
  missing:   { color: '#ef4444', Icon: HelpOutlineIcon,  label: 'Missing — fill in manually' },
};

const FieldBadge: React.FC<FieldBadgeProps> = ({ confidence, hint, size = 16 }) => {
  const cfg = CONFIG[confidence];
  const Icon = cfg.Icon;
  const tooltip = hint ?? cfg.label;

  return (
    <Tooltip title={tooltip} placement="top" arrow>
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          cursor: 'help',
          flexShrink: 0,
        }}
      >
        <Icon sx={{ fontSize: size, color: cfg.color }} />
      </Box>
    </Tooltip>
  );
};

export default FieldBadge;

import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import Collapse from '@mui/material/Collapse';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import type { ScoreParameter } from '@/types/parser';

function levelStyle(level: string) {
  switch (level) {
    case 'excellent': return { bar: '#10b981', bg: '#f0fdf4', border: '#bbf7d0', chip: '#065f46', chipBg: '#d1fae5' };
    case 'good':      return { bar: '#6366f1', bg: '#f5f3ff', border: '#c7d2fe', chip: '#3730a3', chipBg: '#e0e7ff' };
    case 'fair':      return { bar: '#f59e0b', bg: '#fffbeb', border: '#fde68a', chip: '#92400e', chipBg: '#fef3c7' };
    default:          return { bar: '#ef4444', bg: '#fef2f2', border: '#fecaca', chip: '#991b1b', chipBg: '#fee2e2' };
  }
}

const ScoreParameterCard: React.FC<{ param: ScoreParameter }> = ({ param }) => {
  const [open, setOpen] = React.useState(false);
  const s = levelStyle(param.level);

  const Icon = param.level === 'excellent' || param.level === 'good'
    ? CheckCircleOutlineIcon
    : param.level === 'fair'
    ? WarningAmberIcon
    : ErrorOutlineIcon;

  return (
    <Box sx={{
      border: `1px solid ${s.border}`, borderRadius: '10px',
      backgroundColor: s.bg, overflow: 'hidden',
      '&:hover': { boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
      transition: 'box-shadow 0.2s',
    }}>
      <Box
        onClick={() => setOpen((p) => !p)}
        sx={{ display: 'flex', alignItems: 'center', gap: 1.25, px: { xs: 1.5, sm: 2 }, py: 1.5, cursor: 'pointer' }}
      >
        <Icon sx={{ fontSize: 17, color: s.bar, flexShrink: 0 }} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
            <Typography sx={{ fontWeight: 600, fontSize: '0.8rem', color: '#1e1b4b' }}>
              {param.label}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexShrink: 0, ml: 1 }}>
              <Chip
                label={param.level.charAt(0).toUpperCase() + param.level.slice(1)}
                size="small"
                sx={{ height: 18, fontSize: '0.625rem', fontWeight: 700, color: s.chip, backgroundColor: s.chipBg, border: 'none' }}
              />
              <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: s.bar, minWidth: 28, textAlign: 'right' }}>
                {param.score}
              </Typography>
            </Box>
          </Box>
          <LinearProgress
            variant="determinate" value={param.score}
            sx={{
              height: 5, borderRadius: 3, backgroundColor: 'rgba(0,0,0,0.07)',
              '& .MuiLinearProgress-bar': { backgroundColor: s.bar, borderRadius: 3, transition: 'transform 1s ease' },
            }}
          />
        </Box>
        <IconButton size="small" sx={{ p: 0, color: '#9ca3af', flexShrink: 0 }}>
          {open ? <ExpandLessIcon sx={{ fontSize: 17 }} /> : <ExpandMoreIcon sx={{ fontSize: 17 }} />}
        </IconButton>
      </Box>

      <Collapse in={open}>
        <Box sx={{ px: { xs: 1.5, sm: 2 }, pb: 1.75, borderTop: `1px solid ${s.border}` }}>
          <Typography sx={{ fontSize: '0.73rem', color: '#6b7280', mt: 1.25, mb: 1 }}>
            {param.details}
          </Typography>
          {param.suggestions.length > 0 && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.75 }}>
                <TipsAndUpdatesIcon sx={{ fontSize: 13, color: '#f59e0b' }} />
                <Typography sx={{ fontSize: '0.73rem', fontWeight: 700, color: '#374151' }}>
                  Suggestions
                </Typography>
              </Box>
              {param.suggestions.map((sug, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 0.75, mb: 0.5 }}>
                  <Box sx={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#f59e0b', mt: 0.65, flexShrink: 0 }} />
                  <Typography sx={{ fontSize: '0.73rem', color: '#4b5563', lineHeight: 1.5 }}>
                    {sug}
                  </Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Collapse>
    </Box>
  );
};

export default ScoreParameterCard;

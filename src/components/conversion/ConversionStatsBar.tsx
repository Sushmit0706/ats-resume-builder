import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import type { ConversionStats } from '@/types/conversion';

interface Props { stats: ConversionStats }

const Stat: React.FC<{
  icon: React.ReactNode; value: number | string;
  label: string; color: string; bg: string; border: string;
}> = ({ icon, value, label, color, bg, border }) => (
  <Box sx={{
    display: 'flex', alignItems: 'center', gap: 1,
    px: { xs: 1.25, sm: 1.75 }, py: { xs: 1, sm: 1.25 },
    borderRadius: '10px', border: `1px solid ${border}`,
    backgroundColor: bg, flex: 1, minWidth: 0,
  }}>
    <Box sx={{ color, display: 'flex', flexShrink: 0 }}>{icon}</Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontWeight: 800, fontSize: { xs: '1rem', sm: '1.25rem' }, color, lineHeight: 1 }}>
        {value}
      </Typography>
      <Typography sx={{ fontSize: '0.68rem', color: '#6b7280', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {label}
      </Typography>
    </Box>
  </Box>
);

const ConversionStatsBar: React.FC<Props> = ({ stats }) => (
  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
    <Stat
      icon={<AutoAwesomeIcon sx={{ fontSize: 20 }} />}
      value={stats.sectionsPopulated}
      label="Sections populated"
      color="#6366f1" bg="#f5f3ff" border="#c7d2fe"
    />
    <Stat
      icon={<CheckCircleIcon sx={{ fontSize: 20 }} />}
      value={stats.fieldsConfirmed}
      label="Fields confirmed"
      color="#10b981" bg="#f0fdf4" border="#bbf7d0"
    />
    <Stat
      icon={<WarningAmberIcon sx={{ fontSize: 20 }} />}
      value={stats.fieldsUncertain}
      label="Need review"
      color="#d97706" bg="#fffbeb" border="#fde68a"
    />
    <Stat
      icon={<ErrorOutlineIcon sx={{ fontSize: 20 }} />}
      value={stats.fieldsMissing}
      label="Missing fields"
      color="#dc2626" bg="#fef2f2" border="#fca5a5"
    />
  </Box>
);

export default ConversionStatsBar;

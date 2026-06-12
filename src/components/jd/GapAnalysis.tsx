import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import type { GapSection } from '@/types/jdAnalyzer';

interface Props { gaps: GapSection[] }

const GapAnalysis: React.FC<Props> = ({ gaps }) => {
  const [tab, setTab] = useState(0);
  const active = gaps[tab];

  if (!active) return null;

  const col = active.matchPct >= 70 ? '#10b981' : active.matchPct >= 45 ? '#f59e0b' : '#ef4444';

  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{
          mb: 2, minHeight: 34,
          '& .MuiTab-root': { minHeight: 34, fontSize: '0.75rem', textTransform: 'none', fontWeight: 600, py: 0 },
          '& .MuiTabs-indicator': { backgroundColor: '#6366f1' },
          '& .Mui-selected': { color: '#6366f1 !important' },
        }}
      >
        {gaps.map((g, i) => (
          <Tab key={g.category} label={`${g.category} (${g.matchPct}%)`} />
        ))}
      </Tabs>

      {/* Category progress bar */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
          <Typography sx={{ fontSize: '0.78rem', color: '#6b7280' }}>
            {active.matched.length} matched · {active.missing.length} missing
          </Typography>
          <Typography sx={{ fontSize: '0.78rem', fontWeight: 700, color: col }}>
            {active.matchPct}% covered
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate" value={active.matchPct}
          sx={{
            height: 8, borderRadius: 4, backgroundColor: '#f3f4f6',
            '& .MuiLinearProgress-bar': { backgroundColor: col, borderRadius: 4, transition: 'transform 1s ease' },
          }}
        />
      </Box>

      {/* Matched chips */}
      {active.matched.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
            <CheckCircleIcon sx={{ fontSize: 15, color: '#10b981' }} />
            <Typography sx={{ fontSize: '0.73rem', fontWeight: 700, color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Found in Resume ({active.matched.length})
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
            {active.matched.map(s => (
              <Chip key={s} label={s} size="small" sx={{
                height: 24, fontSize: '0.73rem', fontWeight: 600,
                backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0',
              }} />
            ))}
          </Box>
        </Box>
      )}

      {/* Missing chips */}
      {active.missing.length > 0 && (
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
            <CancelIcon sx={{ fontSize: 15, color: '#ef4444' }} />
            <Typography sx={{ fontSize: '0.73rem', fontWeight: 700, color: '#991b1b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Missing ({active.missing.length})
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.6 }}>
            {active.missing.map(s => (
              <Chip key={s} label={s} size="small" sx={{
                height: 24, fontSize: '0.73rem', fontWeight: 600,
                backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5',
              }} />
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default GapAnalysis;

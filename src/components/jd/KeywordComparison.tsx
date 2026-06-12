import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import ToggleButton from '@mui/material/ToggleButton';
import type { KeywordMatchItem } from '@/types/jdAnalyzer';

interface Props {
  items: KeywordMatchItem[];
  matchedKeywords: string[];
  missingKeywords: string[];
}

const KeywordComparison: React.FC<Props> = ({ items, matchedKeywords, missingKeywords }) => {
  const [filter, setFilter] = useState<'all' | 'found' | 'missing'>('all');

  const visible = items.filter(item =>
    filter === 'all'    ? true :
    filter === 'found'  ? item.inResume :
    !item.inResume
  ).slice(0, 40);

  const maxFreq = Math.max(...items.map(i => i.jdFrequency), 1);

  return (
    <Box>
      {/* Filter toggle + counts */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Chip label={`✓ ${matchedKeywords.length} found`} size="small" sx={{ height: 24, fontSize: '0.72rem', fontWeight: 700, backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0' }} />
          <Chip label={`✗ ${missingKeywords.length} missing`} size="small" sx={{ height: 24, fontSize: '0.72rem', fontWeight: 700, backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5' }} />
        </Box>
        <ToggleButtonGroup
          value={filter} exclusive
          onChange={(_, v) => v && setFilter(v)}
          size="small"
          sx={{ '& .MuiToggleButton-root': { fontSize: '0.7rem', textTransform: 'none', fontWeight: 600, py: 0.3, px: 1.25 } }}
        >
          <ToggleButton value="all">All</ToggleButton>
          <ToggleButton value="found">Found</ToggleButton>
          <ToggleButton value="missing">Missing</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Keyword rows */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.85 }}>
        {visible.map(item => (
          <Box key={item.keyword} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Status dot */}
            <Box sx={{
              width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
              backgroundColor: item.inResume ? '#10b981' : '#ef4444',
            }} />
            {/* Keyword name */}
            <Typography sx={{
              fontSize: '0.78rem', fontWeight: 600, minWidth: 120, flexShrink: 0,
              color: item.inResume ? '#065f46' : '#991b1b',
            }}>
              {item.keyword}
            </Typography>
            {/* JD frequency bar */}
            <Box sx={{ flex: 1 }}>
              <LinearProgress
                variant="determinate"
                value={(item.jdFrequency / maxFreq) * 100}
                sx={{
                  height: 5, borderRadius: 3, backgroundColor: '#f3f4f6',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: item.inResume ? '#10b981' : '#e5e7eb',
                    borderRadius: 3,
                  },
                }}
              />
            </Box>
            {/* JD count */}
            <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', minWidth: 24, textAlign: 'right', flexShrink: 0 }}>
              ×{item.jdFrequency}
            </Typography>
            {/* Resume count */}
            <Typography sx={{
              fontSize: '0.7rem', fontWeight: 700, minWidth: 28, textAlign: 'right', flexShrink: 0,
              color: item.inResume ? '#10b981' : '#d1d5db',
            }}>
              {item.inResume ? `✓${item.frequency > 1 ? item.frequency : ''}` : '—'}
            </Typography>
          </Box>
        ))}
      </Box>

      {items.length > 40 && (
        <Typography sx={{ fontSize: '0.72rem', color: '#9ca3af', mt: 1.5, textAlign: 'center' }}>
          Showing top 40 of {items.length} keywords
        </Typography>
      )}
    </Box>
  );
};

export default KeywordComparison;

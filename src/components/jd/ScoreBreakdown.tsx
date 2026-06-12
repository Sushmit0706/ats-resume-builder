import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import type { JDMatchResult } from '@/types/jdAnalyzer';

interface Props { result: JDMatchResult }

function barColor(score: number) {
  if (score >= 75) return '#10b981';
  if (score >= 55) return '#6366f1';
  if (score >= 35) return '#f59e0b';
  return '#ef4444';
}

const DIMENSIONS = [
  { key: 'skillsMatch',           label: 'Skills Match',          icon: '🎯' },
  { key: 'keywordsMatch',         label: 'Keyword Alignment',     icon: '🔑' },
  { key: 'techMatch',             label: 'Tech Stack Match',      icon: '⚙️' },
  { key: 'experienceMatch',       label: 'Experience Level',      icon: '📅' },
  { key: 'responsibilitiesMatch', label: 'Responsibilities Fit',  icon: '📋' },
] as const;

const ScoreBreakdown: React.FC<Props> = ({ result }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
    {DIMENSIONS.map(({ key, label, icon }) => {
      const score = result[key];
      const col   = barColor(score);
      return (
        <Box key={key}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.6 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Typography sx={{ fontSize: '0.9rem' }}>{icon}</Typography>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#374151' }}>{label}</Typography>
            </Box>
            <Typography sx={{ fontSize: '0.8rem', fontWeight: 800, color: col }}>{score}%</Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={score}
            sx={{
              height: 7, borderRadius: 4,
              backgroundColor: '#f3f4f6',
              '& .MuiLinearProgress-bar': { backgroundColor: col, borderRadius: 4, transition: 'transform 1s ease' },
            }}
          />
        </Box>
      );
    })}
  </Box>
);

export default ScoreBreakdown;

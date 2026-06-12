import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface Props { score: number; grade: string; label?: string }

function color(s: number) {
  if (s >= 80) return { stroke: '#10b981', text: '#065f46', bg: '#ecfdf5', badge: '#d1fae5', label: 'Strong Match' };
  if (s >= 65) return { stroke: '#6366f1', text: '#3730a3', bg: '#f5f3ff', badge: '#e0e7ff', label: 'Good Match' };
  if (s >= 50) return { stroke: '#f59e0b', text: '#92400e', bg: '#fffbeb', badge: '#fef3c7', label: 'Partial Match' };
  return         { stroke: '#ef4444', text: '#991b1b', bg: '#fef2f2', badge: '#fee2e2', label: 'Low Match' };
}

const MatchScoreGauge: React.FC<Props> = ({ score, grade, label }) => {
  const R  = 68;
  const C  = 2 * Math.PI * R;
  const c  = color(score);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, py: 1 }}>
      <Box sx={{ position: 'relative', width: 170, height: 170, flexShrink: 0 }}>
        <svg width="170" height="170" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="85" cy="85" r={R} fill="none" stroke="#e5e7eb" strokeWidth="12" />
          <circle
            cx="85" cy="85" r={R} fill="none"
            stroke={c.stroke} strokeWidth="12"
            strokeDasharray={`${(score / 100) * C} ${C}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1.2s ease' }}
          />
        </svg>
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <Typography sx={{ fontSize: '2.4rem', fontWeight: 800, color: c.stroke, lineHeight: 1 }}>
            {score}
          </Typography>
          <Typography sx={{ fontSize: '0.65rem', fontWeight: 600, color: '#9ca3af', mt: 0.25 }}>/ 100</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.6, borderRadius: '100px', backgroundColor: c.badge, border: `1.5px solid ${c.stroke}` }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.1rem', color: c.stroke }}>{grade}</Typography>
        <Typography sx={{ fontWeight: 600, fontSize: '0.8rem', color: c.text }}>{c.label}</Typography>
      </Box>

      <Typography sx={{ fontSize: '0.75rem', color: '#6b7280', textAlign: 'center', maxWidth: 200, lineHeight: 1.5 }}>
        {label ?? `Your resume matches ${score}% of this job description.`}
      </Typography>
    </Box>
  );
};

export default MatchScoreGauge;

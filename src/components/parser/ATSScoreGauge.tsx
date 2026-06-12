import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

interface ATSScoreGaugeProps {
  score: number;
  grade: string;
}

function getScoreColor(score: number) {
  if (score >= 80) return { stroke: '#10b981', bg: '#ecfdf5', text: '#065f46', label: 'Excellent' };
  if (score >= 65) return { stroke: '#6366f1', bg: '#f5f3ff', text: '#3730a3', label: 'Good' };
  if (score >= 50) return { stroke: '#f59e0b', bg: '#fffbeb', text: '#92400e', label: 'Fair' };
  return { stroke: '#ef4444', bg: '#fef2f2', text: '#991b1b', label: 'Needs Work' };
}

const ATSScoreGauge: React.FC<ATSScoreGaugeProps> = ({ score, grade }) => {
  const R      = 72;
  const C      = 2 * Math.PI * R;
  const filled = (score / 100) * C;
  const colors = getScoreColor(score);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, py: { xs: 1.5, sm: 2 } }}>
      {/* SVG Gauge */}
      <Box sx={{ position: 'relative', width: 180, height: 180 }}>
        <svg width="180" height="180" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="90" cy="90" r={R} fill="none" stroke="#e5e7eb" strokeWidth="13" />
          <circle
            cx="90" cy="90" r={R} fill="none"
            stroke={colors.stroke} strokeWidth="13"
            strokeDasharray={`${filled} ${C - filled}`}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 1.2s ease' }}
          />
        </svg>
        <Box sx={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <Typography sx={{ fontSize: '2.5rem', fontWeight: 800, color: colors.stroke, lineHeight: 1 }}>
            {score}
          </Typography>
          <Typography sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#9ca3af', mt: 0.25 }}>
            / 100
          </Typography>
        </Box>
      </Box>

      {/* Grade badge */}
      <Box sx={{
        display: 'inline-flex', alignItems: 'center', gap: 1,
        px: 2.25, py: 0.6, borderRadius: '100px',
        backgroundColor: colors.bg,
        border: `1.5px solid ${colors.stroke}`,
      }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: colors.stroke }}>
          {grade}
        </Typography>
        <Typography sx={{ fontWeight: 600, fontSize: '0.8125rem', color: colors.text }}>
          {colors.label}
        </Typography>
      </Box>

      <Typography sx={{
        fontSize: '0.775rem', color: '#6b7280',
        textAlign: 'center', maxWidth: 200, lineHeight: 1.5,
      }}>
        Your resume scores <strong>{score}/100</strong> against ATS systems.
        {score < 70 ? ' See recommendations to improve.' : ' Great job — keep refining!'}
      </Typography>
    </Box>
  );
};

export default ATSScoreGauge;

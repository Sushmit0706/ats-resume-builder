import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import CrisisAlertIcon from '@mui/icons-material/CrisisAlert';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import TuneIcon from '@mui/icons-material/Tune';
import LowPriorityIcon from '@mui/icons-material/LowPriority';
import type { JDMatchResult, JDSuggestion } from '@/types/jdAnalyzer';

interface Props { result: JDMatchResult }

const PRIORITY_CFG = {
  critical: { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', Icon: CrisisAlertIcon },
  high:     { color: '#ea580c', bg: '#fff7ed', border: '#fdba74', Icon: PriorityHighIcon },
  medium:   { color: '#d97706', bg: '#fffbeb', border: '#fcd34d', Icon: TuneIcon },
  low:      { color: '#059669', bg: '#f0fdf4', border: '#86efac', Icon: LowPriorityIcon },
};

const SuggestionCard: React.FC<{ s: JDSuggestion }> = ({ s }) => {
  const cfg = PRIORITY_CFG[s.priority];
  const Icon = cfg.Icon;
  return (
    <Box sx={{ display: 'flex', gap: 1.5, p: 1.5, borderRadius: '8px', border: `1px solid ${cfg.border}`, backgroundColor: cfg.bg }}>
      <Icon sx={{ fontSize: 17, color: cfg.color, flexShrink: 0, mt: 0.15 }} />
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25, flexWrap: 'wrap' }}>
          <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#1e1b4b' }}>{s.title}</Typography>
          <Chip label={s.category} size="small" sx={{ height: 17, fontSize: '0.6rem', fontWeight: 600, backgroundColor: 'rgba(99,102,241,0.1)', color: '#4338ca' }} />
        </Box>
        <Typography sx={{ fontSize: '0.73rem', color: '#4b5563', lineHeight: 1.5 }}>{s.description}</Typography>
      </Box>
    </Box>
  );
};

const StrengthsWeaknesses: React.FC<Props> = ({ result }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
    {/* Strengths */}
    {result.strengths.length > 0 && (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
          <CheckCircleIcon sx={{ fontSize: 18, color: '#10b981' }} />
          <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#065f46' }}>Resume Strengths</Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          {result.strengths.map((s, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10b981', mt: 0.65, flexShrink: 0 }} />
              <Typography sx={{ fontSize: '0.78rem', color: '#374151', lineHeight: 1.5 }}>{s}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    )}

    {/* Weaknesses */}
    {result.weaknesses.length > 0 && (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
          <WarningAmberIcon sx={{ fontSize: 18, color: '#d97706' }} />
          <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#92400e' }}>Areas to Improve</Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          {result.weaknesses.map((w, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
              <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#f59e0b', mt: 0.65, flexShrink: 0 }} />
              <Typography sx={{ fontSize: '0.78rem', color: '#374151', lineHeight: 1.5 }}>{w}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    )}

    {/* Suggestions */}
    {result.suggestions.length > 0 && (
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
          <LightbulbIcon sx={{ fontSize: 18, color: '#6366f1' }} />
          <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#1e1b4b' }}>Action Items</Typography>
        </Box>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {result.suggestions.map((s, i) => <SuggestionCard key={i} s={s} />)}
        </Box>
      </Box>
    )}

    {/* Tailoring tips */}
    {result.tailoringTips.length > 0 && (
      <Box sx={{ p: 2, borderRadius: '10px', backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe' }}>
        <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: '#4338ca', mb: 1 }}>
          💡 Tailoring Tips for This Role
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
          {result.tailoringTips.map((tip, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1 }}>
              <Typography sx={{ color: '#6366f1', fontSize: '0.73rem', flexShrink: 0, mt: 0.1 }}>→</Typography>
              <Typography sx={{ fontSize: '0.73rem', color: '#4b5563', lineHeight: 1.5 }}>{tip}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    )}
  </Box>
);

export default StrengthsWeaknesses;

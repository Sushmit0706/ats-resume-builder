import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloseIcon from '@mui/icons-material/Close';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import type { ATSScoreResult } from '@/types/parser';

interface Props {
  atsScore: ATSScoreResult;
  onConvert: () => void;
  onDismiss: () => void;
}

const BENEFITS = [
  'All sections auto-populated in the Resume Builder',
  'ATS-recommended section order applied',
  'Skills categorised (Technical / Soft)',
  'Missing fields highlighted for manual entry',
  'Uncertain values flagged for review',
  'Full editing before saving',
];

const ConvertPrompt: React.FC<Props> = ({ atsScore, onConvert, onDismiss }) => {
  const scoreColor = atsScore.overallScore >= 70 ? '#10b981' : atsScore.overallScore >= 50 ? '#f59e0b' : '#ef4444';
  const needsWork  = atsScore.overallScore < 70;

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: '16px',
        border: '2px solid #6366f1',
        background: 'linear-gradient(135deg, #faf5ff 0%, #eff6ff 100%)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Dismiss button */}
      <Box
        onClick={onDismiss}
        sx={{
          position: 'absolute', top: 10, right: 10,
          width: 28, height: 28, borderRadius: '50%',
          backgroundColor: 'rgba(0,0,0,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', zIndex: 1,
          '&:hover': { backgroundColor: 'rgba(0,0,0,0.12)' },
        }}
      >
        <CloseIcon sx={{ fontSize: 16, color: '#6b7280' }} />
      </Box>

      <Box sx={{ p: { xs: 2.5, sm: 3 } }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2.5 }}>
          <Box sx={{
            width: 48, height: 48, borderRadius: '12px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <AutoFixHighIcon sx={{ fontSize: 26, color: '#fff' }} />
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: '1rem', sm: '1.15rem' }, color: '#1e1b4b', lineHeight: 1.2, mb: 0.5 }}>
              Convert to ATS-Optimized Resume?
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.5 }}>
              {needsWork
                ? `Your resume scored ${atsScore.overallScore}/100. Let us automatically populate the Resume Builder with ATS-friendly formatting.`
                : `Your resume scored ${atsScore.overallScore}/100. Import it into the builder to fine-tune and export.`}
            </Typography>
          </Box>
        </Box>

        {/* Score strip */}
        <Box sx={{
          display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2.5,
          p: 1.5, borderRadius: '10px',
          backgroundColor: 'rgba(255,255,255,0.7)',
          border: '1px solid rgba(99,102,241,0.15)',
        }}>
          <Chip
            label={`Current Score: ${atsScore.overallScore}/100`}
            size="small"
            sx={{ fontWeight: 700, fontSize: '0.75rem', backgroundColor: scoreColor, color: '#fff', height: 24 }}
          />
          {atsScore.missingSections.length > 0 && (
            <Chip
              label={`${atsScore.missingSections.length} Missing Sections`}
              size="small"
              sx={{ fontWeight: 600, fontSize: '0.75rem', backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5', height: 24 }}
            />
          )}
          {atsScore.weakAreas.length > 0 && (
            <Chip
              label={`${atsScore.weakAreas.length} Weak Areas`}
              size="small"
              sx={{ fontWeight: 600, fontSize: '0.75rem', backgroundColor: '#fffbeb', color: '#d97706', border: '1px solid #fcd34d', height: 24 }}
            />
          )}
        </Box>

        {/* Benefits list */}
        <Box sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 0.75,
          mb: 2.5,
        }}>
          {BENEFITS.map((b) => (
            <Box key={b} sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
              <CheckCircleIcon sx={{ fontSize: 15, color: '#6366f1', mt: 0.15, flexShrink: 0 }} />
              <Typography sx={{ fontSize: '0.775rem', color: '#374151', lineHeight: 1.45 }}>
                {b}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* CTA buttons */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.25 }}>
          <Button
            variant="contained"
            endIcon={<ArrowForwardIcon sx={{ fontSize: 17 }} />}
            onClick={onConvert}
            fullWidth
            sx={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: '#fff', fontWeight: 700, fontSize: '0.875rem',
              textTransform: 'none', py: 1.25, borderRadius: '8px',
              boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
              '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', boxShadow: '0 4px 14px rgba(99,102,241,0.5)' },
            }}
          >
            Yes, Convert & Populate Builder
          </Button>
          <Button
            variant="outlined"
            onClick={onDismiss}
            fullWidth
            sx={{
              color: '#6b7280', borderColor: '#d1d5db', fontSize: '0.8rem',
              textTransform: 'none', fontWeight: 600, py: 1.25, borderRadius: '8px',
              '&:hover': { borderColor: '#9ca3af', backgroundColor: 'rgba(0,0,0,0.02)' },
            }}
          >
            No, Keep Analysis Only
          </Button>
        </Box>
      </Box>
    </Paper>
  );
};

export default ConvertPrompt;

import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Chip from '@mui/material/Chip';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import KeyIcon from '@mui/icons-material/Key';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';

import MatchScoreGauge from './MatchScoreGauge';
import ScoreBreakdown from './ScoreBreakdown';
import GapAnalysis from './GapAnalysis';
import KeywordComparison from './KeywordComparison';
import StrengthsWeaknesses from './StrengthsWeaknesses';

import type { JDMatchResult } from '@/types/jdAnalyzer';

interface Props { result: JDMatchResult }

const PH: React.FC<{ icon: React.ReactNode; title: string; subtitle?: string }> = ({ icon, title, subtitle }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
    <Box sx={{ width: 32, height: 32, borderRadius: '7px', backgroundColor: '#f5f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#6366f1' }}>
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.85rem', sm: '0.9rem' }, color: '#1e1b4b', lineHeight: 1.2 }}>{title}</Typography>
      {subtitle && <Typography sx={{ fontSize: '0.72rem', color: '#6b7280' }}>{subtitle}</Typography>}
    </Box>
  </Box>
);

const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Paper elevation={0} sx={{ borderRadius: '14px', border: '1px solid #e5e7eb', p: { xs: 1.75, sm: 2.25 }, width: '100%' }}>
    {children}
  </Paper>
);

const JDResultsDashboard: React.FC<Props> = ({ result }) => {
  const jd = result.parsedJD;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.75, sm: 2 } }}>

      {/* JD meta banner */}
      {(jd.jobTitle || jd.company) && (
        <Box sx={{ p: 1.75, borderRadius: '10px', backgroundColor: '#1e1b4b', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
          <WorkIcon sx={{ fontSize: 20, color: '#a5b4fc', flexShrink: 0 }} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            {jd.jobTitle && <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff', lineHeight: 1.2 }}>{jd.jobTitle}</Typography>}
            {jd.company  && <Typography sx={{ fontSize: '0.75rem', color: '#a5b4fc' }}>{jd.company}</Typography>}
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {jd.seniorityLevel !== 'unknown' && (
              <Chip label={jd.seniorityLevel} size="small" sx={{ height: 22, fontSize: '0.68rem', fontWeight: 700, backgroundColor: 'rgba(165,180,252,0.2)', color: '#a5b4fc' }} />
            )}
            {jd.requiredExperience && (
              <Chip label={jd.requiredExperience} size="small" sx={{ height: 22, fontSize: '0.68rem', fontWeight: 700, backgroundColor: 'rgba(165,180,252,0.15)', color: '#c7d2fe' }} />
            )}
          </Box>
        </Box>
      )}

      {/* Row 1: Gauge + Score breakdown */}
      <Grid container spacing={{ xs: 1.75, sm: 2 }} alignItems="stretch">
        <Grid item xs={12} sm={5} md={4}>
          <Card>
            <MatchScoreGauge score={result.overallMatch} grade={result.grade} />
          </Card>
        </Grid>
        <Grid item xs={12} sm={7} md={8}>
          <Card>
            <PH icon={<AssessmentIcon sx={{ fontSize: 18 }} />} title="Score Breakdown" subtitle="Match across 5 dimensions" />
            <ScoreBreakdown result={result} />
          </Card>
        </Grid>
      </Grid>

      {/* Row 2: Gap analysis */}
      <Card>
        <PH icon={<TroubleshootIcon sx={{ fontSize: 18 }} />} title="Gap Analysis" subtitle="Skills, keywords, and technologies — what's matched vs missing" />
        <GapAnalysis gaps={result.gaps} />
      </Card>

      {/* Row 3: Keyword comparison */}
      <Card>
        <PH icon={<KeyIcon sx={{ fontSize: 18 }} />} title="Keyword Comparison" subtitle="JD keyword frequency vs resume presence" />
        <KeywordComparison
          items={result.keywordItems}
          matchedKeywords={result.matchedKeywords}
          missingKeywords={result.missingKeywords}
        />
      </Card>

      {/* Row 4: Strengths, Weaknesses, Suggestions */}
      <Card>
        <PH icon={<TipsAndUpdatesIcon sx={{ fontSize: 18 }} />} title="Insights & Recommendations" subtitle="Strengths, gaps, and tailoring tips" />
        <StrengthsWeaknesses result={result} />
      </Card>

    </Box>
  );
};

export default JDResultsDashboard;

import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';

import ATSScoreGauge from './ATSScoreGauge';
import ScoreParameterCard from './ScoreParameterCard';
import ImprovementsList from './ImprovementsList';
import KeywordAnalysisPanel from './KeywordAnalysisPanel';
import ParsedResumePanel from './ParsedResumePanel';
import WarningCards from './WarningCards';

import AssessmentIcon from '@mui/icons-material/Assessment';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import ManageSearchIcon from '@mui/icons-material/ManageSearch';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import type { ATSScoreResult, ParsedResume } from '@/types/parser';

interface Props {
  atsScore: ATSScoreResult;
  parsedResume: ParsedResume;
}

const PanelHeader: React.FC<{ icon: React.ReactNode; title: string; subtitle?: string }> = ({
  icon, title, subtitle,
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
    <Box sx={{
      width: 34, height: 34, borderRadius: '8px', backgroundColor: '#f5f3ff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0, color: '#6366f1',
    }}>
      {icon}
    </Box>
    <Box>
      <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.875rem', sm: '0.9375rem' }, color: '#1e1b4b', lineHeight: 1.2 }}>
        {title}
      </Typography>
      {subtitle && (
        <Typography sx={{ fontSize: '0.75rem', color: '#6b7280' }}>{subtitle}</Typography>
      )}
    </Box>
  </Box>
);

const Panel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Paper elevation={0} sx={{
    borderRadius: '14px',
    border: '1px solid #e5e7eb',
    p: { xs: 1.75, sm: 2.25 },
    width: '100%',
  }}>
    {children}
  </Paper>
);

const ATSResultsDashboard: React.FC<Props> = ({ atsScore, parsedResume }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.75, sm: 2.25 }, width: '100%' }}>

      {/* ── Row 1: Gauge + Warnings ── */}
      <Grid container spacing={{ xs: 1.75, sm: 2 }} alignItems="stretch">
        <Grid item xs={12} sm={5} md={4}>
          <Panel>
            <ATSScoreGauge score={atsScore.overallScore} grade={atsScore.grade} />
          </Panel>
        </Grid>
        <Grid item xs={12} sm={7} md={8}>
          <Panel>
            <PanelHeader
              icon={<WarningAmberIcon sx={{ fontSize: 20 }} />}
              title="Issues Overview"
              subtitle="Critical areas requiring attention"
            />
            <WarningCards
              missingSections={atsScore.missingSections}
              formattingIssues={atsScore.formattingIssues}
              weakAreas={atsScore.weakAreas}
            />
          </Panel>
        </Grid>
      </Grid>

      {/* ── Row 2: Score Breakdown ── */}
      <Panel>
        <PanelHeader
          icon={<AssessmentIcon sx={{ fontSize: 20 }} />}
          title="Score Breakdown"
          subtitle="Click any parameter to expand detailed suggestions"
        />
        <Grid container spacing={1.25}>
          {atsScore.parameters.map((param) => (
            <Grid item xs={12} sm={6} key={param.key}>
              <ScoreParameterCard param={param} />
            </Grid>
          ))}
        </Grid>
      </Panel>

      {/* ── Row 3: Improvements ── */}
      <Panel>
        <PanelHeader
          icon={<TipsAndUpdatesIcon sx={{ fontSize: 20 }} />}
          title="Improvement Suggestions"
          subtitle={`${atsScore.improvements.length} actionable recommendations — filter by priority`}
        />
        <ImprovementsList improvements={atsScore.improvements} />
      </Panel>

      {/* ── Row 4: Keywords ── */}
      <Panel>
        <PanelHeader
          icon={<ManageSearchIcon sx={{ fontSize: 20 }} />}
          title="Keyword Analysis"
          subtitle="Keyword density, missing terms, and action verbs"
        />
        <KeywordAnalysisPanel
          keywordDensity={atsScore.keywordDensity}
          missingKeywords={atsScore.missingKeywords}
          actionVerbsFound={atsScore.actionVerbsFound}
          actionVerbsMissing={atsScore.actionVerbsMissing}
        />
      </Panel>

      {/* ── Row 5: Extracted Data ── */}
      <Panel>
        <PanelHeader
          icon={<DocumentScannerIcon sx={{ fontSize: 20 }} />}
          title="Extracted Resume Data"
          subtitle="What the parser detected from your resume"
        />
        <ParsedResumePanel parsed={parsedResume} />
      </Panel>

    </Box>
  );
};

export default ATSResultsDashboard;

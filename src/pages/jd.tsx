import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Link from 'next/link';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import EditIcon from '@mui/icons-material/Edit';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';

import JDInputPanel from '@/components/jd/JDInputPanel';
import { useJDAnalyzer } from '@/hooks/useJDAnalyzer';

// Heavy results panel — lazy loaded
const JDResultsDashboard = dynamic(
  () => import('@/components/jd/JDResultsDashboard'),
  {
    ssr: false,
    loading: () => (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={44} sx={{ color: '#6366f1', mb: 1.5 }} />
          <Typography sx={{ fontSize: '0.85rem', color: '#6b7280', fontWeight: 600 }}>
            Loading results…
          </Typography>
        </Box>
      </Box>
    ),
  }
);

export default function JDAnalyzerPage() {
  const theme    = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  // Ensure body scrolls on this page (builder locks overflow:hidden)
  useEffect(() => {
    document.body.classList.add('page-parser');   // reuse parser scroll class
    document.body.classList.remove('page-builder');
    return () => { document.body.classList.remove('page-parser'); };
  }, []);

  const { analyze, status, jdText, result, error, reset, setJDText } = useJDAnalyzer();

  const isDone      = status === 'done';
  const isAnalyzing = status === 'analyzing';

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f3f4f6', display: 'flex', flexDirection: 'column' }}>

      {/* ── AppBar ──────────────────────────────────────────────────────────── */}
      <AppBar position="sticky" elevation={0}
        sx={{ backgroundColor: '#1e1b4b', borderBottom: '1px solid rgba(255,255,255,0.1)', zIndex: 1200 }}>
        <Toolbar sx={{ minHeight: '56px !important', px: { xs: 1.5, sm: 2.5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
            <AutoAwesomeIcon sx={{ color: '#a5b4fc', fontSize: 20, flexShrink: 0 }} />
            <Typography sx={{
              fontWeight: 700, fontSize: { xs: '0.85rem', sm: '1rem' },
              color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              ATS Resume Builder
            </Typography>
            <Chip label="JD Match" size="small" sx={{
              height: 20, fontSize: '0.6rem', fontWeight: 700, ml: 0.5, flexShrink: 0,
              backgroundColor: 'rgba(165,180,252,0.2)', color: '#a5b4fc',
              border: '1px solid rgba(165,180,252,0.35)',
            }} />
          </Box>

          {/* Nav links */}
          <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
            <Link href="/parser" passHref>
              <Button size="small" startIcon={<DocumentScannerIcon sx={{ fontSize: 14 }} />}
                sx={{
                  color: 'rgba(165,180,252,0.7)', fontSize: '0.72rem', textTransform: 'none',
                  fontWeight: 600, border: '1px solid rgba(99,102,241,0.4)', px: { xs: 0.75, sm: 1.25 },
                  '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc', color: '#a5b4fc' },
                }}>
                {isMobile ? 'ATS' : 'ATS Score'}
              </Button>
            </Link>
            <Link href="/" passHref>
              <Button size="small" startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                sx={{
                  color: '#a5b4fc', fontSize: '0.72rem', textTransform: 'none',
                  fontWeight: 600, border: '1px solid #4338ca', px: { xs: 0.75, sm: 1.25 },
                  '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc' },
                }}>
                {isMobile ? 'Build' : 'Builder'}
              </Button>
            </Link>
          </Box>
        </Toolbar>
      </AppBar>

      {/* ── Page body ───────────────────────────────────────────────────────── */}
      <Box sx={{
        flex: 1, width: '100%', maxWidth: 1100, mx: 'auto',
        px: { xs: 1.25, sm: 2, md: 3 }, py: { xs: 2, sm: 3 }, pb: { xs: 5, sm: 6 },
      }}>

        {/* Hero */}
        <Box sx={{ textAlign: 'center', mb: { xs: 2, sm: 3 } }}>
          <Box sx={{
            display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.5,
            borderRadius: '100px', backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', mb: 1.5,
          }}>
            <CompareArrowsIcon sx={{ fontSize: 15, color: '#6366f1' }} />
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#6366f1' }}>
              Resume × Job Description Analyzer
            </Typography>
          </Box>
          <Typography sx={{
            fontWeight: 800, fontSize: { xs: '1.3rem', sm: '1.75rem' },
            color: '#1e1b4b', lineHeight: 1.2, mb: 0.75,
          }}>
            How Well Does Your Resume Match?
          </Typography>
          <Typography sx={{
            fontSize: { xs: '0.82rem', sm: '0.92rem' }, color: '#6b7280',
            maxWidth: 520, mx: 'auto', lineHeight: 1.6,
          }}>
            Paste a job description and upload your resume. Get an instant match score,
            gap analysis, keyword comparison, and tailored improvement suggestions.
          </Typography>
        </Box>

        {/* ── Split layout: input left, results right (desktop) ────────────── */}
        {isDone && result ? (
          <Box sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '380px 1fr' },
            gap: { xs: 2, lg: 2.5 },
            alignItems: 'start',
          }}>
            {/* Left: input panel (sticky on desktop) */}
            <Box sx={{ position: { lg: 'sticky' }, top: { lg: 76 } }}>
              <Box sx={{
                backgroundColor: '#fff', borderRadius: '14px',
                border: '1px solid #e5e7eb', p: { xs: 2, sm: 2.25 },
                boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
              }}>
                <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#1e1b4b', mb: 2 }}>
                  Analysis Input
                </Typography>
                <JDInputPanel
                  jdText={jdText}
                  onJDChange={setJDText}
                  onAnalyze={analyze}
                  status={status}
                  error={error}
                  onReset={reset}
                />
              </Box>
            </Box>

            {/* Right: results */}
            <Box>
              <JDResultsDashboard result={result} />
            </Box>
          </Box>
        ) : (
          /* Single column when no results yet */
          <Box sx={{ maxWidth: 760, mx: 'auto' }}>
            <Box sx={{
              backgroundColor: '#fff', borderRadius: '14px',
              border: '1px solid #e5e7eb', p: { xs: 2, sm: 2.5 },
              boxShadow: '0 1px 4px rgba(0,0,0,0.06)', mb: 2.5,
            }}>
              <JDInputPanel
                jdText={jdText}
                onJDChange={setJDText}
                onAnalyze={analyze}
                status={status}
                error={error}
                onReset={reset}
              />
            </Box>

            {/* Analyzing spinner */}
            {isAnalyzing && (
              <Box sx={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 1.5, py: 5,
              }}>
                <CircularProgress size={48} sx={{ color: '#6366f1' }} />
                <Typography sx={{ fontWeight: 700, color: '#1e1b4b', fontSize: '0.95rem' }}>
                  Analyzing match…
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', color: '#6b7280' }}>
                  Comparing skills, keywords, and responsibilities
                </Typography>
              </Box>
            )}

            {/* Idle feature cards */}
            {status === 'idle' && (
              <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' },
                gap: 1.25,
              }}>
                {[
                  { emoji: '🎯', title: 'Match Score',    desc: 'Overall % match across 5 weighted dimensions' },
                  { emoji: '🔍', title: 'Gap Analysis',   desc: 'Skills, keywords, and tech stack gaps' },
                  { emoji: '🔑', title: 'Keyword Map',    desc: 'Every JD keyword checked against your resume' },
                  { emoji: '💡', title: 'Action Items',   desc: 'Prioritized suggestions to increase match rate' },
                ].map(card => (
                  <Box key={card.title} sx={{
                    p: { xs: 1.75, sm: 2 }, borderRadius: '12px',
                    backgroundColor: '#fff', border: '1px solid #e5e7eb', textAlign: 'center',
                  }}>
                    <Typography sx={{ fontSize: '1.5rem', mb: 0.5 }}>{card.emoji}</Typography>
                    <Typography sx={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e1b4b', mb: 0.25 }}>
                      {card.title}
                    </Typography>
                    <Typography sx={{ fontSize: '0.73rem', color: '#6b7280', lineHeight: 1.45 }}>
                      {card.desc}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}

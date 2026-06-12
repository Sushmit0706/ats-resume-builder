// import React, { useEffect, useRef } from 'react';
// import dynamic from 'next/dynamic';
// import Box from '@mui/material/Box';
// import AppBar from '@mui/material/AppBar';
// import Toolbar from '@mui/material/Toolbar';
// import Typography from '@mui/material/Typography';
// import Button from '@mui/material/Button';
// import Chip from '@mui/material/Chip';
// import CircularProgress from '@mui/material/CircularProgress';
// import useMediaQuery from '@mui/material/useMediaQuery';
// import { useTheme } from '@mui/material/styles';
// import Link from 'next/link';
// import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
// import EditIcon from '@mui/icons-material/Edit';
// import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';

// import UploadZone from '@/components/parser/UploadZone';
// import ConvertPrompt from '@/components/conversion/ConvertPrompt';
// import { useATSParser } from '@/hooks/useATSParser';
// import { useConversion } from '@/hooks/useConversion';

// const ATSResultsDashboard = dynamic(
//   () => import('@/components/parser/ATSResultsDashboard'),
//   { ssr: false }
// );

// const ConversionReview = dynamic(
//   () => import('@/components/conversion/ConversionReview'),
//   {
//     ssr: false,
//     loading: () => (
//       <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
//         <Box sx={{ textAlign: 'center' }}>
//           <CircularProgress size={48} sx={{ color: '#6366f1', mb: 2 }} />
//           <Typography sx={{ fontWeight: 700, color: '#1e1b4b', fontSize: '0.95rem' }}>
//             Loading review editor…
//           </Typography>
//         </Box>
//       </Box>
//     ),
//   }
// );

// const ParserPage: React.FC = () => {
//   const theme    = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

//   useEffect(() => {
//     document.body.classList.add('page-parser');
//     document.body.classList.remove('page-builder');
//     return () => { document.body.classList.remove('page-parser'); };
//   }, []);

//   const parser     = useATSParser();
//   const conversion = useConversion();

//   const isDone       = parser.status === 'done';
//   const isProcessing = ['uploading', 'parsing', 'scoring'].includes(parser.status);

//   // When analysis finishes, auto-show the convert prompt
//   // Use a ref to avoid re-running on every render
//   const promptShown = useRef(false);
//   useEffect(() => {
//     if (isDone && !promptShown.current) {
//       promptShown.current = true;
//       conversion.setStep('prompt');
//     }
//   }, [isDone]); // eslint-disable-line react-hooks/exhaustive-deps

//   const handleReset = () => {
//     promptShown.current = false;
//     parser.reset();
//     conversion.dismissConversion();
//   };

//   const handleConvert = () => {
//     if (parser.parsedResume) {
//       conversion.startConversion(parser.parsedResume);
//     }
//   };

//   // ── Full-screen conversion review ─────────────────────────────────────────
//   if (conversion.step === 'review' && conversion.result) {
//     return (
//       <ConversionReview
//         result={conversion.result}
//         onApply={(editedData) => conversion.applyToBuilder(editedData)}
//         onBack={() => conversion.setStep('prompt')}
//       />
//     );
//   }

//   // ── Converting spinner ─────────────────────────────────────────────────────
//   if (conversion.step === 'converting') {
//     return (
//       <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6' }}>
//         <Box sx={{ textAlign: 'center' }}>
//           <CircularProgress size={52} sx={{ color: '#6366f1', mb: 2 }} />
//           <Typography sx={{ fontWeight: 700, color: '#1e1b4b', fontSize: '1rem', mb: 0.5 }}>
//             Converting resume…
//           </Typography>
//           <Typography sx={{ fontSize: '0.8rem', color: '#6b7280' }}>
//             Mapping fields and applying ATS optimisations
//           </Typography>
//         </Box>
//       </Box>
//     );
//   }

//   // ── Normal parser page ─────────────────────────────────────────────────────
//   return (
//     <Box sx={{ minHeight: '100vh', backgroundColor: '#f3f4f6', display: 'flex', flexDirection: 'column' }}>

//       <AppBar position="sticky" elevation={0}
//         sx={{ backgroundColor: '#1e1b4b', borderBottom: '1px solid rgba(255,255,255,0.1)', zIndex: 1200 }}>
//         <Toolbar sx={{ minHeight: '56px !important', px: { xs: 1.5, sm: 2.5 } }}>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
//             <AutoAwesomeIcon sx={{ color: '#a5b4fc', fontSize: 20, flexShrink: 0 }} />
//             <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.85rem', sm: '1rem' }, color: '#fff', whiteSpace: 'nowrap' }}>
//               ATS Resume Builder
//             </Typography>
//             <Chip label="Parser" size="small" sx={{
//               height: 20, fontSize: '0.6rem', fontWeight: 700, ml: 0.5, flexShrink: 0,
//               backgroundColor: 'rgba(165,180,252,0.2)', color: '#a5b4fc',
//               border: '1px solid rgba(165,180,252,0.35)',
//             }} />
//           </Box>
//           <Link href="/" passHref>
//             <Button size="small" startIcon={<EditIcon sx={{ fontSize: 15 }} />}
//               sx={{
//                 color: '#a5b4fc', fontSize: '0.75rem', textTransform: 'none', fontWeight: 600,
//                 border: '1px solid #4338ca', px: { xs: 1, sm: 1.5 }, flexShrink: 0,
//                 '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc' },
//               }}>
//               {isMobile ? 'Builder' : 'Resume Builder'}
//             </Button>
//           </Link>
//         </Toolbar>
//       </AppBar>

//       <Box sx={{
//         flex: 1, width: '100%', maxWidth: 980, mx: 'auto',
//         px: { xs: 1.25, sm: 2, md: 3 }, py: { xs: 2, sm: 3 }, pb: { xs: 5, sm: 6 },
//       }}>
//         {/* Hero */}
//         <Box sx={{ textAlign: 'center', mb: { xs: 2, sm: 3 } }}>
//           <Box sx={{
//             display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.5,
//             borderRadius: '100px', backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', mb: 1.5,
//           }}>
//             <DocumentScannerIcon sx={{ fontSize: 16, color: '#6366f1' }} />
//             <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#6366f1' }}>
//               ATS Compatibility Analyzer
//             </Typography>
//           </Box>
//           <Typography sx={{
//             fontWeight: 800, fontSize: { xs: '1.35rem', sm: '1.85rem' },
//             color: '#1e1b4b', lineHeight: 1.2, mb: 0.75,
//           }}>
//             How ATS-Ready Is Your Resume?
//           </Typography>
//           <Typography sx={{ fontSize: { xs: '0.85rem', sm: '0.95rem' }, color: '#6b7280', maxWidth: 520, mx: 'auto', lineHeight: 1.6 }}>
//             Upload your PDF or DOCX. Get an instant score across 10 parameters — then convert to an ATS-optimised resume in one click.
//           </Typography>
//         </Box>

//         {/* Upload card */}
//         <Box sx={{
//           backgroundColor: '#fff', borderRadius: '14px', border: '1px solid #e5e7eb',
//           p: { xs: 2, sm: 2.5 }, mb: 2.5, boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
//         }}>
//           <UploadZone
//             onFile={parser.analyzeResume}
//             status={parser.status}
//             progress={parser.progress}
//             fileName={parser.fileName}
//             fileSize={parser.fileSize}
//             error={parser.error}
//             onReset={handleReset}
//           />
//         </Box>

//         {/* Convert prompt */}
//         {isDone && conversion.step === 'prompt' && parser.atsScore && (
//           <Box sx={{ mb: 2.5 }}>
//             <ConvertPrompt
//               atsScore={parser.atsScore}
//               onConvert={handleConvert}
//               onDismiss={() => conversion.setStep('idle')}
//             />
//           </Box>
//         )}

//         {/* ATS Results */}
//         {isDone && parser.atsScore && parser.parsedResume && (
//           <ATSResultsDashboard
//             atsScore={parser.atsScore}
//             parsedResume={parser.parsedResume}
//           />
//         )}

//         {/* Idle feature cards */}
//         {parser.status === 'idle' && (
//           <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 1.5 }}>
//             {[
//               { emoji: '🖼️', title: 'Image PDF? No problem', desc: 'OCR runs automatically — even exports from our own builder work.' },
//               { emoji: '🤖', title: '10 ATS Parameters', desc: 'Contact, skills, keywords, action verbs, readability — all scored.' },
//               { emoji: '⚡', title: 'One-Click Conversion', desc: 'Auto-populate the Resume Builder with ATS-friendly formatting.' },
//             ].map((card) => (
//               <Box key={card.title} sx={{
//                 p: { xs: 1.75, sm: 2 }, borderRadius: '12px',
//                 backgroundColor: '#fff', border: '1px solid #e5e7eb', textAlign: 'center',
//               }}>
//                 <Typography sx={{ fontSize: '1.65rem', mb: 0.5 }}>{card.emoji}</Typography>
//                 <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#1e1b4b', mb: 0.25 }}>
//                   {card.title}
//                 </Typography>
//                 <Typography sx={{ fontSize: '0.775rem', color: '#6b7280', lineHeight: 1.5 }}>
//                   {card.desc}
//                 </Typography>
//               </Box>
//             ))}
//           </Box>
//         )}
//       </Box>
//     </Box>
//   );
// };

// export default ParserPage;
import React, { useEffect, useRef } from 'react';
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

import UploadZone from '@/components/parser/UploadZone';
import ConvertPrompt from '@/components/conversion/ConvertPrompt';
import { useATSParser } from '@/hooks/useATSParser';
import { useConversion } from '@/hooks/useConversion';

const ATSResultsDashboard = dynamic(
  () => import('@/components/parser/ATSResultsDashboard'),
  { ssr: false }
);

const ConversionReview = dynamic(
  () => import('@/components/conversion/ConversionReview'),
  {
    ssr: false,
    loading: () => (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', backgroundColor: '#f3f4f6' }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={48} sx={{ color: '#6366f1', mb: 2 }} />
          <Typography sx={{ fontWeight: 700, color: '#1e1b4b', fontSize: '0.95rem' }}>
            Loading review editor…
          </Typography>
        </Box>
      </Box>
    ),
  }
);

const ParserPage: React.FC = () => {
  const theme    = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  useEffect(() => {
    document.body.classList.add('page-parser');
    document.body.classList.remove('page-builder');
    return () => { document.body.classList.remove('page-parser'); };
  }, []);

  const parser     = useATSParser();
  const conversion = useConversion();

  const isDone       = parser.status === 'done';
  const isProcessing = ['uploading', 'parsing', 'scoring'].includes(parser.status);

  // When analysis finishes, auto-show the convert prompt
  // Use a ref to avoid re-running on every render
  const promptShown = useRef(false);
  useEffect(() => {
    if (isDone && !promptShown.current) {
      promptShown.current = true;
      conversion.setStep('prompt');
    }
  }, [isDone]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleReset = () => {
    promptShown.current = false;
    parser.reset();
    conversion.dismissConversion();
  };

  const handleConvert = () => {
    if (parser.parsedResume) {
      conversion.startConversion(parser.parsedResume);
    }
  };

  // ── Full-screen conversion review ─────────────────────────────────────────
  if (conversion.step === 'review' && conversion.result) {
    return (
      <ConversionReview
        result={conversion.result}
        onApply={(editedData) => conversion.applyToBuilder(editedData)}
        onBack={() => conversion.setStep('prompt')}
      />
    );
  }

  // ── Converting spinner ─────────────────────────────────────────────────────
  if (conversion.step === 'converting') {
    return (
      <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f3f4f6' }}>
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={52} sx={{ color: '#6366f1', mb: 2 }} />
          <Typography sx={{ fontWeight: 700, color: '#1e1b4b', fontSize: '1rem', mb: 0.5 }}>
            Converting resume…
          </Typography>
          <Typography sx={{ fontSize: '0.8rem', color: '#6b7280' }}>
            Mapping fields and applying ATS optimisations
          </Typography>
        </Box>
      </Box>
    );
  }

  // ── Normal parser page ─────────────────────────────────────────────────────
  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f3f4f6', display: 'flex', flexDirection: 'column' }}>

      <AppBar position="sticky" elevation={0}
        sx={{ backgroundColor: '#1e1b4b', borderBottom: '1px solid rgba(255,255,255,0.1)', zIndex: 1200 }}>
        <Toolbar sx={{ minHeight: '56px !important', px: { xs: 1.5, sm: 2.5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, minWidth: 0 }}>
            <AutoAwesomeIcon sx={{ color: '#a5b4fc', fontSize: 20, flexShrink: 0 }} />
            <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.85rem', sm: '1rem' }, color: '#fff', whiteSpace: 'nowrap' }}>
              ATS Resume Builder
            </Typography>
            <Chip label="Parser" size="small" sx={{
              height: 20, fontSize: '0.6rem', fontWeight: 700, ml: 0.5, flexShrink: 0,
              backgroundColor: 'rgba(165,180,252,0.2)', color: '#a5b4fc',
              border: '1px solid rgba(165,180,252,0.35)',
            }} />
          </Box>
          <Link href="/jd" passHref>
            <Button size="small" startIcon={<CompareArrowsIcon sx={{ fontSize: 14 }} />}
              sx={{
                color: 'rgba(165,180,252,0.7)', fontSize: '0.72rem', textTransform: 'none',
                fontWeight: 600, border: '1px solid rgba(99,102,241,0.4)',
                px: { xs: 0.75, sm: 1.25 }, mr: 0.75,
                '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc', color: '#a5b4fc' },
              }}>
              {isMobile ? 'JD' : 'JD Match'}
            </Button>
          </Link>
          <Link href="/" passHref>
            <Button size="small" startIcon={<EditIcon sx={{ fontSize: 15 }} />}
              sx={{
                color: '#a5b4fc', fontSize: '0.75rem', textTransform: 'none', fontWeight: 600,
                border: '1px solid #4338ca', px: { xs: 1, sm: 1.5 }, flexShrink: 0,
                '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc' },
              }}>
              {isMobile ? 'Builder' : 'Resume Builder'}
            </Button>
          </Link>
        </Toolbar>
      </AppBar>

      <Box sx={{
        flex: 1, width: '100%', maxWidth: 980, mx: 'auto',
        px: { xs: 1.25, sm: 2, md: 3 }, py: { xs: 2, sm: 3 }, pb: { xs: 5, sm: 6 },
      }}>
        {/* Hero */}
        <Box sx={{ textAlign: 'center', mb: { xs: 2, sm: 3 } }}>
          <Box sx={{
            display: 'inline-flex', alignItems: 'center', gap: 1, px: 2, py: 0.5,
            borderRadius: '100px', backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', mb: 1.5,
          }}>
            <DocumentScannerIcon sx={{ fontSize: 16, color: '#6366f1' }} />
            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#6366f1' }}>
              ATS Compatibility Analyzer
            </Typography>
          </Box>
          <Typography sx={{
            fontWeight: 800, fontSize: { xs: '1.35rem', sm: '1.85rem' },
            color: '#1e1b4b', lineHeight: 1.2, mb: 0.75,
          }}>
            How ATS-Ready Is Your Resume?
          </Typography>
          <Typography sx={{ fontSize: { xs: '0.85rem', sm: '0.95rem' }, color: '#6b7280', maxWidth: 520, mx: 'auto', lineHeight: 1.6 }}>
            Upload your PDF or DOCX. Get an instant score across 10 parameters — then convert to an ATS-optimised resume in one click.
          </Typography>
        </Box>

        {/* Upload card */}
        <Box sx={{
          backgroundColor: '#fff', borderRadius: '14px', border: '1px solid #e5e7eb',
          p: { xs: 2, sm: 2.5 }, mb: 2.5, boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        }}>
          <UploadZone
            onFile={parser.analyzeResume}
            status={parser.status}
            progress={parser.progress}
            fileName={parser.fileName}
            fileSize={parser.fileSize}
            error={parser.error}
            onReset={handleReset}
          />
        </Box>

        {/* Convert prompt */}
        {isDone && conversion.step === 'prompt' && parser.atsScore && (
          <Box sx={{ mb: 2.5 }}>
            <ConvertPrompt
              atsScore={parser.atsScore}
              onConvert={handleConvert}
              onDismiss={() => conversion.setStep('idle')}
            />
          </Box>
        )}

        {/* ATS Results */}
        {isDone && parser.atsScore && parser.parsedResume && (
          <ATSResultsDashboard
            atsScore={parser.atsScore}
            parsedResume={parser.parsedResume}
          />
        )}

        {/* Idle feature cards */}
        {parser.status === 'idle' && (
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 1.5 }}>
            {[
              { emoji: '🖼️', title: 'Image PDF? No problem', desc: 'OCR runs automatically — even exports from our own builder work.' },
              { emoji: '🤖', title: '10 ATS Parameters', desc: 'Contact, skills, keywords, action verbs, readability — all scored.' },
              { emoji: '⚡', title: 'One-Click Conversion', desc: 'Auto-populate the Resume Builder with ATS-friendly formatting.' },
            ].map((card) => (
              <Box key={card.title} sx={{
                p: { xs: 1.75, sm: 2 }, borderRadius: '12px',
                backgroundColor: '#fff', border: '1px solid #e5e7eb', textAlign: 'center',
              }}>
                <Typography sx={{ fontSize: '1.65rem', mb: 0.5 }}>{card.emoji}</Typography>
                <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#1e1b4b', mb: 0.25 }}>
                  {card.title}
                </Typography>
                <Typography sx={{ fontSize: '0.775rem', color: '#6b7280', lineHeight: 1.5 }}>
                  {card.desc}
                </Typography>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ParserPage;

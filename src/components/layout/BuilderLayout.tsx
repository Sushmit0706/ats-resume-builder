// import React, { useState } from 'react';
// import Box from '@mui/material/Box';
// import AppBar from '@mui/material/AppBar';
// import Toolbar from '@mui/material/Toolbar';
// import Typography from '@mui/material/Typography';
// import Button from '@mui/material/Button';
// import ButtonGroup from '@mui/material/ButtonGroup';
// import Tabs from '@mui/material/Tabs';
// import Tab from '@mui/material/Tab';
// import Tooltip from '@mui/material/Tooltip';
// import IconButton from '@mui/material/IconButton';
// import CircularProgress from '@mui/material/CircularProgress';
// import Divider from '@mui/material/Divider';
// import DownloadIcon from '@mui/icons-material/Download';
// import ArticleIcon from '@mui/icons-material/Article';
// import PreviewIcon from '@mui/icons-material/Preview';
// import EditIcon from '@mui/icons-material/Edit';
// import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
// import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
// import useMediaQuery from '@mui/material/useMediaQuery';
// import { useTheme } from '@mui/material/styles';
// import Link from 'next/link';
// import ResumeForm from '@/components/resume/ResumeForm';
// import ResumePreview from '@/components/resume/ResumePreview';
// import { useResumeStore } from '@/store/resumeStore';
// import { usePDFExport } from '@/hooks/usePDFExport';
// import { useDOCXExport } from '@/hooks/useDOCXExport';

// const BuilderLayout: React.FC = () => {
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('md'));
//   const [mobileTab, setMobileTab] = useState(0);
//   const [pdfLoading, setPdfLoading] = useState(false);
//   const [docxLoading, setDocxLoading] = useState(false);

//   const store = useResumeStore();
//   const { exportPDF } = usePDFExport();
//   const { exportDOCX } = useDOCXExport();

//   const handlePDFExport = async () => {
//     setPdfLoading(true);
//     await exportPDF('resume-preview-content', `${store.personalInfo.fullName || 'resume'}.pdf`);
//     setPdfLoading(false);
//   };

//   const handleDOCXExport = async () => {
//      console.log("DOCX clicked");
//     setDocxLoading(true);
//     await exportDOCX(store, `${store.personalInfo.fullName || 'resume'}.docx`);
//     setDocxLoading(false);
//   };

//   return (
//     <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#f3f4f6' }}>
//       {/* Top AppBar */}
//       <AppBar
//         position="sticky"
//         elevation={0}
//         sx={{
//           backgroundColor: '#1e1b4b',
//           borderBottom: '1px solid rgba(255,255,255,0.1)',
//           zIndex: 1200,
//         }}
//       >
//         <Toolbar sx={{ minHeight: '56px !important', px: { xs: 1.5, sm: 2.5 } }}>
//           <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
//             <AutoAwesomeIcon sx={{ color: '#a5b4fc', fontSize: 22 }} />
//             <Typography
//               sx={{
//                 fontWeight: 700,
//                 fontSize: { xs: '0.9rem', sm: '1rem' },
//                 color: '#fff',
//                 letterSpacing: '0.02em',
//               }}
//             >
//               ATS Resume Builder
//             </Typography>
//           </Box>

//           {isMobile && (
//             <Tabs
//               value={mobileTab}
//               onChange={(_, v) => setMobileTab(v)}
//               sx={{
//                 '& .MuiTab-root': { color: 'rgba(255,255,255,0.6)', minHeight: 56, fontSize: '0.75rem', textTransform: 'none' },
//                 '& .Mui-selected': { color: '#a5b4fc !important' },
//                 '& .MuiTabs-indicator': { backgroundColor: '#a5b4fc' },
//               }}
//             >
//               <Tab icon={<EditIcon sx={{ fontSize: 18 }} />} label="Edit" iconPosition="start" />
//               <Tab icon={<PreviewIcon sx={{ fontSize: 18 }} />} label="Preview" iconPosition="start" />
//             </Tabs>
//           )}

//           <Box sx={{ display: 'flex', gap: 1, ml: 2, alignItems: 'center' }}>
//             <Link href="/parser" passHref>
//               <Button
//                 size="small"
//                 startIcon={<DocumentScannerIcon sx={{ fontSize: 15 }} />}
//                 sx={{
//                   color: '#a5b4fc',
//                   fontSize: '0.75rem',
//                   textTransform: 'none',
//                   fontWeight: 600,
//                   border: '1px solid #4338ca',
//                   px: { xs: 1, sm: 1.5 },
//                   '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc' },
//                 }}
//               >
//                 {!isMobile && 'ATS Score'}
//               </Button>
//             </Link>
//             <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.15)', mx: 0.25 }} />
//             <Tooltip title="Export as PDF">
//               <Button
//                 size="small"
//                 variant="outlined"
//                 startIcon={pdfLoading ? <CircularProgress size={14} color="inherit" /> : <DownloadIcon sx={{ fontSize: 16 }} />}
//                 onClick={handlePDFExport}
//                 disabled={pdfLoading}
//                 sx={{
//                   color: '#a5b4fc',
//                   borderColor: '#4338ca',
//                   fontSize: '0.75rem',
//                   textTransform: 'none',
//                   fontWeight: 600,
//                   px: { xs: 1, sm: 1.5 },
//                   '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc' },
//                 }}
//               >
//                 {!isMobile && 'PDF'}
//               </Button>
//             </Tooltip>
//             <Tooltip title="Export as DOCX">
//               <Button
//                 size="small"
//                 variant="contained"
//                 startIcon={docxLoading ? <CircularProgress size={14} color="inherit" /> : <ArticleIcon sx={{ fontSize: 16 }} />}
//                 onClick={handleDOCXExport}
//                 disabled={docxLoading}
//                 sx={{
//                   backgroundColor: '#6366f1',
//                   fontSize: '0.75rem',
//                   textTransform: 'none',
//                   fontWeight: 600,
//                   px: { xs: 1, sm: 1.5 },
//                   '&:hover': { backgroundColor: '#4f46e5' },
//                   boxShadow: 'none',
//                 }}
//               >
//                 {!isMobile && 'DOCX'}
//               </Button>
//             </Tooltip>
//           </Box>
//         </Toolbar>
//       </AppBar>

//       {/* Main Content */}
//       <Box
//         sx={{
//           flex: 1,
//           display: 'flex',
//           overflow: 'hidden',
//         }}
//       >
//         {/* Desktop: Split view */}
//         {!isMobile && (
//           <>
//             {/* Left Panel - Form */}
//             <Box
//               sx={{
//                 width: { md: '45%', lg: '42%', xl: '38%' },
//                 flexShrink: 0,
//                 overflowY: 'auto',
//                 p: 2,
//                 backgroundColor: '#f3f4f6',
//                 borderRight: '1px solid #e5e7eb',
//                 '&::-webkit-scrollbar': { width: '4px' },
//                 '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
//                 '&::-webkit-scrollbar-thumb': { backgroundColor: '#d1d5db', borderRadius: '2px' },
//               }}
//             >
//               <ResumeForm />
//             </Box>

//             {/* Right Panel - Preview */}
//             <Box
//               sx={{
//                 flex: 1,
//                 overflowY: 'auto',
//                 backgroundColor: '#6b7280',
//                 display: 'flex',
//                 flexDirection: 'column',
//                 alignItems: 'center',
//                 py: 3,
//                 px: 2,
//                 '&::-webkit-scrollbar': { width: '6px' },
//                 '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
//                 '&::-webkit-scrollbar-thumb': { backgroundColor: '#9ca3af', borderRadius: '3px' },
//               }}
//             >
//               <Box
//                 sx={{
//                   backgroundColor: '#fff',
//                   boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
//                   transformOrigin: 'top center',
//                   transform: {
//                     md: 'scale(0.7)',
//                     lg: 'scale(0.78)',
//                     xl: 'scale(0.88)',
//                   },
//                   marginBottom: {
//                     md: '-85mm',
//                     lg: '-65mm',
//                     xl: '-35mm',
//                   },
//                 }}
//               >
//                 <ResumePreview />
//               </Box>
//             </Box>
//           </>
//         )}

//         {/* Mobile: Tab view */}
//         {isMobile && (
//           <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
//             {mobileTab === 0 && (
//               <Box
//                 sx={{
//                   flex: 1,
//                   overflowY: 'auto',
//                   p: 1.5,
//                   backgroundColor: '#f3f4f6',
//                   '&::-webkit-scrollbar': { width: '4px' },
//                   '&::-webkit-scrollbar-thumb': { backgroundColor: '#d1d5db' },
//                 }}
//               >
//                 <ResumeForm />
//               </Box>
//             )}
//             {mobileTab === 1 && (
//               <Box
//                 sx={{
//                   flex: 1,
//                   overflowY: 'auto',
//                   backgroundColor: '#6b7280',
//                   display: 'flex',
//                   justifyContent: 'center',
//                   p: 2,
//                 }}
//               >
//                 <Box
//                   sx={{
//                     backgroundColor: '#fff',
//                     boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
//                     transform: 'scale(0.45)',
//                     transformOrigin: 'top center',
//                     marginBottom: '-145mm',
//                   }}
//                 >
//                   <ResumePreview />
//                 </Box>
//               </Box>
//             )}
//           </Box>
//         )}
//       </Box>
//     </Box>
//   );
// };

// export default BuilderLayout;
import React, { useState } from 'react';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import ButtonGroup from '@mui/material/ButtonGroup';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import DownloadIcon from '@mui/icons-material/Download';
import ArticleIcon from '@mui/icons-material/Article';
import PreviewIcon from '@mui/icons-material/Preview';
import EditIcon from '@mui/icons-material/Edit';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Link from 'next/link';
import ResumeForm from '@/components/resume/ResumeForm';
import ResumePreview from '@/components/resume/ResumePreview';
import { useResumeStore } from '@/store/resumeStore';
import { usePDFExport } from '@/hooks/usePDFExport';
import { useDOCXExport } from '@/hooks/useDOCXExport';

const BuilderLayout: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileTab, setMobileTab] = useState(0);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [docxLoading, setDocxLoading] = useState(false);

  const store = useResumeStore();
  const { exportPDF } = usePDFExport();
  const { exportDOCX } = useDOCXExport();

  const handlePDFExport = async () => {
    setPdfLoading(true);
    await exportPDF('resume-preview-content', `${store.personalInfo.fullName || 'resume'}.pdf`);
    setPdfLoading(false);
  };

  const handleDOCXExport = async () => {
    setDocxLoading(true);
    await exportDOCX(store, `${store.personalInfo.fullName || 'resume'}.docx`);
    setDocxLoading(false);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100vh', backgroundColor: '#f3f4f6' }}>
      {/* Top AppBar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backgroundColor: '#1e1b4b',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          zIndex: 1200,
        }}
      >
        <Toolbar sx={{ minHeight: '56px !important', px: { xs: 1.5, sm: 2.5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
            <AutoAwesomeIcon sx={{ color: '#a5b4fc', fontSize: 22 }} />
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: { xs: '0.9rem', sm: '1rem' },
                color: '#fff',
                letterSpacing: '0.02em',
              }}
            >
              ATS Resume Builder
            </Typography>
          </Box>

          {isMobile && (
            <Tabs
              value={mobileTab}
              onChange={(_, v) => setMobileTab(v)}
              sx={{
                '& .MuiTab-root': { color: 'rgba(255,255,255,0.6)', minHeight: 56, fontSize: '0.75rem', textTransform: 'none' },
                '& .Mui-selected': { color: '#a5b4fc !important' },
                '& .MuiTabs-indicator': { backgroundColor: '#a5b4fc' },
              }}
            >
              <Tab icon={<EditIcon sx={{ fontSize: 18 }} />} label="Edit" iconPosition="start" />
              <Tab icon={<PreviewIcon sx={{ fontSize: 18 }} />} label="Preview" iconPosition="start" />
            </Tabs>
          )}

          <Box sx={{ display: 'flex', gap: 1, ml: 2, alignItems: 'center' }}>
            <Link href="/parser" passHref>
              <Button
                size="small"
                startIcon={<DocumentScannerIcon sx={{ fontSize: 15 }} />}
                sx={{
                  color: '#a5b4fc',
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  fontWeight: 600,
                  border: '1px solid #4338ca',
                  px: { xs: 1, sm: 1.5 },
                  '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc' },
                }}
              >
                {!isMobile && 'ATS Score'}
              </Button>
            </Link>
            <Link href="/jd" passHref>
              <Button
                size="small"
                startIcon={<CompareArrowsIcon sx={{ fontSize: 15 }} />}
                sx={{
                  color: '#a5b4fc',
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  fontWeight: 600,
                  border: '1px solid #4338ca',
                  px: { xs: 1, sm: 1.5 },
                  '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc' },
                }}
              >
                {!isMobile && 'JD Match'}
              </Button>
            </Link>
            <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(255,255,255,0.15)', mx: 0.25 }} />
            <Tooltip title="Export as PDF">
              <Button
                size="small"
                variant="outlined"
                startIcon={pdfLoading ? <CircularProgress size={14} color="inherit" /> : <DownloadIcon sx={{ fontSize: 16 }} />}
                onClick={handlePDFExport}
                disabled={pdfLoading}
                sx={{
                  color: '#a5b4fc',
                  borderColor: '#4338ca',
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: { xs: 1, sm: 1.5 },
                  '&:hover': { backgroundColor: 'rgba(165,180,252,0.1)', borderColor: '#a5b4fc' },
                }}
              >
                {!isMobile && 'PDF'}
              </Button>
            </Tooltip>
            <Tooltip title="Export as DOCX">
              <Button
                size="small"
                variant="contained"
                startIcon={docxLoading ? <CircularProgress size={14} color="inherit" /> : <ArticleIcon sx={{ fontSize: 16 }} />}
                onClick={handleDOCXExport}
                disabled={docxLoading}
                sx={{
                  backgroundColor: '#6366f1',
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: { xs: 1, sm: 1.5 },
                  '&:hover': { backgroundColor: '#4f46e5' },
                  boxShadow: 'none',
                }}
              >
                {!isMobile && 'DOCX'}
              </Button>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          overflow: 'hidden',
        }}
      >
        {/* Desktop: Split view */}
        {!isMobile && (
          <>
            {/* Left Panel - Form */}
            <Box
              sx={{
                width: { md: '45%', lg: '42%', xl: '38%' },
                flexShrink: 0,
                overflowY: 'auto',
                p: 2,
                backgroundColor: '#f3f4f6',
                borderRight: '1px solid #e5e7eb',
                '&::-webkit-scrollbar': { width: '4px' },
                '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
                '&::-webkit-scrollbar-thumb': { backgroundColor: '#d1d5db', borderRadius: '2px' },
              }}
            >
              <ResumeForm />
            </Box>

            {/* Right Panel - Preview */}
            <Box
              sx={{
                flex: 1,
                overflowY: 'auto',
                backgroundColor: '#6b7280',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                py: 3,
                px: 2,
                '&::-webkit-scrollbar': { width: '6px' },
                '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
                '&::-webkit-scrollbar-thumb': { backgroundColor: '#9ca3af', borderRadius: '3px' },
              }}
            >
              <Box
                sx={{
                  backgroundColor: '#fff',
                  boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                  transformOrigin: 'top center',
                  transform: {
                    md: 'scale(0.7)',
                    lg: 'scale(0.78)',
                    xl: 'scale(0.88)',
                  },
                  marginBottom: {
                    md: '-85mm',
                    lg: '-65mm',
                    xl: '-35mm',
                  },
                }}
              >
                <ResumePreview />
              </Box>
            </Box>
          </>
        )}

        {/* Mobile: Tab view */}
        {isMobile && (
          <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
            {mobileTab === 0 && (
              <Box
                sx={{
                  flex: 1,
                  overflowY: 'auto',
                  p: 1.5,
                  backgroundColor: '#f3f4f6',
                  '&::-webkit-scrollbar': { width: '4px' },
                  '&::-webkit-scrollbar-thumb': { backgroundColor: '#d1d5db' },
                }}
              >
                <ResumeForm />
              </Box>
            )}
            {mobileTab === 1 && (
              <Box
                sx={{
                  flex: 1,
                  overflowY: 'auto',
                  backgroundColor: '#6b7280',
                  display: 'flex',
                  justifyContent: 'center',
                  p: 2,
                }}
              >
                <Box
                  sx={{
                    backgroundColor: '#fff',
                    boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
                    transform: 'scale(0.45)',
                    transformOrigin: 'top center',
                    marginBottom: '-145mm',
                  }}
                >
                  <ResumePreview />
                </Box>
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default BuilderLayout;

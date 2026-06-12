import React, { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import SearchIcon from '@mui/icons-material/Search';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useParserStore } from '@/store/parserStore';

interface Props {
  jdText: string;
  onJDChange: (t: string) => void;
  onAnalyze: (file: File | null, jd: string) => void;
  status: string;
  error: string | null;
  onReset: () => void;
}

const JDInputPanel: React.FC<Props> = ({ jdText, onJDChange, onAnalyze, status, error, onReset }) => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const parserStore = useParserStore();

  const hasExistingResume = !!parserStore.parsedResume;
  const isAnalyzing = status === 'analyzing';
  const isDone = status === 'done';

  const handleFile = useCallback((file: File) => {
    const n = file.name.toLowerCase();
    if (n.endsWith('.pdf') || n.endsWith('.docx') || n.endsWith('.doc')) {
      setResumeFile(file);
    }
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const canAnalyze = (hasExistingResume || !!resumeFile) && jdText.trim().length > 50;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Resume input */}
      <Box>
        <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: '#374151', mb: 1 }}>
          Resume
        </Typography>

        {hasExistingResume && !resumeFile ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, borderRadius: '8px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
            <CheckCircleIcon sx={{ fontSize: 18, color: '#10b981' }} />
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#065f46' }}>Resume loaded from ATS Analysis</Typography>
              <Typography sx={{ fontSize: '0.72rem', color: '#6b7280' }}>{parserStore.fileName}</Typography>
            </Box>
            <Chip
              label="Use different"
              size="small" variant="outlined"
              onClick={() => setResumeFile(null)}
              sx={{ fontSize: '0.68rem', cursor: 'pointer', borderColor: '#10b981', color: '#065f46' }}
            />
          </Box>
        ) : (
          <Box
            component="label" htmlFor="jd-resume-upload"
            onDragOver={(e: React.DragEvent) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            sx={{
              display: 'flex', alignItems: 'center', gap: 2, p: 1.75,
              borderRadius: '8px', cursor: 'pointer',
              border: `2px dashed ${dragging ? '#6366f1' : resumeFile ? '#10b981' : '#c7d2fe'}`,
              backgroundColor: dragging ? '#f5f3ff' : resumeFile ? '#f0fdf4' : '#fafafe',
              transition: 'all 0.2s',
              '&:hover': { borderColor: '#6366f1', backgroundColor: '#f5f3ff' },
            }}
          >
            <input id="jd-resume-upload" type="file" accept=".pdf,.docx,.doc" style={{ display: 'none' }}
              onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }}
            />
            {resumeFile
              ? <CheckCircleIcon sx={{ fontSize: 22, color: '#10b981', flexShrink: 0 }} />
              : <CloudUploadIcon sx={{ fontSize: 22, color: '#a5b4fc', flexShrink: 0 }} />
            }
            <Box>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: resumeFile ? '#065f46' : '#374151' }}>
                {resumeFile ? resumeFile.name : 'Upload resume (PDF or DOCX)'}
              </Typography>
              {!resumeFile && (
                <Typography sx={{ fontSize: '0.72rem', color: '#6b7280' }}>
                  Or use resume from ATS Analysis tab
                </Typography>
              )}
            </Box>
          </Box>
        )}
      </Box>

      {/* JD input */}
      <Box>
        <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: '#374151', mb: 1 }}>
          Job Description
        </Typography>
        <TextField
          multiline rows={8}
          placeholder={`Paste the full job description here...

Example:
Software Engineer - Full Stack
We are looking for a Senior Software Engineer to join our team...

Requirements:
• 3+ years of React and TypeScript experience
• Node.js backend development
• AWS cloud services knowledge...`}
          value={jdText}
          onChange={e => onJDChange(e.target.value)}
          fullWidth size="small"
          sx={{
            '& .MuiOutlinedInput-root': {
              fontSize: '0.8rem', backgroundColor: '#fafafe', lineHeight: 1.6,
              '& fieldset': { borderColor: '#e0e7ff' },
              '&:hover fieldset': { borderColor: '#6366f1' },
              '&.Mui-focused fieldset': { borderColor: '#6366f1' },
            },
          }}
        />
        <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', mt: 0.5 }}>
          {jdText.length} chars · paste the complete JD for best results
        </Typography>
      </Box>

      {/* Error */}
      {error && (
        <Alert severity="error" sx={{ fontSize: '0.78rem', py: 0.5 }}>{error}</Alert>
      )}

      {/* Actions */}
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
        <Button
          variant="contained" size="medium"
          startIcon={isAnalyzing ? <CircularProgress size={16} color="inherit" /> : <SearchIcon />}
          disabled={!canAnalyze || isAnalyzing}
          onClick={() => onAnalyze(resumeFile, jdText)}
          sx={{
            backgroundColor: '#6366f1', textTransform: 'none', fontWeight: 700,
            fontSize: '0.8125rem', flex: 1,
            '&:hover': { backgroundColor: '#4f46e5' },
            '&.Mui-disabled': { backgroundColor: '#e5e7eb', color: '#9ca3af' },
          }}
        >
          {isAnalyzing ? 'Analyzing…' : 'Analyze Match'}
        </Button>

        {isDone && (
          <Button
            variant="outlined" size="medium"
            startIcon={<RefreshIcon sx={{ fontSize: 16 }} />}
            onClick={onReset}
            sx={{ textTransform: 'none', fontWeight: 600, fontSize: '0.8125rem', color: '#6366f1', borderColor: '#6366f1', '&:hover': { backgroundColor: '#f5f3ff' } }}
          >
            Reset
          </Button>
        )}
      </Box>

      {!canAnalyze && !isAnalyzing && (
        <Typography sx={{ fontSize: '0.72rem', color: '#9ca3af' }}>
          {!hasExistingResume && !resumeFile ? 'Upload a resume or run ATS Analysis first · ' : ''}
          {jdText.trim().length < 50 ? 'Paste at least 50 characters of job description' : ''}
        </Typography>
      )}
    </Box>
  );
};

export default JDInputPanel;

import React, { useCallback, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';
import CircularProgress from '@mui/material/CircularProgress';
import Button from '@mui/material/Button';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import RefreshIcon from '@mui/icons-material/Refresh';
import ImageSearchIcon from '@mui/icons-material/ImageSearch';
import type { ParserStatus } from '@/types/parser';

interface UploadZoneProps {
  onFile: (file: File) => void;
  status: ParserStatus;
  progress: number;
  fileName: string;
  fileSize: number;
  error: string | null;
  onReset: () => void;
}

const STATUS_LABELS: Record<string, string> = {
  uploading: 'Reading file…',
  parsing:   'Extracting resume content…',
  scoring:   'Computing ATS score…',
  done:      'Analysis complete',
  error:     'Analysis failed',
};

// Extra hint shown only during "parsing" step (which may run OCR)
const PARSING_HINT = 'If your PDF has no text layer (e.g. exported from our builder), OCR is running automatically. This can take up to 30s.';

const formatBytes = (bytes: number) => {
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const UploadZone: React.FC<UploadZoneProps> = ({
  onFile, status, progress, fileName, fileSize, error, onReset,
}) => {
  const [dragging, setDragging] = useState(false);

  const isIdle       = status === 'idle';
  const isProcessing = ['uploading', 'parsing', 'scoring'].includes(status);
  const isDone       = status === 'done';
  const isError      = status === 'error';

  const handleFile = useCallback((file: File) => {
    const n = file.name.toLowerCase();
    if (n.endsWith('.pdf') || n.endsWith('.docx') || n.endsWith('.doc')) {
      onFile(file);
    }
  }, [onFile]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  return (
    <Box>
      {/* ── Idle / Error: drop zone ─────────────────────────── */}
      {(isIdle || isError) && (
        <Box
          component="label"
          htmlFor="resume-upload-input"
          onDragOver={(e: React.DragEvent) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          sx={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', gap: 1.5,
            py: { xs: 4, sm: 5 }, px: { xs: 2, sm: 3 },
            borderRadius: '12px',
            border: `2px dashed ${dragging ? '#6366f1' : isError ? '#ef4444' : '#c7d2fe'}`,
            backgroundColor: dragging ? '#f5f3ff' : isError ? '#fef2f2' : '#fafafe',
            cursor: 'pointer', transition: 'all 0.2s',
            '&:hover': { borderColor: '#6366f1', backgroundColor: '#f5f3ff' },
          }}
        >
          <input
            id="resume-upload-input" type="file"
            accept=".pdf,.docx,.doc"
            style={{ display: 'none' }}
            onChange={handleChange}
          />

          {isError
            ? <ErrorIcon sx={{ fontSize: 44, color: '#ef4444' }} />
            : <CloudUploadIcon sx={{ fontSize: 44, color: dragging ? '#6366f1' : '#a5b4fc' }} />
          }

          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.95rem', sm: '1rem' }, color: isError ? '#dc2626' : '#1e1b4b' }}>
              {isError ? 'Upload failed — try again' : 'Drop your resume here'}
            </Typography>
            <Typography sx={{ fontSize: '0.8rem', color: '#6b7280', mt: 0.5, lineHeight: 1.5 }}>
              {isError ? error : 'Supports PDF and DOCX  ·  Max 10 MB'}
            </Typography>
          </Box>

          <Box sx={{
            px: 2.5, py: 0.75, borderRadius: '6px',
            backgroundColor: '#6366f1', color: '#fff',
            fontSize: '0.8125rem', fontWeight: 600, mt: 0.5,
          }}>
            Browse File
          </Box>
        </Box>
      )}

      {/* ── Processing ──────────────────────────────────────── */}
      {isProcessing && (
        <Box sx={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
          py: { xs: 3, sm: 4 }, px: { xs: 2, sm: 3 },
          borderRadius: '12px', border: '1px solid #e0e7ff', backgroundColor: '#fafafe',
        }}>
          {/* Show image/OCR icon during parsing step */}
          {status === 'parsing'
            ? <ImageSearchIcon sx={{ fontSize: 46, color: '#6366f1', opacity: 0.85 }} />
            : <CircularProgress size={46} sx={{ color: '#6366f1' }} />
          }

          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontWeight: 700, color: '#1e1b4b', fontSize: { xs: '0.875rem', sm: '0.9375rem' } }}>
              {STATUS_LABELS[status]}
            </Typography>
            <Typography sx={{ fontSize: '0.78rem', color: '#6b7280', mt: 0.4 }}>
              {fileName} · {formatBytes(fileSize)}
            </Typography>
            {status === 'parsing' && (
              <Typography sx={{ fontSize: '0.73rem', color: '#9ca3af', mt: 0.75, maxWidth: 340, mx: 'auto', lineHeight: 1.5 }}>
                {PARSING_HINT}
              </Typography>
            )}
          </Box>

          <Box sx={{ width: '100%', maxWidth: 340 }}>
            <LinearProgress
              variant={status === 'parsing' ? 'indeterminate' : 'determinate'}
              value={progress}
              sx={{
                height: 6, borderRadius: 3, backgroundColor: '#e0e7ff',
                '& .MuiLinearProgress-bar': { backgroundColor: '#6366f1', borderRadius: 3 },
              }}
            />
            {status !== 'parsing' && (
              <Typography sx={{ fontSize: '0.72rem', color: '#6366f1', textAlign: 'right', mt: 0.4, fontWeight: 600 }}>
                {progress}%
              </Typography>
            )}
          </Box>
        </Box>
      )}

      {/* ── Done ───────────────────────────────────────────── */}
      {isDone && (
        <Box sx={{
          display: 'flex', flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between', gap: 1.5,
          py: 1.75, px: 2.25,
          borderRadius: '10px', border: '1px solid #d1fae5', backgroundColor: '#f0fdf4',
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <CheckCircleIcon sx={{ color: '#10b981', fontSize: 26 }} />
            <Box>
              <Typography sx={{ fontWeight: 700, fontSize: '0.875rem', color: '#065f46' }}>
                Analysis Complete
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: '#6b7280' }}>
                {fileName} · {formatBytes(fileSize)}
              </Typography>
            </Box>
          </Box>
          <Button
            size="small"
            startIcon={<RefreshIcon sx={{ fontSize: 15 }} />}
            onClick={onReset}
            variant="outlined"
            sx={{
              fontSize: '0.75rem', textTransform: 'none',
              color: '#6366f1', borderColor: '#6366f1', fontWeight: 600,
              flexShrink: 0,
              '&:hover': { backgroundColor: '#f5f3ff' },
            }}
          >
            Analyze New Resume
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default UploadZone;

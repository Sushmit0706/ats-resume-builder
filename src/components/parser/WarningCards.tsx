import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import BlockIcon from '@mui/icons-material/Block';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

interface Props {
  missingSections: string[];
  formattingIssues: string[];
  weakAreas: string[];
}

const WarningCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  border: string;
  items: string[];
  emptyMsg: string;
}> = ({ title, icon, color, bg, border, items, emptyMsg }) => (
  <Box sx={{
    borderRadius: '10px',
    border: `1px solid ${border}`,
    backgroundColor: bg,
    overflow: 'hidden',
    flex: 1,
    minWidth: 0,
  }}>
    <Box sx={{
      display: 'flex', alignItems: 'center', gap: 1,
      px: 1.75, py: 1.25,
      borderBottom: items.length > 0 ? `1px solid ${border}` : 'none',
    }}>
      <Box sx={{ color, display: 'flex', flexShrink: 0 }}>{icon}</Box>
      <Typography sx={{ fontWeight: 700, fontSize: '0.8rem', color: '#1e1b4b', flex: 1, minWidth: 0 }}>
        {title}
      </Typography>
      {items.length > 0 && (
        <Box sx={{
          width: 20, height: 20, borderRadius: '50%', backgroundColor: color,
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <Typography sx={{ fontSize: '0.625rem', fontWeight: 800, color: '#fff' }}>
            {items.length}
          </Typography>
        </Box>
      )}
    </Box>

    {items.length > 0 ? (
      <Box sx={{ px: 1.75, py: 1.25 }}>
        {items.map((item, i) => (
          <Box key={i} sx={{ display: 'flex', gap: 1, mb: i < items.length - 1 ? 0.6 : 0, alignItems: 'flex-start' }}>
            <Box sx={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: color, mt: 0.7, flexShrink: 0 }} />
            <Typography sx={{ fontSize: '0.75rem', color: '#374151', lineHeight: 1.45 }}>
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </Typography>
          </Box>
        ))}
      </Box>
    ) : (
      <Box sx={{ px: 1.75, py: 1.25, display: 'flex', alignItems: 'center', gap: 1 }}>
        <CheckCircleIcon sx={{ fontSize: 15, color: '#10b981' }} />
        <Typography sx={{ fontSize: '0.75rem', color: '#059669' }}>{emptyMsg}</Typography>
      </Box>
    )}
  </Box>
);

const WarningCards: React.FC<Props> = ({ missingSections, formattingIssues, weakAreas }) => (
  <Box sx={{
    display: 'flex',
    flexDirection: { xs: 'column', sm: 'row' },
    gap: 1.25,
  }}>
    <WarningCard
      title="Missing Sections"
      icon={<BlockIcon sx={{ fontSize: 17 }} />}
      color="#dc2626" bg="#fef2f2" border="#fca5a5"
      items={missingSections}
      emptyMsg="All key sections present"
    />
    <WarningCard
      title="Formatting Issues"
      icon={<ReportProblemIcon sx={{ fontSize: 17 }} />}
      color="#d97706" bg="#fffbeb" border="#fcd34d"
      items={formattingIssues}
      emptyMsg="No formatting issues"
    />
    <WarningCard
      title="Weak Areas"
      icon={<InfoOutlinedIcon sx={{ fontSize: 17 }} />}
      color="#7c3aed" bg="#faf5ff" border="#ddd6fe"
      items={weakAreas}
      emptyMsg="No weak areas detected"
    />
  </Box>
);

export default WarningCards;

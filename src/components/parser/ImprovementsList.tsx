import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import CrisisAlertIcon from '@mui/icons-material/CrisisAlert';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';
import TuneIcon from '@mui/icons-material/Tune';
import LowPriorityIcon from '@mui/icons-material/LowPriority';
import type { ImprovementSuggestion } from '@/types/parser';

interface Props {
  improvements: ImprovementSuggestion[];
}

const PRIORITY_CONFIG = {
  critical: { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', chipBg: '#fee2e2', label: 'Critical', Icon: CrisisAlertIcon },
  high:     { color: '#ea580c', bg: '#fff7ed', border: '#fdba74', chipBg: '#ffedd5', label: 'High',     Icon: PriorityHighIcon },
  medium:   { color: '#d97706', bg: '#fffbeb', border: '#fcd34d', chipBg: '#fef3c7', label: 'Medium',   Icon: TuneIcon },
  low:      { color: '#059669', bg: '#f0fdf4', border: '#86efac', chipBg: '#dcfce7', label: 'Low',      Icon: LowPriorityIcon },
};

const ImprovementsList: React.FC<Props> = ({ improvements }) => {
  const [filter, setFilter] = useState<string>('all');

  const counts = {
    critical: improvements.filter((i) => i.priority === 'critical').length,
    high: improvements.filter((i) => i.priority === 'high').length,
    medium: improvements.filter((i) => i.priority === 'medium').length,
    low: improvements.filter((i) => i.priority === 'low').length,
  };

  const filtered = filter === 'all' ? improvements : improvements.filter((i) => i.priority === filter);

  return (
    <Box>
      {/* Priority summary chips */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        {(Object.entries(PRIORITY_CONFIG) as [string, typeof PRIORITY_CONFIG['critical']][]).map(([key, cfg]) => (
          counts[key as keyof typeof counts] > 0 && (
            <Chip
              key={key}
              label={`${counts[key as keyof typeof counts]} ${cfg.label}`}
              onClick={() => setFilter(filter === key ? 'all' : key)}
              sx={{
                height: 26,
                fontSize: '0.75rem',
                fontWeight: 700,
                backgroundColor: filter === key ? cfg.color : cfg.chipBg,
                color: filter === key ? '#fff' : cfg.color,
                border: `1px solid ${cfg.border}`,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            />
          )
        ))}
        {filter !== 'all' && (
          <Chip
            label="Show All"
            onClick={() => setFilter('all')}
            sx={{ height: 26, fontSize: '0.75rem', cursor: 'pointer' }}
          />
        )}
      </Box>

      {/* Improvement items */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {filtered.map((item, i) => {
          const cfg = PRIORITY_CONFIG[item.priority];
          const Icon = cfg.Icon;
          return (
            <Box
              key={i}
              sx={{
                display: 'flex',
                gap: 1.5,
                p: 1.5,
                borderRadius: '8px',
                border: `1px solid ${cfg.border}`,
                backgroundColor: cfg.bg,
              }}
            >
              <Icon sx={{ fontSize: 18, color: cfg.color, flexShrink: 0, mt: 0.1 }} />
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
                  <Typography sx={{ fontSize: '0.8125rem', fontWeight: 700, color: '#1e1b4b' }}>
                    {item.title}
                  </Typography>
                  <Chip
                    label={item.category}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: '0.625rem',
                      fontWeight: 600,
                      backgroundColor: 'rgba(99,102,241,0.1)',
                      color: '#4338ca',
                    }}
                  />
                </Box>
                <Typography sx={{ fontSize: '0.75rem', color: '#4b5563', lineHeight: 1.5 }}>
                  {item.description}
                </Typography>
              </Box>
            </Box>
          );
        })}
        {filtered.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 3 }}>
            <Typography sx={{ fontSize: '0.875rem', color: '#6b7280' }}>
              No items in this priority group.
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default ImprovementsList;

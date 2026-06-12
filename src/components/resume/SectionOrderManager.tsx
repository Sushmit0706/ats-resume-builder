import React, { useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Switch from '@mui/material/Switch';
import Chip from '@mui/material/Chip';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import TuneIcon from '@mui/icons-material/Tune';
import SectionCard from '@/components/ui/SectionCard';
import { useResumeStore } from '@/store/resumeStore';
import type { SectionMeta } from '@/types/resume';

const SectionOrderManager: React.FC = () => {
  const { sectionOrder, updateSectionOrder, toggleSectionVisibility } = useResumeStore();

  const moveSection = useCallback(
    (index: number, direction: 'up' | 'down') => {
      const newOrder = [...sectionOrder];
      const swapIndex = direction === 'up' ? index - 1 : index + 1;
      if (swapIndex < 0 || swapIndex >= newOrder.length) return;
      [newOrder[index], newOrder[swapIndex]] = [newOrder[swapIndex], newOrder[index]];
      updateSectionOrder(newOrder.map((s, i) => ({ ...s, order: i })));
    },
    [sectionOrder, updateSectionOrder]
  );

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('dragIndex', String(index));
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const dragIndex = parseInt(e.dataTransfer.getData('dragIndex'), 10);
    if (dragIndex === targetIndex) return;
    const newOrder = [...sectionOrder];
    const [dragged] = newOrder.splice(dragIndex, 1);
    newOrder.splice(targetIndex, 0, dragged);
    updateSectionOrder(newOrder.map((s, i) => ({ ...s, order: i })));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <SectionCard
      title="Section Order & Visibility"
      icon={<TuneIcon sx={{ fontSize: 18 }} />}
      defaultOpen={false}
    >
      <Typography sx={{ fontSize: '0.75rem', color: '#6b7280', mb: 1.5 }}>
        Drag sections to reorder. Toggle visibility on/off.
      </Typography>
      {sectionOrder.map((section, index) => (
        <Box
          key={section.key}
          draggable
          onDragStart={(e) => handleDragStart(e, index)}
          onDrop={(e) => handleDrop(e, index)}
          onDragOver={handleDragOver}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mb: 0.75,
            p: 1,
            backgroundColor: section.visible ? '#f5f3ff' : '#f9fafb',
            border: `1px solid ${section.visible ? '#e0e7ff' : '#e5e7eb'}`,
            borderRadius: '6px',
            cursor: 'grab',
            transition: 'all 0.15s',
            '&:hover': { backgroundColor: '#ede9fe', borderColor: '#c7d2fe' },
            '&:active': { cursor: 'grabbing' },
          }}
        >
          <DragIndicatorIcon sx={{ fontSize: 18, color: '#9ca3af', flexShrink: 0 }} />
          <Typography
            sx={{
              flex: 1,
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: section.visible ? '#374151' : '#9ca3af',
            }}
          >
            {section.label}
          </Typography>
          {section.isCustom && (
            <Chip label="Custom" size="small" sx={{ fontSize: '0.625rem', height: 18 }} />
          )}
          <Switch
            size="small"
            checked={section.visible}
            onChange={() => toggleSectionVisibility(section.key)}
            sx={{
              '& .MuiSwitch-switchBase.Mui-checked': { color: '#6366f1' },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#6366f1' },
            }}
          />
        </Box>
      ))}
    </SectionCard>
  );
};

export default SectionOrderManager;

import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LanguageIcon from '@mui/icons-material/Language';
import InterestsIcon from '@mui/icons-material/Interests';
import ExtensionIcon from '@mui/icons-material/Extension';
import { useResumeStore } from '@/store/resumeStore';
import FormField from '@/components/ui/FormField';
import SectionCard from '@/components/ui/SectionCard';
import BulletEditor from '@/components/ui/BulletEditor';
import type { LanguageEntry } from '@/types/resume';

// Achievements Form
export const AchievementsForm: React.FC = () => {
  const { achievements, addAchievement, updateAchievement, removeAchievement } = useResumeStore();

  return (
    <SectionCard title="Achievements" icon={<EmojiEventsIcon sx={{ fontSize: 18 }} />} defaultOpen={false}>
      {achievements.map((ach, index) => (
        <Box
          key={ach.id}
          sx={{ mb: 2, p: 2, backgroundColor: '#fafafa', borderRadius: '8px', border: '1px solid #f0f0f0' }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: '#6366f1' }}>
              Achievement {index + 1}
            </Typography>
            <IconButton
              size="small"
              onClick={() => removeAchievement(ach.id)}
              sx={{ color: '#ef4444', '&:hover': { backgroundColor: '#fee2e2' } }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={8}>
              <FormField
                label="Achievement Title"
                value={ach.title}
                onChange={(v) => updateAchievement(ach.id, { title: v })}
                placeholder="Hackathon Winner - National Level"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormField
                label="Date"
                value={ach.date}
                onChange={(v) => updateAchievement(ach.id, { date: v })}
                type="month"
              />
            </Grid>
            <Grid item xs={12}>
              <FormField
                label="Description"
                value={ach.description}
                onChange={(v) => updateAchievement(ach.id, { description: v })}
                placeholder="Brief description of the achievement..."
                multiline
                rows={2}
              />
            </Grid>
          </Grid>
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addAchievement}
        variant="outlined"
        sx={{
          mt: 1,
          fontSize: '0.8125rem',
          color: '#6366f1',
          borderColor: '#6366f1',
          textTransform: 'none',
          '&:hover': { backgroundColor: '#f5f3ff', borderColor: '#6366f1' },
        }}
      >
        Add Achievement
      </Button>
    </SectionCard>
  );
};

// Languages Form
const PROFICIENCY_LEVELS: LanguageEntry['proficiency'][] = ['Native', 'Fluent', 'Advanced', 'Intermediate', 'Basic'];

export const LanguagesForm: React.FC = () => {
  const { languages, addLanguage, updateLanguage, removeLanguage } = useResumeStore();

  return (
    <SectionCard title="Languages" icon={<LanguageIcon sx={{ fontSize: 18 }} />} defaultOpen={false}>
      {languages.map((lang, index) => (
        <Box
          key={lang.id}
          sx={{ mb: 1.5, p: 1.5, backgroundColor: '#fafafa', borderRadius: '8px', border: '1px solid #f0f0f0' }}
        >
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={5}>
              <FormField
                label="Language"
                value={lang.language}
                onChange={(v) => updateLanguage(lang.id, { language: v })}
                placeholder="English"
              />
            </Grid>
            <Grid item xs={12} sm={5}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: '0.875rem' }}>Proficiency</InputLabel>
                <Select
                  value={lang.proficiency}
                  label="Proficiency"
                  onChange={(e) =>
                    updateLanguage(lang.id, { proficiency: e.target.value as LanguageEntry['proficiency'] })
                  }
                  sx={{ fontSize: '0.875rem' }}
                >
                  {PROFICIENCY_LEVELS.map((level) => (
                    <MenuItem key={level} value={level} sx={{ fontSize: '0.875rem' }}>
                      {level}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={2} sx={{ display: 'flex', justifyContent: 'center' }}>
              <IconButton
                size="small"
                onClick={() => removeLanguage(lang.id)}
                sx={{ color: '#ef4444', '&:hover': { backgroundColor: '#fee2e2' } }}
              >
                <DeleteOutlineIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Grid>
          </Grid>
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addLanguage}
        variant="outlined"
        sx={{
          mt: 1,
          fontSize: '0.8125rem',
          color: '#6366f1',
          borderColor: '#6366f1',
          textTransform: 'none',
          '&:hover': { backgroundColor: '#f5f3ff', borderColor: '#6366f1' },
        }}
      >
        Add Language
      </Button>
    </SectionCard>
  );
};

// Interests Form
export const InterestsForm: React.FC = () => {
  const { interests, updateInterests } = useResumeStore();

  return (
    <SectionCard title="Interests" icon={<InterestsIcon sx={{ fontSize: 18 }} />} defaultOpen={false}>
      <FormField
        label="Interests"
        value={interests}
        onChange={updateInterests}
        placeholder="Open source contribution, Machine learning, Rock climbing, Photography..."
        multiline
        rows={2}
      />
    </SectionCard>
  );
};

// Custom Sections Form
export const CustomSectionsForm: React.FC = () => {
  const {
    customSections,
    addCustomSection,
    updateCustomSection,
    removeCustomSection,
    addCustomSectionBullet,
    updateCustomSectionBullet,
    removeCustomSectionBullet,
  } = useResumeStore();

  return (
    <Box>
      {customSections.map((section) => (
        <SectionCard
          key={section.id}
          title={section.title || 'Custom Section'}
          icon={<ExtensionIcon sx={{ fontSize: 18 }} />}
          defaultOpen={true}
        >
          <Grid container spacing={1.5}>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                <FormField
                  label="Section Title"
                  value={section.title}
                  onChange={(v) => updateCustomSection(section.id, { title: v })}
                  placeholder="Volunteer Work"
                />
                <IconButton
                  size="small"
                  onClick={() => removeCustomSection(section.id)}
                  sx={{
                    mt: 0.5,
                    color: '#ef4444',
                    flexShrink: 0,
                    '&:hover': { backgroundColor: '#fee2e2' },
                  }}
                >
                  <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            </Grid>
            <Grid item xs={12}>
              <BulletEditor
                bullets={section.bullets}
                onAdd={() => addCustomSectionBullet(section.id)}
                onUpdate={(bulletId, text) => updateCustomSectionBullet(section.id, bulletId, text)}
                onRemove={(bulletId) => removeCustomSectionBullet(section.id, bulletId)}
                placeholder="Add detail..."
              />
            </Grid>
          </Grid>
        </SectionCard>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addCustomSection}
        variant="outlined"
        fullWidth
        sx={{
          mt: 1,
          fontSize: '0.8125rem',
          color: '#6366f1',
          borderColor: '#6366f1',
          textTransform: 'none',
          fontWeight: 500,
          '&:hover': { backgroundColor: '#f5f3ff', borderColor: '#6366f1' },
        }}
      >
        Add Custom Section
      </Button>
    </Box>
  );
};

import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import { useResumeStore } from '@/store/resumeStore';
import FormField from '@/components/ui/FormField';
import SectionCard from '@/components/ui/SectionCard';
import BulletEditor from '@/components/ui/BulletEditor';

const ExperienceForm: React.FC = () => {
  const {
    experience,
    addExperience,
    updateExperience,
    removeExperience,
    addExperienceBullet,
    updateExperienceBullet,
    removeExperienceBullet,
  } = useResumeStore();

  return (
    <SectionCard title="Experience" icon={<WorkOutlineIcon sx={{ fontSize: 18 }} />}>
      {experience.map((exp, index) => (
        <Box
          key={exp.id}
          sx={{
            mb: 2,
            p: 2,
            backgroundColor: '#fafafa',
            borderRadius: '8px',
            border: '1px solid #f0f0f0',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Typography sx={{ fontSize: '0.8125rem', fontWeight: 600, color: '#6366f1' }}>
              Experience {index + 1}
            </Typography>
            <IconButton
              size="small"
              onClick={() => removeExperience(exp.id)}
              disabled={experience.length === 1}
              sx={{
                color: '#ef4444',
                '&:hover': { backgroundColor: '#fee2e2' },
                '&.Mui-disabled': { color: '#d1d5db' },
              }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Position / Title"
                value={exp.position}
                onChange={(v) => updateExperience(exp.id, { position: v })}
                placeholder="Senior Software Engineer"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Company"
                value={exp.company}
                onChange={(v) => updateExperience(exp.id, { company: v })}
                placeholder="Google Inc."
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Location"
                value={exp.location}
                onChange={(v) => updateExperience(exp.id, { location: v })}
                placeholder="Mountain View, CA"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormField
                label="Start Date"
                value={exp.startDate}
                onChange={(v) => updateExperience(exp.id, { startDate: v })}
                type="month"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormField
                label="End Date"
                value={exp.current ? '' : exp.endDate}
                onChange={(v) => updateExperience(exp.id, { endDate: v })}
                type="month"
                sx={{ opacity: exp.current ? 0.5 : 1 }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={exp.current}
                    onChange={(e) => updateExperience(exp.id, { current: e.target.checked })}
                    sx={{ color: '#6366f1', '&.Mui-checked': { color: '#6366f1' } }}
                  />
                }
                label={
                  <Typography sx={{ fontSize: '0.8125rem', color: '#374151' }}>
                    Currently working here
                  </Typography>
                }
              />
            </Grid>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', mb: 0.5 }}>
                Key Responsibilities & Achievements
              </Typography>
              <BulletEditor
                bullets={exp.bullets}
                onAdd={() => addExperienceBullet(exp.id)}
                onUpdate={(bulletId, text) => updateExperienceBullet(exp.id, bulletId, text)}
                onRemove={(bulletId) => removeExperienceBullet(exp.id, bulletId)}
                placeholder="Describe a key responsibility or achievement..."
              />
            </Grid>
          </Grid>
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addExperience}
        variant="outlined"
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
        Add Experience
      </Button>
    </SectionCard>
  );
};

export default ExperienceForm;

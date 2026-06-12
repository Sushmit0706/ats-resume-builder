import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import SchoolIcon from '@mui/icons-material/School';
import { useResumeStore } from '@/store/resumeStore';
import FormField from '@/components/ui/FormField';
import SectionCard from '@/components/ui/SectionCard';
import BulletEditor from '@/components/ui/BulletEditor';

const EducationForm: React.FC = () => {
  const {
    education,
    addEducation,
    updateEducation,
    removeEducation,
    addEducationBullet,
    updateEducationBullet,
    removeEducationBullet,
  } = useResumeStore();

  return (
    <SectionCard title="Education" icon={<SchoolIcon sx={{ fontSize: 18 }} />}>
      {education.map((edu, index) => (
        <Box
          key={edu.id}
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
              Education {index + 1}
            </Typography>
            <IconButton
              size="small"
              onClick={() => removeEducation(edu.id)}
              disabled={education.length === 1}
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
            <Grid item xs={12}>
              <FormField
                label="Institution"
                value={edu.institution}
                onChange={(v) => updateEducation(edu.id, { institution: v })}
                placeholder="Massachusetts Institute of Technology"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Degree"
                value={edu.degree}
                onChange={(v) => updateEducation(edu.id, { degree: v })}
                placeholder="Bachelor of Science"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Field of Study"
                value={edu.field}
                onChange={(v) => updateEducation(edu.id, { field: v })}
                placeholder="Computer Science"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormField
                label="Location"
                value={edu.location}
                onChange={(v) => updateEducation(edu.id, { location: v })}
                placeholder="Cambridge, MA"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormField
                label="Start Date"
                value={edu.startDate}
                onChange={(v) => updateEducation(edu.id, { startDate: v })}
                type="month"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <FormField
                label="End Date"
                value={edu.endDate}
                onChange={(v) => updateEducation(edu.id, { endDate: v })}
                type="month"
              />
            </Grid>
            <Grid item xs={12} sm={2}>
              <FormField
                label="GPA"
                value={edu.gpa}
                onChange={(v) => updateEducation(edu.id, { gpa: v })}
                placeholder="3.8"
              />
            </Grid>
            {edu.bullets.length > 0 && (
              <Grid item xs={12}>
                <BulletEditor
                  bullets={edu.bullets}
                  onAdd={() => addEducationBullet(edu.id)}
                  onUpdate={(bulletId, text) => updateEducationBullet(edu.id, bulletId, text)}
                  onRemove={(bulletId) => removeEducationBullet(edu.id, bulletId)}
                  placeholder="Notable achievement or activity..."
                />
              </Grid>
            )}
            <Grid item xs={12}>
              {edu.bullets.length === 0 && (
                <Button
                  size="small"
                  startIcon={<AddIcon sx={{ fontSize: 14 }} />}
                  onClick={() => addEducationBullet(edu.id)}
                  sx={{
                    fontSize: '0.75rem',
                    color: '#6366f1',
                    textTransform: 'none',
                    '&:hover': { backgroundColor: '#f5f3ff' },
                  }}
                >
                  Add Details
                </Button>
              )}
            </Grid>
          </Grid>
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addEducation}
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
        Add Education
      </Button>
    </SectionCard>
  );
};

export default EducationForm;

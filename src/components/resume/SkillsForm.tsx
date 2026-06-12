import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CodeIcon from '@mui/icons-material/Code';
import { useResumeStore } from '@/store/resumeStore';
import FormField from '@/components/ui/FormField';
import SectionCard from '@/components/ui/SectionCard';

const SkillsForm: React.FC = () => {
  const { skills, addSkillCategory, updateSkillCategory, removeSkillCategory } = useResumeStore();

  return (
    <SectionCard title="Skills" icon={<CodeIcon sx={{ fontSize: 18 }} />}>
      {skills.map((skill, index) => (
        <Box
          key={skill.id}
          sx={{
            mb: 1.5,
            p: 1.5,
            backgroundColor: '#fafafa',
            borderRadius: '8px',
            border: '1px solid #f0f0f0',
            position: 'relative',
          }}
        >
          <Grid container spacing={1.5} alignItems="center">
            <Grid item xs={12} sm={4}>
              <FormField
                label="Category"
                value={skill.category}
                onChange={(v) => updateSkillCategory(skill.id, { category: v })}
                placeholder="Frontend"
              />
            </Grid>
            <Grid item xs={12} sm={7}>
              <FormField
                label="Skills (comma separated)"
                value={skill.skills}
                onChange={(v) => updateSkillCategory(skill.id, { skills: v })}
                placeholder="React, TypeScript, Next.js, Tailwind CSS"
              />
            </Grid>
            <Grid item xs={12} sm={1} sx={{ display: 'flex', justifyContent: 'center' }}>
              <IconButton
                size="small"
                onClick={() => removeSkillCategory(skill.id)}
                disabled={skills.length === 1}
                sx={{
                  color: '#ef4444',
                  '&:hover': { backgroundColor: '#fee2e2' },
                  '&.Mui-disabled': { color: '#d1d5db' },
                }}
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
        onClick={addSkillCategory}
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
        Add Skill Category
      </Button>
    </SectionCard>
  );
};

export default SkillsForm;

import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { useResumeStore } from '@/store/resumeStore';
import FormField from '@/components/ui/FormField';
import SectionCard from '@/components/ui/SectionCard';
import BulletEditor from '@/components/ui/BulletEditor';

const ProjectsForm: React.FC = () => {
  const {
    projects,
    addProject,
    updateProject,
    removeProject,
    addProjectBullet,
    updateProjectBullet,
    removeProjectBullet,
  } = useResumeStore();

  return (
    <SectionCard title="Projects" icon={<FolderOpenIcon sx={{ fontSize: 18 }} />}>
      {projects.map((proj, index) => (
        <Box
          key={proj.id}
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
              Project {index + 1}
            </Typography>
            <IconButton
              size="small"
              onClick={() => removeProject(proj.id)}
              disabled={projects.length === 1}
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
                label="Project Name"
                value={proj.name}
                onChange={(v) => updateProject(proj.id, { name: v })}
                placeholder="E-Commerce Platform"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Tech Stack"
                value={proj.techStack}
                onChange={(v) => updateProject(proj.id, { techStack: v })}
                placeholder="React, Node.js, PostgreSQL"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Live URL"
                value={proj.liveUrl}
                onChange={(v) => updateProject(proj.id, { liveUrl: v })}
                placeholder="https://project.com"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Repository URL"
                value={proj.repoUrl}
                onChange={(v) => updateProject(proj.id, { repoUrl: v })}
                placeholder="https://github.com/user/project"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Start Date"
                value={proj.startDate}
                onChange={(v) => updateProject(proj.id, { startDate: v })}
                type="month"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="End Date"
                value={proj.endDate}
                onChange={(v) => updateProject(proj.id, { endDate: v })}
                type="month"
              />
            </Grid>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', mb: 0.5 }}>
                Project Details
              </Typography>
              <BulletEditor
                bullets={proj.bullets}
                onAdd={() => addProjectBullet(proj.id)}
                onUpdate={(bulletId, text) => updateProjectBullet(proj.id, bulletId, text)}
                onRemove={(bulletId) => removeProjectBullet(proj.id, bulletId)}
                placeholder="Describe a key feature or impact..."
              />
            </Grid>
          </Grid>
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addProject}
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
        Add Project
      </Button>
    </SectionCard>
  );
};

export default ProjectsForm;

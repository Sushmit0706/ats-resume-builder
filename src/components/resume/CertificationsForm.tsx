import React from 'react';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import VerifiedIcon from '@mui/icons-material/Verified';
import { useResumeStore } from '@/store/resumeStore';
import FormField from '@/components/ui/FormField';
import SectionCard from '@/components/ui/SectionCard';

const CertificationsForm: React.FC = () => {
  const { certifications, addCertification, updateCertification, removeCertification } = useResumeStore();

  return (
    <SectionCard title="Certifications" icon={<VerifiedIcon sx={{ fontSize: 18 }} />} defaultOpen={false}>
      {certifications.map((cert, index) => (
        <Box
          key={cert.id}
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
              Certification {index + 1}
            </Typography>
            <IconButton
              size="small"
              onClick={() => removeCertification(cert.id)}
              sx={{ color: '#ef4444', '&:hover': { backgroundColor: '#fee2e2' } }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
          <Grid container spacing={1.5}>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Certification Name"
                value={cert.name}
                onChange={(v) => updateCertification(cert.id, { name: v })}
                placeholder="AWS Solutions Architect"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormField
                label="Issuing Organization"
                value={cert.issuer}
                onChange={(v) => updateCertification(cert.id, { issuer: v })}
                placeholder="Amazon Web Services"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormField
                label="Date"
                value={cert.date}
                onChange={(v) => updateCertification(cert.id, { date: v })}
                type="month"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormField
                label="Credential ID"
                value={cert.credentialId}
                onChange={(v) => updateCertification(cert.id, { credentialId: v })}
                placeholder="ABC123XYZ"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormField
                label="URL"
                value={cert.url}
                onChange={(v) => updateCertification(cert.id, { url: v })}
                placeholder="https://..."
              />
            </Grid>
          </Grid>
        </Box>
      ))}
      <Button
        size="small"
        startIcon={<AddIcon />}
        onClick={addCertification}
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
        Add Certification
      </Button>
    </SectionCard>
  );
};

export default CertificationsForm;

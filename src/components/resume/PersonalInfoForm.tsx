import React from 'react';
import Grid from '@mui/material/Grid';
import PersonIcon from '@mui/icons-material/Person';
import { useResumeStore } from '@/store/resumeStore';
import FormField from '@/components/ui/FormField';
import SectionCard from '@/components/ui/SectionCard';

const PersonalInfoForm: React.FC = () => {
  const { personalInfo, updatePersonalInfo } = useResumeStore();

  return (
    <SectionCard title="Personal Information" icon={<PersonIcon sx={{ fontSize: 18 }} />}>
      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={6}>
          <FormField
            label="Full Name"
            value={personalInfo.fullName}
            onChange={(v) => updatePersonalInfo({ fullName: v })}
            placeholder="John Doe"
            required
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormField
            label="Designation"
            value={personalInfo.designation}
            onChange={(v) => updatePersonalInfo({ designation: v })}
            placeholder="Senior Software Engineer"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormField
            label="Email"
            value={personalInfo.email}
            onChange={(v) => updatePersonalInfo({ email: v })}
            placeholder="john@example.com"
            type="email"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormField
            label="Phone"
            value={personalInfo.phone}
            onChange={(v) => updatePersonalInfo({ phone: v })}
            placeholder="+1 (555) 000-0000"
            type="tel"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormField
            label="Location"
            value={personalInfo.location}
            onChange={(v) => updatePersonalInfo({ location: v })}
            placeholder="San Francisco, CA"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormField
            label="LinkedIn"
            value={personalInfo.linkedin}
            onChange={(v) => updatePersonalInfo({ linkedin: v })}
            placeholder="linkedin.com/in/johndoe"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormField
            label="GitHub"
            value={personalInfo.github}
            onChange={(v) => updatePersonalInfo({ github: v })}
            placeholder="github.com/johndoe"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <FormField
            label="Portfolio"
            value={personalInfo.portfolio}
            onChange={(v) => updatePersonalInfo({ portfolio: v })}
            placeholder="johndoe.dev"
          />
        </Grid>
      </Grid>
    </SectionCard>
  );
};

export default PersonalInfoForm;

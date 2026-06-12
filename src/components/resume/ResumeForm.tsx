import React from 'react';
import Box from '@mui/material/Box';
import PersonalInfoForm from './PersonalInfoForm';
import SummaryForm from './SummaryForm';
import SkillsForm from './SkillsForm';
import ExperienceForm from './ExperienceForm';
import ProjectsForm from './ProjectsForm';
import EducationForm from './EducationForm';
import CertificationsForm from './CertificationsForm';
import {
  AchievementsForm,
  LanguagesForm,
  InterestsForm,
  CustomSectionsForm,
} from './AdditionalForms';
import SectionOrderManager from './SectionOrderManager';

const ResumeForm: React.FC = () => {
  return (
    <Box sx={{ pb: 4 }}>
      <PersonalInfoForm />
      <SummaryForm />
      <SkillsForm />
      <ExperienceForm />
      <ProjectsForm />
      <EducationForm />
      <CertificationsForm />
      <AchievementsForm />
      <LanguagesForm />
      <InterestsForm />
      <CustomSectionsForm />
      <SectionOrderManager />
    </Box>
  );
};

export default ResumeForm;

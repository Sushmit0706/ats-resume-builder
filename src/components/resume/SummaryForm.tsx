import React from 'react';
import SubjectIcon from '@mui/icons-material/Subject';
import { useResumeStore } from '@/store/resumeStore';
import FormField from '@/components/ui/FormField';
import SectionCard from '@/components/ui/SectionCard';

const SummaryForm: React.FC = () => {
  const { summary, updateSummary } = useResumeStore();

  return (
    <SectionCard title="Professional Summary" icon={<SubjectIcon sx={{ fontSize: 18 }} />}>
      <FormField
        label="Summary"
        value={summary}
        onChange={updateSummary}
        placeholder="Results-driven software engineer with 5+ years of experience building scalable web applications..."
        multiline
        rows={4}
      />
    </SectionCard>
  );
};

export default SummaryForm;

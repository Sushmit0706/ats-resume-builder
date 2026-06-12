import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import PersonIcon from '@mui/icons-material/Person';
import WorkIcon from '@mui/icons-material/Work';
import SchoolIcon from '@mui/icons-material/School';
import FolderIcon from '@mui/icons-material/Folder';
import CodeIcon from '@mui/icons-material/Code';
import type { ParsedResume } from '@/types/parser';

interface Props {
  parsed: ParsedResume;
}

const SectionLabel: React.FC<{ label: string; found: boolean }> = ({ label, found }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
    <Box
      sx={{
        width: 8,
        height: 8,
        borderRadius: '50%',
        backgroundColor: found ? '#10b981' : '#ef4444',
        flexShrink: 0,
      }}
    />
    <Typography sx={{ fontSize: '0.8rem', color: found ? '#065f46' : '#991b1b', fontWeight: 600 }}>
      {label}
    </Typography>
    <Typography sx={{ fontSize: '0.7rem', color: found ? '#6b7280' : '#ef4444' }}>
      {found ? 'detected' : 'missing'}
    </Typography>
  </Box>
);

const ParsedResumePanel: React.FC<Props> = ({ parsed }) => {
  const [tab, setTab] = useState(0);

  const ALL_SECTIONS = [
    'contact', 'summary', 'skills', 'experience', 'education',
    'projects', 'certifications', 'achievements', 'languages',
  ];

  return (
    <Box>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          mb: 2,
          minHeight: 36,
          '& .MuiTab-root': { minHeight: 36, fontSize: '0.7rem', textTransform: 'none', fontWeight: 600, py: 0, px: 1.5 },
          '& .MuiTabs-indicator': { backgroundColor: '#6366f1' },
          '& .Mui-selected': { color: '#6366f1 !important' },
        }}
      >
        <Tab label="Overview" />
        <Tab label="Contact" />
        <Tab label="Experience" />
        <Tab label="Projects" />
        <Tab label="Education" />
        <Tab label="Skills" />
      </Tabs>

      {/* Tab 0: Overview */}
      {tab === 0 && (
        <Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1, mb: 2 }}>
            {[
              { label: 'Words', value: parsed.wordCount },
              { label: 'Characters', value: parsed.charCount.toLocaleString() },
              { label: 'Experience Entries', value: parsed.experience.length },
              { label: 'Projects', value: parsed.projects.length },
              { label: 'Skills', value: parsed.skills.length },
              { label: 'Certifications', value: parsed.certifications.length },
            ].map((stat) => (
              <Box
                key={stat.label}
                sx={{
                  p: 1.5,
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e5e7eb',
                  textAlign: 'center',
                }}
              >
                <Typography sx={{ fontSize: '1.25rem', fontWeight: 800, color: '#6366f1' }}>
                  {stat.value}
                </Typography>
                <Typography sx={{ fontSize: '0.7rem', color: '#6b7280' }}>{stat.label}</Typography>
              </Box>
            ))}
          </Box>

          <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', mb: 1, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Section Detection
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0.5 }}>
            {ALL_SECTIONS.map((s) => (
              <SectionLabel
                key={s}
                label={s.charAt(0).toUpperCase() + s.slice(1)}
                found={parsed.sectionsFound.includes(s)}
              />
            ))}
          </Box>
        </Box>
      )}

      {/* Tab 1: Contact */}
      {tab === 1 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {[
            { label: 'Full Name', value: parsed.contact.fullName },
            { label: 'Email', value: parsed.contact.email },
            { label: 'Phone', value: parsed.contact.phone },
            { label: 'Location', value: parsed.contact.location },
            { label: 'LinkedIn', value: parsed.contact.linkedin },
            { label: 'GitHub', value: parsed.contact.github },
            { label: 'Portfolio', value: parsed.contact.portfolio },
          ].map(({ label, value }) => (
            <Box key={label} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b7280', minWidth: 70, pt: 0.1 }}>
                {label}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.8rem',
                  color: value ? '#111827' : '#ef4444',
                  fontStyle: value ? 'normal' : 'italic',
                  flex: 1,
                  wordBreak: 'break-all',
                }}
              >
                {value || 'Not found'}
              </Typography>
            </Box>
          ))}
        </Box>
      )}

      {/* Tab 2: Experience */}
      {tab === 2 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {parsed.experience.length === 0 && (
            <Typography sx={{ fontSize: '0.875rem', color: '#9ca3af', textAlign: 'center', py: 3 }}>
              No experience entries detected.
            </Typography>
          )}
          {parsed.experience.map((exp, i) => (
            <Box key={i} sx={{ p: 1.5, borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: '#fafafa' }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.8125rem', color: '#1e1b4b' }}>
                {exp.position || '(Position not detected)'}
              </Typography>
              {exp.company && (
                <Typography sx={{ fontSize: '0.75rem', color: '#6b7280' }}>{exp.company}</Typography>
              )}
              {exp.duration && (
                <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', mb: 0.75 }}>{exp.duration}</Typography>
              )}
              {exp.bullets.length > 0 && (
                <Box sx={{ mt: 0.75 }}>
                  {exp.bullets.slice(0, 3).map((b, j) => (
                    <Box key={j} sx={{ display: 'flex', gap: 0.75, mb: 0.4 }}>
                      <Typography sx={{ color: '#6366f1', fontSize: '0.75rem', flexShrink: 0 }}>•</Typography>
                      <Typography sx={{ fontSize: '0.75rem', color: '#4b5563', lineHeight: 1.4 }}>{b}</Typography>
                    </Box>
                  ))}
                  {exp.bullets.length > 3 && (
                    <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af', mt: 0.5 }}>
                      +{exp.bullets.length - 3} more bullets
                    </Typography>
                  )}
                </Box>
              )}
            </Box>
          ))}
        </Box>
      )}

      {/* Tab 3: Projects */}
      {tab === 3 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {parsed.projects.length === 0 && (
            <Typography sx={{ fontSize: '0.875rem', color: '#9ca3af', textAlign: 'center', py: 3 }}>
              No projects detected.
            </Typography>
          )}
          {parsed.projects.map((proj, i) => (
            <Box key={i} sx={{ p: 1.5, borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: '#fafafa' }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.8125rem', color: '#1e1b4b', mb: 0.5 }}>
                {proj.name}
              </Typography>
              {proj.techStack.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 0.75 }}>
                  {proj.techStack.map((t) => (
                    <Chip key={t} label={t} size="small" sx={{ height: 18, fontSize: '0.6rem', backgroundColor: '#eff6ff', color: '#1d4ed8' }} />
                  ))}
                </Box>
              )}
              {proj.bullets.slice(0, 2).map((b, j) => (
                <Box key={j} sx={{ display: 'flex', gap: 0.75, mb: 0.3 }}>
                  <Typography sx={{ color: '#6366f1', fontSize: '0.75rem' }}>•</Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: '#4b5563', lineHeight: 1.4 }}>{b}</Typography>
                </Box>
              ))}
            </Box>
          ))}
        </Box>
      )}

      {/* Tab 4: Education */}
      {tab === 4 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {parsed.education.length === 0 && (
            <Typography sx={{ fontSize: '0.875rem', color: '#9ca3af', textAlign: 'center', py: 3 }}>
              No education entries detected.
            </Typography>
          )}
          {parsed.education.map((edu, i) => (
            <Box key={i} sx={{ p: 1.5, borderRadius: '8px', border: '1px solid #e5e7eb', backgroundColor: '#fafafa' }}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.8125rem', color: '#1e1b4b' }}>{edu.institution}</Typography>
              {edu.degree && <Typography sx={{ fontSize: '0.75rem', color: '#4b5563' }}>{edu.degree}</Typography>}
              <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                {edu.year && <Typography sx={{ fontSize: '0.7rem', color: '#9ca3af' }}>{edu.year}</Typography>}
                {edu.gpa && <Typography sx={{ fontSize: '0.7rem', color: '#6b7280', fontWeight: 600 }}>GPA: {edu.gpa}</Typography>}
              </Box>
            </Box>
          ))}
        </Box>
      )}

      {/* Tab 5: Skills */}
      {tab === 5 && (
        <Box>
          {parsed.skills.length === 0 && (
            <Typography sx={{ fontSize: '0.875rem', color: '#9ca3af', textAlign: 'center', py: 3 }}>
              No skills detected.
            </Typography>
          )}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {parsed.skills.map((skill, i) => (
              <Chip
                key={i}
                label={skill}
                size="small"
                sx={{
                  fontSize: '0.75rem',
                  height: 24,
                  backgroundColor: '#f5f3ff',
                  color: '#4338ca',
                  border: '1px solid #c7d2fe',
                }}
              />
            ))}
          </Box>
          {parsed.languages.length > 0 && (
            <Box sx={{ mt: 2 }}>
              <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: '#6b7280', mb: 0.75, textTransform: 'uppercase' }}>
                Languages
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
                {parsed.languages.map((l, i) => (
                  <Chip key={i} label={l} size="small" sx={{ fontSize: '0.75rem', height: 24, backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0' }} />
                ))}
              </Box>
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
};

export default ParsedResumePanel;

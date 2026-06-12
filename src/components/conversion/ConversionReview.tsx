import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import LinearProgress from '@mui/material/LinearProgress';

import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckIcon from '@mui/icons-material/Check';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PersonIcon from '@mui/icons-material/Person';
import WorkIcon from '@mui/icons-material/Work';
import FolderIcon from '@mui/icons-material/Folder';
import SchoolIcon from '@mui/icons-material/School';
import CodeIcon from '@mui/icons-material/Code';
import VerifiedIcon from '@mui/icons-material/Verified';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import SubjectIcon from '@mui/icons-material/Subject';

import ReviewField from './ReviewField';
import FieldBadge from './FieldBadge';
import ConversionStatsBar from './ConversionStatsBar';

import type { ConversionResult, ConversionFieldMap, FieldConfidence } from '@/types/conversion';
import type {
  ResumeData, PersonalInfo, ExperienceEntry, ProjectEntry,
  EducationEntry, SkillCategory, BulletPoint,
} from '@/types/resume';
import { generateId } from '@/utils/resumeHelpers';

// ── helpers ──────────────────────────────────────────────────────────────────

function newBullet(text = ''): BulletPoint { return { id: generateId(), text }; }
function newExp(): ExperienceEntry {
  return { id: generateId(), company: '', position: '', location: '', startDate: '', endDate: '', current: false, bullets: [newBullet()] };
}
function newProj(): ProjectEntry {
  return { id: generateId(), name: '', techStack: '', liveUrl: '', repoUrl: '', startDate: '', endDate: '', bullets: [newBullet()] };
}
function newEdu(): EducationEntry {
  return { id: generateId(), institution: '', degree: '', field: '', location: '', startDate: '', endDate: '', gpa: '', bullets: [] };
}
function newSkill(): SkillCategory { return { id: generateId(), category: '', skills: '' }; }

function getConf(fieldMap: ConversionFieldMap, path: string): FieldConfidence {
  return fieldMap[path]?.confidence ?? 'confirmed';
}
function getHint(fieldMap: ConversionFieldMap, path: string): string | undefined {
  return fieldMap[path]?.hint;
}

// ── Section header ────────────────────────────────────────────────────────────

const SectionHead: React.FC<{ icon: React.ReactNode; title: string; count?: number }> = ({ icon, title, count }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
    <Box sx={{ color: '#6366f1', display: 'flex', fontSize: 20 }}>{icon}</Box>
    <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e1b4b' }}>{title}</Typography>
    {count !== undefined && (
      <Chip label={count} size="small" sx={{ height: 18, fontSize: '0.65rem', backgroundColor: '#e0e7ff', color: '#4338ca', fontWeight: 700 }} />
    )}
  </Box>
);

// ── Main component ────────────────────────────────────────────────────────────

interface Props {
  result: ConversionResult;
  onApply: (data: ResumeData) => void;
  onBack: () => void;
}

const ConversionReview: React.FC<Props> = ({ result, onApply, onBack }) => {
  const { fieldMap, stats, improvements } = result;

  // Local editable copy of resumeData
  const [data, setData] = useState<ResumeData>(() => JSON.parse(JSON.stringify(result.resumeData)));

  useEffect(() => {
    document.body.classList.add('page-parser');
    document.body.classList.remove('page-builder');
    return () => document.body.classList.remove('page-parser');
  }, []);

  // ── patch helpers ──────────────────────────────────────────────────────────
  const setPI = (k: keyof PersonalInfo, v: string) =>
    setData((d) => ({ ...d, personalInfo: { ...d.personalInfo, [k]: v } }));

  const setExp = (idx: number, patch: Partial<ExperienceEntry>) =>
    setData((d) => {
      const exp = [...d.experience];
      exp[idx] = { ...exp[idx], ...patch };
      return { ...d, experience: exp };
    });
  const setExpBullet = (ei: number, bi: number, text: string) =>
    setData((d) => {
      const exp = [...d.experience];
      const bullets = [...exp[ei].bullets];
      bullets[bi] = { ...bullets[bi], text };
      exp[ei] = { ...exp[ei], bullets };
      return { ...d, experience: exp };
    });
  const addExpBullet = (ei: number) =>
    setData((d) => {
      const exp = [...d.experience];
      exp[ei] = { ...exp[ei], bullets: [...exp[ei].bullets, newBullet()] };
      return { ...d, experience: exp };
    });
  const removeExpBullet = (ei: number, bi: number) =>
    setData((d) => {
      const exp = [...d.experience];
      exp[ei] = { ...exp[ei], bullets: exp[ei].bullets.filter((_, j) => j !== bi) };
      return { ...d, experience: exp };
    });

  const setProj = (idx: number, patch: Partial<ProjectEntry>) =>
    setData((d) => {
      const projects = [...d.projects];
      projects[idx] = { ...projects[idx], ...patch };
      return { ...d, projects };
    });
  const setProjBullet = (pi: number, bi: number, text: string) =>
    setData((d) => {
      const projects = [...d.projects];
      const bullets = [...projects[pi].bullets];
      bullets[bi] = { ...bullets[bi], text };
      projects[pi] = { ...projects[pi], bullets };
      return { ...d, projects };
    });
  const addProjBullet = (pi: number) =>
    setData((d) => {
      const projects = [...d.projects];
      projects[pi] = { ...projects[pi], bullets: [...projects[pi].bullets, newBullet()] };
      return { ...d, projects };
    });
  const removeProjBullet = (pi: number, bi: number) =>
    setData((d) => {
      const projects = [...d.projects];
      projects[pi] = { ...projects[pi], bullets: projects[pi].bullets.filter((_, j) => j !== bi) };
      return { ...d, projects };
    });

  const setEdu = (idx: number, patch: Partial<EducationEntry>) =>
    setData((d) => {
      const education = [...d.education];
      education[idx] = { ...education[idx], ...patch };
      return { ...d, education };
    });

  const setSkill = (idx: number, patch: Partial<SkillCategory>) =>
    setData((d) => {
      const skills = [...d.skills];
      skills[idx] = { ...skills[idx], ...patch };
      return { ...d, skills };
    });

  // ── render ─────────────────────────────────────────────────────────────────

  const missingCount  = stats.fieldsMissing;
  const uncertainCount = stats.fieldsUncertain;

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f3f4f6', display: 'flex', flexDirection: 'column' }}>
      {/* AppBar */}
      <AppBar position="sticky" elevation={0} sx={{ backgroundColor: '#1e1b4b', borderBottom: '1px solid rgba(255,255,255,0.1)', zIndex: 1200 }}>
        <Toolbar sx={{ minHeight: '56px !important', px: { xs: 1.5, sm: 2.5 } }}>
          <IconButton size="small" onClick={onBack} sx={{ color: '#a5b4fc', mr: 1, flexShrink: 0 }}>
            <ArrowBackIcon sx={{ fontSize: 20 }} />
          </IconButton>
          <AutoAwesomeIcon sx={{ color: '#a5b4fc', fontSize: 20, mr: 1, flexShrink: 0 }} />
          <Typography sx={{ fontWeight: 700, fontSize: { xs: '0.85rem', sm: '1rem' }, color: '#fff', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Review & Edit Converted Resume
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexShrink: 0, ml: 1 }}>
            {missingCount > 0 && (
              <Chip label={`${missingCount} missing`} size="small"
                sx={{ height: 22, fontSize: '0.65rem', fontWeight: 700, backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fca5a5', display: { xs: 'none', sm: 'flex' } }}
              />
            )}
            {uncertainCount > 0 && (
              <Chip label={`${uncertainCount} uncertain`} size="small"
                sx={{ height: 22, fontSize: '0.65rem', fontWeight: 700, backgroundColor: '#fffbeb', color: '#d97706', border: '1px solid #fcd34d', display: { xs: 'none', sm: 'flex' } }}
              />
            )}
            <Button
              variant="contained"
              size="small"
              startIcon={<CheckIcon sx={{ fontSize: 16 }} />}
              onClick={() => onApply(data)}
              sx={{
                backgroundColor: '#6366f1', fontWeight: 700,
                fontSize: '0.775rem', textTransform: 'none', px: { xs: 1.5, sm: 2 },
                boxShadow: 'none',
                '&:hover': { backgroundColor: '#4f46e5' },
              }}
            >
              Apply to Builder
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Body */}
      <Box sx={{ flex: 1, maxWidth: 900, width: '100%', mx: 'auto', px: { xs: 1.25, sm: 2, md: 3 }, py: { xs: 2, sm: 3 }, pb: 6 }}>

        {/* Stats bar */}
        <ConversionStatsBar stats={stats} />

        {/* Legend */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mb: 2.5, p: 1.5, borderRadius: '10px', backgroundColor: '#fff', border: '1px solid #e5e7eb' }}>
          <Typography sx={{ fontSize: '0.73rem', fontWeight: 700, color: '#374151', mr: 0.5 }}>Field status:</Typography>
          {[
            { conf: 'confirmed' as const, label: 'Confirmed — auto-detected' },
            { conf: 'uncertain' as const, label: 'Uncertain — verify manually' },
            { conf: 'missing' as const,   label: 'Missing — fill in manually' },
          ].map(({ conf, label }) => (
            <Box key={conf} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <FieldBadge confidence={conf} size={14} />
              <Typography sx={{ fontSize: '0.72rem', color: '#6b7280' }}>{label}</Typography>
            </Box>
          ))}
        </Box>

        {/* ── Personal Info ── */}
        <Accordion defaultExpanded elevation={0} sx={{ mb: 1.5, border: '1px solid #e5e7eb', borderRadius: '12px !important', '&:before': { display: 'none' }, overflow: 'hidden' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#fafafa', px: 2.5, py: 0.5, minHeight: '48px !important', '& .MuiAccordionSummary-content': { my: '10px !important' } }}>
            <SectionHead icon={<PersonIcon />} title="Personal Information" />
          </AccordionSummary>
          <AccordionDetails sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            <Grid container spacing={1.75}>
              {[
                { k: 'fullName' as const,    label: 'Full Name',    placeholder: 'John Doe' },
                { k: 'designation' as const, label: 'Designation',  placeholder: 'Senior Software Engineer' },
                { k: 'email' as const,       label: 'Email',        placeholder: 'john@example.com', type: 'email' },
                { k: 'phone' as const,       label: 'Phone',        placeholder: '+1 (555) 000-0000' },
                { k: 'location' as const,    label: 'Location',     placeholder: 'San Francisco, CA' },
                { k: 'linkedin' as const,    label: 'LinkedIn',     placeholder: 'linkedin.com/in/johndoe' },
                { k: 'github' as const,      label: 'GitHub',       placeholder: 'github.com/johndoe' },
                { k: 'portfolio' as const,   label: 'Portfolio',    placeholder: 'johndoe.dev' },
              ].map(({ k, label, placeholder, type }) => (
                <Grid item xs={12} sm={6} key={k}>
                  <ReviewField
                    label={label}
                    value={data.personalInfo[k]}
                    onChange={(v) => setPI(k, v)}
                    confidence={getConf(fieldMap, `personalInfo.${k}`)}
                    hint={getHint(fieldMap, `personalInfo.${k}`)}
                    placeholder={placeholder}
                    type={type}
                  />
                </Grid>
              ))}
            </Grid>
          </AccordionDetails>
        </Accordion>

        {/* ── Summary ── */}
        <Accordion defaultExpanded elevation={0} sx={{ mb: 1.5, border: '1px solid #e5e7eb', borderRadius: '12px !important', '&:before': { display: 'none' }, overflow: 'hidden' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#fafafa', px: 2.5, py: 0.5, minHeight: '48px !important', '& .MuiAccordionSummary-content': { my: '10px !important' } }}>
            <SectionHead icon={<SubjectIcon />} title="Professional Summary" />
          </AccordionSummary>
          <AccordionDetails sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            <ReviewField
              label="Summary"
              value={data.summary}
              onChange={(v) => setData((d) => ({ ...d, summary: v }))}
              confidence={getConf(fieldMap, 'summary')}
              hint={getHint(fieldMap, 'summary')}
              multiline rows={4}
              placeholder="Results-driven software engineer with 5+ years of experience..."
            />
          </AccordionDetails>
        </Accordion>

        {/* ── Skills ── */}
        <Accordion defaultExpanded elevation={0} sx={{ mb: 1.5, border: '1px solid #e5e7eb', borderRadius: '12px !important', '&:before': { display: 'none' }, overflow: 'hidden' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#fafafa', px: 2.5, py: 0.5, minHeight: '48px !important', '& .MuiAccordionSummary-content': { my: '10px !important' } }}>
            <SectionHead icon={<CodeIcon />} title="Skills" count={data.skills.length} />
          </AccordionSummary>
          <AccordionDetails sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            {data.skills.map((skill, i) => (
              <Box key={skill.id} sx={{ display: 'flex', gap: 1.5, mb: 1.5, alignItems: 'flex-start', p: 1.5, borderRadius: '8px', backgroundColor: '#fafafa', border: '1px solid #f0f0f0' }}>
                <Grid container spacing={1.5} sx={{ flex: 1 }}>
                  <Grid item xs={12} sm={4}>
                    <ReviewField label="Category" value={skill.category} onChange={(v) => setSkill(i, { category: v })}
                      confidence="confirmed" placeholder="Technical Skills" />
                  </Grid>
                  <Grid item xs={12} sm={8}>
                    <ReviewField label="Skills (comma-separated)" value={skill.skills} onChange={(v) => setSkill(i, { skills: v })}
                      confidence={skill.skills ? 'confirmed' : 'missing'}
                      hint={skill.skills ? undefined : 'Add relevant skills'}
                      placeholder="React, Node.js, TypeScript, AWS..." />
                  </Grid>
                </Grid>
                <IconButton size="small" onClick={() => setData((d) => ({ ...d, skills: d.skills.filter((_, j) => j !== i) }))}
                  disabled={data.skills.length === 1}
                  sx={{ color: '#ef4444', mt: 2.5, flexShrink: 0, '&:hover': { backgroundColor: '#fee2e2' }, '&.Mui-disabled': { color: '#d1d5db' } }}>
                  <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                </IconButton>
              </Box>
            ))}
            <Button size="small" startIcon={<AddIcon />} onClick={() => setData((d) => ({ ...d, skills: [...d.skills, newSkill()] }))}
              variant="outlined" sx={{ fontSize: '0.8rem', color: '#6366f1', borderColor: '#6366f1', textTransform: 'none', '&:hover': { backgroundColor: '#f5f3ff' } }}>
              Add Category
            </Button>
          </AccordionDetails>
        </Accordion>

        {/* ── Experience ── */}
        <Accordion defaultExpanded elevation={0} sx={{ mb: 1.5, border: '1px solid #e5e7eb', borderRadius: '12px !important', '&:before': { display: 'none' }, overflow: 'hidden' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#fafafa', px: 2.5, py: 0.5, minHeight: '48px !important', '& .MuiAccordionSummary-content': { my: '10px !important' } }}>
            <SectionHead icon={<WorkIcon />} title="Experience" count={data.experience.length} />
          </AccordionSummary>
          <AccordionDetails sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            {data.experience.map((exp, i) => (
              <Box key={exp.id} sx={{ mb: 2.5, p: { xs: 1.5, sm: 2 }, borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fafafa' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#6366f1' }}>Experience {i + 1}</Typography>
                    <FieldBadge confidence={getConf(fieldMap, `experience[${i}].position`)} hint={getHint(fieldMap, `experience[${i}].position`)} />
                  </Box>
                  <IconButton size="small" onClick={() => setData((d) => ({ ...d, experience: d.experience.filter((_, j) => j !== i) }))}
                    disabled={data.experience.length === 1}
                    sx={{ color: '#ef4444', '&:hover': { backgroundColor: '#fee2e2' }, '&.Mui-disabled': { color: '#d1d5db' } }}>
                    <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Box>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <ReviewField label="Position / Title" value={exp.position} onChange={(v) => setExp(i, { position: v })}
                      confidence={getConf(fieldMap, `experience[${i}].position`)}
                      hint={getHint(fieldMap, `experience[${i}].position`)} placeholder="Senior Software Engineer" />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <ReviewField label="Company" value={exp.company} onChange={(v) => setExp(i, { company: v })}
                      confidence={getConf(fieldMap, `experience[${i}].company`)}
                      hint={getHint(fieldMap, `experience[${i}].company`)} placeholder="Google Inc." />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <ReviewField label="Location" value={exp.location} onChange={(v) => setExp(i, { location: v })}
                      confidence="confirmed" placeholder="Mountain View, CA" />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <ReviewField label="Start Date" value={exp.startDate} onChange={(v) => setExp(i, { startDate: v })}
                      confidence={getConf(fieldMap, `experience[${i}].dates`)}
                      hint={getHint(fieldMap, `experience[${i}].dates`)} type="month" />
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <ReviewField label="End Date" value={exp.current ? '' : exp.endDate} onChange={(v) => setExp(i, { endDate: v })}
                      confidence={getConf(fieldMap, `experience[${i}].dates`)} type="month" />
                  </Grid>
                  <Grid item xs={12}>
                    <FormControlLabel
                      control={<Checkbox size="small" checked={exp.current} onChange={(e) => setExp(i, { current: e.target.checked })} sx={{ color: '#6366f1', '&.Mui-checked': { color: '#6366f1' } }} />}
                      label={<Typography sx={{ fontSize: '0.8rem', color: '#374151' }}>Currently working here</Typography>}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography sx={{ fontSize: '0.73rem', fontWeight: 700, color: '#6b7280', mb: 0.75 }}>
                      Bullet Points
                    </Typography>
                    {exp.bullets.map((b, bi) => {
                      const conf = getConf(fieldMap, `experience[${i}].bullets[${bi}]`);
                      return (
                        <Box key={b.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mb: 0.75 }}>
                          <FieldBadge confidence={conf} hint={getHint(fieldMap, `experience[${i}].bullets[${bi}]`)} size={15} />
                          <ReviewField label="" value={b.text} onChange={(v) => setExpBullet(i, bi, v)}
                            confidence={conf} multiline rows={1}
                            placeholder="Developed, built, optimized..." />
                          <IconButton size="small" onClick={() => removeExpBullet(i, bi)} disabled={exp.bullets.length === 1}
                            sx={{ mt: 0.25, color: '#ef4444', '&:hover': { backgroundColor: '#fee2e2' }, '&.Mui-disabled': { color: '#d1d5db' } }}>
                            <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                          </IconButton>
                        </Box>
                      );
                    })}
                    <Button size="small" startIcon={<AddIcon sx={{ fontSize: 13 }} />} onClick={() => addExpBullet(i)}
                      sx={{ fontSize: '0.73rem', color: '#6366f1', textTransform: 'none', '&:hover': { backgroundColor: '#f5f3ff' } }}>
                      Add Bullet
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            ))}
            <Button size="small" startIcon={<AddIcon />} onClick={() => setData((d) => ({ ...d, experience: [...d.experience, newExp()] }))}
              variant="outlined" sx={{ fontSize: '0.8rem', color: '#6366f1', borderColor: '#6366f1', textTransform: 'none', '&:hover': { backgroundColor: '#f5f3ff' } }}>
              Add Experience
            </Button>
          </AccordionDetails>
        </Accordion>

        {/* ── Projects ── */}
        <Accordion defaultExpanded elevation={0} sx={{ mb: 1.5, border: '1px solid #e5e7eb', borderRadius: '12px !important', '&:before': { display: 'none' }, overflow: 'hidden' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#fafafa', px: 2.5, py: 0.5, minHeight: '48px !important', '& .MuiAccordionSummary-content': { my: '10px !important' } }}>
            <SectionHead icon={<FolderIcon />} title="Projects" count={data.projects.length} />
          </AccordionSummary>
          <AccordionDetails sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            {data.projects.map((proj, i) => (
              <Box key={proj.id} sx={{ mb: 2.5, p: { xs: 1.5, sm: 2 }, borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fafafa' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#6366f1' }}>Project {i + 1}</Typography>
                  <IconButton size="small" onClick={() => setData((d) => ({ ...d, projects: d.projects.filter((_, j) => j !== i) }))}
                    disabled={data.projects.length === 1}
                    sx={{ color: '#ef4444', '&:hover': { backgroundColor: '#fee2e2' }, '&.Mui-disabled': { color: '#d1d5db' } }}>
                    <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Box>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <ReviewField label="Project Name" value={proj.name} onChange={(v) => setProj(i, { name: v })}
                      confidence={getConf(fieldMap, `projects[${i}].name`)}
                      hint={getHint(fieldMap, `projects[${i}].name`)} placeholder="E-Commerce Platform" />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <ReviewField label="Tech Stack" value={proj.techStack} onChange={(v) => setProj(i, { techStack: v })}
                      confidence={getConf(fieldMap, `projects[${i}].techStack`)}
                      hint={getHint(fieldMap, `projects[${i}].techStack`)} placeholder="React, Node.js, PostgreSQL" />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <ReviewField label="Live URL" value={proj.liveUrl} onChange={(v) => setProj(i, { liveUrl: v })}
                      confidence="confirmed" placeholder="https://project.com" />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <ReviewField label="Repository URL" value={proj.repoUrl} onChange={(v) => setProj(i, { repoUrl: v })}
                      confidence="confirmed" placeholder="https://github.com/..." />
                  </Grid>
                  <Grid item xs={12}>
                    <Typography sx={{ fontSize: '0.73rem', fontWeight: 700, color: '#6b7280', mb: 0.75 }}>Bullet Points</Typography>
                    {proj.bullets.map((b, bi) => (
                      <Box key={b.id} sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mb: 0.75 }}>
                        <FieldBadge confidence={getConf(fieldMap, `projects[${i}].bullets[${bi}]`)} size={15} />
                        <ReviewField label="" value={b.text} onChange={(v) => setProjBullet(i, bi, v)}
                          confidence={getConf(fieldMap, `projects[${i}].bullets[${bi}]`)}
                          multiline rows={1} placeholder="Describe a key feature or impact..." />
                        <IconButton size="small" onClick={() => removeProjBullet(i, bi)} disabled={proj.bullets.length === 1}
                          sx={{ mt: 0.25, color: '#ef4444', '&:hover': { backgroundColor: '#fee2e2' }, '&.Mui-disabled': { color: '#d1d5db' } }}>
                          <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Box>
                    ))}
                    <Button size="small" startIcon={<AddIcon sx={{ fontSize: 13 }} />} onClick={() => addProjBullet(i)}
                      sx={{ fontSize: '0.73rem', color: '#6366f1', textTransform: 'none', '&:hover': { backgroundColor: '#f5f3ff' } }}>
                      Add Bullet
                    </Button>
                  </Grid>
                </Grid>
              </Box>
            ))}
            <Button size="small" startIcon={<AddIcon />} onClick={() => setData((d) => ({ ...d, projects: [...d.projects, newProj()] }))}
              variant="outlined" sx={{ fontSize: '0.8rem', color: '#6366f1', borderColor: '#6366f1', textTransform: 'none', '&:hover': { backgroundColor: '#f5f3ff' } }}>
              Add Project
            </Button>
          </AccordionDetails>
        </Accordion>

        {/* ── Education ── */}
        <Accordion defaultExpanded elevation={0} sx={{ mb: 1.5, border: '1px solid #e5e7eb', borderRadius: '12px !important', '&:before': { display: 'none' }, overflow: 'hidden' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#fafafa', px: 2.5, py: 0.5, minHeight: '48px !important', '& .MuiAccordionSummary-content': { my: '10px !important' } }}>
            <SectionHead icon={<SchoolIcon />} title="Education" count={data.education.length} />
          </AccordionSummary>
          <AccordionDetails sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            {data.education.map((edu, i) => (
              <Box key={edu.id} sx={{ mb: 2, p: { xs: 1.5, sm: 2 }, borderRadius: '10px', border: '1px solid #e5e7eb', backgroundColor: '#fafafa' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: '#6366f1' }}>Education {i + 1}</Typography>
                  <IconButton size="small" onClick={() => setData((d) => ({ ...d, education: d.education.filter((_, j) => j !== i) }))}
                    disabled={data.education.length === 1}
                    sx={{ color: '#ef4444', '&:hover': { backgroundColor: '#fee2e2' }, '&.Mui-disabled': { color: '#d1d5db' } }}>
                    <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Box>
                <Grid container spacing={1.5}>
                  <Grid item xs={12}>
                    <ReviewField label="Institution" value={edu.institution} onChange={(v) => setEdu(i, { institution: v })}
                      confidence={getConf(fieldMap, `education[${i}].institution`)} placeholder="MIT" />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <ReviewField label="Degree" value={edu.degree} onChange={(v) => setEdu(i, { degree: v })}
                      confidence={getConf(fieldMap, `education[${i}].degree`)}
                      hint={getHint(fieldMap, `education[${i}].degree`)} placeholder="Bachelor of Science" />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <ReviewField label="Field of Study" value={edu.field} onChange={(v) => setEdu(i, { field: v })}
                      confidence={edu.field ? 'confirmed' : 'uncertain'} placeholder="Computer Science" />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <ReviewField label="Location" value={edu.location} onChange={(v) => setEdu(i, { location: v })}
                      confidence="confirmed" placeholder="Cambridge, MA" />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <ReviewField label="End / Graduation Date" value={edu.endDate} onChange={(v) => setEdu(i, { endDate: v })}
                      confidence={getConf(fieldMap, `education[${i}].dates`)}
                      hint={getHint(fieldMap, `education[${i}].dates`)} type="month" />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <ReviewField label="GPA" value={edu.gpa} onChange={(v) => setEdu(i, { gpa: v })}
                      confidence={getConf(fieldMap, `education[${i}].gpa`)} placeholder="3.8" />
                  </Grid>
                </Grid>
              </Box>
            ))}
            <Button size="small" startIcon={<AddIcon />} onClick={() => setData((d) => ({ ...d, education: [...d.education, newEdu()] }))}
              variant="outlined" sx={{ fontSize: '0.8rem', color: '#6366f1', borderColor: '#6366f1', textTransform: 'none', '&:hover': { backgroundColor: '#f5f3ff' } }}>
              Add Education
            </Button>
          </AccordionDetails>
        </Accordion>

        {/* ── Certifications ── */}
        {data.certifications.length > 0 && (
          <Accordion elevation={0} sx={{ mb: 1.5, border: '1px solid #e5e7eb', borderRadius: '12px !important', '&:before': { display: 'none' }, overflow: 'hidden' }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#fafafa', px: 2.5, py: 0.5, minHeight: '48px !important', '& .MuiAccordionSummary-content': { my: '10px !important' } }}>
              <SectionHead icon={<VerifiedIcon />} title="Certifications" count={data.certifications.length} />
            </AccordionSummary>
            <AccordionDetails sx={{ p: { xs: 1.75, sm: 2.5 } }}>
              {data.certifications.map((cert, i) => (
                <Box key={cert.id} sx={{ display: 'flex', gap: 1.5, mb: 1.5, alignItems: 'flex-start', p: 1.5, borderRadius: '8px', backgroundColor: '#fafafa', border: '1px solid #f0f0f0' }}>
                  <Grid container spacing={1.5} sx={{ flex: 1 }}>
                    <Grid item xs={12} sm={6}>
                      <ReviewField label="Certification Name" value={cert.name}
                        onChange={(v) => setData((d) => { const c = [...d.certifications]; c[i] = { ...c[i], name: v }; return { ...d, certifications: c }; })}
                        confidence={getConf(fieldMap, `certifications[${i}].name`)} placeholder="AWS Solutions Architect" />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <ReviewField label="Issuer" value={cert.issuer}
                        onChange={(v) => setData((d) => { const c = [...d.certifications]; c[i] = { ...c[i], issuer: v }; return { ...d, certifications: c }; })}
                        confidence={getConf(fieldMap, `certifications[${i}].issuer`)}
                        hint={getHint(fieldMap, `certifications[${i}].issuer`)} placeholder="Amazon Web Services" />
                    </Grid>
                  </Grid>
                  <IconButton size="small" onClick={() => setData((d) => ({ ...d, certifications: d.certifications.filter((_, j) => j !== i) }))}
                    sx={{ color: '#ef4444', mt: 2.5, flexShrink: 0, '&:hover': { backgroundColor: '#fee2e2' } }}>
                    <DeleteOutlineIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Box>
              ))}
            </AccordionDetails>
          </Accordion>
        )}

        {/* ── Improvements Applied ── */}
        <Accordion elevation={0} sx={{ mb: 1.5, border: '1px solid #e5e7eb', borderRadius: '12px !important', '&:before': { display: 'none' }, overflow: 'hidden' }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ backgroundColor: '#fafafa', px: 2.5, py: 0.5, minHeight: '48px !important', '& .MuiAccordionSummary-content': { my: '10px !important' } }}>
            <SectionHead icon={<AutoAwesomeIcon />} title="ATS Improvements Applied" count={improvements.length} />
          </AccordionSummary>
          <AccordionDetails sx={{ p: { xs: 1.75, sm: 2.5 } }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
              {improvements.map((imp, i) => {
                const typeConfig = {
                  reordered:    { color: '#6366f1', bg: '#f5f3ff', border: '#c7d2fe' },
                  standardized: { color: '#059669', bg: '#f0fdf4', border: '#bbf7d0' },
                  enhanced:     { color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
                  missing:      { color: '#dc2626', bg: '#fef2f2', border: '#fca5a5' },
                  uncertain:    { color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
                }[imp.type];
                return (
                  <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1, borderRadius: '6px', border: `1px solid ${typeConfig.border}`, backgroundColor: typeConfig.bg }}>
                    <Chip label={imp.type} size="small" sx={{ height: 18, fontSize: '0.6rem', fontWeight: 700, backgroundColor: typeConfig.color, color: '#fff', flexShrink: 0 }} />
                    <Typography sx={{ fontSize: '0.75rem', color: '#374151' }}>{imp.message}</Typography>
                  </Box>
                );
              })}
            </Box>
          </AccordionDetails>
        </Accordion>

        {/* Bottom Apply button */}
        <Box sx={{ pt: 2, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
          <Button
            variant="contained"
            size="large"
            startIcon={<CheckIcon />}
            onClick={() => onApply(data)}
            fullWidth
            sx={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              color: '#fff', fontWeight: 700, fontSize: '0.9375rem',
              textTransform: 'none', py: 1.5, borderRadius: '10px',
              boxShadow: '0 4px 14px rgba(99,102,241,0.35)',
              '&:hover': { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' },
            }}
          >
            Apply to Resume Builder
          </Button>
          <Button
            variant="outlined"
            size="large"
            onClick={onBack}
            sx={{
              color: '#6b7280', borderColor: '#d1d5db',
              textTransform: 'none', fontWeight: 600, py: 1.5,
              borderRadius: '10px', flexShrink: 0,
              '&:hover': { borderColor: '#9ca3af' },
            }}
          >
            Back
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default ConversionReview;

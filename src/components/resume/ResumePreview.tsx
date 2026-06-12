import React from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { formatDate } from '@/utils/resumeHelpers';

/*
  A4 layout strategy
  ─────────────────────────────────────────────────────────────
  Page   : 210 × 297 mm
  Margins: 10mm top/bottom, 12mm left/right  → 180mm usable width
  Target : fit a typical resume (summary + 2–3 jobs + edu + skills)
           on ONE page. Overflow to page 2 only when content demands it.

  Space budget for one A4 page (in approximate pt at 96dpi / 1pt≈1.333px):
    Usable height ≈ 277mm ≈ 785pt
    Header block  ≈  38pt  (name 16pt + designation 10pt + contact 8pt + gaps)
    Per section   ≈  12pt  (heading 9pt + 1pt border + 2pt gap)
    Per entry     ≈  22pt  (title row 10pt + 2 bullets×9pt + gaps)
    → 3 sections × 12pt + 6 entries × 22pt = 168pt
    → header 38 + sections 168 = 206pt  ← well inside 785pt budget

  Key decisions:
    • font-size 9.5pt body  (was 10–10.5pt) — saves ~8% vertical
    • line-height 1.25      (was 1.35–1.4)  — saves ~7% per line
    • section margin-top 5pt (was 7pt)
    • entry margin-bottom 4pt (was 6pt)
    • bullet margin-bottom 1pt (was 1.5pt)
    • padding 10mm 12mm     (was 12mm 15mm) — saves ~14mm vertically
    • NO min-height on the container — let content decide height;
      the PDF slicer measures actual canvas height, so a short resume
      produces a short canvas → exactly 1 PDF page.
  ─────────────────────────────────────────────────────────────
*/

const PREVIEW_STYLES = `
  .resume-preview * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  /* Container — NO min-height. Height is driven purely by content.
     The PDF export measures the actual rendered height and slices it
     into A4 pages, so a short resume stays on one page. */
  .resume-preview {
    font-family: 'Times New Roman', Times, serif;
    font-size: 9.5pt;
    line-height: 1.25;
    color: #000;
    background: #fff;
    width: 210mm;
    /* min-height intentionally omitted */
    padding: 10mm 12mm;
  }

  /* ── Header ── */
  .resume-header {
    text-align: center;
    margin-bottom: 4pt;
  }
  .resume-name {
    font-size: 15pt;
    font-weight: 700;
    letter-spacing: 0.4pt;
    text-transform: uppercase;
    margin-bottom: 1.5pt;
  }
  .resume-designation {
    font-size: 9.5pt;
    font-weight: 400;
    margin-bottom: 3pt;
    color: #111;
  }
  .resume-contact {
    font-size: 8pt;
    color: #000;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0;
    line-height: 1.3;
  }
  .resume-contact-item {
    display: inline;
  }
  .resume-contact-sep {
    margin: 0 4pt;
    color: #555;
  }

  /* ── Section wrapper ── */
  .resume-section {
    margin-top: 5pt;
    page-break-inside: avoid;
  }
  .resume-section-title {
    font-size: 9.5pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.7pt;
    border-bottom: 1pt solid #000;
    padding-bottom: 1pt;
    margin-bottom: 3pt;
  }

  /* ── Entry (job / project / edu) ── */
  .resume-entry {
    margin-bottom: 4pt;
    page-break-inside: avoid;
  }
  .resume-entry-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 4pt;
  }
  .resume-entry-left {
    flex: 1;
    min-width: 0;
  }
  .resume-entry-title {
    font-weight: 700;
    font-size: 9.5pt;
  }
  .resume-entry-subtitle {
    font-style: italic;
    font-size: 9pt;
  }
  .resume-entry-date {
    font-size: 8.5pt;
    color: #000;
    white-space: nowrap;
    flex-shrink: 0;
  }
  .resume-entry-location {
    font-size: 8.5pt;
    color: #333;
    margin-top: 0.5pt;
  }

  /* ── Bullets ── */
  .resume-bullets {
    margin-top: 1.5pt;
    padding-left: 12pt;
  }
  .resume-bullet {
    font-size: 9pt;
    line-height: 1.25;
    margin-bottom: 1pt;
    list-style-type: disc;
  }

  /* ── Skills ── */
  .resume-skills-row {
    font-size: 9pt;
    line-height: 1.3;
    margin-bottom: 2pt;
  }
  .resume-skills-cat {
    font-weight: 700;
  }

  /* ── Summary ── */
  .resume-summary {
    font-size: 9pt;
    line-height: 1.3;
    text-align: justify;
  }

  /* ── Languages ── */
  .resume-lang-row {
    display: flex;
    flex-wrap: wrap;
    gap: 10pt;
  }
  .resume-lang-item {
    font-size: 9pt;
  }

  /* ── Misc ── */
  .resume-interests {
    font-size: 9pt;
    line-height: 1.3;
  }
  .resume-cert-entry {
    font-size: 9pt;
    line-height: 1.3;
    margin-bottom: 2pt;
  }
  .resume-ach-entry {
    font-size: 9pt;
    line-height: 1.3;
    margin-bottom: 2pt;
  }

  @media print {
    .resume-preview {
      padding: 10mm 12mm;
    }
  }
`;

const ResumePreview: React.FC = () => {
  const store = useResumeStore();
  const {
    personalInfo,
    summary,
    skills,
    experience,
    projects,
    education,
    certifications,
    achievements,
    languages,
    interests,
    customSections,
    sectionOrder,
  } = store;

  const visibleSections = [...sectionOrder]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const contactItems: string[] = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.linkedin,
    personalInfo.github,
    personalInfo.portfolio,
  ].filter(Boolean);

  const renderSection = (sectionKey: string) => {
    switch (sectionKey) {
      case 'summary':
        if (!summary) return null;
        return (
          <div className="resume-section" key="summary">
            <div className="resume-section-title">Professional Summary</div>
            <p className="resume-summary">{summary}</p>
          </div>
        );

      case 'skills': {
        const hasSkills = skills.some((s) => s.skills);
        if (!hasSkills) return null;
        return (
          <div className="resume-section" key="skills">
            <div className="resume-section-title">Skills</div>
            {skills.map((s) =>
              s.skills ? (
                <div key={s.id} className="resume-skills-row">
                  {s.category && <span className="resume-skills-cat">{s.category}: </span>}
                  <span>{s.skills}</span>
                </div>
              ) : null
            )}
          </div>
        );
      }

      case 'experience': {
        const hasExp = experience.some((e) => e.company || e.position);
        if (!hasExp) return null;
        return (
          <div className="resume-section" key="experience">
            <div className="resume-section-title">Experience</div>
            {experience.map((exp) => {
              if (!exp.company && !exp.position) return null;
              const start = formatDate(exp.startDate);
              const end = exp.current ? 'Present' : formatDate(exp.endDate);
              const dateStr = start || end ? `${start}${start && end ? ' – ' : ''}${end}` : '';
              return (
                <div key={exp.id} className="resume-entry">
                  <div className="resume-entry-header">
                    <div className="resume-entry-left">
                      <span className="resume-entry-title">{exp.position}</span>
                      {exp.company && (
                        <span className="resume-entry-subtitle">
                          {exp.position ? ', ' : ''}{exp.company}
                        </span>
                      )}
                    </div>
                    {dateStr && <span className="resume-entry-date">{dateStr}</span>}
                  </div>
                  {exp.location && (
                    <div className="resume-entry-location">{exp.location}</div>
                  )}
                  {exp.bullets.some((b) => b.text) && (
                    <ul className="resume-bullets">
                      {exp.bullets.filter((b) => b.text).map((b) => (
                        <li key={b.id} className="resume-bullet">{b.text}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      case 'projects': {
        const hasProjects = projects.some((p) => p.name);
        if (!hasProjects) return null;
        return (
          <div className="resume-section" key="projects">
            <div className="resume-section-title">Projects</div>
            {projects.map((proj) => {
              if (!proj.name) return null;
              const start = formatDate(proj.startDate);
              const end = formatDate(proj.endDate);
              const dateStr = start || end ? `${start}${start && end ? ' – ' : ''}${end}` : '';
              return (
                <div key={proj.id} className="resume-entry">
                  <div className="resume-entry-header">
                    <div className="resume-entry-left">
                      <span className="resume-entry-title">{proj.name}</span>
                      {proj.techStack && (
                        <span className="resume-entry-subtitle"> | {proj.techStack}</span>
                      )}
                    </div>
                    {dateStr && <span className="resume-entry-date">{dateStr}</span>}
                  </div>
                  {(proj.liveUrl || proj.repoUrl) && (
                    <div className="resume-entry-location">
                      {proj.liveUrl && <span>Live: {proj.liveUrl}</span>}
                      {proj.liveUrl && proj.repoUrl && <span> | </span>}
                      {proj.repoUrl && <span>Repo: {proj.repoUrl}</span>}
                    </div>
                  )}
                  {proj.bullets.some((b) => b.text) && (
                    <ul className="resume-bullets">
                      {proj.bullets.filter((b) => b.text).map((b) => (
                        <li key={b.id} className="resume-bullet">{b.text}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      case 'education': {
        const hasEdu = education.some((e) => e.institution);
        if (!hasEdu) return null;
        return (
          <div className="resume-section" key="education">
            <div className="resume-section-title">Education</div>
            {education.map((edu) => {
              if (!edu.institution) return null;
              const degreeStr = [edu.degree, edu.field ? `in ${edu.field}` : '']
                .filter(Boolean)
                .join(' ');
              const start = formatDate(edu.startDate);
              const end = formatDate(edu.endDate);
              const dateStr = start || end ? `${start}${start && end ? ' – ' : ''}${end}` : '';
              return (
                <div key={edu.id} className="resume-entry">
                  <div className="resume-entry-header">
                    <div className="resume-entry-left">
                      <span className="resume-entry-title">{edu.institution}</span>
                      {edu.location && (
                        <span className="resume-entry-subtitle">, {edu.location}</span>
                      )}
                    </div>
                    {dateStr && <span className="resume-entry-date">{dateStr}</span>}
                  </div>
                  <div>
                    {degreeStr && (
                      <span className="resume-entry-subtitle">{degreeStr}</span>
                    )}
                    {edu.gpa && (
                      <span style={{ fontSize: '8.5pt' }}> | GPA: {edu.gpa}</span>
                    )}
                  </div>
                  {edu.bullets.some((b) => b.text) && (
                    <ul className="resume-bullets">
                      {edu.bullets.filter((b) => b.text).map((b) => (
                        <li key={b.id} className="resume-bullet">{b.text}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        );
      }

      case 'certifications': {
        if (!certifications.some((c) => c.name)) return null;
        return (
          <div className="resume-section" key="certifications">
            <div className="resume-section-title">Certifications</div>
            {certifications.map((cert) =>
              cert.name ? (
                <div key={cert.id} className="resume-cert-entry">
                  <span className="resume-entry-title">{cert.name}</span>
                  {cert.issuer && <span> – {cert.issuer}</span>}
                  {cert.date && (
                    <span style={{ color: '#333' }}> ({formatDate(cert.date)})</span>
                  )}
                  {cert.credentialId && (
                    <span style={{ fontSize: '8pt', color: '#444' }}>
                      {' '}| ID: {cert.credentialId}
                    </span>
                  )}
                </div>
              ) : null
            )}
          </div>
        );
      }

      case 'achievements': {
        if (!achievements.some((a) => a.title)) return null;
        return (
          <div className="resume-section" key="achievements">
            <div className="resume-section-title">Achievements</div>
            {achievements.map((ach) =>
              ach.title ? (
                <div key={ach.id} className="resume-ach-entry">
                  <span className="resume-entry-title">{ach.title}</span>
                  {ach.date && (
                    <span style={{ fontSize: '8pt', color: '#444' }}>
                      {' '}({formatDate(ach.date)})
                    </span>
                  )}
                  {ach.description && <span>: {ach.description}</span>}
                </div>
              ) : null
            )}
          </div>
        );
      }

      case 'languages': {
        if (!languages.some((l) => l.language)) return null;
        return (
          <div className="resume-section" key="languages">
            <div className="resume-section-title">Languages</div>
            <div className="resume-lang-row">
              {languages.filter((l) => l.language).map((l) => (
                <span key={l.id} className="resume-lang-item">
                  <strong>{l.language}</strong> ({l.proficiency})
                </span>
              ))}
            </div>
          </div>
        );
      }

      case 'interests': {
        if (!interests) return null;
        return (
          <div className="resume-section" key="interests">
            <div className="resume-section-title">Interests</div>
            <p className="resume-interests">{interests}</p>
          </div>
        );
      }

      default: {
        if (sectionKey.startsWith('custom_')) {
          const sectionId = sectionKey.replace('custom_', '');
          const section = customSections.find((s) => s.id === sectionId);
          if (!section) return null;
          const meta = sectionOrder.find((s) => s.key === sectionKey);
          return (
            <div className="resume-section" key={sectionKey}>
              <div className="resume-section-title">{meta?.label || section.title}</div>
              {section.bullets.some((b) => b.text) && (
                <ul className="resume-bullets">
                  {section.bullets.filter((b) => b.text).map((b) => (
                    <li key={b.id} className="resume-bullet">{b.text}</li>
                  ))}
                </ul>
              )}
            </div>
          );
        }
        return null;
      }
    }
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PREVIEW_STYLES }} />
      <div id="resume-preview-content" className="resume-preview">
        {/* Header */}
        <div className="resume-header">
          {personalInfo.fullName && (
            <div className="resume-name">{personalInfo.fullName}</div>
          )}
          {personalInfo.designation && (
            <div className="resume-designation">{personalInfo.designation}</div>
          )}
          {contactItems.length > 0 && (
            <div className="resume-contact">
              {contactItems.map((item, i) => (
                <React.Fragment key={i}>
                  <span className="resume-contact-item">{item}</span>
                  {i < contactItems.length - 1 && (
                    <span className="resume-contact-sep">|</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>

        {/* Dynamic Sections */}
        {visibleSections.map((s) => renderSection(s.key))}
      </div>
    </>
  );
};

export default ResumePreview;

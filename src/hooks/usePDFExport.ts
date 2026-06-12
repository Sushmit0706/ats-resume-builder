// import { useCallback } from 'react';
// import { useResumeStore } from '@/store/resumeStore';
// import { formatDate } from '@/utils/resumeHelpers';
// import type { ResumeData } from '@/types/resume';

// // ─────────────────────────────────────────────────────────────────────────────
// // UNIT SYSTEM
// // jsPDF uses mm. All constants below are in mm.
// // pt → mm: multiply by 0.3528  (1 pt = 1/72 inch = 25.4/72 mm ≈ 0.3528 mm)
// // ─────────────────────────────────────────────────────────────────────────────

// const PW = 210;           // A4 width mm
// const PH = 297;           // A4 height mm
// const ML = 14;            // left margin  — matches preview padding: 10mm 12mm (use 14 for breathing room)
// const MR = 14;            // right margin
// const MT = 12;            // top margin
// const MB = 12;            // bottom margin
// const CW = PW - ML - MR; // 182 mm usable content width

// const pt = (p: number) => p * 0.3528;  // pt → mm

// // ── Font sizes (pt) ── exactly matching ResumePreview CSS ──────────────────
// const FS_NAME    = 15;    // .resume-name
// const FS_DESIG   = 9.5;  // .resume-designation
// const FS_CONTACT = 8;    // .resume-contact
// const FS_SECHDR  = 9.5;  // .resume-section-title
// const FS_BODY    = 9.5;  // .resume-entry-title
// const FS_TEXT    = 9;    // bullets / summary / skills / subtitle
// const FS_SMALL   = 8.5;  // dates / location / entry-subtitle
// const FS_TINY    = 8;    // cert credentialId

// // ── Line heights ────────────────────────────────────────────────────────────
// // jsPDF text Y = baseline. We need to step down by one full line height
// // between consecutive lines.  CSS line-height:1.25 means each line box
// // is 1.25 × font-size tall. We use that as our step.
// const lh = (fsPt: number, ratio = 1.25) => pt(fsPt) * ratio;

// const LH_NAME    = lh(FS_NAME,    1.15); // name is large, tighter looks better
// const LH_DESIG   = lh(FS_DESIG,  1.3);
// const LH_CONTACT = lh(FS_CONTACT, 1.4); // contact wraps, needs generous height
// const LH_SECHDR  = lh(FS_SECHDR, 1.2);
// const LH_BODY    = lh(FS_BODY,   1.25);
// const LH_TEXT    = lh(FS_TEXT,   1.3);  // bullets/summary/skills
// const LH_SMALL   = lh(FS_SMALL,  1.25);

// // ── Spacing (pt → mm) ── matching preview CSS exactly ────────────────────
// const HEADER_MB    = pt(3);   // after contact block before first section
// const SEC_MT       = pt(6);   // .resume-section margin-top: 5pt  (tiny boost)
// const SEC_RULE_GAP = pt(2);   // gap between rule line and first content line
// const ENT_MB       = pt(5);   // .resume-entry margin-bottom: 4pt
// const BUL_MT       = pt(2);   // .resume-bullets margin-top: 1.5pt
// const BUL_MB       = pt(1);   // bullet margin-bottom: 1pt
// const BUL_INDENT   = pt(10);  // .resume-bullets padding-left: 12pt (slightly less)
// const SKILL_MB     = pt(2.5); // .resume-skills-row margin-bottom: 2pt
// const MISC_MB      = pt(2);   // cert / ach margin-bottom

// export const usePDFExport = () => {
//   const resumeData = useResumeStore((s): ResumeData => ({
//     personalInfo:   s.personalInfo,
//     summary:        s.summary,
//     skills:         s.skills,
//     experience:     s.experience,
//     projects:       s.projects,
//     education:      s.education,
//     certifications: s.certifications,
//     achievements:   s.achievements,
//     languages:      s.languages,
//     interests:      s.interests,
//     customSections: s.customSections,
//     sectionOrder:   s.sectionOrder,
//   }));

//   const exportPDF = useCallback(
//     async (_elementId: string, fileName = 'resume.pdf') => {
//       try {
//         const { default: jsPDF } = await import('jspdf');

//         const pdf = new jsPDF({
//           orientation: 'portrait',
//           unit:        'mm',
//           format:      'a4',
//           compress:    true,
//         });

//         // ── State ───────────────────────────────────────────────────────────
//         let y = MT;

//         // ── Helpers ─────────────────────────────────────────────────────────

//         /** Add a new page and reset y */
//         const newPage = () => { pdf.addPage(); y = MT; };

//         /**
//          * Check if `needed` mm fits on the current page.
//          * If not, start a new page.
//          */
//         const guard = (needed: number) => {
//           if (y + needed > PH - MB) newPage();
//         };

//         /** Draw a 0.2mm horizontal rule spanning the full content width */
//         const hRule = (thickness = 0.25) => {
//           pdf.setDrawColor(0, 0, 0);
//           pdf.setLineWidth(thickness);
//           pdf.line(ML, y, ML + CW, y);
//         };

//         /**
//          * Set font and size.
//          * jsPDF built-in font: 'times' supports normal / bold / italic / bolditalic
//          */
//         const setFont = (
//           style: 'normal' | 'bold' | 'italic' | 'bolditalic',
//           sizePt: number
//         ) => {
//           pdf.setFont('times', style);
//           pdf.setFontSize(sizePt);
//         };

//         /**
//          * Write a single line of text.
//          * `x` defaults to ML. `align` defaults to 'left'.
//          * DOES NOT advance y — caller must do that.
//          */
//         const writeLine = (
//           text: string,
//           x: number,
//           lineY: number,
//           opts?: { align?: 'left' | 'center' | 'right'; maxWidth?: number }
//         ) => {
//           if (!text?.trim()) return;
//           pdf.text(text, x, lineY, {
//             align:    opts?.align    ?? 'left',
//             maxWidth: opts?.maxWidth,
//           });
//         };

//         /**
//          * Wrap text to maxW and render each line, advancing y by lineH after each.
//          * Returns number of lines printed.
//          */
//         const textBlock = (
//           text: string,
//           x: number,
//           maxW: number,
//           sizePt: number,
//           style: 'normal' | 'bold' | 'italic' | 'bolditalic',
//           lineH: number,
//         ): number => {
//           if (!text?.trim()) return 0;
//           setFont(style, sizePt);
//           const lines: string[] = pdf.splitTextToSize(text.trim(), maxW);
//           for (const ln of lines) {
//             guard(lineH);
//             pdf.text(ln, x, y);
//             y += lineH;
//           }
//           return lines.length;
//         };

//         /**
//          * Section heading:
//          *   margin-top + bold uppercase text + thin rule below
//          * Mirrors .resume-section / .resume-section-title in CSS.
//          */
//         const sectionHeader = (title: string) => {
//           y += SEC_MT;
//           guard(LH_SECHDR + SEC_RULE_GAP + LH_TEXT); // at minimum fit header + one line
//           setFont('bold', FS_SECHDR);
//           writeLine(title.toUpperCase(), ML, y);
//           y += pt(1);   // padding-bottom of title before rule
//           hRule(0.3);
//           y += SEC_RULE_GAP; // gap after rule before content
//         };

//         /**
//          * Render a bullet list.
//          * Mirrors .resume-bullets padding-left:12pt, .resume-bullet disc.
//          */
//         const bulletList = (bullets: Array<{ text: string }>) => {
//           const items = bullets.filter((b) => b.text?.trim());
//           if (!items.length) return;
//           y += BUL_MT;
//           setFont('normal', FS_TEXT);
//           for (const b of items) {
//             const lines: string[] = pdf.splitTextToSize(b.text.trim(), CW - BUL_INDENT);
//             if (!lines.length) continue;
//             guard(LH_TEXT * lines.length + BUL_MB);
//             // Bullet dot — positioned at half-indent
//             pdf.text('\u2022', ML + BUL_INDENT * 0.4, y);
//             // First line text
//             pdf.text(lines[0], ML + BUL_INDENT, y);
//             y += LH_TEXT;
//             // Continuation lines (wrapped)
//             for (let i = 1; i < lines.length; i++) {
//               pdf.text(lines[i], ML + BUL_INDENT, y);
//               y += LH_TEXT;
//             }
//             y += BUL_MB;
//           }
//         };

//         /**
//          * Entry header: left side (title + subtitle inline) and right-aligned date.
//          * This mirrors:
//          *   display:flex justify-content:space-between align-items:baseline
//          *   .resume-entry-title bold 9.5pt + .resume-entry-subtitle italic 9pt
//          *   .resume-entry-date 8.5pt right
//          *
//          * The key insight: draw all text at the SAME y (baseline) before advancing.
//          */
//         const entryHeader = (
//           titleBold: string,
//           subtitleItalic: string,
//           dateRight: string,
//           subtitleFsPt = FS_TEXT,
//         ) => {
//           guard(LH_BODY + LH_SMALL);

//           // Measure date width first so we know how much room the title has
//           setFont('normal', FS_SMALL);
//           const dateW = dateRight ? pdf.getTextWidth(dateRight) + 1 : 0;
//           const titleMaxW = CW - dateW;

//           // Title (bold, body size)
//           setFont('bold', FS_BODY);
//           const titleLines: string[] = pdf.splitTextToSize(titleBold || '', titleMaxW);
//           const firstTitleLine = titleLines[0] ?? '';

//           // How wide is the first title line so we can append subtitle
//           const titleLineW = pdf.getTextWidth(firstTitleLine);

//           // Subtitle: italic, slightly smaller — appended right after title on same line
//           setFont('italic', subtitleFsPt);
//           const subtitleStr = subtitleItalic || '';

//           // Render title line
//           setFont('bold', FS_BODY);
//           pdf.text(firstTitleLine, ML, y);

//           // Render subtitle on same baseline
//           if (subtitleStr) {
//             setFont('italic', subtitleFsPt);
//             pdf.text(subtitleStr, ML + titleLineW, y);
//           }

//           // Render date right-aligned on same baseline
//           if (dateRight) {
//             setFont('normal', FS_SMALL);
//             pdf.text(dateRight, ML + CW, y, { align: 'right' });
//           }

//           y += LH_BODY;

//           // If title wrapped to multiple lines, render those (no date repeat)
//           if (titleLines.length > 1) {
//             setFont('bold', FS_BODY);
//             for (let i = 1; i < titleLines.length; i++) {
//               guard(LH_BODY);
//               pdf.text(titleLines[i], ML, y);
//               y += LH_BODY;
//             }
//           }
//         };

//         // ── Pull resume data ─────────────────────────────────────────────────
//         const {
//           personalInfo: pi,
//           summary, skills, experience, projects,
//           education, certifications, achievements, languages, interests,
//           customSections, sectionOrder,
//         } = resumeData;

//         // ════════════════════════════════════════════════════════════════════
//         // HEADER BLOCK
//         // ════════════════════════════════════════════════════════════════════

//         // Name — 15pt bold uppercase centred
//         if (pi.fullName?.trim()) {
//           setFont('bold', FS_NAME);
//           writeLine(pi.fullName.trim().toUpperCase(), PW / 2, y, { align: 'center' });
//           y += LH_NAME;
//         }

//         // Designation — 9.5pt normal centred
//         if (pi.designation?.trim()) {
//           setFont('normal', FS_DESIG);
//           writeLine(pi.designation.trim(), PW / 2, y, { align: 'center' });
//           y += LH_DESIG;
//           y += pt(1.5); // small gap after designation
//         }

//         // Contact line — 8pt, centred, items joined by  " | "
//         const contactParts = [
//           pi.email, pi.phone, pi.location, pi.linkedin, pi.github, pi.portfolio,
//         ].filter(Boolean) as string[];

//         if (contactParts.length) {
//           setFont('normal', FS_CONTACT);
//           const contactStr = contactParts.join('  |  ');
//           const contactLines: string[] = pdf.splitTextToSize(contactStr, CW);
//           for (const cl of contactLines) {
//             guard(LH_CONTACT);
//             writeLine(cl, PW / 2, y, { align: 'center' });
//             y += LH_CONTACT;
//           }
//         }

//         // Thin rule below the entire header block (mirrors the visual separator
//         // between header and first section in the preview)
//         y += HEADER_MB;
//         hRule(0.35);
//         y += pt(3); // small gap after header rule

//         // ════════════════════════════════════════════════════════════════════
//         // DYNAMIC SECTIONS  (respects user order + visibility)
//         // ════════════════════════════════════════════════════════════════════
//         const visibleSections = [...sectionOrder]
//           .sort((a, b) => a.order - b.order)
//           .filter((s) => s.visible);

//         for (const sec of visibleSections) {
//           const key = sec.key;

//           // ── SUMMARY ────────────────────────────────────────────────────────
//           if (key === 'summary') {
//             if (!summary?.trim()) continue;
//             sectionHeader('Professional Summary');
//             setFont('normal', FS_TEXT);
//             const lines: string[] = pdf.splitTextToSize(summary.trim(), CW);
//             for (const ln of lines) {
//               guard(LH_TEXT);
//               pdf.text(ln, ML, y);
//               y += LH_TEXT;
//             }
//           }

//           // ── SKILLS ─────────────────────────────────────────────────────────
//           else if (key === 'skills') {
//             const activeSkills = skills.filter((s) => s.skills?.trim());
//             if (!activeSkills.length) continue;
//             sectionHeader('Skills');

//             for (const cat of activeSkills) {
//               const catLabel = cat.category?.trim();
//               const skillsText = cat.skills.trim();

//               if (catLabel) {
//                 // "Bold Category: " + normal skills on same line, wrapping correctly
//                 setFont('bold', FS_TEXT);
//                 const label = `${catLabel}: `;
//                 const labelW = pdf.getTextWidth(label);

//                 setFont('normal', FS_TEXT);
//                 const availW = CW - labelW;
//                 const skillLines: string[] = pdf.splitTextToSize(skillsText, availW);

//                 // First line: label + first skill line
//                 guard(LH_TEXT);
//                 setFont('bold', FS_TEXT);
//                 pdf.text(label, ML, y);
//                 setFont('normal', FS_TEXT);
//                 if (skillLines[0]) pdf.text(skillLines[0], ML + labelW, y);
//                 y += LH_TEXT;

//                 // Remaining wrapped lines — indented to align under skill text
//                 for (let i = 1; i < skillLines.length; i++) {
//                   guard(LH_TEXT);
//                   setFont('normal', FS_TEXT);
//                   pdf.text(skillLines[i], ML + labelW, y);
//                   y += LH_TEXT;
//                 }
//               } else {
//                 // No category — full-width normal text
//                 textBlock(skillsText, ML, CW, FS_TEXT, 'normal', LH_TEXT);
//               }

//               y += SKILL_MB;
//             }
//             // Pull back the last trailing gap — no gap needed after last skill row
//             y -= SKILL_MB;
//           }

//           // ── EXPERIENCE ─────────────────────────────────────────────────────
//           else if (key === 'experience') {
//             const entries = experience.filter((e) => e.company || e.position);
//             if (!entries.length) continue;
//             sectionHeader('Experience');

//             entries.forEach((exp, idx) => {
//               const start   = formatDate(exp.startDate);
//               const end     = exp.current ? 'Present' : formatDate(exp.endDate);
//               const dateStr = [start, end].filter(Boolean).join(' \u2013 ');

//               // Title row: "Position, Company"  +  right date
//               entryHeader(
//                 exp.position || '',
//                 exp.company ? `${exp.position ? ', ' : ''}${exp.company}` : '',
//                 dateStr,
//                 FS_TEXT,
//               );

//               // Location row — 8.5pt
//               if (exp.location?.trim()) {
//                 guard(LH_SMALL);
//                 setFont('normal', FS_SMALL);
//                 pdf.text(exp.location.trim(), ML, y);
//                 y += LH_SMALL;
//               }

//               bulletList(exp.bullets);

//               if (idx < entries.length - 1) y += ENT_MB;
//             });
//           }

//           // ── PROJECTS ───────────────────────────────────────────────────────
//           else if (key === 'projects') {
//             const entries = projects.filter((p) => p.name?.trim());
//             if (!entries.length) continue;
//             sectionHeader('Projects');

//             entries.forEach((proj, idx) => {
//               const start   = formatDate(proj.startDate);
//               const end     = formatDate(proj.endDate);
//               const dateStr = [start, end].filter(Boolean).join(' \u2013 ');

//               // "Project Name | Tech Stack"  +  right date
//               entryHeader(
//                 proj.name,
//                 proj.techStack ? ` | ${proj.techStack}` : '',
//                 dateStr,
//                 FS_TEXT,
//               );

//               // Live / Repo URLs
//               if (proj.liveUrl?.trim() || proj.repoUrl?.trim()) {
//                 const linkParts = [
//                   proj.liveUrl ? `Live: ${proj.liveUrl}` : '',
//                   proj.repoUrl ? `Repo: ${proj.repoUrl}` : '',
//                 ].filter(Boolean);
//                 textBlock(linkParts.join('  |  '), ML, CW, FS_SMALL, 'normal', LH_SMALL);
//               }

//               bulletList(proj.bullets);

//               if (idx < entries.length - 1) y += ENT_MB;
//             });
//           }

//           // ── EDUCATION ──────────────────────────────────────────────────────
//           else if (key === 'education') {
//             const entries = education.filter((e) => e.institution?.trim());
//             if (!entries.length) continue;
//             sectionHeader('Education');

//             entries.forEach((edu, idx) => {
//               const start   = formatDate(edu.startDate);
//               const end     = formatDate(edu.endDate);
//               const dateStr = [start, end].filter(Boolean).join(' \u2013 ');

//               // Institution + optional location  +  right date
//               entryHeader(
//                 edu.institution,
//                 edu.location ? `, ${edu.location}` : '',
//                 dateStr,
//                 FS_TEXT,
//               );

//               // Degree row: "Bachelor of Technology, Computer Science  |  GPA: 7.42"
//               const degreeStr = [edu.degree, edu.field].filter(Boolean).join(', ');
//               if (degreeStr || edu.gpa) {
//                 guard(LH_SMALL);
//                 setFont('italic', FS_SMALL);
//                 if (degreeStr) {
//                   pdf.text(degreeStr, ML, y);
//                   if (edu.gpa) {
//                     const degW = pdf.getTextWidth(degreeStr);
//                     setFont('normal', FS_SMALL);
//                     pdf.text(` | GPA: ${edu.gpa}`, ML + degW, y);
//                   }
//                 } else {
//                   setFont('normal', FS_SMALL);
//                   pdf.text(`GPA: ${edu.gpa}`, ML, y);
//                 }
//                 y += LH_SMALL;
//               }

//               bulletList(edu.bullets);

//               if (idx < entries.length - 1) y += ENT_MB;
//             });
//           }

//           // ── CERTIFICATIONS ─────────────────────────────────────────────────
//           else if (key === 'certifications') {
//             const entries = certifications.filter((c) => c.name?.trim());
//             if (!entries.length) continue;
//             sectionHeader('Certifications');

//             entries.forEach((cert, idx) => {
//               guard(LH_TEXT);
//               let xCur = ML;

//               setFont('bold', FS_TEXT);
//               pdf.text(cert.name, xCur, y);
//               xCur += pdf.getTextWidth(cert.name);

//               if (cert.issuer) {
//                 setFont('normal', FS_TEXT);
//                 const s = ` \u2013 ${cert.issuer}`;
//                 pdf.text(s, xCur, y);
//                 xCur += pdf.getTextWidth(s);
//               }
//               if (cert.date) {
//                 setFont('normal', FS_SMALL);
//                 const s = ` (${formatDate(cert.date)})`;
//                 pdf.text(s, xCur, y);
//                 xCur += pdf.getTextWidth(s);
//               }
//               if (cert.credentialId) {
//                 setFont('normal', FS_TINY);
//                 pdf.text(` | ID: ${cert.credentialId}`, xCur, y);
//               }

//               y += LH_TEXT;
//               if (idx < entries.length - 1) y += MISC_MB;
//             });
//           }

//           // ── ACHIEVEMENTS ───────────────────────────────────────────────────
//           else if (key === 'achievements') {
//             const entries = achievements.filter((a) => a.title?.trim());
//             if (!entries.length) continue;
//             sectionHeader('Achievements');

//             entries.forEach((ach, idx) => {
//               guard(LH_TEXT);
//               let xCur = ML;

//               setFont('bold', FS_TEXT);
//               pdf.text(ach.title, xCur, y);
//               xCur += pdf.getTextWidth(ach.title);

//               if (ach.date) {
//                 setFont('normal', FS_TINY);
//                 const s = ` (${formatDate(ach.date)})`;
//                 pdf.text(s, xCur, y);
//                 xCur += pdf.getTextWidth(s);
//               }
//               if (ach.description?.trim()) {
//                 setFont('normal', FS_TEXT);
//                 const s = `: ${ach.description}`;
//                 // Check if it fits on same line
//                 if (xCur + pdf.getTextWidth(s) <= ML + CW) {
//                   pdf.text(s, xCur, y);
//                 } else {
//                   y += LH_TEXT;
//                   textBlock(ach.description, ML + BUL_INDENT, CW - BUL_INDENT, FS_TEXT, 'normal', LH_TEXT);
//                 }
//               }

//               y += LH_TEXT;
//               if (idx < entries.length - 1) y += MISC_MB;
//             });
//           }

//           // ── LANGUAGES ──────────────────────────────────────────────────────
//           else if (key === 'languages') {
//             const items = languages.filter((l) => l.language?.trim());
//             if (!items.length) continue;
//             sectionHeader('Languages');

//             // Render all on one line: "English (Native)  |  Hindi (Fluent)"
//             // Falls back to multi-line if too wide
//             const langParts = items.map(
//               (l) => `${l.language} (${l.proficiency})`
//             );
//             textBlock(langParts.join('  |  '), ML, CW, FS_TEXT, 'normal', LH_TEXT);
//           }

//           // ── INTERESTS ──────────────────────────────────────────────────────
//           else if (key === 'interests') {
//             if (!interests?.trim()) continue;
//             sectionHeader('Interests');
//             textBlock(interests, ML, CW, FS_TEXT, 'normal', LH_TEXT);
//           }

//           // ── CUSTOM SECTIONS ────────────────────────────────────────────────
//           else if (key.startsWith('custom_')) {
//             const id      = key.replace('custom_', '');
//             const section = customSections.find((cs) => cs.id === id);
//             if (!section) continue;
//             const hasBullets = section.bullets.some((b) => b.text?.trim());
//             const hasContent  = section.content?.trim();
//             if (!hasBullets && !hasContent) continue;

//             sectionHeader(sec.label || section.title);
//             if (hasContent) textBlock(section.content, ML, CW, FS_TEXT, 'normal', LH_TEXT);
//             bulletList(section.bullets);
//           }
//         }

//         pdf.save(fileName);
//       } catch (err) {
//         console.error('PDF export failed:', err);
//       }
//     },
//     [resumeData]
//   );

//   return { exportPDF };
// };
import { useCallback } from 'react';
import { useResumeStore } from '@/store/resumeStore';
import { formatDate } from '@/utils/resumeHelpers';
import type { ResumeData } from '@/types/resume';

// ─────────────────────────────────────────────────────────────────────────────
// jsPDF text coordinate = BASELINE.
// Times New Roman metrics (as fraction of em):
//   ascender  ≈ 0.72  (cap-height)
//   descender ≈ 0.20  (below baseline)
//
// Correct section-header sequence:
//   1. pdf.text(TITLE, x, y)          ← draw title at baseline y
//   2. y += TITLE_DESCEND             ← clear descenders (0.20 × size_mm)
//   3. y += RULE_GAP_ABOVE            ← tiny breathing gap
//   4. pdf.line(...)                  ← rule sits below all glyphs
//   5. y += RULE_GAP_BELOW            ← gap before first content line
//
// This guarantees title text never touches the rule and content never
// overlaps the title. Every other jsPDF text bug in previous versions
// came from skipping steps 2-3 or mis-ordering 4 and 5.
// ─────────────────────────────────────────────────────────────────────────────

const PW = 210;
const PH = 297;
const ML = 10;
const MR = 10;
const MT = 8;
const MB = 8;
const CW = PW - ML - MR; // 184 mm

const pt = (p: number) => p * 0.3528;  // pt → mm

// ── Font sizes (pt) ──────────────────────────────────────────────────────────
const FS = {
  name: 15,
  desig: 9.5,
  contact: 8,
  secHdr: 9.5,
  body: 9.5,   // entry title (bold)
  sub: 9,     // entry subtitle (italic)
  text: 9,     // body text / bullets / skills / summary
  small: 8.5,   // dates / location
  tiny: 8,     // credential IDs
};

// ── Line-step heights (mm) = size_mm × ratio ─────────────────────────────────
// Ratio 1.28 is tight but avoids overlap. Contact uses 1.35 (8pt, small text).
const S = {
  name: pt(FS.name) * 1.15,
  desig: pt(FS.desig) * 1.28,
  contact: pt(FS.contact) * 1.35,
  secHdr: pt(FS.secHdr) * 1.28,
  sub: pt(FS.sub) * 1.28,
  body: pt(FS.body) * 1.15,
  text: pt(FS.text) * 1.15,
  small: pt(FS.small) * 1.15,
};

// ── Section-header rule geometry ─────────────────────────────────────────────
// After drawing title at baseline y:
const TITLE_TO_RULE = 1.8;
// const TITLE_TO_RULE = pt(FS.secHdr) * 0.22 + 0.4; // descender + 0.4mm gap ≈ 1.14mm
// const RULE_TO_CONTENT = 1.3; 
const RULE_TO_CONTENT = 0.8;                        // mm gap after rule

// ── Spacing constants (mm) ───────────────────────────────────────────────────
const SEC_GAP_TOP = 2;
// const SEC_GAP_TOP = 2.8;   // gap before each section heading
const ENTRY_GAP = 0.8;   // gap between consecutive entries in same section
const BULLET_TOP = 0.3;   // gap before first bullet
const BULLET_STEP = 0.1;   // extra gap between bullets (added to S.text)
const SKILL_ROW_GAP = 0.5;   // gap between skill rows

// Bullet geometry
const BUL_DOT_X = ML + 3.2;
const BUL_TEXT_X = ML + 5.2;
const BUL_W = CW - 5.2;

// ─────────────────────────────────────────────────────────────────────────────

export const usePDFExport = () => {
  const resumeData = useResumeStore((s): ResumeData => ({
    personalInfo: s.personalInfo,
    summary: s.summary,
    skills: s.skills,
    experience: s.experience,
    projects: s.projects,
    education: s.education,
    certifications: s.certifications,
    achievements: s.achievements,
    languages: s.languages,
    interests: s.interests,
    customSections: s.customSections,
    sectionOrder: s.sectionOrder,
  }));

  const exportPDF = useCallback(
    async (_elementId: string, fileName = 'resume.pdf') => {
      try {
        const { default: jsPDF } = await import('jspdf');

        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
          compress: true,
        });

        let y = MT;

        // ── Primitives ────────────────────────────────────────────────────────

        const newPage = () => { pdf.addPage(); y = MT; };
        const guard = (need: number) => { if (y + need > PH - MB) newPage(); };

        const f = (
          style: 'normal' | 'bold' | 'italic' | 'bolditalic',
          size: number,
        ) => {
          pdf.setFont('times', style);
          pdf.setFontSize(size);
        };

        const hline = (thickness = 0.3) => {
          pdf.setDrawColor(0);
          pdf.setLineWidth(thickness);
          pdf.line(ML, y, ML + CW, y);
        };

        // ── Text block: wrap + render, advance y ──────────────────────────────
        const blk = (
          text: string,
          x: number,
          maxW: number,
          style: 'normal' | 'bold' | 'italic' | 'bolditalic',
          size: number,
          step: number,
          align: 'left' | 'center' | 'right' = 'left',
        ) => {
          if (!text?.trim()) return;
          f(style, size);
          const lines: string[] = pdf.splitTextToSize(text.trim(), maxW);
          for (const ln of lines) {
            guard(step);
            pdf.text(ln, x, y, { align });
            y += step;
          }
        };

        // ── Section header ────────────────────────────────────────────────────
        // Title drawn at y (baseline). Rule placed AFTER descenders clear.
        // Content begins after the rule gap.
        const secHead = (title: string) => {
          y += 2.5;

          guard(15);

          f('bold', FS.secHdr);
          pdf.text(title.toUpperCase(), ML, y);

          // Simulate padding-bottom
          y += 3.8;

          hline(0.25);

          // Simulate margin-bottom
          y += 3.5;
        };

        // ── Bullet list ───────────────────────────────────────────────────────
        const blist = (items: Array<{ text: string }>) => {
          const valid = items.filter(b => b.text?.trim());
          if (!valid.length) return;
          y += BULLET_TOP;
          for (const b of valid) {
            f('normal', FS.text);
            const lines: string[] = pdf.splitTextToSize(b.text.trim(), BUL_W);
            guard(S.text * lines.length + BULLET_STEP);
            pdf.text('\u2022', BUL_DOT_X, y);
            pdf.text(lines[0], BUL_TEXT_X, y);
            y += S.text;
            for (let i = 1; i < lines.length; i++) {
              pdf.text(lines[i], BUL_TEXT_X, y);
              y += S.text;
            }
            y += BULLET_STEP;
          }
        };

        // ── Entry header: title (bold) + subtitle (italic) + date (right) ─────
        // All three sit on the SAME baseline (same y value).
        // Advance y after all three are drawn.
        const eHead = (title: string, subtitle: string, date: string) => {
          guard(S.body + S.small + 1);

          // Measure date width first so title knows its safe width
          f('normal', FS.small);
          const dw = date ? pdf.getTextWidth(date) + 1.5 : 0;
          const titleMaxW = CW - dw;

          // Wrap title to available width
          f('bold', FS.body);
          const tLines: string[] = pdf.splitTextToSize(title || '', titleMaxW);
          const tFirstW = pdf.getTextWidth(tLines[0] ?? '');

          // Draw title first line
          pdf.text(tLines[0] ?? '', ML, y);

          // Draw subtitle right after title on same baseline
          if (subtitle?.trim()) {
            f('italic', FS.sub);
            const subW = titleMaxW - tFirstW - 0.5;
            if (subW > 4) {
              const sLines: string[] = pdf.splitTextToSize(subtitle.trim(), subW);
              if (sLines[0]) pdf.text(sLines[0], ML + tFirstW, y);
            }
          }

          // Draw date right-aligned on same baseline
          if (date) {
            f('normal', FS.small);
            pdf.text(date, ML + CW, y, { align: 'right' });
          }

          y += S.body;

          // Extra title lines (no subtitle/date repeat)
          if (tLines.length > 1) {
            f('bold', FS.body);
            for (let i = 1; i < tLines.length; i++) {
              guard(S.body);
              pdf.text(tLines[i], ML, y);
              y += S.body;
            }
          }
        };

        // ── Pull data ─────────────────────────────────────────────────────────
        const {
          personalInfo: pi, summary, skills, experience, projects,
          education, certifications, achievements, languages, interests,
          customSections, sectionOrder,
        } = resumeData;

        // ════════════════════════════════════════════════════════════════════
        // HEADER
        // ════════════════════════════════════════════════════════════════════

        if (pi.fullName?.trim()) {
          f('bold', FS.name);
          pdf.text(pi.fullName.trim().toUpperCase(), PW / 2, y, { align: 'center' });
          y += S.name;
        }

        if (pi.designation?.trim()) {
          f('normal', FS.desig);
          pdf.text(pi.designation.trim(), PW / 2, y, { align: 'center' });
          y += S.desig;
        }

        const cparts = [
          pi.email, pi.phone, pi.location, pi.linkedin, pi.github, pi.portfolio,
        ].filter(Boolean) as string[];

        if (cparts.length) {
          f('normal', FS.contact);
          const clines: string[] = pdf.splitTextToSize(cparts.join('  |  '), CW);
          for (const cl of clines) {
            guard(S.contact);
            pdf.text(cl, PW / 2, y, { align: 'center' });
            y += S.contact;
          }
        }

        // Header separator rule
        // Remove header rule entirely


        y += 1;

        // ════════════════════════════════════════════════════════════════════
        // DYNAMIC SECTIONS
        // ════════════════════════════════════════════════════════════════════
        const visible = [...sectionOrder]
          .filter(s => s.visible)
          .sort((a, b) => a.order - b.order);

        for (const sec of visible) {
          const key = sec.key;

          // ── SUMMARY ─────────────────────────────────────────────────────
          if (key === 'summary') {
            if (!summary?.trim()) continue;
            secHead('Professional Summary');
            blk(summary, ML, CW, 'normal', FS.text, S.text);
          }

          // ── SKILLS ──────────────────────────────────────────────────────
          else if (key === 'skills') {
            const rows = skills.filter(s => s.skills?.trim());
            if (!rows.length) continue;
            secHead('Skills');

            for (let ri = 0; ri < rows.length; ri++) {
              const { category, skills: sv } = rows[ri];
              const cat = category?.trim();
              const txt = sv.trim();

              if (cat) {
                f('bold', FS.text);
                const lbl = `${cat}: `;
                const lblW = pdf.getTextWidth(lbl);
                f('normal', FS.text);
                const slines: string[] = pdf.splitTextToSize(txt, CW - lblW);

                guard(S.text);
                f('bold', FS.text);
                pdf.text(lbl, ML, y);
                f('normal', FS.text);
                if (slines[0]) pdf.text(slines[0], ML + lblW, y);
                y += S.text;

                for (let i = 1; i < slines.length; i++) {
                  guard(S.text);
                  pdf.text(slines[i], ML + lblW, y);
                  y += S.text;
                }
              } else {
                blk(txt, ML, CW, 'normal', FS.text, S.text);
              }

              if (ri < rows.length - 1) y += SKILL_ROW_GAP;
            }
          }

          // ── EXPERIENCE ──────────────────────────────────────────────────
          else if (key === 'experience') {
            const ents = experience.filter(e => e.company || e.position);
            if (!ents.length) continue;
            secHead('Experience');

            ents.forEach((exp, i) => {
              const start = formatDate(exp.startDate);
              const end = exp.current ? 'Present' : formatDate(exp.endDate);
              const date = [start, end].filter(Boolean).join(' \u2013 ');

              eHead(
                exp.position ?? '',
                exp.company ? `${exp.position ? ', ' : ''}${exp.company}` : '',
                date,
              );

              if (exp.location?.trim()) {
                guard(S.small);
                f('normal', FS.small);
                pdf.text(exp.location.trim(), ML, y);
                y += S.small;
              }

              blist(exp.bullets);
              if (i < ents.length - 1) y += ENTRY_GAP;
            });
          }

          // ── PROJECTS ────────────────────────────────────────────────────
          else if (key === 'projects') {
            const ents = projects.filter(p => p.name?.trim());
            if (!ents.length) continue;
            secHead('Projects');

            ents.forEach((proj, i) => {
              const start = formatDate(proj.startDate);
              const end = formatDate(proj.endDate);
              const date = [start, end].filter(Boolean).join(' \u2013 ');

              eHead(
                proj.name,
                proj.techStack?.trim() ? ` | ${proj.techStack.trim()}` : '',
                date,
              );

              const links = [
                proj.liveUrl?.trim() ? `Live: ${proj.liveUrl.trim()}` : '',
                proj.repoUrl?.trim() ? `Repo: ${proj.repoUrl.trim()}` : '',
              ].filter(Boolean);
              if (links.length) blk(links.join('  |  '), ML, CW, 'normal', FS.small, S.small);

              blist(proj.bullets);
              if (i < ents.length - 1) y += ENTRY_GAP;
            });
          }

          // ── EDUCATION ───────────────────────────────────────────────────
          else if (key === 'education') {
            const ents = education.filter(e => e.institution?.trim());
            if (!ents.length) continue;
            secHead('Education');

            ents.forEach((edu, i) => {
              const start = formatDate(edu.startDate);
              const end = formatDate(edu.endDate);
              const date = [start, end].filter(Boolean).join(' \u2013 ');

              eHead(
                edu.institution,
                edu.location?.trim() ? `, ${edu.location.trim()}` : '',
                date,
              );

              const deg = [edu.degree, edu.field].filter(Boolean).join(', ');
              if (deg || edu.gpa) {
                guard(S.small);
                if (deg) {
                  f('italic', FS.small);
                  pdf.text(deg, ML, y);
                  if (edu.gpa) {
                    f('normal', FS.small);
                    pdf.text(` | GPA: ${edu.gpa}`, ML + pdf.getTextWidth(deg), y);
                  }
                } else {
                  f('normal', FS.small);
                  pdf.text(`GPA: ${edu.gpa}`, ML, y);
                }
                y += S.small;
              }

              blist(edu.bullets);
              if (i < ents.length - 1) y += ENTRY_GAP;
            });
          }

          // ── CERTIFICATIONS ──────────────────────────────────────────────
          else if (key === 'certifications') {
            const ents = certifications.filter(c => c.name?.trim());
            if (!ents.length) continue;
            secHead('Certifications');

            ents.forEach((cert, i) => {
              guard(S.text);
              let x = ML;
              f('bold', FS.text); pdf.text(cert.name, x, y); x += pdf.getTextWidth(cert.name);
              if (cert.issuer?.trim()) {
                f('normal', FS.text);
                const s = ` \u2013 ${cert.issuer.trim()}`; pdf.text(s, x, y); x += pdf.getTextWidth(s);
              }
              if (cert.date) {
                f('normal', FS.small);
                const s = ` (${formatDate(cert.date)})`; pdf.text(s, x, y); x += pdf.getTextWidth(s);
              }
              if (cert.credentialId?.trim()) {
                f('normal', FS.tiny);
                pdf.text(` | ID: ${cert.credentialId.trim()}`, x, y);
              }
              y += S.text;
              if (i < ents.length - 1) y += 0.8;
            });
          }

          // ── ACHIEVEMENTS ────────────────────────────────────────────────
          else if (key === 'achievements') {
            const ents = achievements.filter(a => a.title?.trim());
            if (!ents.length) continue;
            secHead('Achievements');

            ents.forEach((ach, i) => {
              guard(S.text);
              let x = ML;
              f('bold', FS.text); pdf.text(ach.title, x, y); x += pdf.getTextWidth(ach.title);
              if (ach.date) {
                f('normal', FS.tiny);
                const s = ` (${formatDate(ach.date)})`; pdf.text(s, x, y); x += pdf.getTextWidth(s);
              }
              if (ach.description?.trim()) {
                f('normal', FS.text);
                const desc = `: ${ach.description.trim()}`;
                if (x + pdf.getTextWidth(desc) <= ML + CW) {
                  pdf.text(desc, x, y);
                  y += S.text;
                } else {
                  y += S.text;
                  blk(ach.description, BUL_TEXT_X, BUL_W, 'normal', FS.text, S.text);
                }
              } else {
                y += S.text;
              }
              if (i < ents.length - 1) y += 0.8;
            });
          }

          // ── LANGUAGES ───────────────────────────────────────────────────
          else if (key === 'languages') {
            const items = languages.filter(l => l.language?.trim());
            if (!items.length) continue;
            secHead('Languages');
            blk(
              items.map(l => `${l.language} (${l.proficiency})`).join('  |  '),
              ML, CW, 'normal', FS.text, S.text,
            );
          }

          // ── INTERESTS ───────────────────────────────────────────────────
          else if (key === 'interests') {
            if (!interests?.trim()) continue;
            secHead('Interests');
            blk(interests, ML, CW, 'normal', FS.text, S.text);
          }

          // ── CUSTOM ──────────────────────────────────────────────────────
          else if (key.startsWith('custom_')) {
            const id = key.replace('custom_', '');
            const cs = customSections.find(s => s.id === id);
            if (!cs) continue;
            if (!cs.bullets.some(b => b.text?.trim()) && !cs.content?.trim()) continue;
            secHead(sec.label || cs.title);
            if (cs.content?.trim()) blk(cs.content, ML, CW, 'normal', FS.text, S.text);
            blist(cs.bullets);
          }
        }

        pdf.save(fileName);
      } catch (err) {
        console.error('PDF export failed:', err);
      }
    },
    [resumeData],
  );

  return { exportPDF };
};
import { useCallback } from 'react';
import type { ResumeData } from '@/types/resume';
import { formatDate } from '@/utils/resumeHelpers';

export const useDOCXExport = () => {
  const exportDOCX = useCallback(async (data: ResumeData, fileName: string = 'resume.docx') => {
    try {
      const {
        Document,
        Packer,
        Paragraph,
        TextRun,
        HeadingLevel,
        AlignmentType,
        BorderStyle,


      } = await import('docx');
      const fileSaver = await import('file-saver');

      const saveAs =
        fileSaver.saveAs ||
        fileSaver.default?.saveAs;

      const { personalInfo, summary, skills, experience, projects, education, certifications, achievements, languages, interests } = data;


      const bodyParagraph = (text: string) =>
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          spacing: {
            after: 40,
            line: 220,
          },
          children: [
            new TextRun({
              text,
              size: 20,
              font: 'Times New Roman',
            }),
          ],
        });
      const sectionHeading = (text: string) =>
        new Paragraph({
          text: text.toUpperCase(),
          heading: HeadingLevel.HEADING_2,
          spacing: {
            before: 80,
            after: 40,
          },
          border: { bottom: { color: '000000', space: 1, style: BorderStyle.SINGLE, size: 6 } },
          run: { bold: true, size: 22, font: 'Times New Roman',color: '1e1b4b' },
        });

      const bullet = (text: string) =>
        new Paragraph({
          bullet: { level: 0 },
          alignment: AlignmentType.JUSTIFIED,
          spacing: {
            after: 0,
            line: 220,
          },
          children: [
            new TextRun({
              text,
              size: 20,
              font: 'Times New Roman',
            }),
          ],
        });

      const children: any[] = [];

      // Header
      if (personalInfo.fullName) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [new TextRun({ text: personalInfo.fullName, bold: true, size: 36, font: 'Times New Roman' })],
          })
        );
      }
      if (personalInfo.designation) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: personalInfo.designation,
                size: 24,
                font: 'Times New Roman',
                color: '444444',
              }),
            ],
          })
        );
      }

      const contactParts = [
        personalInfo.email,
        personalInfo.phone,
        personalInfo.location,
        personalInfo.linkedin ? `LinkedIn: ${personalInfo.linkedin}` : '',
        personalInfo.github ? `GitHub: ${personalInfo.github}` : '',
        personalInfo.portfolio ? `Portfolio: ${personalInfo.portfolio}` : '',
      ].filter(Boolean);

      if (contactParts.length) {
        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [new TextRun({ text: contactParts.join(' | '), size: 18, font: 'Times New Roman' })],
          })
        );
      }

      // Summary
      if (summary) {
        children.push(sectionHeading('Professional Summary'));
        children.push(bodyParagraph(summary));
      }

      // Skills
      if (skills.some((s) => s.skills)) {
        children.push(sectionHeading('Skills'));
        skills.forEach((s) => {
          if (s.skills) {
            children.push(
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: {
                  after: 20,
                  line: 220,
                },
                children: [
                  new TextRun({
                    text: s.category ? `${s.category}: ` : '',
                    bold: true,
                    size: 20,
                    font: 'Times New Roman',
                  }),
                  new TextRun({
                    text: s.skills,
                    size: 20,
                    font: 'Times New Roman',
                  }),
                ],
              })
            );
          }
        });
      }

      // Experience
      if (experience.some((e) => e.company || e.position)) {
        children.push(sectionHeading('Experience'));
        experience.forEach((exp) => {
          const dateStr = `${formatDate(exp.startDate)} – ${exp.current ? 'Present' : formatDate(exp.endDate)}`;
          children.push(
            new Paragraph({
              spacing: { after: 10 },
              children: [
                new TextRun({
                  text: exp.position,
                  bold: true,
                  size: 22,
                  font: 'Times New Roman',
                }),
                new TextRun({
                  text: ` | ${exp.company}`,
                  size: 20,
                  font: 'Times New Roman',
                }),
                new TextRun({
                  text: ` | ${dateStr}`,
                  size: 18,
                  color: '666666',
                  font: 'Times New Roman',
                }),
              ],
            })
          );
          if (exp.location) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: exp.location,
                    size: 18,
                    color: '666666',
                    font: 'Times New Roman',
                  }),
                ],
              })
            );
          }
          exp.bullets.forEach((b) => b.text && children.push(bullet(b.text)));
        });
      }

      // Projects
      if (projects.some((p) => p.name)) {
        children.push(sectionHeading('Projects'));
        projects.forEach((proj) => {
          children.push(
            new Paragraph({
              alignment: AlignmentType.JUSTIFIED,
              spacing: { after: 40 },
              children: [
                new TextRun({ text: proj.name, bold: true, size: 22, font: 'Times New Roman' }),
                proj.techStack ? new TextRun({ text: `  |  ${proj.techStack}`, size: 20, font: 'Times New Roman', color: '555555' }) : new TextRun(''),
              ],
            })
          );
          proj.bullets.forEach((b) => b.text && children.push(bullet(b.text)));
        });
      }

      // Education
      if (education.some((e) => e.institution)) {
        children.push(sectionHeading('Education'));
        education.forEach((edu) => {
          children.push(
            new Paragraph({
              spacing: { after: 40 },
              children: [
                new TextRun({ text: `${edu.degree}${edu.field ? ` in ${edu.field}` : ''}`, bold: true, size: 22, font: 'Times New Roman' }),
                new TextRun({ text: `  |  ${edu.institution}`, size: 20, font: 'Times New Roman' }),
              ],
            })
          );
          const eduDate = `${formatDate(edu.startDate)} – ${formatDate(edu.endDate)}`;
          children.push(new Paragraph({ alignment: AlignmentType.JUSTIFIED, text: `${eduDate}${edu.gpa ? `  |  GPA: ${edu.gpa}` : ''}`, spacing: { after: 80 }, run: { size: 18, font: 'Times New Roman', color: '666666' } }));
        });
      }

      // Certifications
      if (certifications.length) {
        children.push(sectionHeading('Certifications'));
        certifications.forEach((cert) => {
          children.push(
            new Paragraph({
              spacing: { after: 60 },
              children: [
                new TextRun({ text: cert.name, bold: true, size: 20, font: 'Times New Roman' }),
                cert.issuer ? new TextRun({ text: ` – ${cert.issuer}`, size: 20, font: 'Times New Roman' }) : new TextRun(''),
                cert.date ? new TextRun({ text: ` (${formatDate(cert.date)})`, size: 18, font: 'Times New Roman', color: '666666' }) : new TextRun(''),
              ],
            })
          );
        });
      }

      // Achievements
      if (achievements.some((a) => a.title)) {
        children.push(sectionHeading('Achievements'));
        achievements.forEach((ach) => {
          if (ach.title) {
            children.push(
              new Paragraph({
                alignment: AlignmentType.JUSTIFIED,
                spacing: { after: 60 },
                children: [
                  new TextRun({ text: ach.title, bold: true, size: 20, font: 'Times New Roman' }),
                  ach.description ? new TextRun({ text: `: ${ach.description}`, size: 20, font: 'Times New Roman' }) : new TextRun(''),
                ],
              })
            );
          }
        });
      }

      // Languages
      if (languages.some((l) => l.language)) {
        children.push(sectionHeading('Languages'));
        children.push(
          new Paragraph({
            spacing: { after: 120 },
            children: languages
              .filter((l) => l.language)
              .map(
                (l, i, arr) =>
                  new TextRun({
                    text: `${l.language} (${l.proficiency})${i < arr.length - 1 ? '  |  ' : ''}`,
                    size: 20,
                    font: 'Times New Roman',
                  })
              ),
          })
        );
      }

      // Interests
      if (interests) {
        children.push(sectionHeading('Interests'));
        children.push(bodyParagraph(interests));
      }

      const doc = new Document({
        sections: [
          {
            properties: {
              page: {
                margin: {
                  top: 300,
                  bottom: 300,
                  left: 450,
                  right: 450,
                },
              },
            },
            children,
          },
        ],
      });

      const blob = await Packer.toBlob(doc);
      saveAs(blob, fileName);
    } catch (error) {
      console.error('DOCX export failed:', error);
    }
  }, []);

  return { exportDOCX };
};

# ATS Resume Builder

A production-ready, ATS-friendly Resume Builder Platform built with Next.js, TypeScript, Material UI, Zustand, and Tailwind CSS.

## Features

- **Split-screen layout**: Form on the left, live preview on the right
- **Instant live preview**: Updates as you type
- **ATS-optimized output**: Black & white, clean typography, no graphics
- **PDF export**: High-quality PDF via html2pdf.js
- **DOCX export**: Microsoft Word compatible via docx library
- **Section reordering**: Drag-and-drop section order manager
- **Section visibility toggle**: Show/hide any section
- **Custom sections**: Add unlimited custom resume sections
- **Fully responsive**: Mobile, tablet, and desktop layouts
- **Persistent state**: Resume data saved to localStorage via Zustand persist

## Resume Sections

- Personal Information (Name, Designation, Email, Phone, LinkedIn, GitHub, Portfolio, Location)
- Professional Summary
- Skills (categorized)
- Experience (with dynamic bullet points)
- Projects (with dynamic bullet points)
- Education (with optional bullet points)
- Certifications
- Achievements
- Languages
- Interests
- Custom Sections (unlimited, drag-reorderable)

## Tech Stack

| Technology | Purpose |
|---|---|
| Next.js 14 (Page Router) | Framework |
| TypeScript | Type safety |
| Tailwind CSS | Utility styling |
| Material UI v5 | UI components |
| Zustand + persist | State management + localStorage |
| html2pdf.js | PDF export |
| docx + file-saver | DOCX export |
| uuid | Unique ID generation |

## Project Structure

```
src/
├── pages/
│   ├── _app.tsx              # App wrapper with MUI ThemeProvider
│   ├── _document.tsx         # HTML document
│   └── index.tsx             # Main builder page
│
├── components/
│   ├── layout/
│   │   └── BuilderLayout.tsx # Split-screen layout with AppBar
│   │
│   ├── resume/
│   │   ├── ResumeForm.tsx           # Left panel form aggregator
│   │   ├── ResumePreview.tsx        # ATS-compliant resume output
│   │   ├── PersonalInfoForm.tsx     # Personal info section
│   │   ├── SummaryForm.tsx          # Professional summary
│   │   ├── SkillsForm.tsx           # Skills with categories
│   │   ├── ExperienceForm.tsx       # Work experience entries
│   │   ├── ProjectsForm.tsx         # Project entries
│   │   ├── EducationForm.tsx        # Education entries
│   │   ├── CertificationsForm.tsx   # Certifications
│   │   ├── AdditionalForms.tsx      # Achievements, Languages, Interests, Custom
│   │   └── SectionOrderManager.tsx  # Drag-reorder + toggle sections
│   │
│   └── ui/
│       ├── FormField.tsx     # Reusable MUI text field
│       ├── SectionCard.tsx   # Collapsible section wrapper
│       └── BulletEditor.tsx  # Dynamic bullet point editor
│
├── store/
│   └── resumeStore.ts        # Zustand store with all actions
│
├── hooks/
│   ├── usePDFExport.ts       # PDF export hook
│   └── useDOCXExport.ts      # DOCX export hook
│
├── types/
│   └── resume.ts             # All TypeScript interfaces
│
├── utils/
│   └── resumeHelpers.ts      # Factory functions, formatDate
│
└── styles/
    └── globals.css           # Global styles + print styles
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone or extract the project
cd ats-resume-builder

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## ATS Compliance Details

The resume preview is designed to be fully ATS-compatible:

- **Font**: Times New Roman (serif) — universally readable by ATS
- **Colors**: Pure black text on white background — no color dependency
- **Layout**: Single-column, top-to-bottom flow — no multi-column layouts
- **No graphics**: Zero images, icons, or graphical elements
- **Standard sections**: Industry-standard section headings in ALL CAPS
- **Bullet points**: Standard HTML list items — ATS-parseable
- **Page breaks**: CSS page-break-inside: avoid on entries
- **PDF output**: Print-quality via html2canvas + jsPDF at 2x scale
- **DOCX output**: Native Word format with standard Calibri font

## Customization

### Adding a New Section Type

1. Add the interface to `src/types/resume.ts`
2. Add state + actions to `src/store/resumeStore.ts`
3. Create form component in `src/components/resume/`
4. Add factory function to `src/utils/resumeHelpers.ts`
5. Add rendering logic to `src/components/resume/ResumePreview.tsx`
6. Add to default section order in `resumeHelpers.ts`

### Changing Resume Font

In `ResumePreview.tsx`, update the `font-family` in `PREVIEW_STYLES`:

```css
.resume-preview {
  font-family: 'Georgia', serif; /* ATS-safe serif fonts */
}
```

## License

MIT

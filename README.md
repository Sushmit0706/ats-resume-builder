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


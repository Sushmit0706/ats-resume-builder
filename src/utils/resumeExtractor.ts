/**
 * resumeExtractor.ts
 *
 * Handles two PDF types:
 *   1. Text-based PDFs (externally created resumes) — pdfjs-dist text layer
 *   2. Image-based PDFs (our own builder output via jsPDF+html2canvas,
 *      or scanned documents) — pdfjs renders pages to canvas → Tesseract OCR
 *
 * The builder's PDF has ZERO text layer (pure JPEG image embedded in PDF).
 * pdfjs will return empty items[] for every page → meaningfulChars < 80
 * → we fall to the OCR branch automatically.
 */

// ── helpers ──────────────────────────────────────────────────────────────────

function toUint8Array(buf: ArrayBuffer): Uint8Array {
  return new Uint8Array(buf);
}

// ── Text-layer extraction (for standard PDFs) ────────────────────────────────

async function extractTextLayer(arrayBuffer: ArrayBuffer): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');

  // Use CDN worker — avoids webpack worker bundling issues in Next.js
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

  const pdf = await pdfjsLib.getDocument({ data: toUint8Array(arrayBuffer) }).promise;
  const pageParts: string[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    const items = content.items as Array<{
      str: string;
      transform: number[];
    }>;

    if (items.length === 0) {
      pageParts.push('');
      continue;
    }

    // Group text items by Y coordinate (PDF Y axis is bottom-up, round to 2px)
    const lineMap = new Map<number, string[]>();
    for (const item of items) {
      if (!item.str.trim()) continue;
      const y = Math.round(item.transform[5] / 2) * 2;
      const row = lineMap.get(y) ?? [];
      row.push(item.str);
      lineMap.set(y, row);
    }

    // Sort descending (top of page = highest Y value in PDF coords)
    const sorted = [...lineMap.entries()].sort((a, b) => b[0] - a[0]);
    pageParts.push(sorted.map(([, words]) => words.join(' ')).join('\n'));
  }

  return pageParts.join('\n\n');
}

// ── OCR extraction (for image-based PDFs — including our own builder output) ─

async function extractViaOCR(arrayBuffer: ArrayBuffer): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

  const pdf = await pdfjsLib.getDocument({ data: toUint8Array(arrayBuffer) }).promise;

  // Render every page to a canvas at 2× scale for better OCR accuracy
  const pageCanvases: string[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale: 2 });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    pageCanvases.push(canvas.toDataURL('image/png'));
  }

  // Tesseract v5 API
  const Tesseract = await import('tesseract.js');

  // createWorker signature in v5: createWorker(lang, oem?, options?)
  const worker = await Tesseract.createWorker('eng', 1, {
    // Silence verbose logging in the browser console
    logger: () => {},
  });

  const texts: string[] = [];
  for (const imgData of pageCanvases) {
    const { data } = await worker.recognize(imgData);
    texts.push(data.text);
  }

  await worker.terminate();

  return texts.join('\n\n');
}

// ── Main PDF dispatcher ──────────────────────────────────────────────────────

export async function extractTextFromPDF(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();

  // Clone the buffer since pdfjs consumes it
  const buf1 = arrayBuffer.slice(0);
  const buf2 = arrayBuffer.slice(0);

  // First try the text layer
  let textLayerResult = '';
  try {
    textLayerResult = await extractTextLayer(buf1);
  } catch {
    // pdfjs failed entirely — go straight to OCR
    return extractViaOCR(buf2);
  }

  // Count non-whitespace characters. The builder PDF embeds a JPEG image so
  // pdfjs returns 0 text items → meaningfulChars will be 0 → OCR branch.
  const meaningfulChars = textLayerResult.replace(/\s+/g, '').length;

  if (meaningfulChars < 80) {
    return extractViaOCR(buf2);
  }

  return textLayerResult;
}

// ── DOCX extraction ──────────────────────────────────────────────────────────

export async function extractTextFromDOCX(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const mammoth = await import('mammoth');
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

// ── Public dispatcher ────────────────────────────────────────────────────────

export async function extractResumeText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return extractTextFromPDF(file);
  if (name.endsWith('.docx') || name.endsWith('.doc')) return extractTextFromDOCX(file);
  throw new Error('Unsupported file type. Please upload a PDF or DOCX file.');
}

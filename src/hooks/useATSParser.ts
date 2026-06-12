import { useCallback } from 'react';
import { useParserStore } from '@/store/parserStore';
import { extractResumeText } from '@/utils/resumeExtractor';
import { parseResumeText } from '@/utils/resumeParser';
import { scoreResume } from '@/utils/atsScorer';

export const useATSParser = () => {
  const store = useParserStore();

  const analyzeResume = useCallback(async (file: File) => {
    const name = file.name.toLowerCase();
    const isValid = name.endsWith('.pdf') || name.endsWith('.docx') || name.endsWith('.doc');

    if (!isValid) {
      store.setError('Invalid file type. Please upload a PDF or DOCX file.');
      return;
    }

    const fileType = name.endsWith('.pdf') ? 'pdf' : 'docx';

    try {
      // ── Step 1: acknowledge upload ──────────────────────────────────
      store.setUploading(file.name, file.size, fileType);
      await delay(200);

      // ── Step 2: extract text (may run OCR for image PDFs) ──────────
      // Note: our own builder PDF is image-based (jsPDF+html2canvas) so
      // this step may take 15–40s while Tesseract runs. Progress stays
      // at 35 until it completes — the upload zone shows a spinner.
      store.setParsing();

      const rawText = await extractResumeText(file);

      if (!rawText || rawText.replace(/\s+/g, '').length < 30) {
        store.setError(
          'Could not extract text from this file. ' +
          'If this is a scanned PDF, ensure it is not corrupted. ' +
          'Try exporting from our Resume Builder as DOCX for the best results.'
        );
        return;
      }

      // ── Step 3: parse sections ──────────────────────────────────────
      store.setProgress(65);
      await delay(100); // let React paint the progress update
      const parsedResume = parseResumeText(rawText);

      // ── Step 4: score ───────────────────────────────────────────────
      store.setScoring();
      await delay(350); // brief UX pause so "Scoring…" is visible
      const atsScore = scoreResume(parsedResume);

      // ── Step 5: done ────────────────────────────────────────────────
      store.setDone(parsedResume, atsScore);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred during analysis.';
      store.setError(message);
    }
  }, [store]);

  return { analyzeResume, ...store };
};

function delay(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

import { useCallback } from 'react';
import { useJDStore } from '@/store/jdStore';
import { useParserStore } from '@/store/parserStore';
import { parseJD } from '@/utils/jdParser';
import { analyzeJobMatch } from '@/utils/jdMatcher';
import { extractResumeText } from '@/utils/resumeExtractor';
import { parseResumeText } from '@/utils/resumeParser';

export const useJDAnalyzer = () => {
  const jdStore     = useJDStore();
  const parserStore = useParserStore();

  /**
   * Run analysis with an already-parsed resume (from the parser page)
   * or from a fresh file upload on the JD page.
   */
  const analyze = useCallback(async (resumeFile: File | null, jdText: string) => {
    if (!jdText.trim()) {
      jdStore.setError('Please paste the job description text.');
      return;
    }

    jdStore.setAnalyzing();

    try {
      // ── 1. Get parsed resume ──────────────────────────────────────────────
      let parsed = parserStore.parsedResume;

      if (!parsed && resumeFile) {
        // Parse fresh from uploaded file
        const rawText = await extractResumeText(resumeFile);
        if (!rawText || rawText.replace(/\s+/g, '').length < 30) {
          jdStore.setError('Could not extract text from resume. Try DOCX format.');
          return;
        }
        parsed = parseResumeText(rawText);
      }

      if (!parsed) {
        jdStore.setError('No resume found. Please upload your resume or run ATS analysis first.');
        return;
      }

      // ── 2. Parse JD ───────────────────────────────────────────────────────
      const parsedJD = parseJD(jdText);

      // ── 3. Match ──────────────────────────────────────────────────────────
      const result = analyzeJobMatch(parsed, parsedJD);

      jdStore.setDone(result);
    } catch (err) {
      jdStore.setError(err instanceof Error ? err.message : 'Analysis failed.');
    }
  }, [jdStore, parserStore]);

  return {
    analyze,
    status:  jdStore.status,
    jdText:  jdStore.jdText,
    result:  jdStore.result,
    error:   jdStore.error,
    reset:   jdStore.reset,
    setJDText: jdStore.setJDText,
  };
};

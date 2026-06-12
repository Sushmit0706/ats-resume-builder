import { useCallback } from 'react';
import { useRouter } from 'next/router';
import { useConversionStore } from '@/store/conversionStore';
import { useResumeStore } from '@/store/resumeStore';
import { convertParsedToResumeData } from '@/utils/resumeConverter';
import type { ParsedResume } from '@/types/parser';
import type { ResumeData } from '@/types/resume';

export const useConversion = () => {
  const conversion = useConversionStore();
  const router     = useRouter();

  const startConversion = useCallback((parsed: ParsedResume) => {
    conversion.setStep('converting');
    try {
      const result = convertParsedToResumeData(parsed);
      conversion.setResult(result);
      conversion.setStep('review');
    } catch (err) {
      console.error('Conversion failed:', err);
      conversion.setStep('idle');
    }
  }, [conversion]);

  /**
   * Called when user clicks "Apply to Resume Builder" in ConversionReview.
   * Receives the user-edited ResumeData from the review form.
   * Writes it into the resume store then navigates to the builder.
   */
  const applyToBuilder = useCallback((editedData?: ResumeData) => {
    const data = editedData ?? conversion.result?.resumeData;
    if (!data) {
      console.error('applyToBuilder: no data to apply');
      return;
    }

    // Write every field into the Zustand store in a single atomic setState call.
    // Using setState directly on the store (not a hook) so it's synchronous.
    useResumeStore.setState({
      personalInfo:   data.personalInfo,
      summary:        data.summary,
      skills:         data.skills.length > 0 ? data.skills : [{ id: 'default', category: '', skills: '' }],
      experience:     data.experience,
      projects:       data.projects,
      education:      data.education,
      certifications: data.certifications,
      achievements:   data.achievements,
      languages:      data.languages,
      interests:      data.interests ?? '',
      customSections: data.customSections ?? [],
      sectionOrder:   data.sectionOrder,
    });

    // Mark conversion as done before navigating
    conversion.setStep('done');

    // Navigate to builder — state is already written synchronously above
    router.push('/');
  }, [conversion, router]);

  const dismissConversion = useCallback(() => {
    conversion.reset();
  }, [conversion]);

  return {
    step:             conversion.step,
    result:           conversion.result,
    startConversion,
    applyToBuilder,
    dismissConversion,
    setStep:          conversion.setStep,
  };
};
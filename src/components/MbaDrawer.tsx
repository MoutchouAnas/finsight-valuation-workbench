import { useEffect, useState } from 'react';
import { X, Sparkles, BookOpen, AlertCircle } from 'lucide-react';
import type {
  CompanyProfile,
  FullAnalysisOutput,
  Language,
  MetricId,
  MonteCarloOutput,
  ValuationAssumptions,
} from '../types/finance';
import type { TranslationDictionary } from '../i18n/translations';
import { buildMbaMetricGuide } from '../data/mbaMetrics';
import { deepenTutorWithGemini } from '../services/geminiService';

interface MbaDrawerProps {
  metricId: MetricId | null;
  company: CompanyProfile;
  assumptions: ValuationAssumptions;
  analysis: FullAnalysisOutput;
  monteCarlo: MonteCarloOutput;
  language: Language;
  geminiConfigured: boolean;
  t: TranslationDictionary;
  onClose: () => void;
}

export function MbaDrawer({
  metricId,
  company,
  assumptions,
  analysis,
  monteCarlo,
  language,
  geminiConfigured,
  t,
  onClose,
}: MbaDrawerProps) {
  const [aiNote, setAiNote] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  useEffect(() => {
    setAiNote('');
    setAiError(null);
    setAiLoading(false);
  }, [metricId, company.id, language]);

  useEffect(() => {
    if (!metricId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [metricId, onClose]);

  if (!metricId) return null;

  const guide = buildMbaMetricGuide(
    metricId,
    company,
    assumptions,
    analysis,
    monteCarlo,
    language
  );

  const handleDeepen = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const response = await deepenTutorWithGemini({
        metricTitle: guide.title,
        companyName: company.name,
        formula: guide.formula,
        substitutedValues: guide.substitution,
        computedValue: guide.computedValue,
        contextSummary: guide.companyInterpretation,
        language,
      });
      setAiNote(response);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to reach Gemini tutor.');
    } finally {
      setAiLoading(false);
    }
  };

  const aiParagraphs = aiNote
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mba-drawer-title"
    >
      {/* Subtle Backdrop */}
      <div
        className="fixed inset-0 bg-[#111C2D]/25 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Right Slide-Over Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white border-l border-[#E2E6EC] h-full flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E2E6EC] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[#1B4D3E]">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>{t.drawer.title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.actions.close}
            className="p-1.5 rounded-[4px] text-[#4B5565] hover:text-[#111C2D] hover:bg-[#F7F8FA] transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Header & Live Computed Value */}
          <div className="pb-4 border-b border-[#E2E6EC]">
            <h2
              id="mba-drawer-title"
              className="font-serif text-xl font-semibold text-[#111C2D]"
            >
              {guide.title}
            </h2>
            <div className="mt-2 flex items-baseline justify-between text-xs text-[#647082]">
              <span>{company.name}</span>
              <span className="font-mono text-lg font-semibold text-[#1B4D3E] tabular-nums">
                {guide.computedValue}
              </span>
            </div>
          </div>

          {/* 1. Institutional Formula */}
          <div>
            <h3 className="text-xs font-semibold text-[#4B5565] mb-1.5">
              {t.drawer.formulaSection}
            </h3>
            <div className="p-3 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px] font-mono text-xs text-[#111C2D] leading-relaxed">
              {guide.formula}
            </div>
          </div>

          {/* 2. Active Company Substitution */}
          <div>
            <h3 className="text-xs font-semibold text-[#4B5565] mb-1.5">
              {t.drawer.substitutionSection}
            </h3>
            <div className="p-3 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px] font-mono text-xs text-[#111C2D] whitespace-pre-line tabular-nums leading-relaxed">
              {guide.substitution}
            </div>
          </div>

          {/* 3. Benchmarks */}
          <div>
            <h3 className="text-xs font-semibold text-[#4B5565] mb-1.5">
              {t.drawer.benchmarkSection}
            </h3>
            <p className="text-sm text-[#111C2D] leading-relaxed">
              {guide.whyAndBenchmarks}
            </p>
          </div>

          {/* 4. Built-in Specific Interpretation */}
          <div className="p-4 bg-[#1B4D3E]/5 border border-[#1B4D3E]/20 rounded-[4px]">
            <h3 className="text-xs font-semibold text-[#1B4D3E] mb-1.5">
              {t.drawer.interpretationSection}
            </h3>
            <p className="text-sm text-[#111C2D] leading-relaxed">
              {guide.companyInterpretation}
            </p>
          </div>

          {/* 5. Optional Deepen with Gemini */}
          <div className="pt-4 border-t border-[#E2E6EC] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-[#4B5565]">
                {t.drawer.geminiSection}
              </h3>
              <button
                type="button"
                disabled={aiLoading}
                onClick={handleDeepen}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-50 rounded-[4px] transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.deepenWithGemini}</span>
              </button>
            </div>

            {aiLoading && (
              <p className="text-xs text-[#4B5565]">{t.drawer.geminiLoading}</p>
            )}

            {!aiLoading && aiError && (
              <div className="p-3 bg-[#9E2A2B]/6 border border-[#9E2A2B]/25 rounded-[4px] flex items-start gap-2 text-xs text-[#9E2A2B]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{aiError}</span>
              </div>
            )}

            {!aiLoading && aiParagraphs.length > 0 && (
              <div className="space-y-2.5 text-sm text-[#111C2D] leading-relaxed">
                {aiParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            )}

            {!aiLoading && aiParagraphs.length === 0 && !aiError && !geminiConfigured && (
              <p className="text-xs text-[#647082] leading-relaxed">
                {t.drawer.geminiUnavailable}
              </p>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

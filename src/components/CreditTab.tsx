import { Check, X, Minus } from 'lucide-react';
import type {
  CompanyProfile,
  FullAnalysisOutput,
  MetricId,
  ValuationAssumptions,
  WorkspaceMode,
} from '../types/finance';
import type { TranslationDictionary } from '../i18n/translations';
import { formatMultiple, formatNumber } from '../utils/format';
import { MetricInfoButton } from './MetricInfoButton';

interface CreditTabProps {
  company: CompanyProfile;
  assumptions: ValuationAssumptions;
  analysis: FullAnalysisOutput;
  t: TranslationDictionary;
  mode: WorkspaceMode;
  onUpdateAssumptions: (patch: Partial<ValuationAssumptions>) => void;
  onOpenMetric: (metricId: MetricId) => void;
}

export function CreditTab({
  assumptions,
  analysis,
  t,
  mode,
  onUpdateAssumptions,
  onOpenMetric,
}: CreditTabProps) {
  const { altman, piotroski, solvency } = analysis;

  const altmanColor =
    altman.zone === 'safe'
      ? 'text-[#1B4D3E]'
      : altman.zone === 'grey'
      ? 'text-[#B4690E]'
      : altman.zone === 'distress'
      ? 'text-[#9E2A2B]'
      : 'text-[#4B5565]';

  const altmanZoneText =
    altman.zone === 'safe'
      ? t.credit.safeZone
      : altman.zone === 'grey'
      ? t.credit.greyZone
      : altman.zone === 'distress'
      ? t.credit.distressZone
      : t.credit.unavailable;

  // Map score onto a 0..6 gauge bar cleanly
  const gaugeMax = 6.0;
  const clampedScore = altman.score !== null ? Math.max(0, Math.min(gaugeMax, altman.score)) : 0;
  const scorePosPct = (clampedScore / gaugeMax) * 100;
  const distressPct = (altman.distressThreshold / gaugeMax) * 100;
  const safePct = (altman.safeThreshold / gaugeMax) * 100;

  const groupedSignals = {
    profitability: piotroski.signals.filter((s) => s.category === 'profitability'),
    leverage: piotroski.signals.filter((s) => s.category === 'leverage'),
    efficiency: piotroski.signals.filter((s) => s.category === 'efficiency'),
  };

  return (
    <div className="space-y-6">
      {/* Row 1: Altman Z-Score + Solvency & Liquidity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Altman Z-Score */}
        <section className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-[4px] flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-semibold text-[#111C2D]">
                  {t.credit.altmanTitle}
                </h2>
                <MetricInfoButton
                  metricId="altmanZ"
                  label={t.credit.altmanTitle}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <p className="text-xs text-[#4B5565] mt-0.5">{t.credit.altmanSubtitle}</p>
            </div>

            <div className="inline-flex p-0.5 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px] shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => onUpdateAssumptions({ altmanModel: 'manufacturing' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                  assumptions.altmanModel === 'manufacturing'
                    ? 'bg-[#1B4D3E] text-white'
                    : 'text-[#4B5565] hover:text-[#111C2D]'
                }`}
              >
                {t.credit.manufacturingModel}
              </button>
              <button
                type="button"
                onClick={() => onUpdateAssumptions({ altmanModel: 'nonManufacturing' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                  assumptions.altmanModel === 'nonManufacturing'
                    ? 'bg-[#1B4D3E] text-white'
                    : 'text-[#4B5565] hover:text-[#111C2D]'
                }`}
              >
                {t.credit.nonManufacturingModel}
              </button>
            </div>
          </div>

          <div className="p-5 space-y-5 flex-1">
            {/* Score Readout + Visual Threshold Scale */}
            <div className="flex items-baseline justify-between">
              <div>
                <span className={`text-3xl font-semibold tabular-nums ${altmanColor}`}>
                  {formatNumber(altman.score, 2)}
                </span>
                <span className={`ml-3 text-sm font-semibold ${altmanColor}`}>
                  {altmanZoneText}
                </span>
              </div>
              <div className="text-xs text-[#647082] tabular-nums">
                {t.credit.distressZone} &lt; {altman.distressThreshold.toFixed(2)} ·{' '}
                {t.credit.safeZone} &gt; {altman.safeThreshold.toFixed(2)}
              </div>
            </div>

            {/* Linear Threshold Bar */}
            <div>
              <div className="relative h-3 rounded-[2px] overflow-hidden flex border border-[#E2E6EC]">
                <div
                  className="bg-[#9E2A2B]/25 h-full"
                  style={{ width: `${distressPct}%` }}
                />
                <div
                  className="bg-[#B4690E]/25 h-full"
                  style={{ width: `${safePct - distressPct}%` }}
                />
                <div
                  className="bg-[#1B4D3E]/25 h-full flex-1"
                />
                {altman.score !== null && (
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-[#111C2D]"
                    style={{ left: `calc(${scorePosPct}% - 2px)` }}
                    aria-label={`Altman Z-Score marker at ${altman.score.toFixed(2)}`}
                  />
                )}
              </div>
              <div className="flex justify-between text-[11px] text-[#647082] font-mono tabular-nums mt-1.5">
                <span>0.00</span>
                <span>{altman.distressThreshold.toFixed(2)}</span>
                <span>{altman.safeThreshold.toFixed(2)}</span>
                <span>6.00+</span>
              </div>
            </div>

            {/* Component Factor Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-2 border-t border-[#E2E6EC] text-xs">
              <div>
                <div className="text-[#647082]">X₁ (WC/TA)</div>
                <div className="font-mono font-medium text-[#111C2D] tabular-nums mt-0.5">
                  {formatNumber(altman.x1, 3)}
                </div>
              </div>
              <div>
                <div className="text-[#647082]">X₂ (RE/TA)</div>
                <div className="font-mono font-medium text-[#111C2D] tabular-nums mt-0.5">
                  {formatNumber(altman.x2, 3)}
                </div>
              </div>
              <div>
                <div className="text-[#647082]">X₃ (EBIT/TA)</div>
                <div className="font-mono font-medium text-[#111C2D] tabular-nums mt-0.5">
                  {formatNumber(altman.x3, 3)}
                </div>
              </div>
              <div>
                <div className="text-[#647082]">
                  {altman.model === 'manufacturing' ? 'X₄ (MVE/TL)' : 'X₄ (BVE/TL)'}
                </div>
                <div className="font-mono font-medium text-[#111C2D] tabular-nums mt-0.5">
                  {formatNumber(altman.x4, 3)}
                </div>
              </div>
              {altman.model === 'manufacturing' && (
                <div>
                  <div className="text-[#647082]">X₅ (Rev/TA)</div>
                  <div className="font-mono font-medium text-[#111C2D] tabular-nums mt-0.5">
                    {formatNumber(altman.x5, 3)}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Solvency & Liquidity Ratios */}
        <section className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-[4px] flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E6EC]">
            <h2 className="text-base font-semibold text-[#111C2D]">
              {t.credit.solvencyTitle}
            </h2>
          </div>

          <div className="grid grid-cols-2 divide-x divide-y divide-[#E2E6EC] flex-1">
            <div className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#4B5565]">
                  {t.credit.netDebtEbitda}
                </span>
                <MetricInfoButton
                  metricId="netDebtEbitda"
                  label={t.credit.netDebtEbitda}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <div
                className={`text-2xl font-semibold tabular-nums mt-3 ${
                  solvency.netDebtToEbitda !== null && solvency.netDebtToEbitda > 3.5
                    ? 'text-[#9E2A2B]'
                    : 'text-[#111C2D]'
                }`}
              >
                {formatMultiple(solvency.netDebtToEbitda, 2)}
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#4B5565]">
                  {t.credit.interestCoverage}
                </span>
                <MetricInfoButton
                  metricId="interestCoverage"
                  label={t.credit.interestCoverage}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <div
                className={`text-2xl font-semibold tabular-nums mt-3 ${
                  solvency.interestCoverage !== null && solvency.interestCoverage < 2.5
                    ? 'text-[#9E2A2B]'
                    : 'text-[#1B4D3E]'
                }`}
              >
                {formatMultiple(solvency.interestCoverage, 2)}
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#4B5565]">
                  {t.credit.currentRatio}
                </span>
                <MetricInfoButton
                  metricId="currentRatio"
                  label={t.credit.currentRatio}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <div
                className={`text-2xl font-semibold tabular-nums mt-3 ${
                  solvency.currentRatio !== null && solvency.currentRatio < 1.2
                    ? 'text-[#B4690E]'
                    : 'text-[#111C2D]'
                }`}
              >
                {formatMultiple(solvency.currentRatio, 2)}
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between">
              <span className="text-xs font-medium text-[#4B5565]">
                {t.credit.quickRatio}
              </span>
              <div
                className={`text-2xl font-semibold tabular-nums mt-3 ${
                  solvency.quickRatio !== null && solvency.quickRatio < 0.8
                    ? 'text-[#9E2A2B]'
                    : 'text-[#111C2D]'
                }`}
              >
                {formatMultiple(solvency.quickRatio, 2)}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: Piotroski F-Score Full 9-Signal Itemized Checklist */}
      <section className="bg-white border border-[#E2E6EC] rounded-[4px]">
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-semibold text-[#111C2D]">
                {t.credit.piotroskiTitle}
              </h2>
              <MetricInfoButton
                metricId="piotroskiF"
                label={t.credit.piotroskiTitle}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <p className="text-xs text-[#4B5565] mt-0.5">{t.credit.piotroskiSubtitle}</p>
          </div>
          <div className="flex items-baseline gap-2.5 shrink-0">
            <span
              className={`text-2xl font-semibold tabular-nums ${
                piotroski.rating === 'strong'
                  ? 'text-[#1B4D3E]'
                  : piotroski.rating === 'weak'
                  ? 'text-[#9E2A2B]'
                  : 'text-[#B4690E]'
              }`}
            >
              {piotroski.score !== null ? `${piotroski.score} / 9` : 'N/A'}
            </span>
          </div>
        </div>

        <div className="divide-y divide-[#E2E6EC]">
          {(
            [
              ['profitability', t.credit.categoryProfitability],
              ['leverage', t.credit.categoryLeverage],
              ['efficiency', t.credit.categoryEfficiency],
            ] as const
          ).map(([catKey, catTitle]) => (
            <div key={catKey}>
              <div className="px-5 py-2.5 bg-[#F7F8FA] text-xs font-semibold text-[#4B5565] border-b border-[#E2E6EC]">
                {catTitle}
              </div>
              <div className="divide-y divide-[#E2E6EC]">
                {groupedSignals[catKey].map((sig) => (
                  <div
                    key={sig.id}
                    className="px-5 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm hover:bg-[#F7F8FA]/60 transition-colors"
                  >
                    <div className="text-[#111C2D]">
                      {t.credit.piotroskiLabels[sig.id] ?? sig.id}
                    </div>
                    <div className="flex items-center gap-6 shrink-0 tabular-nums">
                      <div className="text-xs font-mono text-[#4B5565]">
                        <span>{sig.currentValueText}</span>
                        <span className="mx-2 text-[#9AA4B2]">vs</span>
                        <span className="text-[#647082]">{sig.priorValueText}</span>
                      </div>
                      <div className="w-20 flex items-center justify-end gap-1.5 text-xs font-medium">
                        {sig.passed === true ? (
                          <>
                            <Check className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
                            <span className="text-[#1B4D3E]">{t.credit.pass}</span>
                          </>
                        ) : sig.passed === false ? (
                          <>
                            <X className="w-4 h-4 text-[#9E2A2B]" aria-hidden="true" />
                            <span className="text-[#9E2A2B]">{t.credit.fail}</span>
                          </>
                        ) : (
                          <>
                            <Minus className="w-4 h-4 text-[#647082]" aria-hidden="true" />
                            <span className="text-[#647082]">{t.credit.unavailable}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

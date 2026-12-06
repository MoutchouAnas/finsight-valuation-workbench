import React, { useRef, useState } from 'react';
import { FileUp, FileSpreadsheet, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';
import type {
  CompanyProfile,
  ExtractionResponse,
  FullAnalysisOutput,
  Language,
  MetricId,
  Provenance,
  StatementFieldKey,
  WorkspaceMode,
} from '../types/finance';
import type { TranslationDictionary } from '../i18n/translations';
import {
  formatMoney,
  formatNumber,
  formatPercent,
  formatSharePrice,
} from '../utils/format';
import { extractFinancialDocument, validateUploadFile } from '../services/geminiService';
import { MetricInfoButton } from './MetricInfoButton';

interface OverviewTabProps {
  company: CompanyProfile;
  analysis: FullAnalysisOutput;
  t: TranslationDictionary;
  language: Language;
  mode: WorkspaceMode;
  geminiConfigured: boolean;
  executiveMemo: string;
  memoLoading: boolean;
  memoError: string | null;
  onGenerateMemo: () => void;
  onEditStatementField: (field: StatementFieldKey, value: number | null) => void;
  onApplyExtraction: (extracted: ExtractionResponse, fileName: string) => void;
  onOpenMetric: (metricId: MetricId) => void;
}

type LedgerSection = 'income' | 'balance' | 'cashflow' | 'market' | 'prior';

const LEDGER_GROUPS: Record<LedgerSection, StatementFieldKey[]> = {
  income: [
    'revenue',
    'cogs',
    'ebitda',
    'depreciationAmortization',
    'ebit',
    'interestExpense',
    'ebt',
    'taxExpense',
    'netIncome',
  ],
  balance: [
    'cashAndEquivalents',
    'accountsReceivable',
    'inventory',
    'totalCurrentAssets',
    'totalAssets',
    'accountsPayable',
    'shortTermDebt',
    'totalCurrentLiabilities',
    'longTermDebt',
    'totalLiabilities',
    'retainedEarnings',
    'shareholdersEquity',
    'minorityInterest',
    'preferredStock',
  ],
  cashflow: ['operatingCashFlow', 'capex'],
  market: ['sharePrice', 'dilutedShares'],
  prior: [
    'priorRevenue',
    'priorCogs',
    'priorNetIncome',
    'priorTotalAssets',
    'priorTotalCurrentAssets',
    'priorTotalCurrentLiabilities',
    'priorLongTermDebt',
    'priorDilutedShares',
  ],
};

function ProvenanceText({ tag, t }: { tag: Provenance; t: TranslationDictionary }) {
  const colorClass =
    tag === 'Edited'
      ? 'text-[#1B4D3E] font-medium'
      : tag === 'Extracted'
      ? 'text-[#B4690E] font-medium'
      : 'text-[#647082]';

  return (
    <span className={`font-mono text-xs tabular-nums ${colorClass}`}>
      {t.provenanceLabels[tag]}
    </span>
  );
}

export function OverviewTab({
  company,
  analysis,
  t,
  language,
  mode,
  geminiConfigured,
  executiveMemo,
  memoLoading,
  memoError,
  onGenerateMemo,
  onEditStatementField,
  onApplyExtraction,
  onOpenMetric,
}: OverviewTabProps) {
  const [activeLedger, setActiveLedger] = useState<LedgerSection>('income');
  const [isDragging, setIsDragging] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [extractNotice, setExtractNotice] = useState<string | null>(null);
  const [extractNotes, setExtractNotes] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelected = async (file: File | null) => {
    if (!file) return;
    setExtractError(null);
    setExtractNotice(null);
    setExtractNotes([]);

    const validationErr = validateUploadFile(file);
    if (validationErr) {
      setExtractError(validationErr);
      return;
    }

    setExtracting(true);
    try {
      const result = await extractFinancialDocument(file);
      onApplyExtraction(result, file.name);
      setExtractNotice(t.overview.uploadSuccess);
      if (Array.isArray(result.notes) && result.notes.length > 0) {
        setExtractNotes(result.notes);
      }
    } catch (err: unknown) {
      setExtractError(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    void handleFileSelected(file);
  };

  const c = company.currency;
  const upside = analysis.dcf.upsideDownside;
  const upsideColor =
    upside === null
      ? 'text-[#111C2D]'
      : upside >= 0
      ? 'text-[#1B4D3E]'
      : 'text-[#9E2A2B]';

  const spreadColor =
    analysis.valueCreation.status === 'creator'
      ? 'text-[#1B4D3E]'
      : analysis.valueCreation.status === 'destroyer'
      ? 'text-[#9E2A2B]'
      : 'text-[#111C2D]';

  const altmanColor =
    analysis.altman.zone === 'safe'
      ? 'text-[#1B4D3E]'
      : analysis.altman.zone === 'grey'
      ? 'text-[#B4690E]'
      : analysis.altman.zone === 'distress'
      ? 'text-[#9E2A2B]'
      : 'text-[#111C2D]';

  const altmanZoneLabel =
    analysis.altman.zone === 'safe'
      ? t.credit.safeZone
      : analysis.altman.zone === 'grey'
      ? t.credit.greyZone
      : analysis.altman.zone === 'distress'
      ? t.credit.distressZone
      : t.credit.unavailable;

  const memoParagraphs = executiveMemo
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Top Institutional KPI Strip */}
      <section className="bg-white border border-[#E2E6EC] rounded-[4px]">
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#111C2D] tracking-tight">
              {company.name}
            </h1>
            <p className="text-sm text-[#4B5565] mt-1 max-w-3xl">
              {company.archetypeSummary[language]}
            </p>
          </div>
          <div className="text-xs text-[#647082] tabular-nums whitespace-nowrap shrink-0">
            <span>{company.ticker}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{company.sector}</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>{company.fiscalYear}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E6EC]">
          {/* KPI 1: DCF Implied Share Price */}
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#4B5565]">
                {t.valuation.impliedPrice}
              </span>
              <MetricInfoButton
                metricId="dcf"
                label={t.valuation.impliedPrice}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-2xl font-semibold text-[#111C2D] tabular-nums">
                {formatSharePrice(analysis.dcf.impliedSharePrice, c)}
              </span>
              <span className={`text-sm font-medium tabular-nums ${upsideColor}`}>
                {formatPercent(upside, 1, true)}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#647082] tabular-nums">
              {t.valuation.currentPrice}: {formatSharePrice(company.statements.sharePrice, c)} · WACC {formatPercent(analysis.costOfCapital.wacc, 2)}
            </div>
          </div>

          {/* KPI 2: ROIC vs WACC & EVA */}
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#4B5565]">
                {t.efficiency.valueSpread}
              </span>
              <MetricInfoButton
                metricId="eva"
                label={t.efficiency.eva}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className={`text-2xl font-semibold tabular-nums ${spreadColor}`}>
                {formatPercent(analysis.valueCreation.valueSpread, 1, true)}
              </span>
              <span className={`text-xs font-medium ${spreadColor}`}>
                {analysis.valueCreation.status === 'creator'
                  ? t.efficiency.valueCreator
                  : analysis.valueCreation.status === 'destroyer'
                  ? t.efficiency.valueDestroyer
                  : t.efficiency.valueNeutral}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#647082] tabular-nums">
              ROIC {formatPercent(analysis.valueCreation.roic, 1)} · EVA {formatMoney(analysis.valueCreation.eva, c)}
            </div>
          </div>

          {/* KPI 3: Altman Z-Score */}
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#4B5565]">
                Altman Z-Score ({analysis.altman.model === 'manufacturing' ? 'Z' : 'Z″'})
              </span>
              <MetricInfoButton
                metricId="altmanZ"
                label="Altman Z-Score"
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className={`text-2xl font-semibold tabular-nums ${altmanColor}`}>
                {formatNumber(analysis.altman.score, 2)}
              </span>
              <span className={`text-xs font-medium ${altmanColor}`}>
                {altmanZoneLabel}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#647082] tabular-nums">
              {t.credit.interestCoverage}: {analysis.solvency.interestCoverage !== null ? `${analysis.solvency.interestCoverage.toFixed(2)}x` : 'N/A'}
            </div>
          </div>

          {/* KPI 4: Piotroski F-Score */}
          <div className="p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#4B5565]">
                Piotroski F-Score
              </span>
              <MetricInfoButton
                metricId="piotroskiF"
                label="Piotroski F-Score"
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <div className="mt-2 flex items-baseline gap-2.5">
              <span className="text-2xl font-semibold text-[#111C2D] tabular-nums">
                {analysis.piotroski.score !== null ? `${analysis.piotroski.score} / 9` : 'N/A'}
              </span>
              <span className="text-xs font-medium text-[#4B5565] tabular-nums">
                ROE {formatPercent(analysis.dupont.roe, 1)}
              </span>
            </div>
            <div className="mt-1.5 text-xs text-[#647082] tabular-nums">
              {t.efficiency.financialLeverage}: {analysis.dupont.financialLeverage !== null ? `${analysis.dupont.financialLeverage.toFixed(2)}x` : 'N/A'}
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Editable Financial Ledger (Left 7 cols) + Extraction & Executive Memo (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Editable Financial Ledger */}
        <section className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-[4px]">
          <div className="px-5 py-4 border-b border-[#E2E6EC]">
            <h2 className="text-base font-semibold text-[#111C2D]">
              {t.overview.ledgerTitle}
            </h2>
            <p className="text-xs text-[#4B5565] mt-0.5">
              {t.overview.ledgerSubtitle}
            </p>
          </div>

          {/* Ledger Sub-Tabs */}
          <div className="px-5 pt-3 border-b border-[#E2E6EC] flex items-center gap-5 overflow-x-auto">
            {(Object.keys(LEDGER_GROUPS) as LedgerSection[]).map((sec) => {
              const isActive = activeLedger === sec;
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setActiveLedger(sec)}
                  className={`pb-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    isActive
                      ? 'border-[#1B4D3E] text-[#111C2D]'
                      : 'border-transparent text-[#647082] hover:text-[#111C2D]'
                  }`}
                >
                  {t.overview.ledgerTabs[sec]}
                </button>
              );
            })}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#E2E6EC] bg-[#F7F8FA] text-xs text-[#4B5565]">
                  <th className="text-left font-medium py-2.5 px-5">
                    {t.overview.colLineItem}
                  </th>
                  <th className="text-right font-medium py-2.5 px-4 w-44">
                    {t.overview.colValue} ({activeLedger === 'market' ? c : company.unitLabel})
                  </th>
                  <th className="text-right font-medium py-2.5 px-5 w-28">
                    {t.overview.colOrigin}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC]">
                {LEDGER_GROUPS[activeLedger].map((field) => {
                  const val = company.statements[field];
                  const prov = company.provenance[field] ?? 'Demo';
                  return (
                    <tr key={field} className="hover:bg-[#F7F8FA]/70 transition-colors">
                      <td className="py-2 px-5 text-[#111C2D] text-sm">
                        {t.fields[field]}
                      </td>
                      <td className="py-1.5 px-4 text-right">
                        <input
                          type="number"
                          step="any"
                          value={val === null ? '' : val}
                          placeholder="null"
                          aria-label={t.fields[field]}
                          onChange={(e) => {
                            const raw = e.target.value.trim();
                            if (raw === '') {
                              onEditStatementField(field, null);
                            } else {
                              const parsed = Number(raw);
                              if (Number.isFinite(parsed)) {
                                onEditStatementField(field, parsed);
                              }
                            }
                          }}
                          className="w-36 text-right font-mono text-sm tabular-nums text-[#111C2D] bg-[#F7F8FA] hover:bg-white focus:bg-white border border-[#E2E6EC] focus:border-[#1B4D3E] rounded-[4px] px-2.5 py-1 transition-colors"
                        />
                      </td>
                      <td className="py-2 px-5 text-right whitespace-nowrap">
                        <ProvenanceText tag={prov} t={t} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right Column: Document Extraction + Grounded Executive Memo */}
        <div className="lg:col-span-5 space-y-6">
          {/* Document Upload Dropzone */}
          <section className="bg-white border border-[#E2E6EC] rounded-[4px]">
            <div className="px-5 py-4 border-b border-[#E2E6EC]">
              <h2 className="text-base font-semibold text-[#111C2D]">
                {t.overview.uploadTitle}
              </h2>
              <p className="text-xs text-[#4B5565] mt-0.5">
                {t.overview.uploadSubtitle}
              </p>
            </div>
            <div className="p-5">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border border-dashed rounded-[4px] p-5 text-center transition-colors ${
                  isDragging
                    ? 'border-[#1B4D3E] bg-[#1B4D3E]/5'
                    : 'border-[#C5CDD8] bg-[#F7F8FA]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.csv,application/pdf,image/png,image/jpeg,text/csv"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    void handleFileSelected(file);
                    e.target.value = '';
                  }}
                />
                <FileUp className="w-6 h-6 text-[#4B5565] mx-auto" aria-hidden="true" />
                <p className="text-xs text-[#4B5565] mt-2.5">
                  {extracting ? t.overview.uploadProcessing : t.overview.uploadHint}
                </p>
                <div className="mt-3.5">
                  <button
                    type="button"
                    disabled={extracting}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-4 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-50 rounded-[4px] transition-colors whitespace-nowrap"
                  >
                    {extracting ? t.overview.uploadProcessing : t.actions.extractFinancials}
                  </button>
                </div>
                <p className="mt-2.5 text-[11px] text-[#647082]">
                  PDF · PNG · JPG · CSV · Max 10 MB
                </p>
              </div>

              {extractError && (
                <div className="mt-3 p-3 bg-[#9E2A2B]/6 border border-[#9E2A2B]/25 rounded-[4px] flex items-start gap-2 text-xs text-[#9E2A2B]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{extractError}</span>
                </div>
              )}

              {extractNotice && (
                <div className="mt-3 p-3 bg-[#1B4D3E]/6 border border-[#1B4D3E]/25 rounded-[4px] space-y-1.5 text-xs text-[#1B4D3E]">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{extractNotice}</span>
                  </div>
                  {extractNotes.length > 0 && (
                    <ul className="pl-6 list-disc text-[#4B5565] space-y-0.5">
                      {extractNotes.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Grounded Executive Analyst Memo */}
          <section className="bg-white border border-[#E2E6EC] rounded-[4px]">
            <div className="px-5 py-4 border-b border-[#E2E6EC] flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-base font-semibold text-[#111C2D]">
                  {t.overview.memoTitle}
                </h2>
                <p className="text-xs text-[#4B5565] mt-0.5">
                  {t.overview.memoSubtitle}
                </p>
              </div>
              <button
                type="button"
                disabled={memoLoading}
                onClick={onGenerateMemo}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-50 rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {executiveMemo ? t.actions.regenerateMemo : t.actions.generateMemo}
                </span>
              </button>
            </div>

            <div className="p-5">
              {memoLoading && (
                <div className="space-y-2.5 animate-pulse">
                  <div className="h-3 bg-[#E2E6EC] rounded w-1/3" />
                  <div className="h-3 bg-[#E2E6EC] rounded w-full" />
                  <div className="h-3 bg-[#E2E6EC] rounded w-11/12" />
                  <div className="h-3 bg-[#E2E6EC] rounded w-4/5" />
                </div>
              )}

              {!memoLoading && memoError && (
                <div className="p-3 bg-[#9E2A2B]/6 border border-[#9E2A2B]/25 rounded-[4px] flex items-start gap-2 text-xs text-[#9E2A2B]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{memoError}</span>
                </div>
              )}

              {!memoLoading && memoParagraphs.length > 0 && (
                <div className="space-y-3.5 text-sm leading-relaxed text-[#111C2D]">
                  {memoParagraphs.map((paragraph, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              {!memoLoading && memoParagraphs.length === 0 && !memoError && (
                <div className="space-y-2.5 text-xs text-[#4B5565] leading-relaxed">
                  <div className="flex items-start gap-2">
                    <FileSpreadsheet className="w-4 h-4 text-[#647082] shrink-0 mt-0.5" aria-hidden="true" />
                    <p>{t.overview.memoEmpty}</p>
                  </div>
                  {!geminiConfigured && (
                    <p className="text-[#647082] pt-2 border-t border-[#E2E6EC]">
                      {t.overview.memoOfflineNote}
                    </p>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

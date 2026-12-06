import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type {
  CompanyProfile,
  FullAnalysisOutput,
  MetricId,
  WorkspaceMode,
} from '../types/finance';
import type { TranslationDictionary } from '../i18n/translations';
import {
  formatDays,
  formatMoney,
  formatMultiple,
  formatPercent,
} from '../utils/format';
import { MetricInfoButton } from './MetricInfoButton';

interface EfficiencyTabProps {
  company: CompanyProfile;
  analysis: FullAnalysisOutput;
  t: TranslationDictionary;
  mode: WorkspaceMode;
  onOpenMetric: (metricId: MetricId) => void;
}

export function EfficiencyTab({
  company,
  analysis,
  t,
  mode,
  onOpenMetric,
}: EfficiencyTabProps) {
  const [dupontMode, setDupontMode] = useState<'3factor' | '5factor'>('3factor');
  const c = company.currency;
  const { dupont, valueCreation: vc, marginsAndWorkingCapital: mwc, costOfCapital: coc } =
    analysis;

  const dupontChartData = [
    {
      name: t.efficiency.operatingContribution,
      value: Number(((dupont.operatingRoeContribution ?? 0) * 100).toFixed(2)),
      fill: '#1B4D3E',
    },
    {
      name: t.efficiency.leverageContribution,
      value: Number(((dupont.leverageRoeContribution ?? 0) * 100).toFixed(2)),
      fill: dupont.isLeverageDriven ? '#9E2A2B' : '#5B6B7F',
    },
    {
      name: t.efficiency.roe,
      value: Number(((dupont.roe ?? 0) * 100).toFixed(2)),
      fill: '#111C2D',
    },
  ];

  const roicWaccData = [
    {
      name: 'ROIC',
      value: Number(((vc.roic ?? 0) * 100).toFixed(2)),
      fill: vc.status === 'destroyer' ? '#9E2A2B' : '#1B4D3E',
    },
    {
      name: 'WACC',
      value: Number(((coc.wacc ?? 0) * 100).toFixed(2)),
      fill: '#647082',
    },
  ];

  const marginChartData = [
    { name: t.efficiency.grossMargin, value: Number(((mwc.grossMargin ?? 0) * 100).toFixed(1)) },
    { name: t.efficiency.ebitdaMargin, value: Number(((mwc.ebitdaMargin ?? 0) * 100).toFixed(1)) },
    { name: t.efficiency.ebitMargin, value: Number(((mwc.ebitMargin ?? 0) * 100).toFixed(1)) },
    { name: t.efficiency.netMargin, value: Number(((mwc.netMargin ?? 0) * 100).toFixed(1)) },
    { name: t.efficiency.fcfMargin, value: Number(((mwc.fcfMargin ?? 0) * 100).toFixed(1)) },
  ];

  const maxDayScale = Math.max(
    1,
    (mwc.dso ?? 0) + (mwc.dio ?? 0),
    mwc.dpo ?? 0,
    Math.abs(mwc.ccc ?? 0)
  );

  const statusColor =
    vc.status === 'creator'
      ? 'text-[#1B4D3E]'
      : vc.status === 'destroyer'
      ? 'text-[#9E2A2B]'
      : 'text-[#4B5565]';

  return (
    <div className="space-y-6">
      {/* Row 1: DuPont ROE Decomposition */}
      <section className="bg-white border border-[#E2E6EC] rounded-[4px]">
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-semibold text-[#111C2D]">
                {t.efficiency.dupontTitle}
              </h2>
              <MetricInfoButton
                metricId="dupont"
                label={t.efficiency.dupontTitle}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <p className="text-xs text-[#4B5565] mt-0.5">{t.efficiency.dupontSubtitle}</p>
          </div>

          <div className="inline-flex p-0.5 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px] shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setDupontMode('3factor')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                dupontMode === '3factor'
                  ? 'bg-[#1B4D3E] text-white'
                  : 'text-[#4B5565] hover:text-[#111C2D]'
              }`}
            >
              {t.efficiency.threeFactor}
            </button>
            <button
              type="button"
              onClick={() => setDupontMode('5factor')}
              className={`px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                dupontMode === '5factor'
                  ? 'bg-[#1B4D3E] text-white'
                  : 'text-[#4B5565] hover:text-[#111C2D]'
              }`}
            >
              {t.efficiency.fiveFactor}
            </button>
          </div>
        </div>

        {/* Algebraic Decomposition Strip */}
        <div className="p-5 border-b border-[#E2E6EC] bg-[#F7F8FA]/50">
          {dupontMode === '3factor' ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-center">
              <div className="bg-white border border-[#E2E6EC] rounded-[4px] p-3.5">
                <div className="text-xs text-[#4B5565]">{t.efficiency.netMargin}</div>
                <div className="text-lg font-semibold tabular-nums text-[#111C2D] mt-1">
                  {formatPercent(dupont.netMargin, 2)}
                </div>
              </div>
              <div className="bg-white border border-[#E2E6EC] rounded-[4px] p-3.5">
                <div className="text-xs text-[#4B5565]">{t.efficiency.assetTurnover}</div>
                <div className="text-lg font-semibold tabular-nums text-[#111C2D] mt-1">
                  {formatMultiple(dupont.assetTurnover, 2)}
                </div>
              </div>
              <div className="bg-white border border-[#E2E6EC] rounded-[4px] p-3.5">
                <div className="text-xs text-[#4B5565]">{t.efficiency.financialLeverage}</div>
                <div
                  className={`text-lg font-semibold tabular-nums mt-1 ${
                    dupont.isLeverageDriven ? 'text-[#9E2A2B]' : 'text-[#111C2D]'
                  }`}
                >
                  {formatMultiple(dupont.financialLeverage, 2)}
                </div>
              </div>
              <div className="bg-white border border-[#1B4D3E]/40 rounded-[4px] p-3.5">
                <div className="text-xs font-medium text-[#1B4D3E]">= {t.efficiency.roe}</div>
                <div className="text-xl font-semibold tabular-nums text-[#111C2D] mt-1">
                  {formatPercent(dupont.roe, 2)}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 items-center">
              <div className="bg-white border border-[#E2E6EC] rounded-[4px] p-3">
                <div className="text-[11px] text-[#4B5565]">{t.efficiency.taxBurden}</div>
                <div className="text-base font-semibold tabular-nums text-[#111C2D] mt-1">
                  {formatMultiple(dupont.taxBurden, 2)}
                </div>
              </div>
              <div className="bg-white border border-[#E2E6EC] rounded-[4px] p-3">
                <div className="text-[11px] text-[#4B5565]">{t.efficiency.interestBurden}</div>
                <div className="text-base font-semibold tabular-nums text-[#111C2D] mt-1">
                  {formatMultiple(dupont.interestBurden, 2)}
                </div>
              </div>
              <div className="bg-white border border-[#E2E6EC] rounded-[4px] p-3">
                <div className="text-[11px] text-[#4B5565]">{t.efficiency.operatingMargin}</div>
                <div className="text-base font-semibold tabular-nums text-[#111C2D] mt-1">
                  {formatPercent(dupont.operatingMargin, 1)}
                </div>
              </div>
              <div className="bg-white border border-[#E2E6EC] rounded-[4px] p-3">
                <div className="text-[11px] text-[#4B5565]">{t.efficiency.assetTurnover}</div>
                <div className="text-base font-semibold tabular-nums text-[#111C2D] mt-1">
                  {formatMultiple(dupont.assetTurnover, 2)}
                </div>
              </div>
              <div className="bg-white border border-[#E2E6EC] rounded-[4px] p-3">
                <div className="text-[11px] text-[#4B5565]">{t.efficiency.financialLeverage}</div>
                <div
                  className={`text-base font-semibold tabular-nums mt-1 ${
                    dupont.isLeverageDriven ? 'text-[#9E2A2B]' : 'text-[#111C2D]'
                  }`}
                >
                  {formatMultiple(dupont.financialLeverage, 2)}
                </div>
              </div>
              <div className="bg-white border border-[#1B4D3E]/40 rounded-[4px] p-3">
                <div className="text-[11px] font-medium text-[#1B4D3E]">= ROE</div>
                <div className="text-base font-semibold tabular-nums text-[#111C2D] mt-1">
                  {formatPercent(dupont.roe, 2)}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Visual Breakdown Chart + Diagnostic Callout */}
        <div className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dupontChartData}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#4B5565' }}
                  axisLine={{ stroke: '#E2E6EC' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fontSize: 11, fill: '#111C2D' }}
                  axisLine={{ stroke: '#E2E6EC' }}
                />
                <Tooltip
                  formatter={(value: unknown) => [`${Number(value).toFixed(2)}%`, 'Contribution']}
                  contentStyle={{
                    borderRadius: 4,
                    border: '1px solid #E2E6EC',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="value" radius={[0, 3, 3, 0]} barSize={24}>
                  {dupontChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="lg:col-span-5 space-y-3">
            <div className="grid grid-cols-2 gap-3 text-xs border-b border-[#E2E6EC] pb-3">
              <div>
                <div className="text-[#4B5565]">{t.efficiency.roa}</div>
                <div className="text-lg font-semibold text-[#111C2D] tabular-nums mt-0.5">
                  {formatPercent(dupont.roa, 2)}
                </div>
              </div>
              <div>
                <div className="text-[#4B5565]">{t.efficiency.leverageContribution}</div>
                <div
                  className={`text-lg font-semibold tabular-nums mt-0.5 ${
                    dupont.isLeverageDriven ? 'text-[#9E2A2B]' : 'text-[#111C2D]'
                  }`}
                >
                  {formatPercent(dupont.leverageRoeContribution, 2, true)}
                </div>
              </div>
            </div>

            {dupont.isLeverageDriven ? (
              <div className="p-3.5 bg-[#9E2A2B]/6 border border-[#9E2A2B]/25 rounded-[4px] flex items-start gap-2.5 text-xs text-[#9E2A2B] leading-relaxed">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.efficiency.leverageWarning}</span>
              </div>
            ) : (
              <div className="p-3.5 bg-[#1B4D3E]/6 border border-[#1B4D3E]/25 rounded-[4px] flex items-start gap-2.5 text-xs text-[#1B4D3E] leading-relaxed">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t.efficiency.operationalQualityNote}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Row 2: ROIC vs WACC / EVA + Profitability Margins */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* ROIC vs WACC & EVA */}
        <section className="lg:col-span-6 bg-white border border-[#E2E6EC] rounded-[4px] flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E6EC] flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-semibold text-[#111C2D]">
                  {t.efficiency.evaTitle}
                </h2>
                <MetricInfoButton
                  metricId="roic"
                  label={t.efficiency.roic}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <p className="text-xs text-[#4B5565] mt-0.5">{t.efficiency.evaSubtitle}</p>
            </div>
            <span className={`text-xs font-semibold whitespace-nowrap ${statusColor}`}>
              {vc.status === 'creator'
                ? t.efficiency.valueCreator
                : vc.status === 'destroyer'
                ? t.efficiency.valueDestroyer
                : t.efficiency.valueNeutral}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E6EC] border-b border-[#E2E6EC] text-xs">
            <div className="p-3.5">
              <div className="text-[#4B5565]">{t.efficiency.roic}</div>
              <div className="text-base font-semibold text-[#111C2D] tabular-nums mt-1">
                {formatPercent(vc.roic, 2)}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[#4B5565]">WACC</div>
              <div className="text-base font-semibold text-[#111C2D] tabular-nums mt-1">
                {formatPercent(coc.wacc, 2)}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[#4B5565]">{t.efficiency.valueSpread}</div>
              <div className={`text-base font-semibold tabular-nums mt-1 ${statusColor}`}>
                {formatPercent(vc.valueSpread, 2, true)}
              </div>
            </div>
            <div className="p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[#4B5565]">EVA</span>
                <MetricInfoButton
                  metricId="eva"
                  label={t.efficiency.eva}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <div className={`text-base font-semibold tabular-nums mt-1 ${statusColor}`}>
                {formatMoney(vc.eva, c)}
              </div>
            </div>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={roicWaccData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#111C2D' }} />
                  <YAxis
                    tickFormatter={(v: number) => `${v}%`}
                    tick={{ fontSize: 11, fill: '#4B5565' }}
                  />
                  <Tooltip
                    formatter={(v: unknown) => [`${Number(v).toFixed(2)}%`, 'Rate']}
                    contentStyle={{ borderRadius: 4, border: '1px solid #E2E6EC', fontSize: 12 }}
                  />
                  <ReferenceLine y={0} stroke="#111C2D" />
                  <Bar dataKey="value" barSize={56} radius={[3, 3, 0, 0]}>
                    {roicWaccData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 pt-3 border-t border-[#E2E6EC] flex justify-between text-xs text-[#647082] tabular-nums">
              <span>
                {t.efficiency.nopat}: {formatMoney(vc.nopat, c)}
              </span>
              <span>
                {t.efficiency.investedCapital}: {formatMoney(vc.investedCapital, c)}
              </span>
            </div>
          </div>
        </section>

        {/* Profitability Margins & Cash Conversion Cycle */}
        <section className="lg:col-span-6 bg-white border border-[#E2E6EC] rounded-[4px] flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E6EC]">
            <h2 className="text-base font-semibold text-[#111C2D]">
              {t.efficiency.marginsTitle}
            </h2>
          </div>

          <div className="p-5 border-b border-[#E2E6EC] h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={marginChartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#4B5565' }} />
                <YAxis
                  tickFormatter={(v: number) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#4B5565' }}
                />
                <Tooltip
                  formatter={(v: unknown) => [`${Number(v).toFixed(1)}%`, 'Margin']}
                  contentStyle={{ borderRadius: 4, border: '1px solid #E2E6EC', fontSize: 12 }}
                />
                <Bar dataKey="value" fill="#1B4D3E" barSize={34} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Cash Conversion Cycle Breakdown */}
          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-semibold text-[#111C2D]">
                    {t.efficiency.cccTitle}
                  </h3>
                  <MetricInfoButton
                    metricId="ccc"
                    label={t.efficiency.ccc}
                    mode={mode}
                    onSelect={onOpenMetric}
                  />
                </div>
                <p className="text-xs text-[#647082] mt-0.5">{t.efficiency.cccSubtitle}</p>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#4B5565]">{t.efficiency.ccc}</div>
                <div
                  className={`text-lg font-semibold tabular-nums ${
                    (mwc.ccc ?? 0) > 90 ? 'text-[#9E2A2B]' : 'text-[#111C2D]'
                  }`}
                >
                  {formatDays(mwc.ccc, t.efficiency.days)}
                </div>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#4B5565]">+ {t.efficiency.dso}</span>
                  <span className="font-mono tabular-nums text-[#111C2D]">
                    {formatDays(mwc.dso, t.efficiency.days)}
                  </span>
                </div>
                <div className="h-2 bg-[#F1F3F6] rounded-[2px] overflow-hidden">
                  <div
                    className="h-full bg-[#111C2D]"
                    style={{ width: `${Math.min(100, ((mwc.dso ?? 0) / maxDayScale) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#4B5565]">+ {t.efficiency.dio}</span>
                  <span className="font-mono tabular-nums text-[#111C2D]">
                    {formatDays(mwc.dio, t.efficiency.days)}
                  </span>
                </div>
                <div className="h-2 bg-[#F1F3F6] rounded-[2px] overflow-hidden">
                  <div
                    className="h-full bg-[#B4690E]"
                    style={{ width: `${Math.min(100, ((mwc.dio ?? 0) / maxDayScale) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-[#4B5565]">− {t.efficiency.dpo}</span>
                  <span className="font-mono tabular-nums text-[#1B4D3E]">
                    {formatDays(mwc.dpo, t.efficiency.days)}
                  </span>
                </div>
                <div className="h-2 bg-[#F1F3F6] rounded-[2px] overflow-hidden">
                  <div
                    className="h-full bg-[#1B4D3E]"
                    style={{ width: `${Math.min(100, ((mwc.dpo ?? 0) / maxDayScale) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

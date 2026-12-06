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
import { Play } from 'lucide-react';
import type {
  CompanyProfile,
  FullAnalysisOutput,
  MetricId,
  MonteCarloConfig,
  MonteCarloOutput,
  ScenarioKey,
  ValuationAssumptions,
  WorkspaceMode,
} from '../types/finance';
import type { TranslationDictionary } from '../i18n/translations';
import { formatPercent, formatSharePrice } from '../utils/format';
import { MetricInfoButton } from './MetricInfoButton';

interface StressTestTabProps {
  company: CompanyProfile;
  assumptions: ValuationAssumptions;
  scenario: ScenarioKey;
  analysis: FullAnalysisOutput;
  monteCarlo: MonteCarloOutput;
  t: TranslationDictionary;
  mode: WorkspaceMode;
  onSelectScenario: (scenario: ScenarioKey) => void;
  onUpdateAssumptions: (patch: Partial<ValuationAssumptions>) => void;
  onUpdateMonteCarloConfig: (patch: Partial<MonteCarloConfig>) => void;
  onResampleMonteCarlo: () => void;
  onOpenMetric: (metricId: MetricId) => void;
}

function getHeatmapCellStyle(upside: number | null, isBase: boolean): string {
  const baseRing = isBase ? 'ring-2 ring-[#111C2D] ring-inset font-semibold' : '';
  if (upside === null) return `bg-[#F7F8FA] text-[#647082] ${baseRing}`;
  if (upside >= 0.25) return `bg-[#1B4D3E]/22 text-[#111C2D] ${baseRing}`;
  if (upside >= 0.1) return `bg-[#1B4D3E]/12 text-[#111C2D] ${baseRing}`;
  if (upside >= 0) return `bg-[#1B4D3E]/5 text-[#111C2D] ${baseRing}`;
  if (upside >= -0.1) return `bg-[#B4690E]/10 text-[#111C2D] ${baseRing}`;
  if (upside >= -0.25) return `bg-[#9E2A2B]/12 text-[#111C2D] ${baseRing}`;
  return `bg-[#9E2A2B]/22 text-[#9E2A2B] ${baseRing}`;
}

export function StressTestTab({
  company,
  assumptions,
  scenario,
  analysis,
  monteCarlo,
  t,
  mode,
  onSelectScenario,
  onUpdateAssumptions,
  onUpdateMonteCarloConfig,
  onResampleMonteCarlo,
  onOpenMetric,
}: StressTestTabProps) {
  const c = company.currency;
  const { sensitivity, costOfCapital: coc, dcf, valueCreation: vc } = analysis;
  const currentPrice = company.statements.sharePrice;

  // Locate closest bin label for ReferenceLine overlay on categorical X axis
  let currentPriceBinLabel: string | undefined;
  if (currentPrice !== null && monteCarlo.bins.length > 0) {
    let bestDiff = Infinity;
    for (const b of monteCarlo.bins) {
      const diff = Math.abs(b.midpoint - currentPrice);
      if (diff < bestDiff) {
        bestDiff = diff;
        currentPriceBinLabel = b.rangeLabel;
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Live Scenario & Driver Control Strip */}
      <section className="bg-white border border-[#E2E6EC] rounded-[4px]">
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#111C2D]">
              {t.stress.scenarioTitle}
            </h2>
            <p className="text-xs text-[#4B5565] mt-0.5">{t.stress.scenarioSubtitle}</p>
          </div>

          <div className="inline-flex p-0.5 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px] shrink-0 self-start md:self-auto">
            {(['bear', 'base', 'bull'] as ScenarioKey[]).map((key) => {
              const active = scenario === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onSelectScenario(key)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#1B4D3E] text-white'
                      : 'text-[#4B5565] hover:text-[#111C2D]'
                  }`}
                >
                  {t.stress[key]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Sliders wired directly to Heatmap + Monte Carlo */}
        <div className="p-5 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="stress-beta" className="text-[#4B5565]">
                WACC (via Beta {assumptions.beta.toFixed(2)})
              </label>
              <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                {formatPercent(coc.wacc, 2)}
              </span>
            </div>
            <input
              id="stress-beta"
              type="range"
              min={0.4}
              max={2.2}
              step={0.02}
              value={assumptions.beta}
              onChange={(e) => onUpdateAssumptions({ beta: Number(e.target.value) })}
              className="w-full ledger-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="stress-growth" className="text-[#4B5565]">
                {t.valuation.revGrowth}
              </label>
              <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                {formatPercent(assumptions.revenueGrowthRate, 1)}
              </span>
            </div>
            <input
              id="stress-growth"
              type="range"
              min={-0.05}
              max={0.4}
              step={0.005}
              value={assumptions.revenueGrowthRate}
              onChange={(e) =>
                onUpdateAssumptions({ revenueGrowthRate: Number(e.target.value) })
              }
              className="w-full ledger-slider"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="stress-tg" className="text-[#4B5565]">
                {t.valuation.terminalGrowth}
              </label>
              <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                {formatPercent(assumptions.terminalGrowthRate, 2)}
              </span>
            </div>
            <input
              id="stress-tg"
              type="range"
              min={0.005}
              max={0.05}
              step={0.001}
              value={assumptions.terminalGrowthRate}
              onChange={(e) =>
                onUpdateAssumptions({ terminalGrowthRate: Number(e.target.value) })
              }
              className="w-full ledger-slider"
            />
          </div>

          <div className="flex items-center justify-between md:justify-end gap-5 pt-2 md:pt-0 border-t md:border-t-0 border-[#E2E6EC] text-xs tabular-nums">
            <div>
              <div className="text-[#647082]">DCF Price</div>
              <div className="text-base font-semibold text-[#111C2D]">
                {formatSharePrice(dcf.impliedSharePrice, c)}
              </div>
            </div>
            <div>
              <div className="text-[#647082]">EVA Spread</div>
              <div
                className={`text-base font-semibold ${
                  (vc.valueSpread ?? 0) >= 0 ? 'text-[#1B4D3E]' : 'text-[#9E2A2B]'
                }`}
              >
                {formatPercent(vc.valueSpread, 1, true)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Centerpiece: Side-by-Side 2D Sensitivity Heatmap + Live 1,000-Run Monte Carlo */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* 5x5 2D Sensitivity Heatmap */}
        <section className="xl:col-span-6 bg-white border border-[#E2E6EC] rounded-[4px] flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E6EC]">
            <h2 className="text-base font-semibold text-[#111C2D]">
              {t.stress.heatmapTitle}
            </h2>
            <p className="text-xs text-[#4B5565] mt-0.5">{t.stress.heatmapSubtitle}</p>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between">
            <div className="text-[11px] text-[#647082] mb-2 flex justify-between">
              <span>{t.stress.waccRows}</span>
              <span>{t.stress.growthCols}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs tabular-nums">
                <thead>
                  <tr>
                    <th className="p-2 border border-[#E2E6EC] bg-[#F7F8FA] text-left font-medium text-[#4B5565]">
                      WACC \ g
                    </th>
                    {sensitivity.growthAxis.map((g, idx) => (
                      <th
                        key={idx}
                        className={`p-2 border border-[#E2E6EC] text-center font-mono ${
                          idx === 2
                            ? 'bg-[#111C2D] text-white font-semibold'
                            : 'bg-[#F7F8FA] text-[#4B5565] font-medium'
                        }`}
                      >
                        {formatPercent(g, 2)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sensitivity.rows.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <th
                        className={`p-2 border border-[#E2E6EC] text-left font-mono whitespace-nowrap ${
                          rIdx === 2
                            ? 'bg-[#111C2D] text-white font-semibold'
                            : 'bg-[#F7F8FA] text-[#4B5565] font-medium'
                        }`}
                      >
                        {formatPercent(sensitivity.waccAxis[rIdx], 2)}
                      </th>
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`p-2.5 border border-[#E2E6EC] text-center transition-colors ${getHeatmapCellStyle(
                            cell.upsideDownside,
                            cell.isBase
                          )}`}
                        >
                          <div className="font-mono text-xs">
                            {formatSharePrice(cell.impliedPrice, c)}
                          </div>
                          <div className="font-mono text-[10px] opacity-80 mt-0.5">
                            {formatPercent(cell.upsideDownside, 1, true)}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E2E6EC] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#647082]">
              <span>
                {t.valuation.currentPrice}:{' '}
                <strong className="font-mono text-[#111C2D]">
                  {formatSharePrice(currentPrice, c)}
                </strong>
              </span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-[#1B4D3E]/22 border border-[#E2E6EC] inline-block" />
                  {t.stress.aboveCurrent}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 bg-[#9E2A2B]/22 border border-[#E2E6EC] inline-block" />
                  {t.stress.belowCurrent}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Browser-Side 1,000-Run Monte Carlo Distribution */}
        <section className="xl:col-span-6 bg-white border border-[#E2E6EC] rounded-[4px] flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-semibold text-[#111C2D]">
                  {t.stress.monteCarloTitle}
                </h2>
                <MetricInfoButton
                  metricId="monteCarlo"
                  label={t.stress.monteCarloTitle}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <p className="text-xs text-[#4B5565] mt-0.5">
                {t.stress.monteCarloSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onResampleMonteCarlo}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-[4px] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.actions.runSimulations}</span>
            </button>
          </div>

          {/* Monte Carlo Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E2E6EC] border-b border-[#E2E6EC] text-xs">
            <div className="p-3.5">
              <div className="text-[#4B5565]">{t.stress.meanPrice}</div>
              <div className="text-base font-semibold text-[#111C2D] tabular-nums mt-0.5">
                {formatSharePrice(monteCarlo.mean, c)}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[#4B5565]">{t.stress.medianPrice}</div>
              <div className="text-base font-semibold text-[#111C2D] tabular-nums mt-0.5">
                {formatSharePrice(monteCarlo.median, c)}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[#4B5565]">{t.stress.p10p90Range}</div>
              <div className="text-sm font-semibold text-[#111C2D] tabular-nums mt-1">
                {formatSharePrice(monteCarlo.p10, c)} – {formatSharePrice(monteCarlo.p90, c)}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-[#4B5565]">{t.stress.probUpside}</div>
              <div
                className={`text-base font-semibold tabular-nums mt-0.5 ${
                  (monteCarlo.probPositiveUpside ?? 0) >= 0.5
                    ? 'text-[#1B4D3E]'
                    : 'text-[#9E2A2B]'
                }`}
              >
                {formatPercent(monteCarlo.probPositiveUpside, 1)}
              </div>
            </div>
          </div>

          {/* Recharts Histogram */}
          <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={monteCarlo.bins}
                  margin={{ top: 14, right: 12, left: -12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E6EC" vertical={false} />
                  <XAxis
                    dataKey="rangeLabel"
                    interval={3}
                    tick={{ fontSize: 10, fill: '#4B5565' }}
                    axisLine={{ stroke: '#E2E6EC' }}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: '#4B5565' }}
                    axisLine={{ stroke: '#E2E6EC' }}
                  />
                  <Tooltip
                    formatter={(value: unknown) => [`${value} runs`, 'Frequency']}
                    labelFormatter={(label) => `${c} ${label}`}
                    contentStyle={{
                      borderRadius: 4,
                      border: '1px solid #E2E6EC',
                      fontSize: 12,
                    }}
                  />
                  {currentPriceBinLabel && (
                    <ReferenceLine
                      x={currentPriceBinLabel}
                      stroke="#111C2D"
                      strokeWidth={1.5}
                      strokeDasharray="4 3"
                      label={{
                        value: `${t.stress.currentSharePriceLine} ${formatSharePrice(currentPrice, c)}`,
                        position: 'top',
                        fill: '#111C2D',
                        fontSize: 10,
                      }}
                    />
                  )}
                  <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                    {monteCarlo.bins.map((bin, idx) => (
                      <Cell
                        key={idx}
                        fill={bin.isAboveCurrentPrice ? '#1B4D3E' : '#9E2A2B'}
                        fillOpacity={bin.isAboveCurrentPrice ? 0.82 : 0.65}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Volatility Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-[#E2E6EC]">
              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <label htmlFor="mc-growth-sd" className="text-[#4B5565]">
                    {t.stress.growthStdDev}
                  </label>
                  <span className="font-mono tabular-nums text-[#111C2D]">
                    ±{formatPercent(company.monteCarloConfig.revenueGrowthStdDev, 1)}
                  </span>
                </div>
                <input
                  id="mc-growth-sd"
                  type="range"
                  min={0.005}
                  max={0.1}
                  step={0.005}
                  value={company.monteCarloConfig.revenueGrowthStdDev}
                  onChange={(e) =>
                    onUpdateMonteCarloConfig({
                      revenueGrowthStdDev: Number(e.target.value),
                    })
                  }
                  className="w-full ledger-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <label htmlFor="mc-margin-sd" className="text-[#4B5565]">
                    {t.stress.marginStdDev}
                  </label>
                  <span className="font-mono tabular-nums text-[#111C2D]">
                    ±{formatPercent(company.monteCarloConfig.ebitdaMarginStdDev, 1)}
                  </span>
                </div>
                <input
                  id="mc-margin-sd"
                  type="range"
                  min={0.005}
                  max={0.08}
                  step={0.005}
                  value={company.monteCarloConfig.ebitdaMarginStdDev}
                  onChange={(e) =>
                    onUpdateMonteCarloConfig({
                      ebitdaMarginStdDev: Number(e.target.value),
                    })
                  }
                  className="w-full ledger-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-1">
                  <label htmlFor="mc-wacc-sd" className="text-[#4B5565]">
                    {t.stress.waccStdDev}
                  </label>
                  <span className="font-mono tabular-nums text-[#111C2D]">
                    ±{formatPercent(company.monteCarloConfig.waccStdDev, 2)}
                  </span>
                </div>
                <input
                  id="mc-wacc-sd"
                  type="range"
                  min={0.002}
                  max={0.025}
                  step={0.001}
                  value={company.monteCarloConfig.waccStdDev}
                  onChange={(e) =>
                    onUpdateMonteCarloConfig({
                      waccStdDev: Number(e.target.value),
                    })
                  }
                  className="w-full ledger-slider"
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

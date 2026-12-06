import { AlertTriangle, RotateCcw } from 'lucide-react';
import type {
  CapitalBudgetingProject,
  CompanyProfile,
  FullAnalysisOutput,
  MetricId,
  ValuationAssumptions,
  WorkspaceMode,
} from '../types/finance';
import type { TranslationDictionary } from '../i18n/translations';
import {
  formatMoney,
  formatMultiple,
  formatNumber,
  formatPercent,
  formatSharePrice,
} from '../utils/format';
import { MetricInfoButton } from './MetricInfoButton';

interface ValuationTabProps {
  company: CompanyProfile;
  assumptions: ValuationAssumptions;
  analysis: FullAnalysisOutput;
  t: TranslationDictionary;
  mode: WorkspaceMode;
  onUpdateAssumptions: (patch: Partial<ValuationAssumptions>) => void;
  onResetAssumptions: () => void;
  onUpdateCapitalProject: (project: CapitalBudgetingProject) => void;
  onOpenMetric: (metricId: MetricId) => void;
}

export function ValuationTab({
  company,
  assumptions,
  analysis,
  t,
  mode,
  onUpdateAssumptions,
  onResetAssumptions,
  onUpdateCapitalProject,
  onOpenMetric,
}: ValuationTabProps) {
  const c = company.currency;
  const { costOfCapital: coc, dcf, multiples, capitalBudgeting: cb } = analysis;

  const upsideColor =
    dcf.upsideDownside === null
      ? 'text-[#111C2D]'
      : dcf.upsideDownside >= 0
      ? 'text-[#1B4D3E]'
      : 'text-[#9E2A2B]';

  const handleProjectCfChange = (idx: number, raw: string) => {
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    const nextFlows = [...company.capitalProject.cashFlows];
    nextFlows[idx] = val;
    onUpdateCapitalProject({
      ...company.capitalProject,
      cashFlows: nextFlows,
    });
  };

  return (
    <div className="space-y-6">
      {/* Row 1: CAPM / WACC & Market Multiples */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* CAPM & WACC */}
        <section className="lg:col-span-7 bg-white border border-[#E2E6EC] rounded-[4px] flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E6EC] flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-semibold text-[#111C2D]">
                  {t.valuation.waccTitle}
                </h2>
                <MetricInfoButton
                  metricId="wacc"
                  label={t.valuation.wacc}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <p className="text-xs text-[#4B5565] mt-0.5">
                {t.valuation.waccSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={onResetAssumptions}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4B5565] hover:text-[#111C2D] border border-[#E2E6EC] rounded-[4px] hover:bg-[#F7F8FA] transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.actions.resetAssumptions}</span>
            </button>
          </div>

          {/* WACC Summary Strip */}
          <div className="grid grid-cols-3 divide-x divide-[#E2E6EC] border-b border-[#E2E6EC] bg-[#F7F8FA]/50">
            <div className="p-4">
              <div className="text-xs text-[#4B5565]">{t.valuation.costOfEquity}</div>
              <div className="text-xl font-semibold text-[#111C2D] tabular-nums mt-1">
                {formatPercent(coc.costOfEquity, 2)}
              </div>
              <div className="text-[11px] text-[#647082] tabular-nums mt-0.5">
                {t.valuation.equityWeight}: {formatPercent(coc.equityWeight, 1)}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs text-[#4B5565]">{t.valuation.afterTaxKd}</div>
              <div className="text-xl font-semibold text-[#111C2D] tabular-nums mt-1">
                {formatPercent(coc.afterTaxCostOfDebt, 2)}
              </div>
              <div className="text-[11px] text-[#647082] tabular-nums mt-0.5">
                {t.valuation.debtWeight}: {formatPercent(coc.debtWeight, 1)}
              </div>
            </div>
            <div className="p-4">
              <div className="text-xs font-medium text-[#1B4D3E]">{t.valuation.wacc}</div>
              <div className="text-xl font-semibold text-[#1B4D3E] tabular-nums mt-1">
                {formatPercent(coc.wacc, 2)}
              </div>
              <div className="text-[11px] text-[#647082] tabular-nums mt-0.5">
                E: {formatMoney(coc.marketCap, c, 0)} · D: {formatMoney(coc.totalDebt, c, 0)}
              </div>
            </div>
          </div>

          {/* Interactive CAPM Sliders */}
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 flex-1">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-rf" className="text-[#4B5565]">
                  {t.valuation.riskFreeRate}
                </label>
                <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                  {formatPercent(assumptions.riskFreeRate, 2)}
                </span>
              </div>
              <input
                id="slider-rf"
                type="range"
                min={0.01}
                max={0.08}
                step={0.001}
                value={assumptions.riskFreeRate}
                onChange={(e) =>
                  onUpdateAssumptions({ riskFreeRate: Number(e.target.value) })
                }
                className="w-full ledger-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-beta" className="text-[#4B5565]">
                  {t.valuation.beta}
                </label>
                <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                  {assumptions.beta.toFixed(2)}
                </span>
              </div>
              <input
                id="slider-beta"
                type="range"
                min={0.4}
                max={2.2}
                step={0.02}
                value={assumptions.beta}
                onChange={(e) =>
                  onUpdateAssumptions({ beta: Number(e.target.value) })
                }
                className="w-full ledger-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-erp" className="text-[#4B5565]">
                  {t.valuation.erp}
                </label>
                <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                  {formatPercent(assumptions.equityRiskPremium, 2)}
                </span>
              </div>
              <input
                id="slider-erp"
                type="range"
                min={0.03}
                max={0.09}
                step={0.001}
                value={assumptions.equityRiskPremium}
                onChange={(e) =>
                  onUpdateAssumptions({ equityRiskPremium: Number(e.target.value) })
                }
                className="w-full ledger-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-kd" className="text-[#4B5565]">
                  {t.valuation.preTaxKd}
                </label>
                <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                  {formatPercent(assumptions.preTaxCostOfDebt, 2)}
                </span>
              </div>
              <input
                id="slider-kd"
                type="range"
                min={0.02}
                max={0.12}
                step={0.001}
                value={assumptions.preTaxCostOfDebt}
                onChange={(e) =>
                  onUpdateAssumptions({ preTaxCostOfDebt: Number(e.target.value) })
                }
                className="w-full ledger-slider"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-tax" className="text-[#4B5565]">
                  {t.valuation.taxRate}
                </label>
                <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                  {formatPercent(assumptions.taxRate, 1)}
                </span>
              </div>
              <input
                id="slider-tax"
                type="range"
                min={0.05}
                max={0.4}
                step={0.005}
                value={assumptions.taxRate}
                onChange={(e) =>
                  onUpdateAssumptions({ taxRate: Number(e.target.value) })
                }
                className="w-full ledger-slider"
              />
            </div>
          </div>
        </section>

        {/* Market Multiples */}
        <section className="lg:col-span-5 bg-white border border-[#E2E6EC] rounded-[4px] flex flex-col">
          <div className="px-5 py-4 border-b border-[#E2E6EC]">
            <h2 className="text-base font-semibold text-[#111C2D]">
              {t.valuation.multiplesTitle}
            </h2>
            <p className="text-xs text-[#4B5565] mt-0.5 tabular-nums">
              EV: {formatMoney(multiples.currentEnterpriseValue, c, 1)} · FCF:{' '}
              {formatMoney(multiples.freeCashFlow, c, 1)}
            </p>
          </div>
          <div className="grid grid-cols-2 divide-x divide-y divide-[#E2E6EC] flex-1">
            <div className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#4B5565]">
                  {t.valuation.evEbitda}
                </span>
                <MetricInfoButton
                  metricId="evEbitda"
                  label={t.valuation.evEbitda}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <div className="text-2xl font-semibold text-[#111C2D] tabular-nums mt-3">
                {formatMultiple(multiples.evToEbitda, 1)}
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between">
              <span className="text-xs font-medium text-[#4B5565]">
                {t.valuation.evSales}
              </span>
              <div className="text-2xl font-semibold text-[#111C2D] tabular-nums mt-3">
                {formatMultiple(multiples.evToSales, 2)}
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between">
              <span className="text-xs font-medium text-[#4B5565]">
                {t.valuation.peRatio}
              </span>
              <div className="text-2xl font-semibold text-[#111C2D] tabular-nums mt-3">
                {formatMultiple(multiples.peRatio, 1)}
              </div>
            </div>

            <div className="p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#4B5565]">
                  {t.valuation.fcfYield}
                </span>
                <MetricInfoButton
                  metricId="fcfYield"
                  label={t.valuation.fcfYield}
                  mode={mode}
                  onSelect={onOpenMetric}
                />
              </div>
              <div className="text-2xl font-semibold text-[#111C2D] tabular-nums mt-3">
                {formatPercent(multiples.fcfYield, 2)}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Row 2: 5-Year FCFF DCF Model */}
      <section className="bg-white border border-[#E2E6EC] rounded-[4px]">
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-base font-semibold text-[#111C2D]">
                {t.valuation.dcfTitle}
              </h2>
              <MetricInfoButton
                metricId="dcf"
                label={t.valuation.dcfTitle}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <p className="text-xs text-[#4B5565] mt-0.5">{t.valuation.dcfSubtitle}</p>
          </div>

          {/* Terminal Value Method Switcher */}
          <div className="inline-flex p-0.5 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px] shrink-0 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => onUpdateAssumptions({ terminalMethod: 'gordon' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                assumptions.terminalMethod === 'gordon'
                  ? 'bg-[#1B4D3E] text-white'
                  : 'text-[#4B5565] hover:text-[#111C2D]'
              }`}
            >
              {t.valuation.gordonMethod}
            </button>
            <button
              type="button"
              onClick={() => onUpdateAssumptions({ terminalMethod: 'exitMultiple' })}
              className={`px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                assumptions.terminalMethod === 'exitMultiple'
                  ? 'bg-[#1B4D3E] text-white'
                  : 'text-[#4B5565] hover:text-[#111C2D]'
              }`}
            >
              {t.valuation.exitMultipleMethod}
            </button>
          </div>
        </div>

        {/* Operating Driver Controls */}
        <div className="px-5 py-4 border-b border-[#E2E6EC] grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#F7F8FA]/40">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <label htmlFor="slider-growth" className="text-[#4B5565]">
                {t.valuation.revGrowth}
              </label>
              <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                {formatPercent(assumptions.revenueGrowthRate, 1)}
              </span>
            </div>
            <input
              id="slider-growth"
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
              <label htmlFor="slider-margin" className="text-[#4B5565]">
                {t.valuation.ebitdaMargin}
              </label>
              <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                {formatPercent(assumptions.ebitdaMarginTarget, 1)}
              </span>
            </div>
            <input
              id="slider-margin"
              type="range"
              min={0.04}
              max={0.55}
              step={0.005}
              value={assumptions.ebitdaMarginTarget}
              onChange={(e) =>
                onUpdateAssumptions({ ebitdaMarginTarget: Number(e.target.value) })
              }
              className="w-full ledger-slider"
            />
          </div>

          {assumptions.terminalMethod === 'gordon' ? (
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-tg" className="text-[#4B5565]">
                  {t.valuation.terminalGrowth}
                </label>
                <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                  {formatPercent(assumptions.terminalGrowthRate, 2)}
                </span>
              </div>
              <input
                id="slider-tg"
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
          ) : (
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="slider-exit" className="text-[#4B5565]">
                  {t.valuation.exitMultiple}
                </label>
                <span className="font-mono font-medium tabular-nums text-[#111C2D]">
                  {assumptions.exitEbitdaMultiple.toFixed(1)}x
                </span>
              </div>
              <input
                id="slider-exit"
                type="range"
                min={4.0}
                max={30.0}
                step={0.5}
                value={assumptions.exitEbitdaMultiple}
                onChange={(e) =>
                  onUpdateAssumptions({ exitEbitdaMultiple: Number(e.target.value) })
                }
                className="w-full ledger-slider"
              />
            </div>
          )}
        </div>

        {dcf.warning && (
          <div className="mx-5 mt-4 p-3 bg-[#B4690E]/8 border border-[#B4690E]/30 rounded-[4px] flex items-center gap-2 text-xs text-[#B4690E]">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{dcf.warning}</span>
          </div>
        )}

        {/* Explicit 5-Year Forecast Table + Bridge */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E2E6EC]">
          <div className="lg:col-span-8 overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#E2E6EC] bg-[#F7F8FA] text-[#4B5565]">
                  <th className="text-left font-medium py-2.5 px-5">
                    FCFF Schedule ({company.unitLabel})
                  </th>
                  {dcf.projections.map((p) => (
                    <th key={p.year} className="text-right font-medium py-2.5 px-3 tabular-nums">
                      FY+{p.year}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E6EC] tabular-nums font-mono text-[#111C2D]">
                <tr>
                  <td className="py-2 px-5 font-sans text-[#4B5565]">Revenue</td>
                  {dcf.projections.map((p) => (
                    <td key={p.year} className="py-2 px-3 text-right">
                      {p.revenue.toFixed(1)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-5 font-sans text-[#4B5565]">EBITDA</td>
                  {dcf.projections.map((p) => (
                    <td key={p.year} className="py-2 px-3 text-right">
                      {p.ebitda.toFixed(1)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-5 font-sans text-[#4B5565]">NOPAT</td>
                  {dcf.projections.map((p) => (
                    <td key={p.year} className="py-2 px-3 text-right">
                      {p.nopat.toFixed(1)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-5 font-sans text-[#4B5565]">+ D&amp;A</td>
                  {dcf.projections.map((p) => (
                    <td key={p.year} className="py-2 px-3 text-right">
                      {p.da.toFixed(1)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-5 font-sans text-[#4B5565]">− CapEx</td>
                  {dcf.projections.map((p) => (
                    <td key={p.year} className="py-2 px-3 text-right text-[#647082]">
                      ({p.capex.toFixed(1)})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-5 font-sans text-[#4B5565]">− ΔNWC</td>
                  {dcf.projections.map((p) => (
                    <td key={p.year} className="py-2 px-3 text-right text-[#647082]">
                      ({p.deltaNwc.toFixed(1)})
                    </td>
                  ))}
                </tr>
                <tr className="bg-[#F7F8FA] font-semibold">
                  <td className="py-2.5 px-5 font-sans text-[#111C2D]">Unlevered FCFF</td>
                  {dcf.projections.map((p) => (
                    <td key={p.year} className="py-2.5 px-3 text-right">
                      {p.fcff.toFixed(1)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2 px-5 font-sans text-[#1B4D3E] font-medium">
                    PV of FCFF
                  </td>
                  {dcf.projections.map((p) => (
                    <td key={p.year} className="py-2 px-3 text-right text-[#1B4D3E]">
                      {p.pvFcff.toFixed(1)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>

          {/* EV-to-Equity Valuation Bridge */}
          <div className="lg:col-span-4 p-5 flex flex-col justify-between space-y-3 text-xs">
            <div className="space-y-2.5">
              <div className="flex justify-between">
                <span className="text-[#4B5565]">{t.valuation.sumPvFcff}</span>
                <span className="font-mono tabular-nums text-[#111C2D]">
                  {formatMoney(dcf.sumPvFcff, c)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5565]">{t.valuation.pvTerminal}</span>
                <span className="font-mono tabular-nums text-[#111C2D]">
                  {formatMoney(dcf.pvTerminalValue, c)}
                </span>
              </div>
              <div className="flex justify-between text-[11px] text-[#647082]">
                <span>{t.valuation.tvShare}</span>
                <span className="font-mono tabular-nums">
                  {formatPercent(dcf.terminalValueShareOfEv, 1)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E2E6EC] flex justify-between font-semibold text-[#111C2D]">
                <span>{t.valuation.enterpriseValue}</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(dcf.enterpriseValue, c)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#4B5565]">{t.valuation.netDebtBridge}</span>
                <span className="font-mono tabular-nums text-[#647082]">
                  {dcf.netDebt !== null ? formatMoney(-dcf.netDebt, c) : 'N/A'}
                </span>
              </div>
              <div className="pt-2 border-t border-[#E2E6EC] flex justify-between font-semibold text-[#111C2D]">
                <span>{t.valuation.impliedEquity}</span>
                <span className="font-mono tabular-nums">
                  {formatMoney(dcf.impliedEquityValue, c)}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E6EC] flex items-baseline justify-between">
              <div>
                <div className="text-[#4B5565]">{t.valuation.impliedPrice}</div>
                <div className="text-2xl font-semibold text-[#111C2D] tabular-nums mt-0.5">
                  {formatSharePrice(dcf.impliedSharePrice, c)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[#4B5565]">{t.valuation.upsideDownside}</div>
                <div className={`text-lg font-semibold tabular-nums mt-0.5 ${upsideColor}`}>
                  {formatPercent(dcf.upsideDownside, 1, true)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Row 3: Capital Budgeting Analyzer */}
      <section className="bg-white border border-[#E2E6EC] rounded-[4px]">
        <div className="px-5 py-4 border-b border-[#E2E6EC] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#111C2D]">
              {t.valuation.capBudTitle}
            </h2>
            <p className="text-xs text-[#4B5565] mt-0.5">
              {company.capitalProject.name} · {t.valuation.capBudSubtitle}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <label htmlFor="project-hurdle" className="text-xs text-[#4B5565] whitespace-nowrap">
              {t.valuation.projectDiscountRate}
            </label>
            <input
              id="project-hurdle"
              type="range"
              min={0.03}
              max={0.2}
              step={0.005}
              value={company.capitalProject.discountRate}
              onChange={(e) =>
                onUpdateCapitalProject({
                  ...company.capitalProject,
                  discountRate: Number(e.target.value),
                })
              }
              className="w-28 ledger-slider"
            />
            <span className="font-mono text-xs font-medium tabular-nums text-[#111C2D] w-12 text-right">
              {formatPercent(company.capitalProject.discountRate, 1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[#E2E6EC] border-b border-[#E2E6EC]">
          <div className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#4B5565]">{t.valuation.npv}</span>
              <MetricInfoButton
                metricId="npv"
                label={t.valuation.npv}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <div
              className={`text-xl font-semibold tabular-nums mt-1.5 ${
                cb.npv !== null && cb.npv >= 0 ? 'text-[#1B4D3E]' : 'text-[#9E2A2B]'
              }`}
            >
              {formatMoney(cb.npv, c, 2)}
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#4B5565]">{t.valuation.irr}</span>
              <MetricInfoButton
                metricId="irr"
                label={t.valuation.irr}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <div className="text-xl font-semibold text-[#111C2D] tabular-nums mt-1.5">
              {formatPercent(cb.irr, 2)}
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#4B5565]">{t.valuation.crp}</span>
              <MetricInfoButton
                metricId="crp"
                label={t.valuation.crp}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <div className="text-xl font-semibold text-[#111C2D] tabular-nums mt-1.5">
              {cb.discountedPayback !== null
                ? `${cb.discountedPayback.toFixed(2)} yrs`
                : 'N/A'}
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#4B5565]">{t.valuation.pi}</span>
              <MetricInfoButton
                metricId="pi"
                label={t.valuation.pi}
                mode={mode}
                onSelect={onOpenMetric}
              />
            </div>
            <div className="text-xl font-semibold text-[#111C2D] tabular-nums mt-1.5">
              {formatNumber(cb.profitabilityIndex, 2)}x
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#E2E6EC] bg-[#F7F8FA] text-[#4B5565]">
                <th className="text-left font-medium py-2.5 px-5">{t.valuation.year}</th>
                {cb.discountedCashFlows.map((row) => (
                  <th key={row.year} className="text-right font-medium py-2.5 px-3 tabular-nums">
                    Y{row.year}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC] tabular-nums font-mono">
              <tr>
                <td className="py-2 px-5 font-sans text-[#4B5565]">
                  {t.valuation.cashFlow} ({company.unitLabel})
                </td>
                {cb.discountedCashFlows.map((row, idx) => (
                  <td key={row.year} className="py-1.5 px-2 text-right">
                    <input
                      type="number"
                      step="1"
                      aria-label={`Project year ${row.year} cash flow`}
                      value={row.cashFlow}
                      onChange={(e) => handleProjectCfChange(idx, e.target.value)}
                      className="w-20 text-right bg-[#F7F8FA] focus:bg-white border border-[#E2E6EC] focus:border-[#1B4D3E] rounded-[4px] px-2 py-1 text-xs text-[#111C2D]"
                    />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2 px-5 font-sans text-[#4B5565]">
                  {t.valuation.discountedCf}
                </td>
                {cb.discountedCashFlows.map((row) => (
                  <td key={row.year} className="py-2 px-3 text-right text-[#4B5565]">
                    {row.discountedCashFlow.toFixed(1)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2 px-5 font-sans text-[#4B5565]">
                  {t.valuation.cumulativeDcf}
                </td>
                {cb.discountedCashFlows.map((row) => (
                  <td
                    key={row.year}
                    className={`py-2 px-3 text-right font-medium ${
                      row.cumulativeDiscounted >= 0 ? 'text-[#1B4D3E]' : 'text-[#9E2A2B]'
                    }`}
                  >
                    {row.cumulativeDiscounted.toFixed(1)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

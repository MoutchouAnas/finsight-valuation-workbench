import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, ChevronDown, BookOpen, KeyRound } from 'lucide-react';
import { DEMO_COMPANIES, buildProvenanceMap } from './data/demoCompanies';
import {
  applyScenarioToAssumptions,
  computeFullAnalysis,
  runMonteCarloSimulation,
} from './engine/finance';
import { TRANSLATIONS } from './i18n/translations';
import {
  clearSessionApiKey,
  generateExecutiveMemo,
  getGeminiKeySource,
  isGeminiConfigured,
  setSessionApiKey,
} from './services/geminiService';
import type {
  CapitalBudgetingProject,
  CompanyProfile,
  ExtractionResponse,
  FinancialStatements,
  Language,
  MetricId,
  MonteCarloConfig,
  ScenarioKey,
  StatementFieldKey,
  ValuationAssumptions,
  WorkspaceMode,
  WorkspaceTab,
} from './types/finance';
import { exportJsonSnapshot, exportMarkdownReport } from './utils/exportReport';
import { OverviewTab } from './components/OverviewTab';
import { ValuationTab } from './components/ValuationTab';
import { EfficiencyTab } from './components/EfficiencyTab';
import { CreditTab } from './components/CreditTab';
import { StressTestTab } from './components/StressTestTab';
import { MbaDrawer } from './components/MbaDrawer';

function cloneCompanies(source: CompanyProfile[]): CompanyProfile[] {
  return source.map((c) => ({
    ...c,
    statements: { ...c.statements },
    provenance: { ...c.provenance },
    assumptions: { ...c.assumptions },
    capitalProject: {
      ...c.capitalProject,
      cashFlows: [...c.capitalProject.cashFlows],
    },
    monteCarloConfig: { ...c.monteCarloConfig },
  }));
}

const EMPTY_STATEMENTS: FinancialStatements = {
  revenue: null,
  cogs: null,
  ebitda: null,
  depreciationAmortization: null,
  ebit: null,
  interestExpense: null,
  ebt: null,
  taxExpense: null,
  netIncome: null,
  cashAndEquivalents: null,
  accountsReceivable: null,
  inventory: null,
  totalCurrentAssets: null,
  totalAssets: null,
  accountsPayable: null,
  shortTermDebt: null,
  totalCurrentLiabilities: null,
  longTermDebt: null,
  totalLiabilities: null,
  retainedEarnings: null,
  shareholdersEquity: null,
  minorityInterest: null,
  preferredStock: null,
  operatingCashFlow: null,
  capex: null,
  sharePrice: null,
  dilutedShares: null,
  priorRevenue: null,
  priorCogs: null,
  priorNetIncome: null,
  priorTotalAssets: null,
  priorTotalCurrentAssets: null,
  priorTotalCurrentLiabilities: null,
  priorLongTermDebt: null,
  priorDilutedShares: null,
};

const WORKSPACE_TABS: WorkspaceTab[] = [
  'overview',
  'valuation',
  'efficiency',
  'credit',
  'stress',
];

export default function App() {
  const [companies, setCompanies] = useState<CompanyProfile[]>(() =>
    cloneCompanies(DEMO_COMPANIES)
  );
  const [activeCompanyId, setActiveCompanyId] = useState<string>(DEMO_COMPANIES[0].id);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [language, setLanguage] = useState<Language>('en');
  const [mode, setMode] = useState<WorkspaceMode>('analyst');
  const [scenario, setScenario] = useState<ScenarioKey>('base');
  const [assumptionsOverride, setAssumptionsOverride] =
    useState<ValuationAssumptions | null>(null);
  const [mcSeed, setMcSeed] = useState<number>(2026);
  const [activeMetricId, setActiveMetricId] = useState<MetricId | null>(null);

  const [geminiConfigured, setGeminiConfigured] = useState<boolean>(() =>
    isGeminiConfigured()
  );
  const [keyMenuOpen, setKeyMenuOpen] = useState<boolean>(false);
  const [keyDraft, setKeyDraft] = useState<string>('');
  const keyMenuRef = useRef<HTMLDivElement | null>(null);

  const [memoByCompany, setMemoByCompany] = useState<Record<string, string>>({});
  const [memoLoading, setMemoLoading] = useState<boolean>(false);
  const [memoError, setMemoError] = useState<string | null>(null);

  const [exportMenuOpen, setExportMenuOpen] = useState<boolean>(false);
  const exportMenuRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    if (!exportMenuOpen && !keyMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        exportMenuOpen &&
        exportMenuRef.current &&
        !exportMenuRef.current.contains(e.target as Node)
      ) {
        setExportMenuOpen(false);
      }
      if (
        keyMenuOpen &&
        keyMenuRef.current &&
        !keyMenuRef.current.contains(e.target as Node)
      ) {
        setKeyMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [exportMenuOpen, keyMenuOpen]);

  const handleApplySessionKey = () => {
    setSessionApiKey(keyDraft);
    setGeminiConfigured(isGeminiConfigured());
    setKeyDraft('');
    setMemoError(null);
    setKeyMenuOpen(false);
  };

  const handleClearSessionKey = () => {
    clearSessionApiKey();
    setKeyDraft('');
    setGeminiConfigured(isGeminiConfigured());
    setKeyMenuOpen(false);
  };

  const keySource = getGeminiKeySource();

  const activeCompany = useMemo(
    () => companies.find((c) => c.id === activeCompanyId) ?? companies[0],
    [companies, activeCompanyId]
  );

  const effectiveAssumptions: ValuationAssumptions = useMemo(() => {
    if (assumptionsOverride) return assumptionsOverride;
    return applyScenarioToAssumptions(activeCompany.assumptions, scenario);
  }, [activeCompany.assumptions, scenario, assumptionsOverride]);

  const analysis = useMemo(
    () => computeFullAnalysis(activeCompany, effectiveAssumptions),
    [activeCompany, effectiveAssumptions]
  );

  const monteCarlo = useMemo(
    () =>
      runMonteCarloSimulation(
        activeCompany.statements,
        effectiveAssumptions,
        activeCompany.monteCarloConfig,
        mcSeed
      ),
    [
      activeCompany.statements,
      effectiveAssumptions,
      activeCompany.monteCarloConfig,
      mcSeed,
    ]
  );

  const handleSelectCompany = (id: string) => {
    setActiveCompanyId(id);
    setScenario('base');
    setAssumptionsOverride(null);
    setMemoError(null);
  };

  const handleSelectScenario = (nextScenario: ScenarioKey) => {
    setScenario(nextScenario);
    setAssumptionsOverride(null);
  };

  const handleUpdateAssumptions = (patch: Partial<ValuationAssumptions>) => {
    setAssumptionsOverride((prev) => ({
      ...(prev ?? effectiveAssumptions),
      ...patch,
    }));
  };

  const handleResetAssumptions = () => {
    setScenario('base');
    setAssumptionsOverride(null);
  };

  const handleEditStatementField = (
    field: StatementFieldKey,
    value: number | null
  ) => {
    setCompanies((prev) =>
      prev.map((comp) => {
        if (comp.id !== activeCompany.id) return comp;
        return {
          ...comp,
          statements: {
            ...comp.statements,
            [field]: value,
          },
          provenance: {
            ...comp.provenance,
            [field]: 'Edited',
          },
        };
      })
    );
  };

  const handleUpdateCapitalProject = (project: CapitalBudgetingProject) => {
    setCompanies((prev) =>
      prev.map((comp) =>
        comp.id === activeCompany.id ? { ...comp, capitalProject: project } : comp
      )
    );
  };

  const handleUpdateMonteCarloConfig = (patch: Partial<MonteCarloConfig>) => {
    setCompanies((prev) =>
      prev.map((comp) =>
        comp.id === activeCompany.id
          ? {
              ...comp,
              monteCarloConfig: { ...comp.monteCarloConfig, ...patch },
            }
          : comp
      )
    );
  };

  const handleApplyExtraction = (
    extracted: ExtractionResponse,
    fileName: string
  ) => {
    const cleanStatements: FinancialStatements = { ...EMPTY_STATEMENTS };
    const provenance = buildProvenanceMap('Extracted');

    for (const key of Object.keys(EMPTY_STATEMENTS) as StatementFieldKey[]) {
      const rawVal = extracted.statements?.[key];
      if (typeof rawVal === 'number' && Number.isFinite(rawVal)) {
        cleanStatements[key] = rawVal;
      } else {
        cleanStatements[key] = null;
      }
    }

    const currency: 'EUR' | 'USD' =
      extracted.currency === 'USD' ? 'USD' : 'EUR';
    const newId = `extracted-${Date.now()}`;

    const newCompany: CompanyProfile = {
      id: newId,
      name: extracted.companyName?.trim() || fileName.replace(/\.[^.]+$/, ''),
      ticker: extracted.ticker?.trim() || 'EXTR',
      sector: extracted.sector?.trim() || 'Extracted Financial Statement',
      currency,
      fiscalYear: extracted.fiscalYear?.trim() || 'Reported FY',
      unitLabel: `${currency} M`,
      isDemo: false,
      archetypeSummary: {
        en: `Extracted in-session from ${fileName}. Missing or unreadable fields are preserved as null for manual verification.`,
        fr: `Extrait en session depuis ${fileName}. Les postes absents ou illisibles sont conservés nuls pour vérification manuelle.`,
      },
      statements: cleanStatements,
      provenance,
      assumptions: {
        riskFreeRate: currency === 'USD' ? 0.04 : 0.032,
        beta: 1.0,
        equityRiskPremium: 0.055,
        preTaxCostOfDebt: 0.052,
        taxRate: 0.25,
        revenueGrowthRate: 0.06,
        ebitdaMarginTarget:
          cleanStatements.revenue && cleanStatements.ebitda
            ? Math.max(0.05, Math.min(0.6, cleanStatements.ebitda / cleanStatements.revenue))
            : 0.2,
        daPercentOfRevenue:
          cleanStatements.revenue && cleanStatements.depreciationAmortization
            ? Math.max(
                0.01,
                Math.min(0.2, cleanStatements.depreciationAmortization / cleanStatements.revenue)
              )
            : 0.045,
        capexPercentOfRevenue:
          cleanStatements.revenue && cleanStatements.capex
            ? Math.max(0.01, Math.min(0.25, Math.abs(cleanStatements.capex) / cleanStatements.revenue))
            : 0.05,
        nwcPercentOfRevenue: 0.06,
        terminalGrowthRate: 0.025,
        exitEbitdaMultiple: 10.0,
        terminalMethod: 'gordon',
        altmanModel: 'manufacturing',
      },
      capitalProject: {
        name: 'Capital Allocation Expansion Case',
        discountRate: 0.085,
        cashFlows: [-100, 28, 34, 38, 42, 46],
      },
      monteCarloConfig: {
        iterations: 1000,
        revenueGrowthStdDev: 0.03,
        ebitdaMarginStdDev: 0.02,
        waccStdDev: 0.01,
      },
    };

    setCompanies((prev) => [...prev, newCompany]);
    setActiveCompanyId(newId);
    setScenario('base');
    setAssumptionsOverride(null);
    setMemoError(null);
  };

  const handleGenerateMemo = async () => {
    setMemoLoading(true);
    setMemoError(null);
    try {
      const memo = await generateExecutiveMemo(
        activeCompany,
        analysis,
        monteCarlo,
        language
      );
      setMemoByCompany((prev) => ({
        ...prev,
        [`${activeCompany.id}:${language}`]: memo,
      }));
    } catch (err: unknown) {
      setMemoError(
        err instanceof Error ? err.message : 'Unable to generate executive memo.'
      );
    } finally {
      setMemoLoading(false);
    }
  };

  const activeMemo = memoByCompany[`${activeCompany.id}:${language}`] ?? '';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F8FA] text-[#111C2D]">
      {/* Strict 3-Zone Top Bar */}
      <header className="bg-white border-b border-[#E2E6EC] sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="font-serif text-lg font-semibold tracking-tight text-[#111C2D] whitespace-nowrap shrink-0"
          >
            {t.appName}
          </button>

          {/* Zone 2: 5 Workspace Navigation Links */}
          <nav
            aria-label="Primary workspace navigation"
            className="hidden md:flex items-center gap-6 h-full overflow-x-auto"
          >
            {WORKSPACE_TABS.map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`h-full inline-flex items-center text-sm font-medium border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'border-[#1B4D3E] text-[#111C2D]'
                      : 'border-transparent text-[#4B5565] hover:text-[#111C2D]'
                  }`}
                >
                  {t.tabs[tab]}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Optional Session AI Key + Primary Action (Export Report) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative shrink-0" ref={keyMenuRef}>
              <button
                type="button"
                onClick={() => setKeyMenuOpen((v) => !v)}
                aria-expanded={keyMenuOpen}
                aria-haspopup="dialog"
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-[4px] transition-colors whitespace-nowrap shrink-0 ${
                  geminiConfigured
                    ? 'border-[#1B4D3E]/30 bg-[#1B4D3E]/5 text-[#1B4D3E]'
                    : 'border-[#E2E6EC] bg-white text-[#4B5565] hover:text-[#111C2D]'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.aiKey.buttonLabel}</span>
                <span className="text-[11px] opacity-80">
                  · {geminiConfigured ? t.aiKey.statusActive : t.aiKey.statusOffline}
                </span>
              </button>

              {keyMenuOpen && (
                <div
                  role="dialog"
                  aria-label={t.aiKey.title}
                  className="absolute right-0 mt-1.5 w-80 bg-white border border-[#E2E6EC] rounded-[4px] p-4 z-40 shadow-sm space-y-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#111C2D]">
                      {t.aiKey.title}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#4B5565]">
                      {t.aiKey.privacyNote}
                    </p>
                  </div>

                  {geminiConfigured && (
                    <div className="px-2.5 py-1.5 bg-[#1B4D3E]/5 border border-[#1B4D3E]/20 rounded-[4px] text-[11px] text-[#1B4D3E]">
                      {keySource === 'session'
                        ? t.aiKey.sessionActiveNote
                        : t.aiKey.envActiveNote}
                    </div>
                  )}

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleApplySessionKey();
                    }}
                    className="space-y-2.5"
                  >
                    <input
                      type="password"
                      autoComplete="off"
                      value={keyDraft}
                      onChange={(e) => setKeyDraft(e.target.value)}
                      placeholder={t.aiKey.placeholder}
                      aria-label={t.aiKey.title}
                      className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px] text-[#111C2D]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      {keySource === 'session' && (
                        <button
                          type="button"
                          onClick={handleClearSessionKey}
                          className="px-2.5 py-1.5 text-xs font-medium text-[#9E2A2B] border border-[#9E2A2B]/25 rounded-[4px] hover:bg-[#9E2A2B]/5 transition-colors"
                        >
                          {t.aiKey.clear}
                        </button>
                      )}
                      <button
                        type="submit"
                        disabled={keyDraft.trim().length === 0}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] disabled:opacity-50 rounded-[4px] transition-colors"
                      >
                        {t.aiKey.apply}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            <div className="relative shrink-0" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setExportMenuOpen((v) => !v)}
                aria-expanded={exportMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#1B4D3E] hover:bg-[#143B2F] rounded-[4px] transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.actions.exportReport}</span>
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              {exportMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-1.5 w-60 bg-white border border-[#E2E6EC] rounded-[4px] py-1 z-40"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      exportMarkdownReport({
                        company: activeCompany,
                        assumptions: effectiveAssumptions,
                        scenario,
                        analysis,
                        monteCarlo,
                        executiveMemo: activeMemo,
                        language,
                      });
                      setExportMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#111C2D] hover:bg-[#F7F8FA] transition-colors"
                  >
                    {t.actions.exportMarkdown}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      exportJsonSnapshot({
                        company: activeCompany,
                        assumptions: effectiveAssumptions,
                        scenario,
                        analysis,
                        monteCarlo,
                      });
                      setExportMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-[#111C2D] hover:bg-[#F7F8FA] transition-colors"
                  >
                    {t.actions.exportJson}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Tab Strip */}
        <nav
          aria-label="Mobile workspace navigation"
          className="md:hidden border-t border-[#E2E6EC] px-4 flex items-center gap-5 overflow-x-auto bg-white"
        >
          {WORKSPACE_TABS.map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`py-2.5 text-xs font-medium border-b-2 whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'border-[#1B4D3E] text-[#111C2D]'
                    : 'border-transparent text-[#4B5565]'
                }`}
              >
                {t.tabs[tab]}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Workspace Toolbar: Demo Company Switcher + Mode Toggle + Language Toggle */}
      <div className="bg-white border-b border-[#E2E6EC]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Pre-Loaded Demo Company Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap items-center gap-1 p-0.5 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px]">
              {companies.map((comp) => {
                const isSelected = comp.id === activeCompany.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => handleSelectCompany(comp.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                      isSelected
                        ? 'bg-[#111C2D] text-white'
                        : 'text-[#4B5565] hover:text-[#111C2D]'
                    }`}
                  >
                    {comp.name}
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-[#647082] pl-1">
              {activeCompany.isDemo ? (
                <span>
                  {t.companyBar.demoDataTag} · {t.companyBar.illustrativeNotice}
                </span>
              ) : (
                <span>{t.companyBar.uploadedDataTag}</span>
              )}
            </div>
          </div>

          {/* Right Workspace Controls: Analyst/MBA Mode + EN/FR Toggle */}
          <div className="flex items-center gap-3 shrink-0 self-start lg:self-auto">
            <div
              role="group"
              aria-label="Workspace mode"
              className="inline-flex p-0.5 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px]"
            >
              <button
                type="button"
                onClick={() => setMode('analyst')}
                className={`px-2.5 py-1 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                  mode === 'analyst'
                    ? 'bg-white text-[#111C2D] border border-[#E2E6EC]'
                    : 'text-[#4B5565] hover:text-[#111C2D]'
                }`}
              >
                {t.modes.analyst}
              </button>
              <button
                type="button"
                onClick={() => setMode('mba')}
                className={`px-2.5 py-1 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                  mode === 'mba'
                    ? 'bg-[#1B4D3E] text-white'
                    : 'text-[#4B5565] hover:text-[#111C2D]'
                }`}
              >
                {t.modes.mba}
              </button>
            </div>

            <div
              role="group"
              aria-label="Language selection"
              className="inline-flex p-0.5 bg-[#F7F8FA] border border-[#E2E6EC] rounded-[4px]"
            >
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                  language === 'en'
                    ? 'bg-white text-[#111C2D] border border-[#E2E6EC]'
                    : 'text-[#4B5565] hover:text-[#111C2D]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('fr')}
                className={`px-2.5 py-1 text-xs font-medium rounded-[3px] whitespace-nowrap transition-colors ${
                  language === 'fr'
                    ? 'bg-white text-[#111C2D] border border-[#E2E6EC]'
                    : 'text-[#4B5565] hover:text-[#111C2D]'
                }`}
              >
                FR
              </button>
            </div>
          </div>
        </div>

        {/* Quiet MBA Mode Helper Strip */}
        {mode === 'mba' && (
          <div className="border-t border-[#E2E6EC] bg-[#1B4D3E]/5">
            <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-[#1B4D3E]">
              <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.modes.mbaHint}</span>
            </div>
          </div>
        )}
      </div>

      {/* Main Institutional Workspace Canvas */}
      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'overview' && (
          <OverviewTab
            company={activeCompany}
            analysis={analysis}
            t={t}
            language={language}
            mode={mode}
            geminiConfigured={geminiConfigured}
            executiveMemo={activeMemo}
            memoLoading={memoLoading}
            memoError={memoError}
            onGenerateMemo={handleGenerateMemo}
            onEditStatementField={handleEditStatementField}
            onApplyExtraction={handleApplyExtraction}
            onOpenMetric={setActiveMetricId}
          />
        )}

        {activeTab === 'valuation' && (
          <ValuationTab
            company={activeCompany}
            assumptions={effectiveAssumptions}
            analysis={analysis}
            t={t}
            mode={mode}
            onUpdateAssumptions={handleUpdateAssumptions}
            onResetAssumptions={handleResetAssumptions}
            onUpdateCapitalProject={handleUpdateCapitalProject}
            onOpenMetric={setActiveMetricId}
          />
        )}

        {activeTab === 'efficiency' && (
          <EfficiencyTab
            company={activeCompany}
            analysis={analysis}
            t={t}
            mode={mode}
            onOpenMetric={setActiveMetricId}
          />
        )}

        {activeTab === 'credit' && (
          <CreditTab
            company={activeCompany}
            assumptions={effectiveAssumptions}
            analysis={analysis}
            t={t}
            mode={mode}
            onUpdateAssumptions={handleUpdateAssumptions}
            onOpenMetric={setActiveMetricId}
          />
        )}

        {activeTab === 'stress' && (
          <StressTestTab
            company={activeCompany}
            assumptions={effectiveAssumptions}
            scenario={scenario}
            analysis={analysis}
            monteCarlo={monteCarlo}
            t={t}
            mode={mode}
            onSelectScenario={handleSelectScenario}
            onUpdateAssumptions={handleUpdateAssumptions}
            onUpdateMonteCarloConfig={handleUpdateMonteCarloConfig}
            onResampleMonteCarlo={() => setMcSeed((s) => s + 17)}
            onOpenMetric={setActiveMetricId}
          />
        )}
      </main>

      {/* Transparent Privacy & Local Engine Footer */}
      <footer className="bg-white border-t border-[#E2E6EC] mt-auto">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#647082]">
          <span>{t.footer.privacyNotice}</span>
          <span>{t.footer.engineNote}</span>
        </div>
      </footer>

      {/* Right Slide-Over MBA Learning Drawer */}
      <MbaDrawer
        metricId={activeMetricId}
        company={activeCompany}
        assumptions={effectiveAssumptions}
        analysis={analysis}
        monteCarlo={monteCarlo}
        language={language}
        geminiConfigured={geminiConfigured}
        t={t}
        onClose={() => setActiveMetricId(null)}
      />
    </div>
  );
}

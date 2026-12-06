export type Language = 'en' | 'fr';

export type WorkspaceMode = 'analyst' | 'mba';

export type WorkspaceTab =
  | 'overview'
  | 'valuation'
  | 'efficiency'
  | 'credit'
  | 'stress';

export type Provenance = 'Demo' | 'Extracted' | 'Edited';

export type ScenarioKey = 'base' | 'bull' | 'bear';

export type TerminalValueMethod = 'gordon' | 'exitMultiple';

export type AltmanModelType = 'manufacturing' | 'nonManufacturing';

export interface FinancialStatements {
  // Income Statement (Current Period)
  revenue: number | null;
  cogs: number | null;
  ebitda: number | null;
  depreciationAmortization: number | null;
  ebit: number | null;
  interestExpense: number | null;
  ebt: number | null;
  taxExpense: number | null;
  netIncome: number | null;

  // Balance Sheet (Current Period)
  cashAndEquivalents: number | null;
  accountsReceivable: number | null;
  inventory: number | null;
  totalCurrentAssets: number | null;
  totalAssets: number | null;
  accountsPayable: number | null;
  shortTermDebt: number | null;
  totalCurrentLiabilities: number | null;
  longTermDebt: number | null;
  totalLiabilities: number | null;
  retainedEarnings: number | null;
  shareholdersEquity: number | null;
  minorityInterest: number | null;
  preferredStock: number | null;

  // Cash Flow Statement (Current Period)
  operatingCashFlow: number | null;
  capex: number | null;

  // Market & Capital Inputs
  sharePrice: number | null;
  dilutedShares: number | null;

  // Prior Period Comparison (for Piotroski F-Score YoY signals)
  priorRevenue: number | null;
  priorCogs: number | null;
  priorNetIncome: number | null;
  priorTotalAssets: number | null;
  priorTotalCurrentAssets: number | null;
  priorTotalCurrentLiabilities: number | null;
  priorLongTermDebt: number | null;
  priorDilutedShares: number | null;
}

export type StatementFieldKey = keyof FinancialStatements;

export interface ValuationAssumptions {
  riskFreeRate: number; // decimal, e.g. 0.032
  beta: number;
  equityRiskPremium: number; // decimal, e.g. 0.055
  preTaxCostOfDebt: number; // decimal, e.g. 0.046
  taxRate: number; // decimal, e.g. 0.23
  revenueGrowthRate: number; // decimal, e.g. 0.08
  ebitdaMarginTarget: number; // decimal, e.g. 0.245
  daPercentOfRevenue: number; // decimal, e.g. 0.045
  capexPercentOfRevenue: number; // decimal, e.g. 0.05
  nwcPercentOfRevenue: number; // decimal, e.g. 0.06
  terminalGrowthRate: number; // decimal, e.g. 0.025
  exitEbitdaMultiple: number; // e.g. 11.5
  terminalMethod: TerminalValueMethod;
  altmanModel: AltmanModelType;
}

export interface CapitalBudgetingProject {
  name: string;
  discountRate: number; // decimal
  cashFlows: number[]; // [CF0 (negative), CF1, CF2, ...]
}

export interface MonteCarloConfig {
  iterations: number;
  revenueGrowthStdDev: number; // decimal, e.g. 0.03
  ebitdaMarginStdDev: number; // decimal, e.g. 0.025
  waccStdDev: number; // decimal, e.g. 0.01
}

export interface CompanyProfile {
  id: string;
  name: string;
  ticker: string;
  sector: string;
  currency: 'EUR' | 'USD';
  fiscalYear: string;
  unitLabel: string;
  isDemo: boolean;
  archetypeSummary: {
    en: string;
    fr: string;
  };
  statements: FinancialStatements;
  provenance: Record<StatementFieldKey, Provenance>;
  assumptions: ValuationAssumptions;
  capitalProject: CapitalBudgetingProject;
  monteCarloConfig: MonteCarloConfig;
}

export interface CapitalBudgetingOutput {
  npv: number | null;
  irr: number | null;
  discountedPayback: number | null;
  profitabilityIndex: number | null;
  discountedCashFlows: Array<{
    year: number;
    cashFlow: number;
    discountedCashFlow: number;
    cumulativeDiscounted: number;
  }>;
}

export interface CostOfCapitalOutput {
  costOfEquity: number | null;
  afterTaxCostOfDebt: number | null;
  marketCap: number | null;
  totalDebt: number | null;
  equityWeight: number | null;
  debtWeight: number | null;
  wacc: number | null;
}

export interface DcfYearProjection {
  year: number;
  revenue: number;
  ebitda: number;
  da: number;
  ebit: number;
  nopat: number;
  capex: number;
  deltaNwc: number;
  fcff: number;
  discountFactor: number;
  pvFcff: number;
}

export interface DcfOutput {
  projections: DcfYearProjection[];
  sumPvFcff: number | null;
  terminalValue: number | null;
  pvTerminalValue: number | null;
  terminalValueShareOfEv: number | null;
  enterpriseValue: number | null;
  netDebt: number | null;
  impliedEquityValue: number | null;
  impliedSharePrice: number | null;
  upsideDownside: number | null;
  warning: string | null;
}

export interface MarketMultiplesOutput {
  currentEnterpriseValue: number | null;
  evToEbitda: number | null;
  evToSales: number | null;
  peRatio: number | null;
  fcfYield: number | null;
  freeCashFlow: number | null;
}

export interface DuPontOutput {
  roe: number | null;
  roa: number | null;
  netMargin: number | null;
  assetTurnover: number | null;
  financialLeverage: number | null;
  taxBurden: number | null;
  interestBurden: number | null;
  operatingMargin: number | null;
  operatingRoeContribution: number | null;
  leverageRoeContribution: number | null;
  isLeverageDriven: boolean;
}

export interface ValueCreationOutput {
  investedCapital: number | null;
  nopat: number | null;
  roic: number | null;
  valueSpread: number | null;
  eva: number | null;
  status: 'creator' | 'destroyer' | 'neutral' | 'unavailable';
}

export interface MarginsAndWorkingCapitalOutput {
  grossMargin: number | null;
  ebitdaMargin: number | null;
  ebitMargin: number | null;
  netMargin: number | null;
  fcfMargin: number | null;
  dso: number | null;
  dio: number | null;
  dpo: number | null;
  ccc: number | null;
}

export interface AltmanZOutput {
  model: AltmanModelType;
  x1: number | null;
  x2: number | null;
  x3: number | null;
  x4: number | null;
  x5: number | null;
  score: number | null;
  zone: 'safe' | 'grey' | 'distress' | 'unavailable';
  safeThreshold: number;
  distressThreshold: number;
}

export interface PiotroskiSignal {
  id: string;
  category: 'profitability' | 'leverage' | 'efficiency';
  passed: boolean | null;
  currentValueText: string;
  priorValueText: string;
}

export interface PiotroskiOutput {
  score: number | null;
  availableSignals: number;
  signals: PiotroskiSignal[];
  rating: 'strong' | 'moderate' | 'weak' | 'unavailable';
}

export interface SolvencyLiquidityOutput {
  netDebt: number | null;
  netDebtToEbitda: number | null;
  interestCoverage: number | null;
  currentRatio: number | null;
  quickRatio: number | null;
}

export interface SensitivityCell {
  wacc: number;
  terminalGrowth: number;
  impliedPrice: number | null;
  upsideDownside: number | null;
  isBase: boolean;
}

export interface SensitivityMatrixOutput {
  waccAxis: number[];
  growthAxis: number[];
  rows: SensitivityCell[][];
}

export interface MonteCarloBin {
  rangeLabel: string;
  minVal: number;
  maxVal: number;
  midpoint: number;
  count: number;
  isAboveCurrentPrice: boolean;
}

export interface MonteCarloOutput {
  iterations: number;
  validRuns: number;
  mean: number | null;
  median: number | null;
  p10: number | null;
  p90: number | null;
  min: number | null;
  max: number | null;
  probPositiveUpside: number | null;
  bins: MonteCarloBin[];
}

export interface FullAnalysisOutput {
  capitalBudgeting: CapitalBudgetingOutput;
  costOfCapital: CostOfCapitalOutput;
  dcf: DcfOutput;
  multiples: MarketMultiplesOutput;
  dupont: DuPontOutput;
  valueCreation: ValueCreationOutput;
  marginsAndWorkingCapital: MarginsAndWorkingCapitalOutput;
  altman: AltmanZOutput;
  piotroski: PiotroskiOutput;
  solvency: SolvencyLiquidityOutput;
  sensitivity: SensitivityMatrixOutput;
}

export type MetricId =
  | 'npv'
  | 'irr'
  | 'crp'
  | 'pi'
  | 'wacc'
  | 'dcf'
  | 'evEbitda'
  | 'fcfYield'
  | 'dupont'
  | 'roic'
  | 'eva'
  | 'ccc'
  | 'altmanZ'
  | 'piotroskiF'
  | 'netDebtEbitda'
  | 'interestCoverage'
  | 'currentRatio'
  | 'monteCarlo';

export interface ExtractionResponse {
  companyName: string | null;
  ticker: string | null;
  sector: string | null;
  currency: 'EUR' | 'USD' | null;
  fiscalYear: string | null;
  statements: Partial<FinancialStatements>;
  notes: string[];
}

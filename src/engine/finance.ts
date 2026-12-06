import type {
  AltmanZOutput,
  CapitalBudgetingOutput,
  CapitalBudgetingProject,
  CompanyProfile,
  CostOfCapitalOutput,
  DcfOutput,
  DcfYearProjection,
  DuPontOutput,
  FinancialStatements,
  FullAnalysisOutput,
  MarginsAndWorkingCapitalOutput,
  MarketMultiplesOutput,
  MonteCarloBin,
  MonteCarloConfig,
  MonteCarloOutput,
  PiotroskiOutput,
  PiotroskiSignal,
  ScenarioKey,
  SensitivityCell,
  SensitivityMatrixOutput,
  SolvencyLiquidityOutput,
  ValuationAssumptions,
  ValueCreationOutput,
} from '../types/finance';

export function isFiniteNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

export function safeDivide(
  numerator: number | null | undefined,
  denominator: number | null | undefined,
  options?: { allowNegativeDenominator?: boolean }
): number | null {
  if (!isFiniteNumber(numerator) || !isFiniteNumber(denominator)) return null;
  if (denominator === 0) return null;
  if (!options?.allowNegativeDenominator && denominator < 0) return null;
  const result = numerator / denominator;
  return Number.isFinite(result) ? result : null;
}

export function safeAdd(...vals: Array<number | null | undefined>): number | null {
  let sum = 0;
  for (const v of vals) {
    if (!isFiniteNumber(v)) return null;
    sum += v;
  }
  return Number.isFinite(sum) ? sum : null;
}

/**
 * Capital Budgeting: NPV (VAN)
 */
export function computeNPV(cashFlows: number[], discountRate: number): number | null {
  if (!Array.isArray(cashFlows) || cashFlows.length === 0) return null;
  if (!isFiniteNumber(discountRate) || discountRate <= -1) return null;
  let total = 0;
  for (let t = 0; t < cashFlows.length; t++) {
    const cf = cashFlows[t];
    if (!isFiniteNumber(cf)) return null;
    total += cf / Math.pow(1 + discountRate, t);
  }
  return Number.isFinite(total) ? total : null;
}

/**
 * Capital Budgeting: IRR (TRI)
 * Uses Newton-Raphson with automatic bisection fallback for non-converging or steep profiles.
 */
export function computeIRR(cashFlows: number[]): number | null {
  if (!Array.isArray(cashFlows) || cashFlows.length < 2) return null;
  if (cashFlows.some((c) => !isFiniteNumber(c))) return null;

  const hasPositive = cashFlows.some((c) => c > 0);
  const hasNegative = cashFlows.some((c) => c < 0);
  if (!hasPositive || !hasNegative) return null;

  const npvAt = (r: number): number => {
    let sum = 0;
    for (let t = 0; t < cashFlows.length; t++) {
      sum += cashFlows[t] / Math.pow(1 + r, t);
    }
    return sum;
  };

  const dNpvAt = (r: number): number => {
    let sum = 0;
    for (let t = 1; t < cashFlows.length; t++) {
      sum -= (t * cashFlows[t]) / Math.pow(1 + r, t + 1);
    }
    return sum;
  };

  // Attempt Newton-Raphson from a few sensible starting guesses
  const guesses = [0.1, 0.25, 0.02, 0.5];
  for (const guess of guesses) {
    let rate = guess;
    for (let i = 0; i < 60; i++) {
      if (rate <= -0.99 || rate > 10 || !Number.isFinite(rate)) break;
      const f = npvAt(rate);
      if (Math.abs(f) < 1e-7) {
        return rate;
      }
      const df = dNpvAt(rate);
      if (!Number.isFinite(df) || Math.abs(df) < 1e-12) break;
      const next = rate - f / df;
      if (Math.abs(next - rate) < 1e-8 && Math.abs(npvAt(next)) < 1e-5) {
        return next;
      }
      rate = next;
    }
  }

  // Bisection fallback scanning brackets across [-0.95, 5.0]
  const grid: number[] = [];
  for (let r = -0.95; r <= 5.0; r += 0.05) {
    grid.push(Number(r.toFixed(4)));
  }

  for (let i = 0; i < grid.length - 1; i++) {
    let low = grid[i];
    let high = grid[i + 1];
    let fLow = npvAt(low);
    const fHigh = npvAt(high);
    if (!Number.isFinite(fLow) || !Number.isFinite(fHigh)) continue;
    if (Math.abs(fLow) < 1e-7) return low;
    if (fLow * fHigh < 0) {
      for (let iter = 0; iter < 100; iter++) {
        const mid = (low + high) / 2;
        const fMid = npvAt(mid);
        if (Math.abs(fMid) < 1e-7 || (high - low) < 1e-8) {
          return mid;
        }
        if (fLow * fMid < 0) {
          high = mid;
        } else {
          low = mid;
          fLow = fMid;
        }
      }
      return (low + high) / 2;
    }
  }

  return null;
}

/**
 * Capital Budgeting: Discounted Payback / Capital Recovery Period (CRP)
 */
export function computeDiscountedPayback(
  cashFlows: number[],
  discountRate: number
): number | null {
  if (!Array.isArray(cashFlows) || cashFlows.length < 2) return null;
  if (!isFiniteNumber(discountRate) || discountRate <= -1) return null;
  if (!isFiniteNumber(cashFlows[0]) || cashFlows[0] >= 0) return null;

  let cumulative = cashFlows[0];
  for (let t = 1; t < cashFlows.length; t++) {
    const cf = cashFlows[t];
    if (!isFiniteNumber(cf)) return null;
    const discounted = cf / Math.pow(1 + discountRate, t);
    const prevCumulative = cumulative;
    cumulative += discounted;
    if (cumulative >= 0 && discounted > 0) {
      const fraction = -prevCumulative / discounted;
      return t - 1 + fraction;
    }
  }
  return null;
}

/**
 * Capital Budgeting: Profitability Index (PI)
 */
export function computeProfitabilityIndex(
  cashFlows: number[],
  discountRate: number
): number | null {
  if (!Array.isArray(cashFlows) || cashFlows.length < 2) return null;
  if (!isFiniteNumber(discountRate) || discountRate <= -1) return null;
  const initialOutflow = cashFlows[0];
  if (!isFiniteNumber(initialOutflow) || initialOutflow >= 0) return null;

  let pvFuture = 0;
  for (let t = 1; t < cashFlows.length; t++) {
    const cf = cashFlows[t];
    if (!isFiniteNumber(cf)) return null;
    pvFuture += cf / Math.pow(1 + discountRate, t);
  }
  return safeDivide(pvFuture, Math.abs(initialOutflow));
}

export function computeCapitalBudgeting(
  project: CapitalBudgetingProject
): CapitalBudgetingOutput {
  const { cashFlows, discountRate } = project;
  const npv = computeNPV(cashFlows, discountRate);
  const irr = computeIRR(cashFlows);
  const discountedPayback = computeDiscountedPayback(cashFlows, discountRate);
  const profitabilityIndex = computeProfitabilityIndex(cashFlows, discountRate);

  let cumulative = 0;
  const discountedCashFlows = cashFlows.map((cf, year) => {
    const discounted =
      isFiniteNumber(discountRate) && discountRate > -1
        ? cf / Math.pow(1 + discountRate, year)
        : 0;
    cumulative += discounted;
    return {
      year,
      cashFlow: cf,
      discountedCashFlow: discounted,
      cumulativeDiscounted: cumulative,
    };
  });

  return {
    npv,
    irr,
    discountedPayback,
    profitabilityIndex,
    discountedCashFlows,
  };
}

/**
 * CAPM & WACC
 */
export function computeCostOfCapital(
  s: FinancialStatements,
  a: ValuationAssumptions
): CostOfCapitalOutput {
  const costOfEquity =
    isFiniteNumber(a.riskFreeRate) &&
    isFiniteNumber(a.beta) &&
    isFiniteNumber(a.equityRiskPremium)
      ? a.riskFreeRate + a.beta * a.equityRiskPremium
      : null;

  const clampedTax = isFiniteNumber(a.taxRate)
    ? Math.max(0, Math.min(0.65, a.taxRate))
    : null;

  const afterTaxCostOfDebt =
    isFiniteNumber(a.preTaxCostOfDebt) && clampedTax !== null
      ? a.preTaxCostOfDebt * (1 - clampedTax)
      : null;

  const marketCap =
    isFiniteNumber(s.sharePrice) &&
    isFiniteNumber(s.dilutedShares) &&
    s.sharePrice > 0 &&
    s.dilutedShares > 0
      ? s.sharePrice * s.dilutedShares
      : null;

  const shortDebt = isFiniteNumber(s.shortTermDebt) ? Math.max(0, s.shortTermDebt) : null;
  const longDebt = isFiniteNumber(s.longTermDebt) ? Math.max(0, s.longTermDebt) : null;
  const totalDebt =
    shortDebt !== null || longDebt !== null ? (shortDebt ?? 0) + (longDebt ?? 0) : null;

  const totalCapital =
    marketCap !== null && totalDebt !== null ? marketCap + totalDebt : null;

  const equityWeight = safeDivide(marketCap, totalCapital);
  const debtWeight = safeDivide(totalDebt, totalCapital);

  const wacc =
    equityWeight !== null &&
    debtWeight !== null &&
    costOfEquity !== null &&
    afterTaxCostOfDebt !== null
      ? equityWeight * costOfEquity + debtWeight * afterTaxCostOfDebt
      : null;

  return {
    costOfEquity,
    afterTaxCostOfDebt,
    marketCap,
    totalDebt,
    equityWeight,
    debtWeight,
    wacc,
  };
}

/**
 * 5-Year FCFF DCF Valuation Engine
 */
export function computeDCF(
  s: FinancialStatements,
  a: ValuationAssumptions,
  waccOverride?: number | null
): DcfOutput {
  const coc = computeCostOfCapital(s, a);
  const wacc = waccOverride !== undefined ? waccOverride : coc.wacc;
  const totalDebt = coc.totalDebt;
  const cash = isFiniteNumber(s.cashAndEquivalents) ? s.cashAndEquivalents : null;
  const netDebt =
    totalDebt !== null && cash !== null ? totalDebt - cash : null;

  if (!isFiniteNumber(s.revenue) || s.revenue <= 0 || !isFiniteNumber(wacc) || wacc <= 0) {
    return {
      projections: [],
      sumPvFcff: null,
      terminalValue: null,
      pvTerminalValue: null,
      terminalValueShareOfEv: null,
      enterpriseValue: null,
      netDebt,
      impliedEquityValue: null,
      impliedSharePrice: null,
      upsideDownside: null,
      warning: 'Insufficient revenue or WACC inputs for DCF calculation.',
    };
  }

  const taxRate = Math.max(0, Math.min(0.65, a.taxRate));
  const projections: DcfYearProjection[] = [];
  let prevRevenue = s.revenue;
  let sumPvFcff = 0;

  for (let year = 1; year <= 5; year++) {
    const revenue = prevRevenue * (1 + a.revenueGrowthRate);
    const ebitda = revenue * a.ebitdaMarginTarget;
    const da = revenue * a.daPercentOfRevenue;
    const ebit = ebitda - da;
    const nopat = ebit * (1 - taxRate);
    const capex = revenue * a.capexPercentOfRevenue;
    const deltaNwc = (revenue - prevRevenue) * a.nwcPercentOfRevenue;
    const fcff = nopat + da - capex - deltaNwc;
    const discountFactor = 1 / Math.pow(1 + wacc, year);
    const pvFcff = fcff * discountFactor;
    sumPvFcff += pvFcff;

    projections.push({
      year,
      revenue,
      ebitda,
      da,
      ebit,
      nopat,
      capex,
      deltaNwc,
      fcff,
      discountFactor,
      pvFcff,
    });
    prevRevenue = revenue;
  }

  const year5 = projections[4];
  let terminalValue: number | null = null;
  let warning: string | null = null;

  if (a.terminalMethod === 'gordon') {
    if (wacc <= a.terminalGrowthRate + 0.002) {
      warning = 'WACC must exceed Terminal Growth Rate for Gordon Growth convergence.';
    } else {
      terminalValue =
        (year5.fcff * (1 + a.terminalGrowthRate)) / (wacc - a.terminalGrowthRate);
    }
  } else {
    terminalValue = year5.ebitda * a.exitEbitdaMultiple;
  }

  const pvTerminalValue =
    terminalValue !== null ? terminalValue / Math.pow(1 + wacc, 5) : null;

  const enterpriseValue =
    pvTerminalValue !== null ? sumPvFcff + pvTerminalValue : null;

  const terminalValueShareOfEv =
    enterpriseValue !== null && enterpriseValue > 0 && pvTerminalValue !== null
      ? pvTerminalValue / enterpriseValue
      : null;

  const minority = isFiniteNumber(s.minorityInterest) ? s.minorityInterest : 0;
  const preferred = isFiniteNumber(s.preferredStock) ? s.preferredStock : 0;

  const impliedEquityValue =
    enterpriseValue !== null && netDebt !== null
      ? enterpriseValue - netDebt - minority - preferred
      : null;

  const impliedSharePrice =
    impliedEquityValue !== null &&
    isFiniteNumber(s.dilutedShares) &&
    s.dilutedShares > 0
      ? impliedEquityValue / s.dilutedShares
      : null;

  const upsideDownside =
    impliedSharePrice !== null &&
    isFiniteNumber(s.sharePrice) &&
    s.sharePrice > 0
      ? (impliedSharePrice - s.sharePrice) / s.sharePrice
      : null;

  return {
    projections,
    sumPvFcff,
    terminalValue,
    pvTerminalValue,
    terminalValueShareOfEv,
    enterpriseValue,
    netDebt,
    impliedEquityValue,
    impliedSharePrice,
    upsideDownside,
    warning,
  };
}

/**
 * Market Multiples
 */
export function computeMarketMultiples(
  s: FinancialStatements,
  a: ValuationAssumptions
): MarketMultiplesOutput {
  const coc = computeCostOfCapital(s, a);
  const cash = isFiniteNumber(s.cashAndEquivalents) ? s.cashAndEquivalents : null;
  const minority = isFiniteNumber(s.minorityInterest) ? s.minorityInterest : 0;
  const preferred = isFiniteNumber(s.preferredStock) ? s.preferredStock : 0;

  const currentEnterpriseValue =
    coc.marketCap !== null && coc.totalDebt !== null && cash !== null
      ? coc.marketCap + coc.totalDebt - cash + minority + preferred
      : null;

  const freeCashFlow =
    isFiniteNumber(s.operatingCashFlow) && isFiniteNumber(s.capex)
      ? s.operatingCashFlow - Math.abs(s.capex)
      : null;

  return {
    currentEnterpriseValue,
    evToEbitda: safeDivide(currentEnterpriseValue, s.ebitda),
    evToSales: safeDivide(currentEnterpriseValue, s.revenue),
    peRatio: safeDivide(coc.marketCap, s.netIncome),
    fcfYield: safeDivide(freeCashFlow, coc.marketCap),
    freeCashFlow,
  };
}

/**
 * DuPont ROE Decomposition (3-Factor & 5-Factor)
 */
export function computeDuPont(s: FinancialStatements): DuPontOutput {
  const roe = safeDivide(s.netIncome, s.shareholdersEquity);
  const roa = safeDivide(s.netIncome, s.totalAssets);
  const netMargin = safeDivide(s.netIncome, s.revenue);
  const assetTurnover = safeDivide(s.revenue, s.totalAssets);
  const financialLeverage = safeDivide(s.totalAssets, s.shareholdersEquity);
  const taxBurden = safeDivide(s.netIncome, s.ebt);
  const interestBurden = safeDivide(s.ebt, s.ebit);
  const operatingMargin = safeDivide(s.ebit, s.revenue);

  // Decompose ROE = ROA + ROA * (Equity Multiplier - 1)
  const operatingRoeContribution = roa;
  const leverageRoeContribution =
    roe !== null && roa !== null ? roe - roa : null;

  const isLeverageDriven =
    financialLeverage !== null &&
    roe !== null &&
    operatingRoeContribution !== null &&
    financialLeverage >= 3.0 &&
    leverageRoeContribution !== null &&
    leverageRoeContribution > operatingRoeContribution;

  return {
    roe,
    roa,
    netMargin,
    assetTurnover,
    financialLeverage,
    taxBurden,
    interestBurden,
    operatingMargin,
    operatingRoeContribution,
    leverageRoeContribution,
    isLeverageDriven,
  };
}

/**
 * ROIC vs WACC & Economic Value Added (EVA)
 */
export function computeValueCreation(
  s: FinancialStatements,
  a: ValuationAssumptions
): ValueCreationOutput {
  const coc = computeCostOfCapital(s, a);
  const cash = isFiniteNumber(s.cashAndEquivalents) ? s.cashAndEquivalents : null;
  const investedCapital =
    coc.totalDebt !== null &&
    isFiniteNumber(s.shareholdersEquity) &&
    cash !== null
      ? coc.totalDebt + s.shareholdersEquity - cash
      : null;

  const clampedTax = Math.max(0, Math.min(0.65, a.taxRate));
  const nopat = isFiniteNumber(s.ebit) ? s.ebit * (1 - clampedTax) : null;
  const roic =
    investedCapital !== null && investedCapital > 0
      ? safeDivide(nopat, investedCapital)
      : null;

  const valueSpread =
    roic !== null && coc.wacc !== null ? roic - coc.wacc : null;

  const eva =
    nopat !== null &&
    coc.wacc !== null &&
    investedCapital !== null &&
    investedCapital > 0
      ? nopat - coc.wacc * investedCapital
      : null;

  let status: ValueCreationOutput['status'] = 'unavailable';
  if (eva !== null && valueSpread !== null) {
    if (eva > 0.5) status = 'creator';
    else if (eva < -0.5) status = 'destroyer';
    else status = 'neutral';
  }

  return {
    investedCapital,
    nopat,
    roic,
    valueSpread,
    eva,
    status,
  };
}

/**
 * Profitability Margins & Cash Conversion Cycle (CCC)
 */
export function computeMarginsAndWorkingCapital(
  s: FinancialStatements
): MarginsAndWorkingCapitalOutput {
  const grossProfit =
    isFiniteNumber(s.revenue) && isFiniteNumber(s.cogs)
      ? s.revenue - s.cogs
      : null;

  const fcf =
    isFiniteNumber(s.operatingCashFlow) && isFiniteNumber(s.capex)
      ? s.operatingCashFlow - Math.abs(s.capex)
      : null;

  const dsoRaw = safeDivide(s.accountsReceivable, s.revenue);
  const dioRaw = safeDivide(s.inventory, s.cogs);
  const dpoRaw = safeDivide(s.accountsPayable, s.cogs);

  const dso = dsoRaw !== null ? dsoRaw * 365 : null;
  const dio = dioRaw !== null ? dioRaw * 365 : null;
  const dpo = dpoRaw !== null ? dpoRaw * 365 : null;
  const ccc = dso !== null && dio !== null && dpo !== null ? dso + dio - dpo : null;

  return {
    grossMargin: safeDivide(grossProfit, s.revenue),
    ebitdaMargin: safeDivide(s.ebitda, s.revenue),
    ebitMargin: safeDivide(s.ebit, s.revenue),
    netMargin: safeDivide(s.netIncome, s.revenue),
    fcfMargin: safeDivide(fcf, s.revenue),
    dso,
    dio,
    dpo,
    ccc,
  };
}

/**
 * Altman Z-Score (Manufacturing Z & Non-Manufacturing Z'')
 */
export function computeAltmanZ(
  s: FinancialStatements,
  a: ValuationAssumptions
): AltmanZOutput {
  const model = a.altmanModel;
  const workingCapital =
    isFiniteNumber(s.totalCurrentAssets) && isFiniteNumber(s.totalCurrentLiabilities)
      ? s.totalCurrentAssets - s.totalCurrentLiabilities
      : null;

  const x1 = safeDivide(workingCapital, s.totalAssets);
  const x2 = safeDivide(s.retainedEarnings, s.totalAssets);
  const x3 = safeDivide(s.ebit, s.totalAssets);

  const marketCap =
    isFiniteNumber(s.sharePrice) && isFiniteNumber(s.dilutedShares)
      ? s.sharePrice * s.dilutedShares
      : null;

  const x4 =
    model === 'manufacturing'
      ? safeDivide(marketCap, s.totalLiabilities)
      : safeDivide(s.shareholdersEquity, s.totalLiabilities);

  const x5 = model === 'manufacturing' ? safeDivide(s.revenue, s.totalAssets) : null;

  let score: number | null = null;
  const safeThreshold = model === 'manufacturing' ? 2.99 : 2.6;
  const distressThreshold = model === 'manufacturing' ? 1.81 : 1.1;

  if (model === 'manufacturing') {
    if (x1 !== null && x2 !== null && x3 !== null && x4 !== null && x5 !== null) {
      score = 1.2 * x1 + 1.4 * x2 + 3.3 * x3 + 0.6 * x4 + 1.0 * x5;
    }
  } else {
    if (x1 !== null && x2 !== null && x3 !== null && x4 !== null) {
      score = 6.56 * x1 + 3.26 * x2 + 6.72 * x3 + 1.05 * x4;
    }
  }

  let zone: AltmanZOutput['zone'] = 'unavailable';
  if (score !== null) {
    if (score > safeThreshold) zone = 'safe';
    else if (score >= distressThreshold) zone = 'grey';
    else zone = 'distress';
  }

  return {
    model,
    x1,
    x2,
    x3,
    x4,
    x5,
    score,
    zone,
    safeThreshold,
    distressThreshold,
  };
}

/**
 * Piotroski F-Score (9-Signal Itemized Quality Checklist)
 */
export function computePiotroskiF(s: FinancialStatements): PiotroskiOutput {
  const fmtPct = (v: number | null) => (v !== null ? `${(v * 100).toFixed(2)}%` : 'N/A');
  const fmtNum = (v: number | null, suffix = '') =>
    v !== null ? `${v.toFixed(2)}${suffix}` : 'N/A';

  const roa = safeDivide(s.netIncome, s.totalAssets);
  const priorRoa = safeDivide(s.priorNetIncome, s.priorTotalAssets);

  const ltLeverage = safeDivide(s.longTermDebt, s.totalAssets);
  const priorLtLeverage = safeDivide(s.priorLongTermDebt, s.priorTotalAssets);

  const currRatio = safeDivide(s.totalCurrentAssets, s.totalCurrentLiabilities);
  const priorCurrRatio = safeDivide(
    s.priorTotalCurrentAssets,
    s.priorTotalCurrentLiabilities
  );

  const grossMargin =
    isFiniteNumber(s.revenue) && isFiniteNumber(s.cogs)
      ? safeDivide(s.revenue - s.cogs, s.revenue)
      : null;
  const priorGrossMargin =
    isFiniteNumber(s.priorRevenue) && isFiniteNumber(s.priorCogs)
      ? safeDivide(s.priorRevenue - s.priorCogs, s.priorRevenue)
      : null;

  const assetTurnover = safeDivide(s.revenue, s.totalAssets);
  const priorAssetTurnover = safeDivide(s.priorRevenue, s.priorTotalAssets);

  const signals: PiotroskiSignal[] = [
    {
      id: 'roaPositive',
      category: 'profitability',
      passed: roa !== null ? roa > 0 : null,
      currentValueText: fmtPct(roa),
      priorValueText: '> 0.00%',
    },
    {
      id: 'cfoPositive',
      category: 'profitability',
      passed: isFiniteNumber(s.operatingCashFlow) ? s.operatingCashFlow > 0 : null,
      currentValueText: fmtNum(s.operatingCashFlow),
      priorValueText: '> 0.00',
    },
    {
      id: 'roaImproving',
      category: 'profitability',
      passed: roa !== null && priorRoa !== null ? roa > priorRoa : null,
      currentValueText: fmtPct(roa),
      priorValueText: fmtPct(priorRoa),
    },
    {
      id: 'accrualsQuality',
      category: 'profitability',
      passed:
        isFiniteNumber(s.operatingCashFlow) && isFiniteNumber(s.netIncome)
          ? s.operatingCashFlow > s.netIncome
          : null,
      currentValueText: `CFO ${fmtNum(s.operatingCashFlow)}`,
      priorValueText: `NI ${fmtNum(s.netIncome)}`,
    },
    {
      id: 'leverageDecreasing',
      category: 'leverage',
      passed:
        ltLeverage !== null && priorLtLeverage !== null
          ? ltLeverage <= priorLtLeverage
          : null,
      currentValueText: fmtPct(ltLeverage),
      priorValueText: fmtPct(priorLtLeverage),
    },
    {
      id: 'liquidityImproving',
      category: 'leverage',
      passed:
        currRatio !== null && priorCurrRatio !== null
          ? currRatio > priorCurrRatio
          : null,
      currentValueText: fmtNum(currRatio, 'x'),
      priorValueText: fmtNum(priorCurrRatio, 'x'),
    },
    {
      id: 'noDilution',
      category: 'leverage',
      passed:
        isFiniteNumber(s.dilutedShares) && isFiniteNumber(s.priorDilutedShares)
          ? s.dilutedShares <= s.priorDilutedShares
          : null,
      currentValueText: fmtNum(s.dilutedShares, 'M'),
      priorValueText: fmtNum(s.priorDilutedShares, 'M'),
    },
    {
      id: 'grossMarginImproving',
      category: 'efficiency',
      passed:
        grossMargin !== null && priorGrossMargin !== null
          ? grossMargin > priorGrossMargin
          : null,
      currentValueText: fmtPct(grossMargin),
      priorValueText: fmtPct(priorGrossMargin),
    },
    {
      id: 'assetTurnoverImproving',
      category: 'efficiency',
      passed:
        assetTurnover !== null && priorAssetTurnover !== null
          ? assetTurnover > priorAssetTurnover
          : null,
      currentValueText: fmtNum(assetTurnover, 'x'),
      priorValueText: fmtNum(priorAssetTurnover, 'x'),
    },
  ];

  const availableSignals = signals.filter((sig) => sig.passed !== null).length;
  const score =
    availableSignals > 0
      ? signals.reduce((acc, sig) => acc + (sig.passed ? 1 : 0), 0)
      : null;

  let rating: PiotroskiOutput['rating'] = 'unavailable';
  if (score !== null && availableSignals >= 6) {
    if (score >= 7) rating = 'strong';
    else if (score >= 4) rating = 'moderate';
    else rating = 'weak';
  }

  return {
    score,
    availableSignals,
    signals,
    rating,
  };
}

/**
 * Solvency & Liquidity
 */
export function computeSolvencyLiquidity(
  s: FinancialStatements
): SolvencyLiquidityOutput {
  const shortDebt = isFiniteNumber(s.shortTermDebt) ? Math.max(0, s.shortTermDebt) : null;
  const longDebt = isFiniteNumber(s.longTermDebt) ? Math.max(0, s.longTermDebt) : null;
  const totalDebt =
    shortDebt !== null || longDebt !== null ? (shortDebt ?? 0) + (longDebt ?? 0) : null;
  const cash = isFiniteNumber(s.cashAndEquivalents) ? s.cashAndEquivalents : null;
  const netDebt = totalDebt !== null && cash !== null ? totalDebt - cash : null;

  const quickNumerator =
    isFiniteNumber(s.totalCurrentAssets) && isFiniteNumber(s.inventory)
      ? s.totalCurrentAssets - s.inventory
      : null;

  return {
    netDebt,
    netDebtToEbitda: safeDivide(netDebt, s.ebitda),
    interestCoverage: safeDivide(s.ebit, s.interestExpense),
    currentRatio: safeDivide(s.totalCurrentAssets, s.totalCurrentLiabilities),
    quickRatio: safeDivide(quickNumerator, s.totalCurrentLiabilities),
  };
}

/**
 * 5x5 2D Sensitivity Matrix: WACC (rows) vs Terminal Growth Rate (columns)
 */
export function computeSensitivityMatrix(
  s: FinancialStatements,
  a: ValuationAssumptions,
  baseWacc: number | null
): SensitivityMatrixOutput {
  const centerWacc = isFiniteNumber(baseWacc) && baseWacc > 0.02 ? baseWacc : 0.085;
  const centerGrowth = a.terminalGrowthRate;

  const waccSteps = [-0.01, -0.005, 0, 0.005, 0.01];
  const growthSteps = [-0.01, -0.005, 0, 0.005, 0.01];

  const waccAxis = waccSteps.map((d) => Math.max(0.025, centerWacc + d));
  const growthAxis = growthSteps.map((d) => Math.max(0.0, centerGrowth + d));

  const rows: SensitivityCell[][] = waccAxis.map((w, rIdx) =>
    growthAxis.map((g, cIdx) => {
      const scenarioAssumptions: ValuationAssumptions = {
        ...a,
        terminalMethod: 'gordon',
        terminalGrowthRate: g,
      };
      const dcf = computeDCF(s, scenarioAssumptions, w);
      return {
        wacc: w,
        terminalGrowth: g,
        impliedPrice: dcf.impliedSharePrice,
        upsideDownside: dcf.upsideDownside,
        isBase: rIdx === 2 && cIdx === 2,
      };
    })
  );

  return {
    waccAxis,
    growthAxis,
    rows,
  };
}

/**
 * Deterministic PRNG (Mulberry32) + Box-Muller Gaussian sampling
 * Guarantees reproducible test runs when seed is supplied, and fast 1,000-run browser execution.
 */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleStandardNormal(rand: () => number): number {
  let u1 = 0;
  let u2 = 0;
  while (u1 <= 1e-12) u1 = rand();
  while (u2 <= 1e-12) u2 = rand();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

/**
 * Browser-Side 1,000-Run Monte Carlo DCF Simulation
 */
export function runMonteCarloSimulation(
  s: FinancialStatements,
  a: ValuationAssumptions,
  config: MonteCarloConfig,
  seed?: number
): MonteCarloOutput {
  const coc = computeCostOfCapital(s, a);
  const baseWacc = coc.wacc;
  const iterations = Math.max(100, Math.min(5000, Math.round(config.iterations)));

  if (!isFiniteNumber(baseWacc) || !isFiniteNumber(s.revenue) || !isFiniteNumber(s.dilutedShares) || s.dilutedShares <= 0) {
    return {
      iterations,
      validRuns: 0,
      mean: null,
      median: null,
      p10: null,
      p90: null,
      min: null,
      max: null,
      probPositiveUpside: null,
      bins: [],
    };
  }

  const rand = seed !== undefined ? createSeededRandom(seed) : Math.random;
  const prices: number[] = [];

  for (let i = 0; i < iterations; i++) {
    const zGrowth = sampleStandardNormal(rand);
    const zMargin = sampleStandardNormal(rand);
    const zWacc = sampleStandardNormal(rand);

    const simGrowth = Math.max(
      -0.25,
      Math.min(0.65, a.revenueGrowthRate + zGrowth * config.revenueGrowthStdDev)
    );
    const simMargin = Math.max(
      0.01,
      Math.min(0.85, a.ebitdaMarginTarget + zMargin * config.ebitdaMarginStdDev)
    );
    const minWacc =
      a.terminalMethod === 'gordon' ? a.terminalGrowthRate + 0.008 : 0.03;
    const simWacc = Math.max(
      minWacc,
      Math.min(0.28, baseWacc + zWacc * config.waccStdDev)
    );

    const simAssumptions: ValuationAssumptions = {
      ...a,
      revenueGrowthRate: simGrowth,
      ebitdaMarginTarget: simMargin,
    };

    const res = computeDCF(s, simAssumptions, simWacc);
    if (res.impliedSharePrice !== null && Number.isFinite(res.impliedSharePrice)) {
      prices.push(Math.max(0, res.impliedSharePrice));
    }
  }

  if (prices.length === 0) {
    return {
      iterations,
      validRuns: 0,
      mean: null,
      median: null,
      p10: null,
      p90: null,
      min: null,
      max: null,
      probPositiveUpside: null,
      bins: [],
    };
  }

  prices.sort((x, y) => x - y);
  const n = prices.length;
  const mean = prices.reduce((acc, v) => acc + v, 0) / n;
  const percentile = (p: number) => {
    const idx = Math.min(n - 1, Math.max(0, Math.floor(p * (n - 1))));
    return prices[idx];
  };

  const median = percentile(0.5);
  const p10 = percentile(0.1);
  const p90 = percentile(0.9);
  const min = prices[0];
  const max = prices[n - 1];

  const currentPrice = isFiniteNumber(s.sharePrice) ? s.sharePrice : null;
  const probPositiveUpside =
    currentPrice !== null
      ? prices.filter((p) => p > currentPrice).length / n
      : null;

  // Trim extreme 1% tails for crisp visual histogram bins
  const binMin = percentile(0.01);
  const binMax = Math.max(binMin + 1, percentile(0.99));
  const binCount = 24;
  const step = (binMax - binMin) / binCount;

  const bins: MonteCarloBin[] = Array.from({ length: binCount }, (_, idx) => {
    const low = binMin + idx * step;
    const high = low + step;
    const midpoint = (low + high) / 2;
    return {
      rangeLabel: `${low.toFixed(0)}–${high.toFixed(0)}`,
      minVal: low,
      maxVal: high,
      midpoint,
      count: 0,
      isAboveCurrentPrice: currentPrice !== null ? midpoint >= currentPrice : true,
    };
  });

  for (const p of prices) {
    let idx = Math.floor((p - binMin) / step);
    if (idx < 0) idx = 0;
    if (idx >= binCount) idx = binCount - 1;
    bins[idx].count += 1;
  }

  return {
    iterations,
    validRuns: n,
    mean,
    median,
    p10,
    p90,
    min,
    max,
    probPositiveUpside,
    bins,
  };
}

/**
 * Scenario Preset Transformer (Bull / Base / Bear)
 */
export function applyScenarioToAssumptions(
  base: ValuationAssumptions,
  scenario: ScenarioKey
): ValuationAssumptions {
  if (scenario === 'base') return { ...base };
  if (scenario === 'bull') {
    return {
      ...base,
      revenueGrowthRate: Math.min(0.6, base.revenueGrowthRate + 0.025),
      ebitdaMarginTarget: Math.min(0.8, base.ebitdaMarginTarget + 0.02),
      beta: Math.max(0.4, base.beta - 0.1),
      terminalGrowthRate: Math.min(0.048, base.terminalGrowthRate + 0.005),
      exitEbitdaMultiple: base.exitEbitdaMultiple + 1.5,
    };
  }
  // bear
  return {
    ...base,
    revenueGrowthRate: Math.max(-0.15, base.revenueGrowthRate - 0.03),
    ebitdaMarginTarget: Math.max(0.03, base.ebitdaMarginTarget - 0.025),
    beta: Math.min(2.5, base.beta + 0.15),
    terminalGrowthRate: Math.max(0.005, base.terminalGrowthRate - 0.005),
    exitEbitdaMultiple: Math.max(3.5, base.exitEbitdaMultiple - 1.5),
  };
}

/**
 * Master Deterministic Analysis Aggregator
 */
export function computeFullAnalysis(
  company: CompanyProfile,
  assumptionsOverride?: ValuationAssumptions
): FullAnalysisOutput {
  const s = company.statements;
  const a = assumptionsOverride ?? company.assumptions;

  const capitalBudgeting = computeCapitalBudgeting(company.capitalProject);
  const costOfCapital = computeCostOfCapital(s, a);
  const dcf = computeDCF(s, a, costOfCapital.wacc);
  const multiples = computeMarketMultiples(s, a);
  const dupont = computeDuPont(s);
  const valueCreation = computeValueCreation(s, a);
  const marginsAndWorkingCapital = computeMarginsAndWorkingCapital(s);
  const altman = computeAltmanZ(s, a);
  const piotroski = computePiotroskiF(s);
  const solvency = computeSolvencyLiquidity(s);
  const sensitivity = computeSensitivityMatrix(s, a, costOfCapital.wacc);

  return {
    capitalBudgeting,
    costOfCapital,
    dcf,
    multiples,
    dupont,
    valueCreation,
    marginsAndWorkingCapital,
    altman,
    piotroski,
    solvency,
    sensitivity,
  };
}

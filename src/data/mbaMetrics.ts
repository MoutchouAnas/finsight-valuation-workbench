import type {
  CompanyProfile,
  FullAnalysisOutput,
  Language,
  MetricId,
  MonteCarloOutput,
  ValuationAssumptions,
} from '../types/finance';
import {
  formatDays,
  formatMoney,
  formatMultiple,
  formatNumber,
  formatPercent,
  formatSharePrice,
} from '../utils/format';

export interface MbaMetricGuide {
  title: string;
  formula: string;
  substitution: string;
  computedValue: string;
  whyAndBenchmarks: string;
  companyInterpretation: string;
}

export function buildMbaMetricGuide(
  metricId: MetricId,
  company: CompanyProfile,
  assumptions: ValuationAssumptions,
  analysis: FullAnalysisOutput,
  monteCarlo: MonteCarloOutput,
  language: Language
): MbaMetricGuide {
  const isFr = language === 'fr';
  const c = company.currency;
  const s = company.statements;

  switch (metricId) {
    case 'npv': {
      const cb = analysis.capitalBudgeting;
      return {
        title: isFr ? 'Valeur Actuelle Nette (VAN / NPV)' : 'Net Present Value (NPV)',
        formula: 'NPV = Σ [ CFₜ / (1 + r)ᵗ ]  for t = 0 … n',
        substitution: `CF = [${company.capitalProject.cashFlows.join(', ')}] ${company.unitLabel} @ r = ${formatPercent(company.capitalProject.discountRate, 1)} → NPV = ${formatMoney(cb.npv, c, 2)}`,
        computedValue: formatMoney(cb.npv, c, 2),
        whyAndBenchmarks: isFr
          ? 'La VAN mesure directement la création de richesse absolue pour les actionnaires après rémunération du coût du capital. Règle institutionnelle : accepter tout projet indépendant dont la VAN > 0.'
          : 'NPV directly measures absolute wealth creation in monetary terms after compensating capital providers for risk. Institutional rule: accept independent projects with NPV > 0.',
        companyInterpretation:
          cb.npv !== null && cb.npv > 0
            ? isFr
              ? `Le projet « ${company.capitalProject.name} » dégage une VAN positive de ${formatMoney(cb.npv, c, 2)}, créant de la valeur nette au taux exigé de ${formatPercent(company.capitalProject.discountRate, 1)}.`
              : `The "${company.capitalProject.name}" project yields a positive NPV of ${formatMoney(cb.npv, c, 2)}, creating net shareholder value above the ${formatPercent(company.capitalProject.discountRate, 1)} hurdle rate.`
            : isFr
              ? `La VAN est négative ou nulle au taux d’actualisation actuel, indiquant que les flux futurs ne couvrent pas le coût du capital.`
              : `NPV is negative or breakeven at the current hurdle rate, indicating projected cash flows do not cover the required cost of capital.`,
      };
    }

    case 'irr': {
      const cb = analysis.capitalBudgeting;
      return {
        title: isFr ? 'Taux de Rentabilité Interne (TRI / IRR)' : 'Internal Rate of Return (IRR)',
        formula: '0 = Σ [ CFₜ / (1 + IRR)ᵗ ]',
        substitution: `Solved via Newton-Raphson (bisection fallback) on [${company.capitalProject.cashFlows.join(', ')}] → IRR = ${formatPercent(cb.irr, 2)} vs Hurdle ${formatPercent(company.capitalProject.discountRate, 1)}`,
        computedValue: formatPercent(cb.irr, 2),
        whyAndBenchmarks: isFr
          ? 'Le TRI indique le taux d’actualisation qui annule la VAN. Un écart positif (TRI > taux d’actualisation) offre une marge de sécurité opérationnelle.'
          : 'IRR is the break-even discount rate at which NPV equals zero. Institutional committees compare IRR against WACC or a project hurdle rate to gauge margin of safety.',
        companyInterpretation:
          cb.irr !== null && cb.irr > company.capitalProject.discountRate
            ? isFr
              ? `Le TRI de ${formatPercent(cb.irr, 2)} dépasse le taux plancher de ${formatPercent(company.capitalProject.discountRate, 1)} de ${formatPercent(cb.irr - company.capitalProject.discountRate, 2, true)}.`
              : `Project IRR of ${formatPercent(cb.irr, 2)} clears the ${formatPercent(company.capitalProject.discountRate, 1)} hurdle rate by ${formatPercent(cb.irr - company.capitalProject.discountRate, 2, true)}.`
            : isFr
              ? `Le TRI reste inférieur au taux exigé ; le projet nécessiterait un CapEx initial plus faible ou des flux plus élevés.`
              : `IRR sits below the hurdle rate; the investment would require lower initial capital outlay or stronger cash inflows.`,
      };
    }

    case 'crp': {
      const cb = analysis.capitalBudgeting;
      return {
        title: isFr ? 'Délai de récupération actualisé (CRP)' : 'Discounted Payback Period (CRP)',
        formula: 'First period t where Σ [ CFᵢ / (1 + r)ⁱ ] ≥ 0',
        substitution: `Cumulative discounted cash flows cross zero at ${cb.discountedPayback !== null ? `${cb.discountedPayback.toFixed(2)} yrs` : 'N/A'}`,
        computedValue: cb.discountedPayback !== null ? `${cb.discountedPayback.toFixed(2)} yrs` : 'N/A',
        whyAndBenchmarks: isFr
          ? 'Contrairement au délai simple, le délai actualisé intègre la valeur temps de l’argent et évalue le risque de liquidité et d’obsolescence technologique.'
          : 'Unlike simple payback, discounted payback accounts for the time value of money and evaluates liquidity exposure and obsolescence risk.',
        companyInterpretation:
          cb.discountedPayback !== null
            ? isFr
              ? `L’investissement initial est intégralement récupéré en valeur actualisée en ${cb.discountedPayback.toFixed(2)} années.`
              : `Initial capital is fully recovered on a present-value basis in ${cb.discountedPayback.toFixed(2)} years.`
            : isFr
              ? `Les flux actualisés sur l’horizon analysé ne permettent pas encore de recouvrer la mise initiale.`
              : `Discounted cash flows within the modeled horizon do not yet recover the initial outlay.`,
      };
    }

    case 'pi': {
      const cb = analysis.capitalBudgeting;
      return {
        title: isFr ? 'Indice de Profitabilité (IP / PI)' : 'Profitability Index (PI)',
        formula: 'PI = PV(Future Cash Inflows) / |CF₀|',
        substitution: `PI = (${formatMoney((cb.npv ?? 0) + Math.abs(company.capitalProject.cashFlows[0] ?? 0), c, 1)}) / ${formatMoney(Math.abs(company.capitalProject.cashFlows[0] ?? 0), c, 1)} = ${formatNumber(cb.profitabilityIndex, 2)}x`,
        computedValue: `${formatNumber(cb.profitabilityIndex, 2)}x`,
        whyAndBenchmarks: isFr
          ? 'L’IP mesure la valeur créée par unité monétaire investie. Il est essentiel sous contrainte de rationnement du capital (seuil d’acceptation > 1,00x).'
          : 'PI measures present value generated per unit of upfront capital deployed. It is essential for ranking projects under capital rationing (accept when PI > 1.00x).',
        companyInterpretation: isFr
          ? `Chaque unité de capital investie génère ${formatNumber(cb.profitabilityIndex, 2)}x en valeur actuelle de flux futurs.`
          : `Each unit of upfront capital generates ${formatNumber(cb.profitabilityIndex, 2)}x in present value of future cash inflows.`,
      };
    }

    case 'wacc': {
      const coc = analysis.costOfCapital;
      return {
        title: isFr ? 'Coût Moyen Pondéré du Capital (WACC)' : 'Weighted Average Cost of Capital (WACC)',
        formula: 'WACC = (E/V)·Ke + (D/V)·Kd·(1 − T),   where Ke = Rf + β·ERP',
        substitution: `Ke = ${formatPercent(assumptions.riskFreeRate, 2)} + ${assumptions.beta.toFixed(2)} × ${formatPercent(assumptions.equityRiskPremium, 2)} = ${formatPercent(coc.costOfEquity, 2)}\nKd(1−T) = ${formatPercent(assumptions.preTaxCostOfDebt, 2)} × (1 − ${formatPercent(assumptions.taxRate, 1)}) = ${formatPercent(coc.afterTaxCostOfDebt, 2)}\nWACC = ${formatPercent(coc.equityWeight, 1)}×${formatPercent(coc.costOfEquity, 2)} + ${formatPercent(coc.debtWeight, 1)}×${formatPercent(coc.afterTaxCostOfDebt, 2)} = ${formatPercent(coc.wacc, 2)}`,
        computedValue: formatPercent(coc.wacc, 2),
        whyAndBenchmarks: isFr
          ? 'Le WACC est le taux de rendement minimum exigé par l’ensemble des bailleurs de fonds (actionnaires et créanciers). Il sert de taux d’actualisation au DCF et de seuil au ROIC.'
          : 'WACC is the blended opportunity cost demanded by equity and debt holders. It serves as both the FCFF discount rate in DCF and the value-creation hurdle for ROIC.',
        companyInterpretation: isFr
          ? `Pour ${company.name}, la structure financière est pondérée à ${formatPercent(coc.equityWeight, 1)} en fonds propres (valeur de marché) et ${formatPercent(coc.debtWeight, 1)} en dette, aboutissant à un WACC de ${formatPercent(coc.wacc, 2)}.`
          : `For ${company.name}, the capital structure is weighted ${formatPercent(coc.equityWeight, 1)} market equity and ${formatPercent(coc.debtWeight, 1)} debt, yielding a blended WACC of ${formatPercent(coc.wacc, 2)}.`,
      };
    }

    case 'dcf': {
      const dcf = analysis.dcf;
      return {
        title: isFr ? 'Valorisation DCF (FCFF sur 5 ans)' : '5-Year FCFF DCF Valuation',
        formula: 'EV = Σ [ FCFFₜ / (1 + WACC)ᵗ ] + PV(Terminal Value);   Equity = EV − Net Debt',
        substitution: `PV(FCFF 1–5) ${formatMoney(dcf.sumPvFcff, c)} + PV(TV) ${formatMoney(dcf.pvTerminalValue, c)} = EV ${formatMoney(dcf.enterpriseValue, c)}\nEquity = ${formatMoney(dcf.enterpriseValue, c)} − Net Debt (${formatMoney(dcf.netDebt, c)}) = ${formatMoney(dcf.impliedEquityValue, c)} → ${formatSharePrice(dcf.impliedSharePrice, c)} / share`,
        computedValue: formatSharePrice(dcf.impliedSharePrice, c),
        whyAndBenchmarks: isFr
          ? 'Le DCF estime la valeur intrinsèque à partir des flux de trésorerie futurs actualisés. Les analystes surveillent la part de la valeur terminale dans l’EV (au-delà de 75 %, la sensibilité au WACC devient critique).'
          : 'DCF anchors intrinsic value to unlevered free cash flows rather than market sentiment. Institutional analysts monitor Terminal Value as a % of EV (>75% signals high duration and rate sensitivity).',
        companyInterpretation: isFr
          ? `Le modèle implique ${formatSharePrice(dcf.impliedSharePrice, c)} par action (${formatPercent(dcf.upsideDownside, 1, true)} vs ${formatSharePrice(s.sharePrice, c)}). La valeur terminale représente ${formatPercent(dcf.terminalValueShareOfEv, 1)} de la valeur d’entreprise.`
          : `The DCF model implies ${formatSharePrice(dcf.impliedSharePrice, c)} per share (${formatPercent(dcf.upsideDownside, 1, true)} vs current ${formatSharePrice(s.sharePrice, c)}). Terminal Value accounts for ${formatPercent(dcf.terminalValueShareOfEv, 1)} of total Enterprise Value.`,
      };
    }

    case 'evEbitda': {
      const m = analysis.multiples;
      return {
        title: 'EV / EBITDA',
        formula: 'EV / EBITDA = (Market Cap + Total Debt − Cash) / EBITDA',
        substitution: `${formatMoney(m.currentEnterpriseValue, c)} / ${formatMoney(s.ebitda, c)} = ${formatMultiple(m.evToEbitda, 1)}`,
        computedValue: formatMultiple(m.evToEbitda, 1),
        whyAndBenchmarks: isFr
          ? 'Multiple de référence en M&A et analyse actions car indépendant de la structure financière et des politiques d’amortissement. Industriels matures : 8x–12x ; logiciels en croissance : 15x–25x+.'
          : 'The institutional benchmark multiple for cross-capital-structure comparisons. Mature industrials typically trade around 8x–12x; high-growth software often commands 15x–25x+.',
        companyInterpretation: isFr
          ? `${company.name} se traite à ${formatMultiple(m.evToEbitda, 1)} son EBITDA courant pour une valeur d’entreprise de ${formatMoney(m.currentEnterpriseValue, c)}.`
          : `${company.name} trades at ${formatMultiple(m.evToEbitda, 1)} current EBITDA on an Enterprise Value of ${formatMoney(m.currentEnterpriseValue, c)}.`,
      };
    }

    case 'fcfYield': {
      const m = analysis.multiples;
      return {
        title: isFr ? 'Rendement de Free Cash Flow (FCF Yield)' : 'Free Cash Flow Yield',
        formula: 'FCF Yield = (Operating Cash Flow − CapEx) / Market Cap',
        substitution: `(${formatMoney(s.operatingCashFlow, c)} − ${formatMoney(s.capex, c)}) / ${formatMoney(analysis.costOfCapital.marketCap, c)} = ${formatPercent(m.fcfYield, 2)}`,
        computedValue: formatPercent(m.fcfYield, 2),
        whyAndBenchmarks: isFr
          ? 'Indique le rendement cash réel disponible pour les dividendes, rachats d’actions ou désendettement. Un rendement supérieur à 5 % est attractif pour une valeur mature.'
          : 'Captures true cash yield available for dividends, buybacks, or deleveraging. Above 5% is attractive for mature businesses; high-growth software often trades at 2%–4%.',
        companyInterpretation: isFr
          ? `Avec un FCF de ${formatMoney(m.freeCashFlow, c)}, le rendement FCF ressort à ${formatPercent(m.fcfYield, 2)}.`
          : `With ${formatMoney(m.freeCashFlow, c)} in annual Free Cash Flow, equity holders earn a ${formatPercent(m.fcfYield, 2)} FCF yield.`,
      };
    }

    case 'dupont': {
      const d = analysis.dupont;
      return {
        title: isFr ? 'Décomposition DuPont du ROE' : 'DuPont ROE Decomposition',
        formula: 'ROE = Net Margin × Asset Turnover × Equity Multiplier',
        substitution: `${formatPercent(d.netMargin, 2)} × ${formatMultiple(d.assetTurnover, 2)} × ${formatMultiple(d.financialLeverage, 2)} = ${formatPercent(d.roe, 2)}  (ROA = ${formatPercent(d.roa, 2)})`,
        computedValue: formatPercent(d.roe, 2),
        whyAndBenchmarks: isFr
          ? 'Empêche de confondre un ROE généré par l’excellence opérationnelle (marges et rotation) avec un ROE artificiellement gonflé par la dette (multiplicateur > 3,0x).'
          : 'Prevents confusing operationally durable ROE (margin & asset velocity) with financially engineered ROE inflated by high balance-sheet leverage (Equity Multiplier > 3.0x).',
        companyInterpretation: d.isLeverageDriven
          ? isFr
            ? `Alerte structurelle : le ROE de ${formatPercent(d.roe, 2)} masque un ROA modeste de ${formatPercent(d.roa, 2)}, amplifié par un levier de ${formatMultiple(d.financialLeverage, 2)}.`
            : `Diagnostic warning: headline ROE of ${formatPercent(d.roe, 2)} masks a modest ${formatPercent(d.roa, 2)} ROA amplified by a ${formatMultiple(d.financialLeverage, 2)} equity multiplier.`
          : isFr
            ? `Le ROE de ${formatPercent(d.roe, 2)} repose sainement sur un ROA opérationnel de ${formatPercent(d.roa, 2)} avec un levier maîtrisé de ${formatMultiple(d.financialLeverage, 2)}.`
            : `Headline ROE of ${formatPercent(d.roe, 2)} is soundly anchored by ${formatPercent(d.roa, 2)} ROA and moderate ${formatMultiple(d.financialLeverage, 2)} leverage.`,
      };
    }

    case 'roic':
    case 'eva': {
      const vc = analysis.valueCreation;
      const wacc = analysis.costOfCapital.wacc;
      return {
        title:
          metricId === 'roic'
            ? isFr
              ? 'Rentabilité des Capitaux Investis (ROIC)'
              : 'Return on Invested Capital (ROIC)'
            : isFr
              ? 'Valeur Économique Ajoutée (EVA)'
              : 'Economic Value Added (EVA)',
        formula: 'ROIC = NOPAT / Invested Capital;   EVA = NOPAT − (WACC × Invested Capital)',
        substitution: `NOPAT = ${formatMoney(s.ebit, c)} × (1 − ${formatPercent(assumptions.taxRate, 1)}) = ${formatMoney(vc.nopat, c)}\nInvested Capital = Debt + Equity − Cash = ${formatMoney(vc.investedCapital, c)}\nROIC = ${formatPercent(vc.roic, 2)} vs WACC ${formatPercent(wacc, 2)} → EVA = ${formatMoney(vc.eva, c)}`,
        computedValue: metricId === 'roic' ? formatPercent(vc.roic, 2) : formatMoney(vc.eva, c),
        whyAndBenchmarks: isFr
          ? 'Le spread ROIC − WACC est le véritable moteur de la création de valeur intrinsèque. Croître lorsque ROIC < WACC détruit de la valeur économique (EVA < 0).'
          : 'The ROIC − WACC spread is the core driver of compounding intrinsic value. Growth only creates economic wealth when ROIC exceeds WACC (positive EVA).',
        companyInterpretation:
          vc.status === 'creator'
            ? isFr
              ? `${company.name} est créateur de valeur : son ROIC (${formatPercent(vc.roic, 2)}) surpasse son WACC (${formatPercent(wacc, 2)}) de ${formatPercent(vc.valueSpread, 2, true)}, générant ${formatMoney(vc.eva, c)} d’EVA.`
              : `${company.name} is an economic value creator: ROIC (${formatPercent(vc.roic, 2)}) exceeds WACC (${formatPercent(wacc, 2)}) by ${formatPercent(vc.valueSpread, 2, true)}, producing ${formatMoney(vc.eva, c)} of EVA.`
            : isFr
              ? `${company.name} détruit actuellement de la valeur économique : son ROIC (${formatPercent(vc.roic, 2)}) reste inférieur au WACC (${formatPercent(wacc, 2)}), entraînant une EVA de ${formatMoney(vc.eva, c)}.`
              : `${company.name} currently destroys economic value: ROIC (${formatPercent(vc.roic, 2)}) trails WACC (${formatPercent(wacc, 2)}), resulting in ${formatMoney(vc.eva, c)} of EVA.`,
      };
    }

    case 'ccc': {
      const m = analysis.marginsAndWorkingCapital;
      return {
        title: isFr ? 'Cycle de Conversion de Trésorerie (CCC)' : 'Cash Conversion Cycle (CCC)',
        formula: 'CCC = DSO + DIO − DPO',
        substitution: `${formatDays(m.dso, 'd')} + ${formatDays(m.dio, 'd')} − ${formatDays(m.dpo, 'd')} = ${formatDays(m.ccc, 'd')}`,
        computedValue: formatDays(m.ccc, isFr ? 'jours' : 'days'),
        whyAndBenchmarks: isFr
          ? 'Mesure le nombre de jours pendant lesquels la trésorerie reste immobilisée dans le cycle d’exploitation. Plus le CCC est court (voire négatif), plus le modèle s’autofinance.'
          : 'Measures how many days cash stays tied up in working capital. Shorter or negative cycles free liquidity; stretched cycles (>90 days) strain operating cash flow.',
        companyInterpretation: isFr
          ? `Le cycle de ${formatDays(m.ccc, 'jours')} reflète ${formatDays(m.dso, 'j')} de crédit client et ${formatDays(m.dio, 'j')} de rotation des stocks, compensés par ${formatDays(m.dpo, 'j')} de délai fournisseurs.`
          : `A ${formatDays(m.ccc, 'day')} cash cycle reflects ${formatDays(m.dso, 'd')} in receivables and ${formatDays(m.dio, 'd')} in inventory, partially financed by ${formatDays(m.dpo, 'd')} of payables.`,
      };
    }

    case 'altmanZ': {
      const z = analysis.altman;
      const formula =
        z.model === 'manufacturing'
          ? 'Z = 1.2X₁ + 1.4X₂ + 3.3X₃ + 0.6X₄ + 1.0X₅'
          : 'Z″ = 6.56X₁ + 3.26X₂ + 6.72X₃ + 1.05X₄';
      return {
        title: `Altman Z-Score (${z.model === 'manufacturing' ? 'Z' : 'Z″'})`,
        formula,
        substitution: `X₁=${formatNumber(z.x1, 3)}, X₂=${formatNumber(z.x2, 3)}, X₃=${formatNumber(z.x3, 3)}, X₄=${formatNumber(z.x4, 3)}${z.x5 !== null ? `, X₅=${formatNumber(z.x5, 3)}` : ''} → Score = ${formatNumber(z.score, 2)}`,
        computedValue: formatNumber(z.score, 2),
        whyAndBenchmarks: isFr
          ? `Synthétise liquidité, rentabilité accumulée, rendement opérationnel et solvabilité. Seuils : Zone Sûre > ${z.safeThreshold.toFixed(2)}, Zone Grise ${z.distressThreshold.toFixed(2)}–${z.safeThreshold.toFixed(2)}, Détresse < ${z.distressThreshold.toFixed(2)}.`
          : `Combines liquidity, cumulative profitability, operating return, and solvency into a composite bankruptcy indicator. Safe > ${z.safeThreshold.toFixed(2)}, Grey ${z.distressThreshold.toFixed(2)}–${z.safeThreshold.toFixed(2)}, Distress < ${z.distressThreshold.toFixed(2)}.`,
        companyInterpretation: isFr
          ? `Avec un score de ${formatNumber(z.score, 2)}, ${company.name} se situe en zone « ${z.zone} » selon le modèle ${z.model === 'manufacturing' ? 'industriel (Z)' : 'non-industriel (Z″)'}.`
          : `At ${formatNumber(z.score, 2)}, ${company.name} sits in the ${z.zone.toUpperCase()} zone under the ${z.model === 'manufacturing' ? 'Manufacturing (Z)' : 'Non-Manufacturing (Z″)'} specification.`,
      };
    }

    case 'piotroskiF': {
      const f = analysis.piotroski;
      return {
        title: 'Piotroski F-Score (0–9)',
        formula: 'F = Profitability (4) + Leverage/Liquidity (3) + Efficiency (2)',
        substitution: `${f.score ?? 'N/A'} passed out of ${f.availableSignals} available YoY accounting signals`,
        computedValue: f.score !== null ? `${f.score} / 9` : 'N/A',
        whyAndBenchmarks: isFr
          ? 'Conçu par Joseph Piotroski pour isoler les entreprises de haute qualité comptable (7–9 = solide, 4–6 = neutre, 0–3 = fragile) en vérifiant la conversion cash et la dynamique bilancielle.'
          : 'Developed by Joseph Piotroski to separate fundamentally strengthening firms (7–9 strong, 4–6 moderate, 0–3 weak) via cash-flow quality, deleveraging, and margin momentum.',
        companyInterpretation: isFr
          ? `${company.name} valide ${f.score ?? 'N/A'} signaux sur 9, signalant une qualité fondamentale ${f.rating === 'strong' ? 'élevée' : f.rating === 'weak' ? 'fragile' : 'intermédiaire'}.`
          : `${company.name} passes ${f.score ?? 'N/A'} of 9 Piotroski signals, indicating ${f.rating} accounting quality and operational momentum.`,
      };
    }

    case 'netDebtEbitda': {
      const sol = analysis.solvency;
      return {
        title: isFr ? 'Dette Nette / EBITDA' : 'Net Debt / EBITDA',
        formula: 'Net Debt / EBITDA = (Short-Term Debt + Long-Term Debt − Cash) / EBITDA',
        substitution: `${formatMoney(sol.netDebt, c)} / ${formatMoney(s.ebitda, c)} = ${formatMultiple(sol.netDebtToEbitda, 2)}`,
        computedValue: formatMultiple(sol.netDebtToEbitda, 2),
        whyAndBenchmarks: isFr
          ? 'Indicateur clé des covenants bancaires indiquant le nombre d’années d’EBITDA nécessaires pour rembourser la dette nette. Investment Grade généralement < 2,5x–3,0x ; alerte > 4,0x.'
          : 'Core credit covenant measuring years of EBITDA needed to retire net debt. Investment-grade borrowers generally stay below 2.5x–3.0x; >4.0x indicates elevated refinancing risk.',
        companyInterpretation: isFr
          ? `Le levier net ressort à ${formatMultiple(sol.netDebtToEbitda, 2)} pour une dette nette de ${formatMoney(sol.netDebt, c)}.`
          : `Net leverage stands at ${formatMultiple(sol.netDebtToEbitda, 2)} on ${formatMoney(sol.netDebt, c)} of net debt.`,
      };
    }

    case 'interestCoverage': {
      const sol = analysis.solvency;
      return {
        title: isFr ? 'Couverture des Intérêts' : 'Interest Coverage Ratio',
        formula: 'Interest Coverage = EBIT / Interest Expense',
        substitution: `${formatMoney(s.ebit, c)} / ${formatMoney(s.interestExpense, c)} = ${formatMultiple(sol.interestCoverage, 2)}`,
        computedValue: formatMultiple(sol.interestCoverage, 2),
        whyAndBenchmarks: isFr
          ? 'Évalue la capacité du résultat opérationnel à honorer la charge d’intérêt. Confortable > 5,0x ; tendu < 2,5x ; zone de stress < 1,5x.'
          : 'Gauges operating cushion available to service debt interest. Comfortable >5.0x; tight <2.5x; distressed <1.5x.',
        companyInterpretation: isFr
          ? `L’EBIT couvre ${formatMultiple(sol.interestCoverage, 2)} la charge d’intérêts annuelle.`
          : `Operating income covers annual interest charges ${formatMultiple(sol.interestCoverage, 2)}.`,
      };
    }

    case 'currentRatio': {
      const sol = analysis.solvency;
      return {
        title: isFr ? 'Ratio de Liquidité Générale' : 'Current Ratio',
        formula: 'Current Ratio = Total Current Assets / Total Current Liabilities',
        substitution: `${formatMoney(s.totalCurrentAssets, c)} / ${formatMoney(s.totalCurrentLiabilities, c)} = ${formatMultiple(sol.currentRatio, 2)} (Quick: ${formatMultiple(sol.quickRatio, 2)})`,
        computedValue: formatMultiple(sol.currentRatio, 2),
        whyAndBenchmarks: isFr
          ? 'Mesure la couverture des engagements à moins d’un an. Un ratio compris entre 1,2x et 2,5x (avec liquidité réduite > 1,0x) offre une marge de manœuvre saine.'
          : 'Measures short-term liquidity coverage against obligations due within 12 months. 1.2x–2.5x (with Quick Ratio >1.0x) typically signals healthy near-term liquidity.',
        companyInterpretation: isFr
          ? `La liquidité générale s’établit à ${formatMultiple(sol.currentRatio, 2)} et la liquidité réduite hors stocks à ${formatMultiple(sol.quickRatio, 2)}.`
          : `Current liquidity is ${formatMultiple(sol.currentRatio, 2)} with an acid-test Quick Ratio of ${formatMultiple(sol.quickRatio, 2)}.`,
      };
    }

    case 'monteCarlo': {
      return {
        title: isFr ? 'Simulation Monte Carlo (1 000 tirages)' : 'Monte Carlo Valuation Simulation (1,000 Runs)',
        formula: 'X ~ N(μ, σ²) via Box-Muller: Z = √(−2 ln U₁)·cos(2π U₂)',
        substitution: `1,000 joint draws perturbing Growth (±${formatPercent(company.monteCarloConfig.revenueGrowthStdDev, 1)}), EBITDA Margin (±${formatPercent(company.monteCarloConfig.ebitdaMarginStdDev, 1)}), WACC (±${formatPercent(company.monteCarloConfig.waccStdDev, 2)})\nMedian = ${formatSharePrice(monteCarlo.median, c)} | P10–P90 = ${formatSharePrice(monteCarlo.p10, c)}–${formatSharePrice(monteCarlo.p90, c)}`,
        computedValue: formatPercent(monteCarlo.probPositiveUpside, 1),
        whyAndBenchmarks: isFr
          ? 'Remplace une estimation ponctuelle fragile par une distribution probabiliste de valeur intrinsèque, révélant l’asymétrie risque/rendement (P10 baissier vs P90 haussier).'
          : 'Replaces brittle single-point DCF estimates with a probability distribution of intrinsic value, quantifying downside tail risk (P10) versus upside potential (P90).',
        companyInterpretation: isFr
          ? `${formatPercent(monteCarlo.probPositiveUpside, 1)} des 1 000 scénarios simulés valorisent ${company.name} au-dessus de son cours actuel de ${formatSharePrice(s.sharePrice, c)}.`
          : `${formatPercent(monteCarlo.probPositiveUpside, 1)} of the 1,000 simulated paths value ${company.name} above its current share price of ${formatSharePrice(s.sharePrice, c)}.`,
      };
    }
  }
}

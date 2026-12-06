import type {
  CompanyProfile,
  FullAnalysisOutput,
  Language,
  MonteCarloOutput,
  ScenarioKey,
  ValuationAssumptions,
} from '../types/finance';
import { formatDays, formatMoney, formatMultiple, formatNumber, formatPercent, formatSharePrice } from './format';

function triggerDownload(content: string, fileName: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportMarkdownReport(params: {
  company: CompanyProfile;
  assumptions: ValuationAssumptions;
  scenario: ScenarioKey;
  analysis: FullAnalysisOutput;
  monteCarlo: MonteCarloOutput;
  executiveMemo: string;
  language: Language;
}) {
  const { company, assumptions, scenario, analysis, monteCarlo, executiveMemo, language } = params;
  const c = company.currency;
  const dateStr = new Date().toISOString().slice(0, 10);
  const isFr = language === 'fr';

  const lines = [
    `# FinSight — ${isFr ? 'Rapport d’analyse institutionnelle' : 'Institutional Equity & Credit Report'}`,
    '',
    `**${isFr ? 'Entreprise' : 'Company'}:** ${company.name} (${company.ticker})  `,
    `**${isFr ? 'Secteur' : 'Sector'}:** ${company.sector}  `,
    `**${isFr ? 'Exercice' : 'Period'}:** ${company.fiscalYear} | **${isFr ? 'Scénario' : 'Scenario'}:** ${scenario.toUpperCase()} | **${isFr ? 'Date' : 'Date'}:** ${dateStr}  `,
    `**${isFr ? 'Origine des données' : 'Data provenance'}:** ${
      company.isDemo
        ? isFr
          ? 'Données démo (chiffres illustratifs, non issus de cotations en direct)'
          : 'Demo Data (illustrative figures, not live market quotes)'
        : isFr
          ? 'États financiers extraits / édités en session'
          : 'In-session extracted / edited financial statements'
    }`,
    '',
    `## 1. ${isFr ? 'Synthèse de valorisation (DCF & Multiples)' : 'Valuation Summary (DCF & Multiples)'}`,
    '',
    `| ${isFr ? 'Indicateur' : 'Metric'} | ${isFr ? 'Valeur' : 'Value'} |`,
    '| --- | ---: |',
    `| ${isFr ? 'Cours actuel' : 'Current Share Price'} | ${formatSharePrice(company.statements.sharePrice, c)} |`,
    `| ${isFr ? 'Cours implicite DCF' : 'Implied DCF Share Price'} | ${formatSharePrice(analysis.dcf.impliedSharePrice, c)} |`,
    `| ${isFr ? 'Potentiel implicite' : 'Implied Upside / Downside'} | ${formatPercent(analysis.dcf.upsideDownside, 1, true)} |`,
    `| WACC | ${formatPercent(analysis.costOfCapital.wacc, 2)} |`,
    `| ${isFr ? 'Coût des fonds propres (Ke)' : 'Cost of Equity (Ke)'} | ${formatPercent(analysis.costOfCapital.costOfEquity, 2)} |`,
    `| ${isFr ? 'Coût de la dette après impôt (Kd)' : 'After-Tax Cost of Debt (Kd)'} | ${formatPercent(analysis.costOfCapital.afterTaxCostOfDebt, 2)} |`,
    `| ${isFr ? 'Valeur d’entreprise implicite' : 'Implied Enterprise Value'} | ${formatMoney(analysis.dcf.enterpriseValue, c)} |`,
    `| ${isFr ? 'Méthode valeur terminale' : 'Terminal Value Method'} | ${assumptions.terminalMethod === 'gordon' ? `Gordon Growth (${formatPercent(assumptions.terminalGrowthRate, 1)})` : `Exit Multiple (${formatMultiple(assumptions.exitEbitdaMultiple, 1)})`} |`,
    `| EV / EBITDA | ${formatMultiple(analysis.multiples.evToEbitda, 1)} |`,
    `| EV / Sales | ${formatMultiple(analysis.multiples.evToSales, 2)} |`,
    `| P/E | ${formatMultiple(analysis.multiples.peRatio, 1)} |`,
    `| FCF Yield | ${formatPercent(analysis.multiples.fcfYield, 2)} |`,
    '',
    `## 2. ${isFr ? 'Création de valeur & DuPont' : 'Value Creation & DuPont Decomposition'}`,
    '',
    `| ${isFr ? 'Indicateur' : 'Metric'} | ${isFr ? 'Valeur' : 'Value'} |`,
    '| --- | ---: |',
    `| ROE | ${formatPercent(analysis.dupont.roe, 2)} |`,
    `| ROA | ${formatPercent(analysis.dupont.roa, 2)} |`,
    `| ${isFr ? 'Marge nette' : 'Net Profit Margin'} | ${formatPercent(analysis.dupont.netMargin, 2)} |`,
    `| ${isFr ? 'Rotation des actifs' : 'Asset Turnover'} | ${formatMultiple(analysis.dupont.assetTurnover, 2)} |`,
    `| ${isFr ? 'Levier financier (Actif / FP)' : 'Financial Leverage (Assets / Equity)'} | ${formatMultiple(analysis.dupont.financialLeverage, 2)} |`,
    `| ROIC | ${formatPercent(analysis.valueCreation.roic, 2)} |`,
    `| ${isFr ? 'Spread (ROIC − WACC)' : 'Value Spread (ROIC − WACC)'} | ${formatPercent(analysis.valueCreation.valueSpread, 2, true)} |`,
    `| EVA | ${formatMoney(analysis.valueCreation.eva, c)} (${analysis.valueCreation.status}) |`,
    `| ${isFr ? 'Cycle de conversion (CCC)' : 'Cash Conversion Cycle (CCC)'} | ${formatDays(analysis.marginsAndWorkingCapital.ccc, isFr ? 'jours' : 'days')} |`,
    '',
    `## 3. ${isFr ? 'Risque crédit & qualité des résultats' : 'Credit Risk & Quality of Earnings'}`,
    '',
    `| ${isFr ? 'Indicateur' : 'Metric'} | ${isFr ? 'Valeur' : 'Value'} |`,
    '| --- | ---: |',
    `| Altman Z-Score (${analysis.altman.model === 'manufacturing' ? 'Z' : "Z''"}) | ${formatNumber(analysis.altman.score, 2)} (${analysis.altman.zone}) |`,
    `| Piotroski F-Score | ${analysis.piotroski.score !== null ? `${analysis.piotroski.score} / 9` : 'N/A'} |`,
    `| Net Debt / EBITDA | ${formatMultiple(analysis.solvency.netDebtToEbitda, 2)} |`,
    `| Interest Coverage | ${formatMultiple(analysis.solvency.interestCoverage, 2)} |`,
    `| Current Ratio | ${formatMultiple(analysis.solvency.currentRatio, 2)} |`,
    `| Quick Ratio | ${formatMultiple(analysis.solvency.quickRatio, 2)} |`,
    '',
    `## 4. ${isFr ? 'Simulation Monte Carlo (1 000 tirages)' : 'Monte Carlo Simulation (1,000 Iterations)'}`,
    '',
    `- **${isFr ? 'Cours moyen' : 'Mean Implied Price'}:** ${formatSharePrice(monteCarlo.mean, c)}`,
    `- **${isFr ? 'Médiane (P50)' : 'Median (P50)'}:** ${formatSharePrice(monteCarlo.median, c)}`,
    `- **${isFr ? 'Intervalle P10 – P90' : 'P10 – P90 Range'}:** ${formatSharePrice(monteCarlo.p10, c)} – ${formatSharePrice(monteCarlo.p90, c)}`,
    `- **${isFr ? 'Probabilité de potentiel haussier' : 'Probability of Positive Upside'}:** ${formatPercent(monteCarlo.probPositiveUpside, 1)}`,
    '',
  ];

  if (executiveMemo.trim()) {
    lines.push(
      `## 5. ${isFr ? 'Note d’analyste (ancrée dans le modèle)' : 'Grounded Executive Analyst Memo'}`,
      '',
      executiveMemo.trim(),
      ''
    );
  }

  lines.push(
    '---',
    isFr
      ? '_Généré par FinSight. Aucune clé API ni fichier brut importé n’est inclus dans cet export._'
      : '_Generated by FinSight. Zero API keys or raw uploaded files are included in this export._'
  );

  const safeSlug = company.ticker.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
  triggerDownload(lines.join('\n'), `finsight_${safeSlug}_${dateStr}.md`, 'text/markdown;charset=utf-8');
}

export function exportJsonSnapshot(params: {
  company: CompanyProfile;
  assumptions: ValuationAssumptions;
  scenario: ScenarioKey;
  analysis: FullAnalysisOutput;
  monteCarlo: MonteCarloOutput;
}) {
  const { company, assumptions, scenario, analysis, monteCarlo } = params;
  const dateStr = new Date().toISOString().slice(0, 10);

  // Strictly exclude any API keys, credentials, or raw uploaded file payloads
  const auditPayload = {
    schemaVersion: '1.0',
    exportedAt: new Date().toISOString(),
    company: {
      id: company.id,
      name: company.name,
      ticker: company.ticker,
      sector: company.sector,
      currency: company.currency,
      fiscalYear: company.fiscalYear,
      isDemo: company.isDemo,
    },
    scenario,
    statements: company.statements,
    provenance: company.provenance,
    assumptions,
    capitalProject: company.capitalProject,
    computed: {
      capitalBudgeting: analysis.capitalBudgeting,
      costOfCapital: analysis.costOfCapital,
      dcf: analysis.dcf,
      multiples: analysis.multiples,
      dupont: analysis.dupont,
      valueCreation: analysis.valueCreation,
      marginsAndWorkingCapital: analysis.marginsAndWorkingCapital,
      altman: analysis.altman,
      piotroski: analysis.piotroski,
      solvency: analysis.solvency,
      monteCarloSummary: {
        iterations: monteCarlo.iterations,
        validRuns: monteCarlo.validRuns,
        mean: monteCarlo.mean,
        median: monteCarlo.median,
        p10: monteCarlo.p10,
        p90: monteCarlo.p90,
        probPositiveUpside: monteCarlo.probPositiveUpside,
      },
    },
  };

  const safeSlug = company.ticker.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
  triggerDownload(
    JSON.stringify(auditPayload, null, 2),
    `finsight_audit_${safeSlug}_${dateStr}.json`,
    'application/json;charset=utf-8'
  );
}

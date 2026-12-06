import type { Language, StatementFieldKey, WorkspaceTab } from '../types/finance';

export interface TranslationDictionary {
  appName: string;
  tabs: Record<WorkspaceTab, string>;
  modes: {
    analyst: string;
    mba: string;
    mbaHint: string;
  };
  actions: {
    exportReport: string;
    exportMarkdown: string;
    exportJson: string;
    extractFinancials: string;
    generateMemo: string;
    regenerateMemo: string;
    runSimulations: string;
    deepenWithGemini: string;
    resetAssumptions: string;
    close: string;
  };
  aiKey: {
    buttonLabel: string;
    statusOffline: string;
    statusActive: string;
    title: string;
    privacyNote: string;
    placeholder: string;
    apply: string;
    clear: string;
    envActiveNote: string;
    sessionActiveNote: string;
  };
  companyBar: {
    demoDataTag: string;
    illustrativeNotice: string;
    uploadedDataTag: string;
    currency: string;
    fiscalPeriod: string;
  };
  overview: {
    executiveSummaryTitle: string;
    uploadTitle: string;
    uploadSubtitle: string;
    uploadHint: string;
    uploadProcessing: string;
    uploadSuccess: string;
    ledgerTitle: string;
    ledgerSubtitle: string;
    ledgerTabs: {
      income: string;
      balance: string;
      cashflow: string;
      market: string;
      prior: string;
    };
    colLineItem: string;
    colValue: string;
    colOrigin: string;
    memoTitle: string;
    memoSubtitle: string;
    memoEmpty: string;
    memoOfflineNote: string;
  };
  valuation: {
    capBudTitle: string;
    capBudSubtitle: string;
    projectDiscountRate: string;
    year: string;
    cashFlow: string;
    discountedCf: string;
    cumulativeDcf: string;
    npv: string;
    irr: string;
    crp: string;
    pi: string;
    waccTitle: string;
    waccSubtitle: string;
    costOfEquity: string;
    afterTaxKd: string;
    wacc: string;
    equityWeight: string;
    debtWeight: string;
    riskFreeRate: string;
    beta: string;
    erp: string;
    preTaxKd: string;
    taxRate: string;
    dcfTitle: string;
    dcfSubtitle: string;
    gordonMethod: string;
    exitMultipleMethod: string;
    revGrowth: string;
    ebitdaMargin: string;
    terminalGrowth: string;
    exitMultiple: string;
    sumPvFcff: string;
    pvTerminal: string;
    tvShare: string;
    enterpriseValue: string;
    netDebtBridge: string;
    impliedEquity: string;
    impliedPrice: string;
    currentPrice: string;
    upsideDownside: string;
    multiplesTitle: string;
    evEbitda: string;
    evSales: string;
    peRatio: string;
    fcfYield: string;
  };
  efficiency: {
    dupontTitle: string;
    dupontSubtitle: string;
    threeFactor: string;
    fiveFactor: string;
    roe: string;
    roa: string;
    netMargin: string;
    assetTurnover: string;
    financialLeverage: string;
    taxBurden: string;
    interestBurden: string;
    operatingMargin: string;
    operatingContribution: string;
    leverageContribution: string;
    leverageWarning: string;
    operationalQualityNote: string;
    evaTitle: string;
    evaSubtitle: string;
    investedCapital: string;
    nopat: string;
    roic: string;
    valueSpread: string;
    eva: string;
    valueCreator: string;
    valueDestroyer: string;
    valueNeutral: string;
    marginsTitle: string;
    grossMargin: string;
    ebitdaMargin: string;
    ebitMargin: string;
    fcfMargin: string;
    cccTitle: string;
    cccSubtitle: string;
    dso: string;
    dio: string;
    dpo: string;
    ccc: string;
    days: string;
  };
  credit: {
    altmanTitle: string;
    altmanSubtitle: string;
    manufacturingModel: string;
    nonManufacturingModel: string;
    safeZone: string;
    greyZone: string;
    distressZone: string;
    piotroskiTitle: string;
    piotroskiSubtitle: string;
    categoryProfitability: string;
    categoryLeverage: string;
    categoryEfficiency: string;
    pass: string;
    fail: string;
    unavailable: string;
    solvencyTitle: string;
    netDebtEbitda: string;
    interestCoverage: string;
    currentRatio: string;
    quickRatio: string;
    piotroskiLabels: Record<string, string>;
  };
  stress: {
    scenarioTitle: string;
    scenarioSubtitle: string;
    bull: string;
    base: string;
    bear: string;
    heatmapTitle: string;
    heatmapSubtitle: string;
    waccRows: string;
    growthCols: string;
    monteCarloTitle: string;
    monteCarloSubtitle: string;
    growthStdDev: string;
    marginStdDev: string;
    waccStdDev: string;
    meanPrice: string;
    medianPrice: string;
    p10p90Range: string;
    probUpside: string;
    aboveCurrent: string;
    belowCurrent: string;
    currentSharePriceLine: string;
  };
  drawer: {
    title: string;
    formulaSection: string;
    substitutionSection: string;
    benchmarkSection: string;
    interpretationSection: string;
    geminiSection: string;
    geminiLoading: string;
    geminiUnavailable: string;
  };
  footer: {
    privacyNotice: string;
    engineNote: string;
  };
  fields: Record<StatementFieldKey, string>;
  provenanceLabels: {
    Demo: string;
    Extracted: string;
    Edited: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    appName: 'FinSight',
    tabs: {
      overview: 'Overview',
      valuation: 'Valuation',
      efficiency: 'Value & Efficiency',
      credit: 'Credit Risk',
      stress: 'Stress-Test',
    },
    modes: {
      analyst: 'Analyst mode',
      mba: 'MBA learning mode',
      mbaHint: 'Click any info icon beside a metric to inspect the step-by-step formula, benchmarks, and contextual interpretation.',
    },
    actions: {
      exportReport: 'Export report',
      exportMarkdown: 'Export Markdown report',
      exportJson: 'Export JSON audit snapshot',
      extractFinancials: 'Extract financials',
      generateMemo: 'Draft executive memo',
      regenerateMemo: 'Refresh executive memo',
      runSimulations: 'Run 1,000 simulations',
      deepenWithGemini: 'Deepen with Gemini',
      resetAssumptions: 'Reset assumptions',
      close: 'Close',
    },
    aiKey: {
      buttonLabel: 'AI Key',
      statusOffline: 'Offline',
      statusActive: 'Active',
      title: 'Optional Session-Only Gemini Key',
      privacyNote:
        'All financial models, charts, and exports run 100% offline. Any key entered here stays strictly in volatile tab memory and is wiped on reload.',
      placeholder: 'Paste Gemini API key (memory-only)...',
      apply: 'Apply',
      clear: 'Clear',
      envActiveNote: 'Active via build environment variable (VITE_GEMINI_API_KEY).',
      sessionActiveNote: 'Active in volatile session memory only.',
    },
    companyBar: {
      demoDataTag: 'Demo data',
      illustrativeNotice: 'Illustrative figures, not live market quotes',
      uploadedDataTag: 'Extracted statement',
      currency: 'Currency',
      fiscalPeriod: 'Period',
    },
    overview: {
      executiveSummaryTitle: 'Institutional snapshot',
      uploadTitle: 'Financial statement extraction',
      uploadSubtitle: 'Upload an annual report PDF, statement screenshot (PNG/JPG), or CSV export (max 10 MB). Missing line items remain null and are never estimated.',
      uploadHint: 'Drop a PDF, PNG, JPG, or CSV statement here, or browse local files',
      uploadProcessing: 'Extracting typed financial schema via Gemini...',
      uploadSuccess: 'Extraction complete. Review cells tagged Extracted and edit any missing null fields below.',
      ledgerTitle: 'Editable financial ledger',
      ledgerSubtitle: 'Every cell displays its data provenance and recalculates DCF, DuPont, ROIC, Altman Z, Piotroski F, and Monte Carlo immediately.',
      ledgerTabs: {
        income: 'Income statement',
        balance: 'Balance sheet',
        cashflow: 'Cash flow',
        market: 'Market & capital',
        prior: 'Prior FY (Piotroski)',
      },
      colLineItem: 'Line item',
      colValue: 'Amount',
      colOrigin: 'Provenance',
      memoTitle: 'Grounded executive analyst memo',
      memoSubtitle: 'Synthesized exclusively from the deterministically computed outputs of this workbook.',
      memoEmpty: 'Generate an institutional investment memo grounded strictly in the live valuation, efficiency, credit, and Monte Carlo figures.',
      memoOfflineNote:
        'All financial engines operate 100% offline. Open AI Key in the top bar for a session-only Gemini key (or set VITE_GEMINI_API_KEY locally) to enable memo drafting and statement extraction.',
    },
    valuation: {
      capBudTitle: 'Capital budgeting analyzer',
      capBudSubtitle: 'Project-level capital allocation metrics with editable cash flows and hurdle rate.',
      projectDiscountRate: 'Hurdle rate',
      year: 'Year',
      cashFlow: 'Cash flow',
      discountedCf: 'Discounted CF',
      cumulativeDcf: 'Cumulative PV',
      npv: 'Net Present Value (NPV)',
      irr: 'Internal Rate of Return (IRR)',
      crp: 'Discounted Payback (CRP)',
      pi: 'Profitability Index (PI)',
      waccTitle: 'Cost of capital (CAPM & WACC)',
      waccSubtitle: 'Interactive capital structure and systematic risk inputs feeding DCF and EVA.',
      costOfEquity: 'Cost of equity (Ke)',
      afterTaxKd: 'After-tax cost of debt (Kd)',
      wacc: 'Weighted average cost of capital (WACC)',
      equityWeight: 'Equity weight (E/V)',
      debtWeight: 'Debt weight (D/V)',
      riskFreeRate: 'Risk-free rate (Rf)',
      beta: 'Equity beta',
      erp: 'Equity risk premium (ERP)',
      preTaxKd: 'Pre-tax cost of debt',
      taxRate: 'Effective tax rate',
      dcfTitle: '5-year FCFF DCF model',
      dcfSubtitle: 'Explicit unlevered cash flow forecast with Gordon Growth or Exit EV/EBITDA terminal value.',
      gordonMethod: 'Gordon growth',
      exitMultipleMethod: 'Exit EV/EBITDA',
      revGrowth: 'Revenue growth (Yr 1–5)',
      ebitdaMargin: 'Target EBITDA margin',
      terminalGrowth: 'Terminal growth rate (g)',
      exitMultiple: 'Exit EV/EBITDA multiple',
      sumPvFcff: 'PV of explicit FCFF (Yr 1–5)',
      pvTerminal: 'PV of terminal value',
      tvShare: 'Terminal value share of EV',
      enterpriseValue: 'Implied enterprise value',
      netDebtBridge: 'Less: Net debt & minorities',
      impliedEquity: 'Implied equity value',
      impliedPrice: 'Implied share price',
      currentPrice: 'Current share price',
      upsideDownside: 'Implied upside / downside',
      multiplesTitle: 'Current market multiples',
      evEbitda: 'EV / EBITDA',
      evSales: 'EV / Sales',
      peRatio: 'Price / Earnings (P/E)',
      fcfYield: 'FCF yield',
    },
    efficiency: {
      dupontTitle: 'DuPont ROE decomposition',
      dupontSubtitle: 'Separates operational profitability and capital turnover from financial leverage.',
      threeFactor: '3-factor DuPont',
      fiveFactor: '5-factor DuPont',
      roe: 'Return on equity (ROE)',
      roa: 'Return on assets (ROA)',
      netMargin: 'Net profit margin',
      assetTurnover: 'Asset turnover',
      financialLeverage: 'Equity multiplier',
      taxBurden: 'Tax burden (NI / EBT)',
      interestBurden: 'Interest burden (EBT / EBIT)',
      operatingMargin: 'Operating margin (EBIT / Sales)',
      operatingContribution: 'Operating ROA base',
      leverageContribution: 'Leverage amplification',
      leverageWarning: 'Leverage-driven ROE detected: over half of headline ROE stems from balance sheet leverage rather than unlevered asset returns.',
      operationalQualityNote: 'Operationally anchored ROE: returns are primarily supported by margin strength and capital velocity rather than excessive leverage.',
      evaTitle: 'ROIC vs. WACC & Economic Value Added (EVA)',
      evaSubtitle: 'Measures whether invested capital earns above its opportunity cost.',
      investedCapital: 'Invested capital',
      nopat: 'NOPAT',
      roic: 'ROIC',
      valueSpread: 'Value spread (ROIC − WACC)',
      eva: 'Economic Value Added (EVA)',
      valueCreator: 'Value creator',
      valueDestroyer: 'Value destroyer',
      valueNeutral: 'Value neutral',
      marginsTitle: 'Profitability margin waterfall',
      grossMargin: 'Gross margin',
      ebitdaMargin: 'EBITDA margin',
      ebitMargin: 'EBIT margin',
      fcfMargin: 'FCF margin',
      cccTitle: 'Cash Conversion Cycle (CCC)',
      cccSubtitle: 'Net working capital days required to convert inventory and receivables into cash.',
      dso: 'DSO (Receivables)',
      dio: 'DIO (Inventory)',
      dpo: 'DPO (Payables)',
      ccc: 'Cash Conversion Cycle',
      days: 'days',
    },
    credit: {
      altmanTitle: 'Altman Z-Score bankruptcy diagnostic',
      altmanSubtitle: 'Multivariate credit distress test plotted against institutional thresholds.',
      manufacturingModel: 'Manufacturing (Z)',
      nonManufacturingModel: 'Non-manufacturing (Z″)',
      safeZone: 'Safe zone',
      greyZone: 'Grey zone',
      distressZone: 'Distress zone',
      piotroskiTitle: 'Piotroski F-Score quality of earnings (0–9)',
      piotroskiSubtitle: 'Nine binary fundamental accounting signals comparing current and prior fiscal periods.',
      categoryProfitability: 'Profitability (4)',
      categoryLeverage: 'Leverage & liquidity (3)',
      categoryEfficiency: 'Operating efficiency (2)',
      pass: 'Pass',
      fail: 'Fail',
      unavailable: 'N/A',
      solvencyTitle: 'Solvency & liquidity ratios',
      netDebtEbitda: 'Net debt / EBITDA',
      interestCoverage: 'Interest coverage (EBIT / Interest)',
      currentRatio: 'Current ratio',
      quickRatio: 'Quick ratio (Acid test)',
      piotroskiLabels: {
        roaPositive: 'Positive Return on Assets (ROA > 0)',
        cfoPositive: 'Positive Operating Cash Flow (CFO > 0)',
        roaImproving: 'Higher Return on Assets YoY (ΔROA > 0)',
        accrualsQuality: 'Cash flow quality of earnings (CFO > Net Income)',
        leverageDecreasing: 'Lower long-term leverage ratio YoY',
        liquidityImproving: 'Higher Current Ratio YoY',
        noDilution: 'No net share dilution YoY',
        grossMarginImproving: 'Higher Gross Margin YoY',
        assetTurnoverImproving: 'Higher Asset Turnover YoY',
      },
    },
    stress: {
      scenarioTitle: 'Scenario switcher & live stress drivers',
      scenarioSubtitle: 'Switch operating cases or drag WACC and growth controls to watch the heatmap and Monte Carlo distribution update live.',
      bull: 'Bull case',
      base: 'Base case',
      bear: 'Bear case',
      heatmapTitle: '2D Valuation Sensitivity Heatmap (WACC × Terminal Growth)',
      heatmapSubtitle: 'Implied share price and upside/downside percentage across 25 discount-rate and perpetuity combinations.',
      waccRows: 'WACC (rows)',
      growthCols: 'Terminal growth g (columns)',
      monteCarloTitle: 'Monte Carlo Valuation Distribution (1,000 runs)',
      monteCarloSubtitle: 'Box-Muller Gaussian perturbation of revenue growth, EBITDA margin, and WACC computed strictly in-browser.',
      growthStdDev: 'Revenue growth σ',
      marginStdDev: 'EBITDA margin σ',
      waccStdDev: 'WACC σ',
      meanPrice: 'Mean implied price',
      medianPrice: 'Median (P50)',
      p10p90Range: 'P10 – P90 range',
      probUpside: 'Probability of upside',
      aboveCurrent: 'Above current price',
      belowCurrent: 'Below current price',
      currentSharePriceLine: 'Current price',
    },
    drawer: {
      title: 'MBA metric reference',
      formulaSection: 'Institutional formula',
      substitutionSection: 'Active company substitution',
      benchmarkSection: 'Why analysts track it & benchmarks',
      interpretationSection: 'Company-specific diagnostic',
      geminiSection: 'Contextual MBA professor note',
      geminiLoading: 'Drafting contextual explanation via Gemini...',
      geminiUnavailable:
        'Built-in analytical reference is shown above. Open AI Key in the top bar for a session-only Gemini key (or set VITE_GEMINI_API_KEY locally) to request an expanded contextual note.',
    },
    footer: {
      privacyNotice: 'Uploaded financial files are processed strictly in-session and are never stored on a backend server.',
      engineNote: 'Deterministic math engine runs 100% locally in your browser.',
    },
    fields: {
      revenue: 'Revenue',
      cogs: 'Cost of goods sold (COGS)',
      ebitda: 'EBITDA',
      depreciationAmortization: 'Depreciation & amortization',
      ebit: 'Operating income (EBIT)',
      interestExpense: 'Interest expense',
      ebt: 'Earnings before tax (EBT)',
      taxExpense: 'Income tax expense',
      netIncome: 'Net income',
      cashAndEquivalents: 'Cash & equivalents',
      accountsReceivable: 'Accounts receivable',
      inventory: 'Inventory',
      totalCurrentAssets: 'Total current assets',
      totalAssets: 'Total assets',
      accountsPayable: 'Accounts payable',
      shortTermDebt: 'Short-term debt',
      totalCurrentLiabilities: 'Total current liabilities',
      longTermDebt: 'Long-term debt',
      totalLiabilities: 'Total liabilities',
      retainedEarnings: 'Retained earnings',
      shareholdersEquity: "Shareholders' equity",
      minorityInterest: 'Minority interest',
      preferredStock: 'Preferred stock',
      operatingCashFlow: 'Operating cash flow (CFO)',
      capex: 'Capital expenditures (CapEx)',
      sharePrice: 'Current share price',
      dilutedShares: 'Diluted shares (M)',
      priorRevenue: 'Prior FY revenue',
      priorCogs: 'Prior FY COGS',
      priorNetIncome: 'Prior FY net income',
      priorTotalAssets: 'Prior FY total assets',
      priorTotalCurrentAssets: 'Prior FY current assets',
      priorTotalCurrentLiabilities: 'Prior FY current liabilities',
      priorLongTermDebt: 'Prior FY long-term debt',
      priorDilutedShares: 'Prior FY diluted shares (M)',
    },
    provenanceLabels: {
      Demo: 'Demo',
      Extracted: 'Extracted',
      Edited: 'Edited',
    },
  },
  fr: {
    appName: 'FinSight',
    tabs: {
      overview: 'Synthèse',
      valuation: 'Valorisation',
      efficiency: 'Valeur & Efficacité',
      credit: 'Risque Crédit',
      stress: 'Stress-Test',
    },
    modes: {
      analyst: 'Mode analyste',
      mba: 'Mode apprentissage MBA',
      mbaHint: 'Cliquez sur l’icône d’information d’un indicateur pour consulter la formule détaillée, les références de marché et l’interprétation.',
    },
    actions: {
      exportReport: 'Exporter le rapport',
      exportMarkdown: 'Exporter le rapport Markdown',
      exportJson: 'Exporter l’instantané JSON',
      extractFinancials: 'Extraire les états financiers',
      generateMemo: 'Rédiger la note d’analyste',
      regenerateMemo: 'Actualiser la note d’analyste',
      runSimulations: 'Lancer 1 000 simulations',
      deepenWithGemini: 'Approfondir avec Gemini',
      resetAssumptions: 'Réinitialiser les hypothèses',
      close: 'Fermer',
    },
    aiKey: {
      buttonLabel: 'Clé IA',
      statusOffline: 'Hors ligne',
      statusActive: 'Active',
      title: 'Clé Gemini de session (optionnelle)',
      privacyNote:
        'Tous les moteurs financiers, graphiques et exports fonctionnent 100 % hors ligne. Toute clé saisie reste uniquement en mémoire vive de l’onglet et est effacée au rechargement.',
      placeholder: 'Coller une clé API Gemini (mémoire vive)...',
      apply: 'Activer',
      clear: 'Effacer',
      envActiveNote: 'Active via la variable d’environnement locale (VITE_GEMINI_API_KEY).',
      sessionActiveNote: 'Active uniquement en mémoire vive de session.',
    },
    companyBar: {
      demoDataTag: 'Données démo',
      illustrativeNotice: 'Chiffres illustratifs, non issus de cotations en direct',
      uploadedDataTag: 'État financier extrait',
      currency: 'Devise',
      fiscalPeriod: 'Exercice',
    },
    overview: {
      executiveSummaryTitle: 'Synthèse institutionnelle',
      uploadTitle: 'Extraction d’états financiers',
      uploadSubtitle: 'Importez un rapport annuel PDF, une capture PNG/JPG ou un fichier CSV (max 10 Mo). Tout poste absent reste nul sans estimation.',
      uploadHint: 'Déposez un état financier PDF, PNG, JPG ou CSV ici, ou sélectionnez un fichier',
      uploadProcessing: 'Extraction structurée en cours via Gemini...',
      uploadSuccess: 'Extraction terminée. Vérifiez les cellules marquées Extrait et complétez si besoin les postes nuls ci-dessous.',
      ledgerTitle: 'Grand livre financier éditable',
      ledgerSubtitle: 'Chaque cellule affiche sa provenance et recalcule instantanément DCF, DuPont, ROIC, Altman Z, Piotroski F et Monte Carlo.',
      ledgerTabs: {
        income: 'Compte de résultat',
        balance: 'Bilan',
        cashflow: 'Flux de trésorerie',
        market: 'Marché & capital',
        prior: 'Exercice N-1 (Piotroski)',
      },
      colLineItem: 'Poste comptable',
      colValue: 'Montant',
      colOrigin: 'Provenance',
      memoTitle: 'Note d’analyste institutionnelle ancrée',
      memoSubtitle: 'Rédigée exclusivement à partir des résultats déterministes calculés dans ce classeur.',
      memoEmpty: 'Générez une note d’investissement fondée strictement sur les calculs en direct de valorisation, d’efficacité, de crédit et de Monte Carlo.',
      memoOfflineNote:
        'Tous les moteurs financiers fonctionnent 100 % hors ligne. Ouvrez Clé IA dans la barre supérieure pour une clé de session (ou configurez VITE_GEMINI_API_KEY) afin d’activer l’extraction et la rédaction de notes.',
    },
    valuation: {
      capBudTitle: 'Choix d’investissement (Capital Budgeting)',
      capBudSubtitle: 'Indicateurs de rentabilité projet avec flux de trésorerie et taux d’actualisation éditables.',
      projectDiscountRate: 'Taux d’actualisation',
      year: 'Année',
      cashFlow: 'Flux de trésorerie',
      discountedCf: 'Flux actualisé',
      cumulativeDcf: 'Cumul actualisé',
      npv: 'Valeur Actuelle Nette (VAN)',
      irr: 'Taux de Rentabilité Interne (TRI)',
      crp: 'Délai de récupération actualisé (DRC)',
      pi: 'Indice de profitabilité (IP)',
      waccTitle: 'Coût du capital (MEDAF & WACC)',
      waccSubtitle: 'Structure financière et paramètres de risque alimentant le DCF et l’EVA.',
      costOfEquity: 'Coût des fonds propres (Ke)',
      afterTaxKd: 'Coût de la dette après impôt (Kd)',
      wacc: 'Coût moyen pondéré du capital (WACC)',
      equityWeight: 'Poids des fonds propres (E/V)',
      debtWeight: 'Poids de la dette (D/V)',
      riskFreeRate: 'Taux sans risque (Rf)',
      beta: 'Bêta actions',
      erp: 'Prime de risque actions (ERP)',
      preTaxKd: 'Coût de la dette avant impôt',
      taxRate: 'Taux d’imposition effectif',
      dcfTitle: 'Modèle DCF FCFF sur 5 ans',
      dcfSubtitle: 'Projection des flux disponibles pour l’entreprise avec valeur terminale Gordon-Shapiro ou multiple de sortie.',
      gordonMethod: 'Croissance perpétuelle (Gordon)',
      exitMultipleMethod: 'Multiple de sortie EV/EBITDA',
      revGrowth: 'Croissance CA (An 1–5)',
      ebitdaMargin: 'Marge d’EBITDA cible',
      terminalGrowth: 'Taux de croissance perpétuel (g)',
      exitMultiple: 'Multiple de sortie EV/EBITDA',
      sumPvFcff: 'VA des FCFF explicites (An 1–5)',
      pvTerminal: 'VA de la valeur terminale',
      tvShare: 'Part de la valeur terminale dans l’EV',
      enterpriseValue: 'Valeur d’entreprise implicite (EV)',
      netDebtBridge: 'Moins : Dette nette & minoritaires',
      impliedEquity: 'Valeur des fonds propres implicite',
      impliedPrice: 'Cours implicite par action',
      currentPrice: 'Cours actuel par action',
      upsideDownside: 'Potentiel de hausse / baisse',
      multiplesTitle: 'Multiples de marché actuels',
      evEbitda: 'EV / EBITDA',
      evSales: 'EV / Chiffre d’affaires',
      peRatio: 'Cours / Bénéfice (PER)',
      fcfYield: 'Rendement FCF',
    },
    efficiency: {
      dupontTitle: 'Décomposition DuPont du ROE',
      dupontSubtitle: 'Distingue la performance opérationnelle et la rotation des actifs de l’effet de levier financier.',
      threeFactor: 'DuPont 3 facteurs',
      fiveFactor: 'DuPont 5 facteurs',
      roe: 'Rentabilité des fonds propres (ROE)',
      roa: 'Rentabilité économique des actifs (ROA)',
      netMargin: 'Marge nette',
      assetTurnover: 'Rotation des actifs',
      financialLeverage: 'Multiplicateur de fonds propres',
      taxBurden: 'Charge fiscale (RN / EBT)',
      interestBurden: 'Charge financière (EBT / EBIT)',
      operatingMargin: 'Marge opérationnelle (EBIT / CA)',
      operatingContribution: 'Base opérationnelle (ROA)',
      leverageContribution: 'Amplification par le levier',
      leverageWarning: 'ROE tiré par l’endettement : plus de la moitié du ROE affiché provient du levier bilanciel plutôt que du rendement opérationnel des actifs.',
      operationalQualityNote: 'ROE ancré dans l’exploitation : la rentabilité repose principalement sur les marges et la rotation des actifs.',
      evaTitle: 'ROIC vs WACC & Valeur Économique Ajoutée (EVA)',
      evaSubtitle: 'Vérifie si les capitaux investis rapportent davantage que leur coût d’opportunité.',
      investedCapital: 'Capitaux investis',
      nopat: 'NOPAT',
      roic: 'ROIC',
      valueSpread: 'Spread de valeur (ROIC − WACC)',
      eva: 'Valeur Économique Ajoutée (EVA)',
      valueCreator: 'Créateur de valeur',
      valueDestroyer: 'Destructeur de valeur',
      valueNeutral: 'Neutre en valeur',
      marginsTitle: 'Cascade des marges de rentabilité',
      grossMargin: 'Marge brute',
      ebitdaMargin: 'Marge d’EBITDA',
      ebitMargin: 'Marge d’EBIT',
      fcfMargin: 'Marge de FCF',
      cccTitle: 'Cycle de conversion de trésorerie (CCC)',
      cccSubtitle: 'Nombre de jours de BFR nécessaires pour transformer stocks et créances en trésorerie.',
      dso: 'DSO (Clients)',
      dio: 'DIO (Stocks)',
      dpo: 'DPO (Fournisseurs)',
      ccc: 'Cycle de conversion (CCC)',
      days: 'jours',
    },
    credit: {
      altmanTitle: 'Diagnostic de défaillance Altman Z-Score',
      altmanSubtitle: 'Score multidimensionnel de risque crédit positionné face aux seuils institutionnels.',
      manufacturingModel: 'Industriel (Z)',
      nonManufacturingModel: 'Non-industriel (Z″)',
      safeZone: 'Zone sûre',
      greyZone: 'Zone grise',
      distressZone: 'Zone de détresse',
      piotroskiTitle: 'Qualité des résultats Piotroski F-Score (0–9)',
      piotroskiSubtitle: 'Neuf signaux comptables binaires comparant l’exercice courant à l’exercice précédent.',
      categoryProfitability: 'Rentabilité (4)',
      categoryLeverage: 'Levier & liquidité (3)',
      categoryEfficiency: 'Efficacité opérationnelle (2)',
      pass: 'Validé',
      fail: 'Échec',
      unavailable: 'N/D',
      solvencyTitle: 'Ratios de solvabilité et liquidité',
      netDebtEbitda: 'Dette nette / EBITDA',
      interestCoverage: 'Couverture des intérêts (EBIT / Intérêts)',
      currentRatio: 'Ratio de liquidité générale',
      quickRatio: 'Ratio de liquidité réduite',
      piotroskiLabels: {
        roaPositive: 'ROA positif (ROA > 0)',
        cfoPositive: 'Flux d’exploitation positif (CFO > 0)',
        roaImproving: 'Amélioration du ROA sur un an (ΔROA > 0)',
        accrualsQuality: 'Qualité cash des bénéfices (CFO > Résultat net)',
        leverageDecreasing: 'Baisse du levier dette long terme / actifs',
        liquidityImproving: 'Amélioration de la liquidité générale',
        noDilution: 'Absence de dilution du capital',
        grossMarginImproving: 'Hausse de la marge brute sur un an',
        assetTurnoverImproving: 'Hausse de la rotation des actifs sur un an',
      },
    },
    stress: {
      scenarioTitle: 'Sélecteur de scénarios et paramètres de stress',
      scenarioSubtitle: 'Basculez entre scénarios ou ajustez le WACC et la croissance pour actualiser en temps réel la matrice et la distribution Monte Carlo.',
      bull: 'Scénario haussier',
      base: 'Scénario central',
      bear: 'Scénario baissier',
      heatmapTitle: 'Matrice de sensibilité 2D (WACC × Croissance perpétuelle)',
      heatmapSubtitle: 'Cours implicite et potentiel de hausse/baisse sur 25 combinaisons de taux d’actualisation et de croissance terminale.',
      waccRows: 'WACC (lignes)',
      growthCols: 'Croissance terminale g (colonnes)',
      monteCarloTitle: 'Distribution Monte Carlo de valorisation (1 000 tirages)',
      monteCarloSubtitle: 'Perturbation gaussienne Box-Muller de la croissance, marge EBITDA et WACC exécutée localement dans le navigateur.',
      growthStdDev: 'Écart-type croissance CA (σ)',
      marginStdDev: 'Écart-type marge EBITDA (σ)',
      waccStdDev: 'Écart-type WACC (σ)',
      meanPrice: 'Cours moyen implicite',
      medianPrice: 'Médiane (P50)',
      p10p90Range: 'Intervalle P10 – P90',
      probUpside: 'Probabilité de hausse',
      aboveCurrent: 'Au-dessus du cours actuel',
      belowCurrent: 'En dessous du cours actuel',
      currentSharePriceLine: 'Cours actuel',
    },
    drawer: {
      title: 'Référence pédagogique MBA',
      formulaSection: 'Formule institutionnelle',
      substitutionSection: 'Application aux chiffres de l’entreprise',
      benchmarkSection: 'Pourquoi les analystes le suivent & seuils',
      interpretationSection: 'Diagnostic spécifique à l’entreprise',
      geminiSection: 'Note contextuelle du professeur MBA',
      geminiLoading: 'Rédaction de l’analyse contextuelle via Gemini...',
      geminiUnavailable:
        'La référence analytique intégrée est affichée ci-dessus. Ouvrez Clé IA dans la barre supérieure (ou configurez VITE_GEMINI_API_KEY) pour approfondir.',
    },
    footer: {
      privacyNotice: 'Les fichiers financiers importés sont traités uniquement en session et ne sont jamais stockés sur un serveur.',
      engineNote: 'Le moteur mathématique déterministe s’exécute 100 % localement dans votre navigateur.',
    },
    fields: {
      revenue: 'Chiffre d’affaires',
      cogs: 'Coût des ventes (COGS)',
      ebitda: 'EBITDA',
      depreciationAmortization: 'Dotations aux amortissements (D&A)',
      ebit: 'Résultat opérationnel (EBIT)',
      interestExpense: 'Charges d’intérêts',
      ebt: 'Résultat avant impôt (EBT)',
      taxExpense: 'Impôt sur les sociétés',
      netIncome: 'Résultat net',
      cashAndEquivalents: 'Trésorerie et équivalents',
      accountsReceivable: 'Créances clients',
      inventory: 'Stocks',
      totalCurrentAssets: 'Total actif courant',
      totalAssets: 'Total actif',
      accountsPayable: 'Dettes fournisseurs',
      shortTermDebt: 'Dette à court terme',
      totalCurrentLiabilities: 'Total passif courant',
      longTermDebt: 'Dette à long terme',
      totalLiabilities: 'Total passif',
      retainedEarnings: 'Réserves et report à nouveau',
      shareholdersEquity: 'Capitaux propres',
      minorityInterest: 'Intérêts minoritaires',
      preferredStock: 'Actions de préférence',
      operatingCashFlow: 'Flux de trésorerie d’exploitation (CFO)',
      capex: 'Investissements (CapEx)',
      sharePrice: 'Cours actuel de l’action',
      dilutedShares: 'Nombre d’actions diluées (M)',
      priorRevenue: 'Chiffre d’affaires N-1',
      priorCogs: 'Coût des ventes N-1',
      priorNetIncome: 'Résultat net N-1',
      priorTotalAssets: 'Total actif N-1',
      priorTotalCurrentAssets: 'Actif courant N-1',
      priorTotalCurrentLiabilities: 'Passif courant N-1',
      priorLongTermDebt: 'Dette long terme N-1',
      priorDilutedShares: 'Actions diluées N-1 (M)',
    },
    provenanceLabels: {
      Demo: 'Démo',
      Extracted: 'Extrait',
      Edited: 'Édité',
    },
  },
};

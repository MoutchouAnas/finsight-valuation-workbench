# FinSight — Institutional Corporate Valuation & Financial Diagnostics Workbench

[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](tsconfig.json)
[![React 19](https://img.shields.io/badge/React-19-087EA4?style=flat-square&logo=react&logoColor=white)](package.json)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](vite.config.ts)
[![Offline-First](https://img.shields.io/badge/Offline--First-Zero%20API%20Key-1B4D3E?style=flat-square)](#security--privacy-architecture)
[![License: MIT](https://img.shields.io/badge/License-MIT-111C2D?style=flat-square)](LICENSE)

> **Browser-based institutional corporate valuation, DuPont & EVA capital-efficiency diagnostics, Altman Z & Piotroski F credit risk scoring, 5×5 sensitivity heatmaps, and 1,000-run Monte Carlo simulation—built on a 100% deterministic TypeScript financial engine with optional Gemini multimodal statement extraction.**

FinSight enforces a **hard architectural boundary between deterministic math and generative AI**. Every valuation multiple, DCF cash-flow schedule, DuPont identity, credit score, and Box-Muller Monte Carlo distribution executes locally in pure TypeScript with **zero API key required**. When an optional Gemini API key is supplied in volatile session memory, `@google/genai` handles only structured document extraction (`null`-preserving `responseSchema`), grounded executive memo prose, and contextual MBA tutoring.

---

## Architecture Overview

```mermaid
flowchart LR
    U["Analyst / Student Input (Demo Data, Edited Ledger, or PDF/PNG/JPG/CSV)"] --> G{"Upload Gate (MIME Allowlist & 10 MB Cap)"}
    U --> E["Deterministic TypeScript Engine (src/engine/finance.ts)"]
    G -->|"Optional BYOK Session Key"| X["XML Boundary Isolation (<untrusted_financial_document>)"]
    X --> AI["@google/genai Client (Strict Nullable responseSchema)"]
    AI -->|"Extracted Figures + null Gaps"| E
    E -->|"DCF, WACC, DuPont, ROIC, EVA, Altman Z, Piotroski F, Monte Carlo"| UI["React Workspace & Recharts UI (Analyst / MBA Mode, EN/FR)"]
    E -->|"Verified Numeric Snapshot Only"| MEMO["Optional Grounded Memo & MBA Tutor"]
    MEMO --> UI
    E --> EXP["Offline Markdown & JSON Audit Exports (Zero Keys / Raw Files)"]
```

---

## Illustrative Demo Companies (`Demo Data`)

FinSight ships with three pre-loaded illustrative archetypes (`isDemo: true`, clearly badged **Demo Data** in the toolbar and exports—not live market quotes) so every diagnostic can be explored immediately offline:

| Company | Ticker | Archetype & Analytical Teaching Case |
| --- | --- | --- |
| **Atlas Industrial Systems** | `ATLS.PA` (`EUR`) | High-quality industrial compounder creating durable economic value (`ROIC > WACC`, positive `EVA`, Altman `Safe Zone`, Piotroski `8 / 9`). |
| **Maghreb Retail & Logistics Group** | `MRLG.CS` (`EUR`) | Leveraged operator where elevated headline `ROE` is driven by balance-sheet leverage (flagged by DuPont), positioned in the Altman `Grey Zone` with tight interest coverage and a stretched Cash Conversion Cycle. |
| **NovaCloud SaaS Corp** | `NVCL` (`USD`) | High-growth enterprise software profile with 80% gross margins and heavy terminal-value concentration (`>75%` of EV), highlighting acute sensitivity to `WACC` and perpetual growth `g`. |

---

## Financial Modules & Implemented Formulas

### 1. Valuation & Capital Budgeting (`src/components/ValuationTab.tsx`)
- **Capital Budgeting Analyzer:** Editable project cash-flow stream ($CF_0 \dots CF_n$) and hurdle rate computing:
  - $\text{NPV} = \sum_{t=0}^{n} \frac{CF_t}{(1+r)^t}$
  - **IRR:** Newton-Raphson solver with automatic bracketed bisection fallback (`[-0.95, 5.0]`), returning `null` safely for non-converging cash flows.
  - **Discounted Payback (CRP)** & **Profitability Index** ($\text{PI} = \frac{\sum_{t=1}^{n} PV(CF_t)}{|CF_0|}$).
- **Cost of Capital (CAPM & Market-Weighted WACC):**
  - $K_e = R_f + \beta \cdot \text{ERP}$ and $K_{d,\text{after-tax}} = K_{d,\text{pre-tax}} \cdot (1 - \tau)$
  - $\text{WACC} = \frac{E}{E + D} K_e + \frac{D}{E + D} K_{d,\text{after-tax}}$
- **5-Year FCFF DCF Engine:** Explicit 5-year projection ($\text{FCFF}_t = \text{NOPAT}_t + \text{D\&A}_t - \text{CapEx}_t - \Delta\text{NWC}_t$), dual terminal-value support (**Gordon Growth** with explicit $WACC > g + 0.2\%$ convergence guard, or **Exit EV/EBITDA Multiple**), Net Debt / Minority / Preferred bridge to Implied Share Price, and live Market Multiples (`EV/EBITDA`, `EV/Sales`, `P/E`, `FCF Yield`).

### 2. Value Creation, DuPont & Working Capital (`src/components/EfficiencyTab.tsx`)
- **DuPont ROE Decomposition:**
  - **3-Factor:** $\text{ROE} = \text{Net Margin} \times \text{Asset Turnover} \times \text{Financial Leverage}$
  - **5-Factor:** $\text{ROE} = \text{Tax Burden} \times \text{Interest Burden} \times \text{Operating Margin} \times \text{Asset Turnover} \times \text{Financial Leverage}$
  - Automatically flags **leverage-driven ROE** when Financial Leverage $\ge 3.0\times$ and leverage amplification exceeds operating ROA contribution.
- **ROIC vs. WACC & Economic Value Added:**
  - $\text{Invested Capital} = \text{Total Debt} + \text{Shareholders' Equity} - \text{Cash}$, $\text{ROIC} = \frac{\text{NOPAT}}{\text{Invested Capital}}$, $\text{EVA} = \text{NOPAT} - (\text{WACC} \times \text{Invested Capital})$.
- **Margin Cascade & Cash Conversion Cycle:** Gross / EBITDA / EBIT / Net / FCF margins alongside $\text{CCC} = \text{DSO} + \text{DIO} - \text{DPO}$.

### 3. Credit Risk & Quality of Earnings (`src/components/CreditTab.tsx`)
- **Altman Z-Score:** Supports both **Manufacturing ($Z$)** ($1.2X_1 + 1.4X_2 + 3.3X_3 + 0.6X_4 + 1.0X_5$, Safe $> 2.99$, Distress $< 1.81$) and **Non-Manufacturing / Services ($Z''$)** ($6.56X_1 + 3.26X_2 + 6.72X_3 + 1.05X_4$, Safe $> 2.60$, Distress $< 1.10$).
- **Piotroski F-Score (0–9):** Itemized 9-signal checklist across Profitability (4), Leverage & Liquidity (3), and Operating Efficiency (2) comparing current vs. prior fiscal periods.
- **Solvency & Liquidity:** `Net Debt / EBITDA`, `Interest Coverage (EBIT / Interest)`, `Current Ratio`, and acid-test `Quick Ratio`.

### 4. Scenario Stress-Test & 1,000-Run Monte Carlo (`src/components/StressTestTab.tsx`)
- **Scenario Presets:** Instant `Bull / Base / Bear` assumption transforms with live driver sliders.
- **2D Sensitivity Heatmap:** 5×5 matrix across `WACC` (±100 bps in 50 bps steps) and Terminal Growth `g` (±100 bps) showing implied share price and upside/downside dispersion.
- **1,000-Run Monte Carlo DCF Simulation:** Pure TypeScript Mulberry32 PRNG + Box-Muller Gaussian sampling ($Z = \sqrt{-2\ln U_1}\cos(2\pi U_2)$) jointly perturbing revenue growth, EBITDA margin, and WACC across 1,000 iterations to output Mean, Median (`P50`), `P10–P90` interval, Probability of Upside, and a 24-bin histogram.

### 5. Dual Analyst / MBA Mode, Bilingual EN/FR & Audit Exports
- **Analyst Mode vs. MBA Learning Mode:** Slide-over MBA Learning Drawer (`src/components/MbaDrawer.tsx`) displaying the exact formula, live company-substituted values, institutional benchmarks, and offline heuristic commentary for 18 clickable metrics.
- **Bilingual Toggle:** Complete English (`EN`) and French (`FR`) financial terminology across all tabs, charts, and exports.
- **Audit Exports (`src/utils/exportReport.ts`):** One-click **Markdown Report** and **JSON Audit Snapshot** including cell-level data provenance (`Demo` / `Extracted` / `Edited`) and zero secrets.

---

## Security & Privacy Architecture

FinSight is engineered to security standards suitable for handling sensitive financial statements:

1. **100% Zero-Key Offline Operation:** All financial engines, Recharts visualizations, 5×5 sensitivity heatmaps, 1,000-run Monte Carlo simulations, EN/FR translations, MBA Learning Drawer reference sheets, and Markdown/JSON exports run locally in the browser with **zero API key configured** and zero outbound AI network requests.
2. **Volatile Session-Only BYOK Key Handling:** Users who wish to enable optional Gemini extraction, memo synthesis, or MBA tutoring can supply a key in the top-bar **AI Key** popover (or set `VITE_GEMINI_API_KEY` in a local, git-ignored `.env`). Keys entered in the UI live exclusively in a module-scoped in-memory JavaScript variable (`inMemorySessionKey`), are wiped automatically on page reload, and are **never** written to browser web storage, cookies, URL query strings, logs, or exported files.
3. **Strict LLM / Math Separation:** Gemini is never asked to compute ratios, WACC, DCF valuations, credit scores, or simulations. Statement extraction uses a strict `responseSchema` (`src/services/geminiService.ts`) containing only raw financial statement fields marked `nullable: true`, enforcing `null` for any missing or unreadable line item rather than fabricated estimates.
4. **Prompt-Injection Isolation & Upload Validation:**
   - Client-side `validateUploadFile` enforces a strict MIME allowlist (`application/pdf`, `image/png`, `image/jpeg`, `text/csv`), non-empty payloads, and a **10 MB size cap**.
   - All untrusted uploaded filenames are sanitized and document payloads are isolated inside `<untrusted_financial_document>...</untrusted_financial_document>` XML boundaries with literal closing-tag breakouts neutralized (`[redacted-tag]`) and a data-only system instruction.
5. **XSS & Supply-Chain Hygiene:** All AI narrative outputs and extracted fields are rendered strictly as plain React text nodes (no raw HTML injection), `.env` files are excluded via `.gitignore`, `package.json` contains zero install lifecycle hooks, and outbound endpoints are restricted exclusively to official Google Gemini API endpoints (only when explicitly invoked with a configured key) and Google Fonts.

---

## Repository Structure

```text
finsight-valuation-workbench/
├── index.html                  # Document shell & Google Fonts (IBM Plex family)
├── package.json                # Project metadata, minimal dependencies & Vitest scripts
├── tsconfig.json               # Strict TypeScript compiler configuration
├── vite.config.ts              # Clean Vite + Tailwind CSS v4 configuration
├── .env.example                # Empty VITE_GEMINI_API_KEY template with security notice
├── .gitignore                  # Blocks .env*, keys, archives, build artifacts & IDE caches
├── LICENSE                     # MIT License (Mohamed Anas Moutchou, 2026)
└── src/
    ├── App.tsx                 # Workspace shell, company switcher, BYOK popover, exports
    ├── index.css               # Tailwind v4 tokens & Swiss Institutional Ledger theme
    ├── main.tsx                # React 19 entry point
    ├── types/
    │   └── finance.ts          # Strict TypeScript interfaces & provenance types
    ├── data/
    │   ├── demoCompanies.ts    # 3 illustrative corporate archetypes (Demo Data)
    │   └── mbaMetrics.ts       # Offline MBA formula & company-specific guide builder
    ├── engine/
    │   ├── finance.ts          # Pure deterministic TypeScript financial math & Monte Carlo
    │   └── finance.test.ts     # Comprehensive Vitest textbook, null-safety & security suite
    ├── services/
    │   └── geminiService.ts    # Isolated @google/genai client, schema, BYOK & XML guardrails
    ├── i18n/
    │   └── translations.ts     # Full EN / FR institutional financial dictionary
    ├── utils/
    │   ├── format.ts           # Currency, multiple, percentage & day formatters
    │   └── exportReport.ts     # Clean Markdown & JSON audit snapshot generators
    └── components/
        ├── OverviewTab.tsx     # KPI strip, editable ledger with provenance, upload & memo
        ├── ValuationTab.tsx    # Capital budgeting, CAPM/WACC, 5-year DCF & multiples
        ├── EfficiencyTab.tsx   # DuPont 3/5-factor, ROIC vs WACC, EVA, margins & CCC
        ├── CreditTab.tsx       # Altman Z/Z'' gauge, solvency ratios & Piotroski F-Score
        ├── StressTestTab.tsx   # Scenario presets, 5×5 heatmap & Monte Carlo histogram
        ├── MbaDrawer.tsx       # Slide-over MBA formula & diagnostic reference drawer
        └── MetricInfoButton.tsx# Contextual MBA info trigger button
```

---

## Quickstart (Local Development)

```bash
git clone https://github.com/MoutchouAnas/finsight-valuation-workbench.git
cd finsight-valuation-workbench
npm install

# Run deterministic unit & security test suite (zero API key required)
npm test

# Type-check & launch local Vite dev server (100% offline-ready)
npx tsc --noEmit
npm run dev
```

To build the static production bundle:

```bash
npm run build
npm run preview
```

*(Optional)* To pre-configure a local Gemini key for development without using the in-app **AI Key** popover, copy `.env.example` to `.env.local` (git-ignored) and set `VITE_GEMINI_API_KEY`. Never commit `.env.local` or expose real keys in public builds.

---

## Deployment

FinSight compiles to a pure static bundle (`dist/`) with relative asset resolution (`base: './'` in `vite.config.ts`) and requires no backend server:

- **Vercel:** Import the GitHub repository, keep Framework Preset **Vite**, Build Command `npm run build`, and Output Directory `dist`. Leave environment variables blank so visitors use offline mode cleanly or supply their own session-only key via **AI Key**.
- **GitHub Pages:** Run `npm run build` and deploy the `dist/` directory (e.g., via `actions/deploy-pages` in GitHub Actions); relative `./` asset paths resolve cleanly under `https://<user>.github.io/finsight-valuation-workbench/`.

---

## License

Licensed under the [MIT License](LICENSE) — Copyright (c) 2026 **Mohamed Anas Moutchou**.

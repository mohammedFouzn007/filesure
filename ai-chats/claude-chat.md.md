Build a production-ready, responsive web application for FileSure (designed for CAs, lawyers, and business owners) that turns company filings into a clear 60-second story. Use React, TypeScript, Vite, and Tailwind CSS (zero login required, ready to deploy to Netlify/Vercel/GitHub Pages).

### 1. Default Dataset (src/data/taranginiFilings.ts)
Embed the exact filings.json dataset for Tarangini Packaging Private Limited as the default loaded state:
- S1001: Incorporation, 2016-07-11, directors ["Meera Joshi", "Arvind Rao"], capital_inr: 100000
- S1014: Accounts, 2017-10-28, FY 2016-17, unit: "rupees", revenue: 1840000, profit: -310000
- S1015: Annual return, 2017-11-26, FY 2016-17, shareholders: 2
- S1042: Accounts, 2018-10-30, FY 2017-18, unit: "lakhs", revenue: 96.4, profit: 4.1
- S1043: Annual return, 2018-11-29, FY 2017-18, shareholders: 2
- S1077: Share allotment, 2019-02-15, shares: 15000, raised_inr: 4500000
- S1081: Accounts, 29/10/2019, FY 2018-19, unit: "lakhs", revenue: 214.7, profit: 18.2
- S1081: Accounts, 2019-10-29, FY 2018-19, unit: "lakhs", revenue: 214.7, profit: 18.2
- S1102: Loan registered, 2020-01-20, lender "Sample Bank", amount_inr: 12000000
- S1129: Accounts, 2021-01-12, FY 2019-20, unit: "lakhs", revenue: 198.3, profit: -22.6
- S1130: Director left, 2020-12-02, name "Arvind Rao"
- S1131: Director joined, 2020-12-02, name "Farah Khan"
- S1166: Accounts, 2022-10-27, FY 2021-22, unit: "lakhs", revenue: 402.9, profit: 31.5
- S1171: Accounts, 2022-12-15, FY 2021-22, unit: "lakhs", revenue: 412.9, profit: 29.8, note: "Revised"
- S1190: Loan repaid, 2019-06-30, lender "Sample Bank", amount_inr: 12000000
- S1204: Accounts, 2023-10-29, FY 2022-23, unit: "crores", revenue: 6.38, profit: 0.54
- S1205: Annual return, 2023-11-28, FY 2022-23, shareholders: 5
- S1239: Accounts, 2024-10-30, FY 2023-24, unit: "lakhs", revenue: 8.91, profit: 0.77
- S1266: Accounts, 2025-10-30, FY 2024-25, unit: "lakhs", revenue: 1124.6, profit: 102.3

### 2. Deterministic Normalization & Audit Engine (src/engine/normalizeFilings.ts)
Keep all parsing, unit conversion, deduplication, and anomaly detection pure and deterministic (no LLM calls at runtime):
- Normalize dates supporting both YYYY-MM-DD and DD/MM/YYYY (29/10/2019 -> 2019-10-29).
- Convert monetary units to **₹ Lakhs** (rupees / 100000, lakhs * 1, crores * 100).
- Deduplicate exact duplicate S1081 entries and log the action in the audit trail.
- For Accounts in the same financial_year, prefer entries with "revised" in note (S1171 supersedes S1166 for FY 2021-22) and show the revision diff in the audit drawer.
- Detect and quarantine/flag S1239 (FY 2023-24: 8.91 lakhs revenue after 638.0 lakhs in FY 2022-23 and before 1124.6 lakhs in FY 2024-25) as a suspected unit/scale anomaly; do NOT silently multiply by 100, and provide a toggle to include/exclude unverified FY 2023-24 in totals/CAGR.
- Detect chronological loan contradiction (S1190 repaid 2019-06-30 before S1102 registered 2020-01-20).
- Insert an explicit Missing Filing Gap for FY 2020-21 instead of interpolating or drawing a zero line.
- Flag late filing for S1129 (2021-01-12 for FY 2019-20).

### 3. Required UI Sections & States
1. 60-Second Executive Brief: Headline story, KPI strip (latest verified revenue, profit, margin, shareholder count, open flags), and "Questions for your CA / CS".
2. Revenue & Profit Chart: Responsive chart showing revenue bars, profit line/bars, margin toggle, and gap/anomaly markers.
3. Year-by-Year Timeline & Governance Events: Incorporation, share allotment (₹45L), director swap (Arvind Rao -> `Farah Khan

I'll build the FileSure app as a deployable project, keeping it lean. Your message cuts off partway through section 3, so I'll work from what's there.

I've built FileSure in filesure.zip, with the executive brief, questions for the CA / CS, revenue and profit chart, timeline and audit trail. I haven't installed or built it, so run npm install && npm run build before deploying the dist folder.

Your message stopped at "Farah Khan", so send the rest and I'll add it. Before showing this to clients, check the late flag on S1129`: MCA extended FY 2019-20 deadlines, so it may not be a legal default. I kept the flag and noted that on it.

Filesure
ZIP



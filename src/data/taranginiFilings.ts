export type Unit = 'rupees' | 'lakhs' | 'crores'
export interface Filing {
  id: string; type: string; date: string; financial_year?: string; unit?: Unit
  revenue?: number; profit?: number; shareholders?: number; shares?: number
  raised_inr?: number; amount_inr?: number; capital_inr?: number
  lender?: string; name?: string; directors?: string[]; note?: string
}
export const companyName = 'Tarangini Packaging Private Limited'
const acc = (id: string, date: string, financial_year: string, unit: Unit, revenue: number, profit: number, note?: string): Filing =>
  ({ id, type: 'Accounts', date, financial_year, unit, revenue, profit, ...(note && { note }) })
const ret = (id: string, date: string, financial_year: string, shareholders: number): Filing =>
  ({ id, type: 'Annual return', date, financial_year, shareholders })
export const filings: Filing[] = [
  { id: 'S1001', type: 'Incorporation', date: '2016-07-11', directors: ['Meera Joshi', 'Arvind Rao'], capital_inr: 100000 },
  acc('S1014', '2017-10-28', '2016-17', 'rupees', 1840000, -310000),
  ret('S1015', '2017-11-26', '2016-17', 2),
  acc('S1042', '2018-10-30', '2017-18', 'lakhs', 96.4, 4.1),
  ret('S1043', '2018-11-29', '2017-18', 2),
  { id: 'S1077', type: 'Share allotment', date: '2019-02-15', shares: 15000, raised_inr: 4500000 },
  acc('S1081', '29/10/2019', '2018-19', 'lakhs', 214.7, 18.2),
  acc('S1081', '2019-10-29', '2018-19', 'lakhs', 214.7, 18.2),
  { id: 'S1102', type: 'Loan registered', date: '2020-01-20', lender: 'Sample Bank', amount_inr: 12000000 },
  acc('S1129', '2021-01-12', '2019-20', 'lakhs', 198.3, -22.6),
  { id: 'S1130', type: 'Director left', date: '2020-12-02', name: 'Arvind Rao' },
  { id: 'S1131', type: 'Director joined', date: '2020-12-02', name: 'Farah Khan' },
  acc('S1166', '2022-10-27', '2021-22', 'lakhs', 402.9, 31.5),
  acc('S1171', '2022-12-15', '2021-22', 'lakhs', 412.9, 29.8, 'Revised'),
  { id: 'S1190', type: 'Loan repaid', date: '2019-06-30', lender: 'Sample Bank', amount_inr: 12000000 },
  acc('S1204', '2023-10-29', '2022-23', 'crores', 6.38, 0.54),
  ret('S1205', '2023-11-28', '2022-23', 5),
  acc('S1239', '2024-10-30', '2023-24', 'lakhs', 8.91, 0.77),
  acc('S1266', '2025-10-30', '2024-25', 'lakhs', 1124.6, 102.3),
]

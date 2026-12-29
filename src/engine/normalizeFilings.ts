import type { Filing } from '../data/taranginiFilings'

export interface Year { fy: string; status: 'ok' | 'suspect' | 'gap'; revenue?: number; profit?: number; id?: string; revised?: boolean }
export interface Flag { ids: string; title: string; detail: string; question: string }

export const normalizeDate = (d: string) => {
  const m = d.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  return m ? `${m[3]}-${m[2]}-${m[1]}` : d
}
const TO_LAKHS = { rupees: 1e-5, lakhs: 1, crores: 100 }
const lakhs = (v: number, f: Filing) => Math.round(v * TO_LAKHS[f.unit!] * 1e4) / 1e4
const fyName = (start: number) => `${start}-${String((start + 1) % 100).padStart(2, '0')}`

export function normalizeFilings(raw: Filing[]) {
  const log: string[] = []
  const flags: Flag[] = []
  const seen = new Set<string>()
  const list: Filing[] = []
  for (const r of raw) {
    const f = { ...r, date: normalizeDate(r.date) }
    if (f.date !== r.date) log.push(`${f.id}: date ${r.date} read as ${f.date}.`)
    const key = JSON.stringify(Object.entries(f).sort())
    if (seen.has(key)) { log.push(`${f.id}: exact duplicate removed.`); continue }
    seen.add(key); list.push(f)
  }
  list.sort((a, b) => a.date.localeCompare(b.date))

  const byFy = new Map<string, Filing[]>()
  for (const f of list) if (f.type === 'Accounts') {
    byFy.set(f.financial_year!, [...(byFy.get(f.financial_year!) ?? []), f])
    if (f.unit !== 'lakhs') log.push(`${f.id}: converted from ${f.unit} to ₹ lakhs.`)
  }
  const isRevised = (f: Filing) => /revised/i.test(f.note ?? '')
  const starts = [...byFy.keys()].map(k => +k.slice(0, 4))
  const years: Year[] = []
  for (let y = Math.min(...starts); y <= Math.max(...starts); y++) {
    const fy = fyName(y)
    const options = byFy.get(fy)
    if (!options) {
      years.push({ fy, status: 'gap' })
      flags.push({ ids: fy, title: `No accounts for FY ${fy}`, detail: 'Missing from this dataset. The figure is left blank, not estimated.', question: `Were accounts for FY ${fy} filed? If so, please share the filing and receipt.` })
      continue
    }
    const pick = options.find(isRevised) ?? options[options.length - 1]
    const revenue = lakhs(pick.revenue!, pick), profit = lakhs(pick.profit!, pick)
    for (const old of options.filter(o => o !== pick))
      log.push(`${pick.id} supersedes ${old.id} (FY ${fy}): revenue ${lakhs(old.revenue!, old)} → ${revenue}, profit ${lakhs(old.profit!, old)} → ${profit} (₹ lakhs).`)
    years.push({ fy, status: 'ok', revenue, profit, id: pick.id, revised: isRevised(pick) })
    // Due date approximated as 30 October after the year ends
    if (!isRevised(pick) && pick.date > `${y + 1}-10-30`)
      flags.push({ ids: pick.id, title: `Late filing for FY ${fy}`, detail: `Filed ${pick.date}, after the usual 30 October date.${y === 2019 ? ' MCA extended deadlines for FY 2019-20, so this may not be a legal default.' : ''}`, question: `Did ${pick.id} attract additional fees, or was it within an extension?` })
  }
  years.forEach((v, i) => {
    const prev = years[i - 1]?.revenue, next = years[i + 1]?.revenue
    if (v.revenue && prev && next && v.revenue * 10 < Math.min(prev, next)) {
      v.status = 'suspect'
      flags.push({ ids: v.id!, title: `Possible unit error in FY ${v.fy}`, detail: `Revenue of ₹${v.revenue} L sits between ₹${prev} L and ₹${next} L. Shown as filed, not corrected.`, question: `Is ${v.id} really in lakhs, or was it filed in the wrong unit?` })
    }
  })
  for (const paid of list.filter(f => f.type === 'Loan repaid')) {
    const same = list.filter(f => f.type === 'Loan registered' && f.lender === paid.lender && f.amount_inr === paid.amount_inr)
    if (same.length && !same.some(l => l.date <= paid.date))
      flags.push({ ids: `${paid.id}, ${same[0].id}`, title: 'Loan repaid before it was registered', detail: `Repayment dated ${paid.date}; registration dated ${same[0].date}.`, question: 'Are these the same loan? Is a charge still open with Sample Bank?' })
  }
  return { list, years, flags, log }
}

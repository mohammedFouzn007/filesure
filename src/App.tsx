import { useState } from 'react'
import { companyName, filings, type Filing } from './data/taranginiFilings'
import { normalizeFilings, type Year } from './engine/normalizeFilings'

const data = normalizeFilings(filings)
const money = (l: number) => `${l < 0 ? '−' : ''}₹${Math.abs(l) >= 100 ? (Math.abs(l) / 100).toFixed(2) + ' Cr' : Math.abs(l).toFixed(1) + ' L'}`
const margin = (y: Year) => `${((y.profit! / y.revenue!) * 100).toFixed(1)}%`

function Chart({ years, showMargin, include }: { years: Year[]; showMargin: boolean; include: boolean }) {
  const max = Math.max(...years.map(y => y.revenue ?? 0))
  const h = (v: number) => (v / max) * 220
  return (
    <div className="overflow-x-auto">
      <svg viewBox="0 0 720 320" className="w-full min-w-[640px]" role="img" aria-label="Revenue and profit by financial year in rupees">
        <line x1="0" x2="720" y1="250" y2="250" stroke="#94a3b8" />
        {years.map((y, i) => {
          const x = i * (720 / years.length) + 14
          const bad = y.status === 'suspect'
          return (
            <g key={y.fy} fontSize="11" textAnchor="middle" opacity={bad && !include ? 0.5 : 1}>
              {y.status === 'gap' ? <>
                <rect x={x} y="30" width="52" height="220" fill="none" stroke="#94a3b8" strokeDasharray="4" />
                <text x={x + 26} y="140" fill="#475569">No filing</text>
              </> : <>
                <rect x={x} y={250 - h(y.revenue!)} width="30" height={Math.max(h(y.revenue!), 2)} fill={bad ? '#f59e0b' : '#1e3a5f'} />
                <rect x={x + 33} y={y.profit! >= 0 ? 250 - h(y.profit!) : 250} width="18" height={Math.max(h(Math.abs(y.profit!)), 2)} fill={y.profit! < 0 ? '#dc2626' : '#0f9f7a'} />
                <text x={x + 26} y={242 - h(y.revenue!)} fill="#0f172a">{showMargin ? margin(y) : money(y.revenue!)}</text>
                {bad && <text x={x + 26} y="200" fill="#92400e">Unverified</text>}
              </>}
              <text x={x + 26} y="300" fill="#475569">FY {y.fy.slice(2)}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}

function describe(f: Filing) {
  switch (f.type) {
    case 'Incorporation': return `Incorporated with ${f.directors!.join(' and ')}; capital ₹1 L`
    case 'Share allotment': return `${f.shares!.toLocaleString('en-IN')} shares allotted, raising ₹45 L`
    case 'Loan registered': return `₹1.2 Cr loan from ${f.lender} registered`
    case 'Loan repaid': return `₹1.2 Cr loan from ${f.lender} repaid`
    case 'Annual return': return `Annual return: ${f.shareholders} shareholders`
    case 'Accounts': return `Accounts for FY ${f.financial_year}${f.note ? ' (revised)' : ''}`
    default: return `${f.name} ${f.type === 'Director left' ? 'left' : 'joined'} the board`
  }
}

const H = ({ children }: { children: string }) => <h2 className="mb-4 font-serif text-2xl">{children}</h2>

export default function App() {
  const [include, setInclude] = useState(false)
  const [showMargin, setShowMargin] = useState(false)
  const used = data.years.filter(y => y.status === 'ok' || (include && y.status === 'suspect'))
  const verified = data.years.filter(y => y.status === 'ok')
  const first = verified[0], last = verified[verified.length - 1]
  const cagr = (Math.pow(last.revenue! / first.revenue!, 1 / (+last.fy.slice(0, 4) - +first.fy.slice(0, 4))) - 1) * 100
  const total = (k: 'revenue' | 'profit') => used.reduce((s, y) => s + y[k]!, 0)
  const holders = [...data.list].reverse().find(f => f.shareholders)!
  const losses = verified.filter(y => y.profit! < 0).map(y => `FY ${y.fy}`).join(' and ')
  const noReturn = data.years.filter(y => !data.list.some(f => f.type === 'Annual return' && f.financial_year === y.fy)).map(y => y.fy)
  const kpis = [
    [`Revenue, FY ${last.fy}`, money(last.revenue!)], ['Profit', money(last.profit!)], ['Margin', margin(last)],
    [`Shareholders, FY ${holders.financial_year}`, holders.shareholders], ['Open flags', data.flags.length],
  ]
  return (
    <main className="mx-auto max-w-4xl space-y-12 px-4 py-8 text-slate-900">
      <header className="border-b-4 border-double border-slate-900 pb-6">
        <p className="mb-3 text-slate-600">FileSure: {companyName}</p>
        <h1 className="font-serif text-3xl leading-tight sm:text-4xl">Revenue grew from {money(first.revenue!)} to {money(last.revenue!)} between FY {first.fy} and FY {last.fy}, but the record needs checking before you rely on it.</h1>
        <p className="mt-3 max-w-prose text-slate-700">There were losses in {losses}. The company raised ₹45 L in shares in 2019 and changed one director in 2020.</p>
        <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
          {kpis.map(([k, v]) => <div key={k}><dt className="text-sm text-slate-600">{k}</dt><dd className="text-2xl font-semibold tabular-nums">{v}</dd></div>)}
        </dl>
      </header>

      <section>
        <H>Questions for your CA / CS</H>
        <ul className="list-disc space-y-2 pl-5">
          {data.flags.map(f => <li key={f.title}>{f.question}</li>)}
          {noReturn.length > 0 && <li>Where are the annual returns for FY {noReturn.join(', ')}?</li>}
        </ul>
      </section>

      <section>
        <H>Revenue and profit</H>
        <div className="mb-3 flex flex-wrap gap-5 text-sm">
          <label><input type="checkbox" checked={showMargin} onChange={e => setShowMargin(e.target.checked)} /> Label bars with margin</label>
          <label><input type="checkbox" checked={include} onChange={e => setInclude(e.target.checked)} /> Include unverified FY 2023-24 in totals</label>
        </div>
        <Chart years={data.years} showMargin={showMargin} include={include} />
        <p className="text-sm text-slate-600">Navy is revenue, green is profit, red is loss, amber is unverified.</p>
        <p className="mt-3">Total revenue {money(total('revenue'))}, total profit {money(total('profit'))} over {used.length} years. Revenue CAGR {cagr.toFixed(1)}%. The toggle does not change CAGR, which uses only the first and last years.</p>
      </section>

      <section>
        <H>Timeline and governance</H>
        <ol className="border-l-2 border-slate-300">
          {data.list.map(f => <li key={f.id} className="grid gap-x-4 py-2 pl-4 sm:grid-cols-[7rem_1fr_4rem]">
            <time className="tabular-nums text-slate-600">{f.date}</time><span>{describe(f)}</span><span className="text-sm text-slate-500">{f.id}</span>
          </li>)}
        </ol>
      </section>

      <details className="border-t border-slate-300 pt-4">
        <summary className="cursor-pointer font-serif text-2xl">Audit trail</summary>
        <ul className="mt-4 space-y-3">
          {data.flags.map(f => <li key={f.title} className="border-l-4 border-amber-500 pl-3"><b>{f.title}</b> ({f.ids})<br />{f.detail}</li>)}
          {data.log.map(l => <li key={l} className="text-sm text-slate-700">{l}</li>)}
        </ul>
      </details>
    </main>
  )
}

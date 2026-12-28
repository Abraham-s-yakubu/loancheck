import { useMemo, useState } from 'react'
import Fuse from 'fuse.js'
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  Flag,
  Landmark,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  X,
} from 'lucide-react'
import lenderData from '../data/lenders.json'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'approved', label: 'Approved' },
  { id: 'conditional', label: 'Conditional' },
  { id: 'watchlist', label: 'Watchlist' },
]

const STATUS_META = {
  approved: {
    label: 'FCCPC Full Approval',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    iconClass: 'text-emerald-700',
    dotClass: 'bg-emerald-600',
    Icon: ShieldCheck,
  },
  cbn_mfb: {
    label: 'CBN-Licensed MFB',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    iconClass: 'text-emerald-700',
    dotClass: 'bg-emerald-600',
    Icon: Landmark,
  },
  conditional: {
    label: 'Conditional Approval',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    iconClass: 'text-amber-700',
    dotClass: 'bg-amber-500',
    Icon: AlertTriangle,
  },
  watchlist: {
    label: 'Watchlist / Delisted',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    iconClass: 'text-rose-700',
    dotClass: 'bg-rose-600',
    Icon: ShieldX,
  },
}

const matchesFilter = (lender, filterId) => {
  if (filterId === 'all') return true
  if (filterId === 'approved') return lender.status === 'approved' || lender.status === 'cbn_mfb'
  return lender.status === filterId
}

const formatDate = (isoDate) => {
  const parsed = new Date(`${isoDate}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return isoDate
  return parsed.toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function VerifyApp({ onReportApp }) {
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')

  const fuse = useMemo(
    () =>
      new Fuse(lenderData.lenders, {
        keys: [
          { name: 'appName', weight: 0.5 },
          { name: 'companyName', weight: 0.35 },
          { name: 'aliases', weight: 0.15 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
        minMatchCharLength: 2,
      }),
    []
  )

  const counts = useMemo(() => {
    const summary = { all: lenderData.lenders.length, approved: 0, conditional: 0, watchlist: 0 }
    for (const lender of lenderData.lenders) {
      if (lender.status === 'approved' || lender.status === 'cbn_mfb') {
        summary.approved += 1
      } else if (lender.status === 'conditional') {
        summary.conditional += 1
      } else if (lender.status === 'watchlist') {
        summary.watchlist += 1
      }
    }
    return summary
  }, [])

  const results = useMemo(() => {
    const trimmed = query.trim()
    const baseList = trimmed
      ? fuse.search(trimmed).map((item) => item.item)
      : lenderData.lenders

    return baseList.filter((lender) => matchesFilter(lender, activeFilter))
  }, [activeFilter, fuse, query])

  const clearSearch = () => {
    setQuery('')
    setActiveFilter('all')
  }

  return (
    <section className="animate-panel space-y-5" aria-labelledby="verify-heading">
      <div className="space-y-1.5">
        <h1 id="verify-heading" className="text-2xl font-bold text-[#111816] sm:text-[1.75rem]">
          Check if a loan app is licensed
        </h1>
        <p className="text-sm leading-relaxed text-[#4b5a55] sm:text-[0.95rem]">
          Search by app name or company name to check its status against our offline FCCPC starter register.
        </p>
      </div>

      {/* Search & Filter Card */}
      <div className="rounded-2xl border border-[#dfe5e2] bg-white p-3.5 shadow-[0_1px_3px_rgba(17,24,22,0.04)] sm:p-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 text-[#667570]"
            aria-hidden="true"
          />
          <input
            id="lender-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search app or company name..."
            autoComplete="off"
            spellCheck="false"
            aria-label="Search digital money lenders by app or company name"
            className="focus-ring w-full rounded-xl border border-[#cfd8d4] bg-[#f8faf9] py-3 pr-10 pl-10 text-[0.95rem] text-[#111816] placeholder:text-[#74827d] transition-colors focus:border-[#0b5d44] focus:bg-white focus:outline-none"
          />
          {query && (
            <button
              id="clear-search-btn"
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="focus-ring absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#5d6d67] transition-colors hover:bg-[#e8eeeb] hover:text-[#111816]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div
          className="mt-3 flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter lenders by approval status"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter.id
            const pillStyles = isActive
              ? filter.id === 'watchlist'
                ? 'border-rose-700 bg-rose-700 text-white'
                : filter.id === 'conditional'
                  ? 'border-amber-700 bg-amber-700 text-white'
                  : 'border-[#0b5d44] bg-[#0b5d44] text-white'
              : 'border-[#dfe5e2] bg-[#f5f7f5] text-[#2f3c38] hover:border-[#c3cdc8] hover:bg-[#ebf0ed]'

            return (
              <button
                key={filter.id}
                id={`filter-pill-${filter.id}`}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveFilter(filter.id)}
                className={`focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-[0.8125rem] ${pillStyles}`}
              >
                <span>{filter.label}</span>
                <span
                  className={`tabular-nums rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white text-[#4b5a55]'
                  }`}
                >
                  {counts[filter.id]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Results Count Row */}
      <div className="flex items-center justify-between px-0.5 text-xs font-medium text-[#5a6964]">
        <span className="tabular-nums">
          Showing {results.length} of {lenderData.lenders.length} lenders
          {query.trim() ? ` for “${query.trim()}”` : ''}
        </span>
        {(query.trim() || activeFilter !== 'all') && (
          <button
            id="reset-filters-btn"
            type="button"
            onClick={clearSearch}
            className="focus-ring cursor-pointer rounded font-semibold text-[#0b5d44] hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      {/* Lender Cards or Zero Results Warning */}
      {results.length === 0 ? (
        <div
          id="not-found-warning"
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50/90 p-5 shadow-[0_1px_3px_rgba(190,18,60,0.06)] sm:p-6"
        >
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-2.5">
              <div>
                <h2 className="text-base font-bold text-rose-950 sm:text-lg">
                  {query.trim()
                    ? `“${query.trim()}” is NOT on the official FCCPC register`
                    : 'No matching lenders in this category'}
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-rose-900/90">
                  We could not find this app in our offline FCCPC lender list. Unlisted loan apps
                  often operate illegally, harvest your phone contacts, and use threats or public
                  shaming. <strong>Do not install it</strong> or send them your BVN until you verify
                  it on the official FCCPC website.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  href={lenderData.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-800 transition-colors hover:bg-rose-100"
                >
                  Double-check on FCCPC
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                {query.trim() && (
                  <button
                    id="report-unlisted-btn"
                    type="button"
                    onClick={() => onReportApp(query.trim(), '')}
                    className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-800"
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    Report This App
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <ul className="space-y-3" aria-label="Matching lenders">
          {results.map((lender) => {
            const meta = STATUS_META[lender.status] ?? STATUS_META.conditional
            const StatusIcon = meta.Icon
            const isWatchlist = lender.status === 'watchlist'

            return (
              <li
                key={lender.id}
                className={`rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(17,24,22,0.03)] transition-all hover:shadow-[0_4px_14px_rgba(17,24,22,0.06)] sm:p-5 ${
                  isWatchlist ? 'border-rose-200/90' : 'border-[#dfe5e2]'
                }`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-[1.05rem] font-bold text-[#111816]">{lender.appName}</h2>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meta.badgeClass}`}
                      >
                        <StatusIcon className={`h-3.5 w-3.5 shrink-0 ${meta.iconClass}`} aria-hidden="true" />
                        {meta.label}
                      </span>
                    </div>
                    <p className="flex items-center gap-1.5 text-xs font-medium text-[#54645f] sm:text-[0.8125rem]">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-[#758580]" aria-hidden="true" />
                      <span>{lender.companyName}</span>
                    </p>
                  </div>

                  {isWatchlist && (
                    <button
                      id={`report-app-${lender.id}`}
                      type="button"
                      onClick={() =>
                        onReportApp(
                          lender.appName,
                          lender.companyName.startsWith('Unknown') ? '' : lender.companyName
                        )
                      }
                      className="focus-ring inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 self-start rounded-xl bg-rose-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-800"
                    >
                      <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                      Report This App
                    </button>
                  )}
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-[#2f3d38]">{lender.summary}</p>
                <p
                  className={`mt-2 text-xs leading-relaxed ${
                    isWatchlist
                      ? 'font-medium text-rose-800'
                      : lender.status === 'conditional'
                        ? 'text-amber-900/90'
                        : 'text-[#5b6b66]'
                  }`}
                >
                  {lender.notes}
                </p>
              </li>
            )
          })}
        </ul>
      )}

      {/* Footer Attribution */}
      <footer className="rounded-2xl border border-[#dfe5e2] bg-[#f0f4f2]/80 px-4 py-3.5 text-xs text-[#4b5a55] sm:flex sm:items-center sm:justify-between sm:gap-4">
        <div className="space-y-1">
          <p className="flex items-center gap-1.5 font-semibold text-[#1f2e2a]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#0b5d44]" aria-hidden="true" />
            <span>Register snapshot updated {formatDate(lenderData.lastUpdated)}</span>
          </p>
          <p className="leading-relaxed text-[#586863]">{lenderData.disclaimer}</p>
        </div>
        <a
          id="fccpc-portal-link"
          href={lenderData.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring mt-3 inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#c7d3ce] bg-white px-3.5 py-2 text-xs font-semibold text-[#0b5d44] transition-colors hover:border-[#0b5d44] hover:bg-[#effaf5] sm:mt-0"
        >
          Official FCCPC Portal
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </footer>
    </section>
  )
}

import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Fuse from 'fuse.js'
import {
  AlertTriangle,
  ArrowUpRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Flag,
  Landmark,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Tag,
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
    label: 'Approved',
    fullLabel: 'FCCPC Full Approval',
    dotClass: 'bg-emerald-500',
    pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    avatarClass: 'bg-[#ecfdf5] text-[#065f46] ring-1 ring-inset ring-emerald-200/70',
    bannerClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
    iconClass: 'text-emerald-700',
    Icon: ShieldCheck,
  },
  cbn_mfb: {
    label: 'CBN MFB',
    fullLabel: 'CBN-Licensed MFB',
    dotClass: 'bg-emerald-500',
    pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    avatarClass: 'bg-[#ecfdf5] text-[#065f46] ring-1 ring-inset ring-emerald-200/70',
    bannerClass: 'border-emerald-200 bg-emerald-50/70 text-emerald-950',
    iconClass: 'text-emerald-700',
    Icon: Landmark,
  },
  conditional: {
    label: 'Conditional',
    fullLabel: 'Conditional Approval',
    dotClass: 'bg-amber-500',
    pillClass: 'bg-amber-50 text-amber-900 border-amber-200/80',
    avatarClass: 'bg-amber-50 text-amber-900 ring-1 ring-inset ring-amber-200/70',
    bannerClass: 'border-amber-200 bg-amber-50/80 text-amber-950',
    iconClass: 'text-amber-700',
    Icon: AlertTriangle,
  },
  watchlist: {
    label: 'Watchlist',
    fullLabel: 'FCCPC Watchlist / Delisted',
    dotClass: 'bg-rose-500',
    pillClass: 'bg-rose-50 text-rose-800 border-rose-200/80',
    avatarClass: 'bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-200/70',
    bannerClass: 'border-rose-200 bg-rose-50/85 text-rose-950',
    iconClass: 'text-rose-700',
    Icon: ShieldX,
  },
}

const getInitials = (name) => {
  const spaced = name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .trim()
  const words = spaced.split(/\s+/).filter(Boolean)
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase()
  return name.slice(0, 2).toUpperCase()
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
    month: 'short',
    year: 'numeric',
  })
}

function LenderDetailContent({ lender, onReportApp, onCloseMobile }) {
  const meta = STATUS_META[lender.status] ?? STATUS_META.conditional
  const StatusIcon = meta.Icon
  const isWatchlist = lender.status === 'watchlist'
  const cleanCompany = lender.companyName.startsWith('Unknown') ? '' : lender.companyName

  const tips = isWatchlist
    ? [
        'Do not install this app, especially via APK links shared on WhatsApp or SMS.',
        'Never share your BVN, ID photos, or phone contacts with delisted operators.',
        'Keep screenshots of any calls or messages and report them to the FCCPC Task Force.',
      ]
    : lender.status === 'conditional'
      ? [
          'Double-check the live FCCPC portal to confirm current DEON registration status.',
          'Refuse any app permission asking for Contacts, Call Logs, SMS, or Photos.',
          'Save a screenshot of the exact interest rate and repayment date before borrowing.',
        ]
      : [
          'Verify the developer name on Google Play matches the registered company above.',
          'Legitimate lenders are barred from contacting your family or coworkers for recovery.',
          'Read the total repayment schedule and fees before accepting any loan offer.',
        ]

  return (
    <div className="space-y-5">
      {/* Header Identity */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3.5">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold tracking-tight ${meta.avatarClass}`}
            aria-hidden="true"
          >
            {getInitials(lender.appName)}
          </div>
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-bold text-[#0f172a]">
              {lender.appName}
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#475569]">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-[#94a3b8]" aria-hidden="true" />
              <span className="truncate">{lender.companyName}</span>
            </p>
          </div>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close lender details"
            className="focus-ring flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#e4e7ec] text-[#64748b] hover:bg-[#f4f6f8] hover:text-[#0f172a]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Regulatory Status Banner */}
      <div className={`rounded-xl border p-3.5 ${meta.bannerClass}`}>
        <div className="flex items-center gap-2">
          <StatusIcon className={`h-4 w-4 shrink-0 ${meta.iconClass}`} strokeWidth={2} aria-hidden="true" />
          <span className="text-xs font-bold tracking-wide uppercase">{meta.fullLabel}</span>
        </div>
        <p className="mt-2 text-[0.84rem] leading-relaxed opacity-90">{lender.summary}</p>
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <h3 className="text-xs font-semibold tracking-wide uppercase text-[#64748b]">
          Key Guidance
        </h3>
        <p className="text-sm leading-relaxed text-[#334155]">{lender.notes}</p>
      </div>

      {/* Aliases */}
      {lender.aliases?.length > 0 && (
        <div className="space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase text-[#64748b]">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            Also Searched As
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {lender.aliases.map((alias) => (
              <span
                key={alias}
                className="rounded-md border border-[#e4e7ec] bg-[#f8fafc] px-2.5 py-1 text-xs font-medium text-[#475569]"
              >
                {alias}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Safety Checklist */}
      <div className="space-y-2.5 border-t border-[#edf0f4] pt-4">
        <h3 className="text-xs font-semibold tracking-wide uppercase text-[#64748b]">
          Before You Borrow
        </h3>
        <ul className="space-y-2">
          {tips.map((tip) => (
            <li key={tip} className="flex items-start gap-2.5 text-xs leading-relaxed text-[#334155]">
              {isWatchlist ? (
                <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0a6144]" aria-hidden="true" />
              )}
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={() => {
            onCloseMobile?.()
            onReportApp(lender.appName, cleanCompany)
          }}
          className={`focus-ring inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
            isWatchlist
              ? 'bg-rose-600 text-white hover:bg-rose-700'
              : 'border border-[#d8dee6] bg-white text-[#0f172a] hover:border-[#b8c2cf] hover:bg-[#f8fafc]'
          }`}
        >
          <Flag className="h-4 w-4" aria-hidden="true" />
          Report This App
        </button>

        <a
          href={lenderData.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#e4e7ec] bg-[#f8fafc] px-4 py-2.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a]"
        >
          Verify on Official FCCPC Portal
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}

export default function VerifyApp({ onReportApp, isActive }) {
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(lenderData.lenders[0]?.id ?? null)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const searchInputRef = useRef(null)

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

  const activeLender = useMemo(() => {
    if (results.length === 0) return null
    return results.find((l) => l.id === selectedId) ?? results[0]
  }, [results, selectedId])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && mobileDrawerOpen) {
        setMobileDrawerOpen(false)
        return
      }
      if (!isActive) return
      const tag = document.activeElement?.tagName
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if ((event.key === '/' && !isTyping) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')) {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isActive, mobileDrawerOpen])

  useEffect(() => {
    if (!mobileDrawerOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [mobileDrawerOpen])

  const clearSearch = () => {
    setQuery('')
    setActiveFilter('all')
    searchInputRef.current?.focus()
  }

  const handleSelectRow = (lenderId) => {
    setSelectedId(lenderId)
    if (window.innerWidth < 1024) {
      setMobileDrawerOpen(true)
    }
  }

  return (
    <section className="animate-view space-y-5" aria-labelledby="verify-heading">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 id="verify-heading" className="text-[1.6rem] font-bold text-[#0f172a] sm:text-[1.85rem]">
            Verify Lender
          </h1>
          <p className="text-sm text-[#475569]">
            Check whether a loan app is approved, conditional, or delisted on the FCCPC register.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[#475569]">
          <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#e4e7ec] bg-white px-2.5 py-1.5 font-medium">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#64748b]" aria-hidden="true" />
            <span className="tabular-nums">Updated {formatDate(lenderData.lastUpdated)}</span>
          </span>
        </div>
      </div>

      {/* Unified Summary Metrics Strip */}
      <div
        className="grid grid-cols-2 overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white sm:grid-cols-4"
        aria-label="Register overview counts"
      >
        {[
          { id: 'all', label: 'Indexed Lenders', value: counts.all, accent: 'text-[#0f172a]' },
          { id: 'approved', label: 'Approved / MFB', value: counts.approved, accent: 'text-emerald-700' },
          { id: 'conditional', label: 'Conditional', value: counts.conditional, accent: 'text-amber-700' },
          { id: 'watchlist', label: 'Watchlist', value: counts.watchlist, accent: 'text-rose-700' },
        ].map((stat, idx) => {
          const isCurrent = activeFilter === stat.id
          return (
            <button
              key={stat.id}
              type="button"
              onClick={() => setActiveFilter(stat.id)}
              className={`focus-ring flex cursor-pointer flex-col items-start px-4 py-3 text-left transition-colors hover:bg-[#f8fafc] ${
                idx > 0 ? 'border-t border-[#edf0f4] sm:border-t-0 sm:border-l' : ''
              } ${idx % 2 === 1 ? 'border-l border-[#edf0f4]' : ''} ${
                isCurrent ? 'bg-[#f8fafc]' : 'bg-white'
              }`}
            >
              <span className="text-[11px] font-medium text-[#64748b]">{stat.label}</span>
              <span className={`tabular-nums mt-0.5 text-xl font-bold tracking-tight ${stat.accent}`}>
                {stat.value}
              </span>
            </button>
          )
        })}
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-[17px] w-[17px] -translate-y-1/2 text-[#64748b]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            id="lender-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search app or company name..."
            autoComplete="off"
            spellCheck="false"
            aria-label="Search digital money lenders by app or company name"
            className="focus-ring w-full rounded-xl border border-[#d0d5dd] bg-white py-2.5 pr-16 pl-10 text-sm text-[#0f172a] placeholder:text-[#94a3b8] shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors focus:border-[#0a6144] focus:outline-none"
          />
          {query ? (
            <button
              id="clear-search-btn"
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="focus-ring absolute top-1/2 right-2.5 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#64748b] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a]"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-[#e2e8f0] bg-[#f8fafc] px-1.5 py-0.5 font-sans text-[11px] font-semibold text-[#64748b] sm:inline-block">
              /
            </kbd>
          )}
        </div>

        {/* Segmented Filter Pills */}
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter lenders by approval status"
        >
          {FILTERS.map((filter) => {
            const isCurrent = activeFilter === filter.id
            const activeClass =
              filter.id === 'watchlist'
                ? 'border-rose-600 bg-rose-600 text-white'
                : filter.id === 'conditional'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : 'border-[#0f172a] bg-[#0f172a] text-white'

            return (
              <button
                key={filter.id}
                id={`filter-pill-${filter.id}`}
                type="button"
                aria-pressed={isCurrent}
                onClick={() => setActiveFilter(filter.id)}
                className={`focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isCurrent
                    ? activeClass
                    : 'border-[#e4e7ec] bg-white text-[#475569] hover:border-[#cbd5e1] hover:text-[#0f172a]'
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    isCurrent ? 'text-white/80' : 'text-[#94a3b8]'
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
      <div className="flex items-center justify-between text-xs text-[#64748b]">
        <span className="tabular-nums">
          Showing <strong className="font-semibold text-[#0f172a]">{results.length}</strong> of{' '}
          {lenderData.lenders.length} lenders
          {query.trim() ? ` matching “${query.trim()}”` : ''}
        </span>
        {(query.trim() || activeFilter !== 'all') && (
          <button
            id="reset-filters-btn"
            type="button"
            onClick={clearSearch}
            className="focus-ring cursor-pointer rounded font-semibold text-[#0a6144] hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Zero Results Warning */}
      {results.length === 0 ? (
        <div
          id="not-found-warning"
          role="alert"
          className="rounded-2xl border border-rose-200 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] sm:p-7"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200">
              <ShieldAlert className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <h2 className="text-lg font-bold text-[#0f172a]">
                {query.trim()
                  ? `“${query.trim()}” is NOT on the official FCCPC register`
                  : 'No matching lenders found'}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#475569]">
                This app does not appear in our offline FCCPC starter register. Unlisted loan apps
                frequently harvest phone contacts and use threats or defamation to collect debts.{' '}
                <strong className="font-semibold text-[#0f172a]">Do not install it</strong> or share
                your BVN until you confirm its status on the live FCCPC portal.
              </p>
              <div className="flex flex-wrap items-center gap-2.5 pt-2">
                {query.trim() && (
                  <button
                    id="report-unlisted-btn"
                    type="button"
                    onClick={() => onReportApp(query.trim(), '')}
                    className="focus-ring inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
                  >
                    <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                    Report This App
                  </button>
                )}
                <a
                  href={lenderData.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring inline-flex items-center gap-1.5 rounded-xl border border-[#d0d5dd] bg-white px-4 py-2.5 text-xs font-semibold text-[#334155] transition-colors hover:bg-[#f8fafc] hover:text-[#0f172a]"
                >
                  Double-check on FCCPC
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Master-Detail Directory Layout */
        <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
          {/* Left: Hairline-divided Directory List */}
          <div className="overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white lg:col-span-7">
            <ul aria-label="Matching lenders" className="divide-y divide-[#edf0f4]">
              {results.map((lender) => {
                const meta = STATUS_META[lender.status] ?? STATUS_META.conditional
                const isSelected = activeLender?.id === lender.id
                const isWatchlist = lender.status === 'watchlist'

                return (
                  <li key={lender.id}>
                    <div
                      className={`group flex items-center gap-3 px-4 py-3.5 transition-colors sm:px-5 ${
                        isSelected ? 'lg:bg-[#f5faf7]' : 'hover:bg-[#f8fafc]'
                      }`}
                    >
                      <button
                        id={`lender-row-${lender.id}`}
                        type="button"
                        onClick={() => handleSelectRow(lender.id)}
                        className="focus-ring flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 rounded-lg text-left"
                      >
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold tracking-tight ${meta.avatarClass}`}
                          aria-hidden="true"
                        >
                          {getInitials(lender.appName)}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="truncate text-[0.94rem] font-semibold text-[#0f172a]">
                              {lender.appName}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meta.pillClass}`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`}
                                aria-hidden="true"
                              />
                              {meta.label}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[#64748b]">
                            {lender.companyName}
                          </p>
                        </div>
                      </button>

                      {isWatchlist ? (
                        <button
                          id={`report-app-${lender.id}`}
                          type="button"
                          aria-label={`Report ${lender.appName}`}
                          onClick={() =>
                            onReportApp(
                              lender.appName,
                              lender.companyName.startsWith('Unknown') ? '' : lender.companyName
                            )
                          }
                          className="focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
                        >
                          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">Report</span>
                        </button>
                      ) : (
                        <ChevronRight
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            isSelected
                              ? 'text-[#0a6144] lg:translate-x-0.5'
                              : 'text-[#cbd5e1] group-hover:text-[#64748b]'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Right: Sticky Desktop Lender Inspector */}
          <aside
            aria-label="Selected lender details"
            className="hidden rounded-2xl border border-[#e4e7ec] bg-white p-5 lg:sticky lg:top-8 lg:col-span-5 lg:block"
          >
            {activeLender && (
              <LenderDetailContent lender={activeLender} onReportApp={onReportApp} />
            )}
          </aside>
        </div>
      )}

      {/* Footer Attribution */}
      <footer className="flex flex-col gap-3 rounded-2xl border border-[#e4e7ec] bg-white px-4 py-3.5 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="leading-relaxed">
          <strong className="font-semibold text-[#0f172a]">
            Snapshot updated {formatDate(lenderData.lastUpdated)}.
          </strong>{' '}
          {lenderData.disclaimer}
        </p>
        <a
          id="fccpc-portal-link"
          href={lenderData.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#d0d5dd] bg-[#f8fafc] px-3 py-2 text-xs font-semibold text-[#0f172a] transition-colors hover:border-[#0a6144] hover:bg-[#f0f9f5] hover:text-[#0a6144]"
        >
          Official FCCPC Portal
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </footer>

      {/* Mobile / Tablet Bottom Sheet Drawer */}
      {mobileDrawerOpen &&
        activeLender &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#0f172a]/45 backdrop-blur-[2px] lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeLender.appName} details`}
            onClick={() => setMobileDrawerOpen(false)}
          >
            <div
              className="animate-sheet safe-bottom max-h-[86dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#e2e8f0]" aria-hidden="true" />
              <LenderDetailContent
                lender={activeLender}
                onReportApp={onReportApp}
                onCloseMobile={() => setMobileDrawerOpen(false)}
              />
            </div>
          </div>,
          document.body
        )}
    </section>
  )
}

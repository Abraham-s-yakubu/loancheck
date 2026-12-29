import { useEffect, useMemo, useRef, useState } from 'react'
import Fuse from 'fuse.js'
import {
  CheckCircle2,
  CircleHelp,
  ChevronRight,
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
import { DANGER, HEADING, META, OUTLINE, PANEL, PRIMARY, TITLE } from './ui'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'approved', label: 'Approved' },
  { id: 'unconfirmed', label: 'Unconfirmed' },
  { id: 'watchlist', label: 'Watchlist' },
]

const STATUS_META = {
  approved: {
    label: 'Approved',
    fullLabel: 'FCCPC full approval',
    tint: 'bg-safe-tint text-safe',
    solid: 'bg-safe',
    Icon: ShieldCheck,
  },
  cbn_mfb: {
    label: 'CBN licensed',
    fullLabel: 'CBN-licensed lender',
    tint: 'bg-safe-tint text-safe',
    solid: 'bg-safe',
    Icon: Landmark,
  },
  unconfirmed: {
    label: 'Unconfirmed',
    fullLabel: 'Status not confirmed',
    tint: 'bg-warn-tint text-warn',
    solid: 'bg-warn',
    Icon: CircleHelp,
  },
  watchlist: {
    label: 'Watchlist',
    fullLabel: 'Watchlist or delisted',
    tint: 'bg-danger-tint text-danger',
    solid: 'bg-danger',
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
    month: 'short',
    year: 'numeric',
  })
}

function LenderDetail({ lender, onReportApp, onClose }) {
  const meta = STATUS_META[lender.status] ?? STATUS_META.unconfirmed
  const StatusIcon = meta.Icon
  const isWatchlist = lender.status === 'watchlist'
  const cleanCompany = lender.companyName.startsWith('Unknown') ? '' : lender.companyName

  const tips = isWatchlist
    ? [
        'Do not install this app, especially via APK links shared on WhatsApp or SMS.',
        'Never share your BVN, ID photos, or phone contacts with delisted operators.',
        'Keep screenshots of any calls or messages and report them to the FCCPC Task Force.',
      ]
    : lender.status === 'unconfirmed'
      ? [
          'Find the company on the live FCCPC register before you borrow.',
          'Refuse any app permission asking for Contacts, Call Logs, SMS, or Photos.',
          'Save a screenshot of the exact interest rate and repayment date before borrowing.',
        ]
      : [
          'Verify the developer name on Google Play matches the registered company above.',
          'Legitimate lenders are barred from contacting your family or coworkers for recovery.',
          'Read the total repayment schedule and fees before accepting any loan offer.',
        ]

  return (
    <>
      <div className={`on-brand px-5 pt-4 pb-5 text-white ${meta.solid}`}>
        <div className="flex items-start justify-between gap-3">
          <StatusIcon className="size-11" strokeWidth={1.75} aria-hidden="true" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-sm font-semibold">{meta.fullLabel}</p>
        <h2 className="text-2xl font-extrabold tracking-tight break-words">{lender.appName}</h2>
        <p className="text-sm">{lender.companyName}</p>
      </div>

      <div className="space-y-5 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <div className="space-y-2 text-[15px] leading-relaxed">
          <p>{lender.summary}</p>
          <p className="text-muted">{lender.notes}</p>
          {lender.aliases?.length > 0 && (
            <p className={META}>Also searched as {lender.aliases.join(', ')}</p>
          )}
        </div>

        <div className="border-t border-line pt-4">
          <h3 className={HEADING}>Before you borrow</h3>
          <ul className="mt-3 space-y-3">
            {tips.map((tip) => (
              <li key={tip} className="flex items-start gap-3 text-sm leading-relaxed">
                {isWatchlist ? (
                  <ShieldAlert className="mt-0.5 size-[18px] shrink-0 text-danger" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 size-[18px] shrink-0 text-brand" aria-hidden="true" />
                )}
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose()
              onReportApp(lender.appName, cleanCompany)
            }}
            className={isWatchlist ? DANGER : OUTLINE}
          >
            <Flag className="size-4" aria-hidden="true" />
            Report this app
          </button>
          <a href={lenderData.sourceUrl} target="_blank" rel="noopener noreferrer" className={OUTLINE}>
            Check the FCCPC portal
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  )
}

export default function VerifyApp({ onReportApp }) {
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('all')
  const [openId, setOpenId] = useState(null)
  const dialogRef = useRef(null)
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
    const summary = { all: lenderData.lenders.length, approved: 0, unconfirmed: 0, watchlist: 0 }
    for (const lender of lenderData.lenders) {
      if (lender.status === 'approved' || lender.status === 'cbn_mfb') {
        summary.approved += 1
      } else if (lender.status === 'unconfirmed') {
        summary.unconfirmed += 1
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

  const openLender = lenderData.lenders.find((l) => l.id === openId)

  useEffect(() => {
    if (openId && !dialogRef.current.open) dialogRef.current.showModal()
  }, [openId])

  const close = () => dialogRef.current.close()
  const trimmed = query.trim()

  return (
    <section className="space-y-4" aria-labelledby="verify-heading">
      <div className="on-brand rounded-panel bg-brand p-5 text-white sm:p-8">
        <h1 id="verify-heading" className={TITLE}>
          Check a lender before you borrow
        </h1>
        <p className="mt-2 text-sm text-white/85">
          Search {counts.all} loan apps. Based on the FCCPC page dated {formatDate(lenderData.registerDate)}.
        </p>
        <div className="relative mt-4 max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            ref={searchInputRef}
            id="lender-search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search loan apps"
            autoComplete="off"
            spellCheck="false"
            aria-label="Search lenders by app or company name"
            className="min-h-14 w-full rounded-control bg-white pr-14 pl-12 text-base font-medium text-ink placeholder:text-muted"
          />
          {query && (
            <button
              id="clear-search-btn"
              type="button"
              onClick={() => {
                setQuery('')
                searchInputRef.current.focus()
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted [&:focus-visible]:outline-brand"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[2fr_3fr_4fr_3fr] gap-1 rounded-panel border border-line bg-white p-1 lg:max-w-xl" role="group" aria-label="Filter by status">
        {FILTERS.map((filter) => {
          const on = activeFilter === filter.id
          return (
            <button
              key={filter.id}
              id={`filter-pill-${filter.id}`}
              type="button"
              aria-pressed={on}
              onClick={() => setActiveFilter(filter.id)}
              className={`flex min-h-13 min-w-0 flex-col items-center justify-center rounded-control ${
                on ? 'bg-brand text-white' : 'text-ink hover:bg-page'
              }`}
            >
              <span className="text-base font-extrabold tabular-nums">{counts[filter.id]}</span>
              <span className="text-xs font-semibold">{filter.label}</span>
            </button>
          )
        })}
      </div>

      {results.length === 0 ? (
        <div id="not-found-warning" role="alert" className={`${PANEL} p-5 sm:p-6`}>
          <span className="flex size-12 items-center justify-center rounded-full bg-danger-tint text-danger">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-xl font-extrabold break-words">
            {trimmed ? `We couldn’t find “${trimmed}”` : 'No lenders in this group'}
          </h2>
          <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-muted">
            Our offline list covers only {counts.all} lenders
            {activeFilter !== 'all' ? ' and a filter is on' : ''}. Don’t install the app or share your
            BVN until you find it on the official FCCPC register.
          </p>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <a href={lenderData.sourceUrl} target="_blank" rel="noopener noreferrer" className={PRIMARY}>
              Check the FCCPC register
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
            {trimmed && (
              <button id="report-unlisted-btn" type="button" onClick={() => onReportApp(trimmed, '')} className={OUTLINE}>
                <Flag className="size-4" aria-hidden="true" />
                Report this app
              </button>
            )}
            {activeFilter !== 'all' && (
              <button id="reset-filters-btn" type="button" onClick={() => setActiveFilter('all')} className={OUTLINE}>
                Show all lenders
              </button>
            )}
          </div>
        </div>
      ) : (
        <ul aria-label="Matching lenders" className="grid gap-2.5 md:grid-cols-2">
          {results.map((lender) => {
            const meta = STATUS_META[lender.status] ?? STATUS_META.unconfirmed
            const Icon = meta.Icon
            return (
              <li key={lender.id} className="min-w-0">
                <button
                  id={`lender-row-${lender.id}`}
                  type="button"
                  onClick={() => setOpenId(lender.id)}
                  aria-haspopup="dialog"
                  className={`${PANEL} flex min-h-20 w-full items-center gap-3 p-3 text-left hover:border-brand`}
                >
                  <span className={`flex size-12 shrink-0 items-center justify-center rounded-control ${meta.tint}`}>
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">{lender.appName}</span>
                    <span className={`block truncate ${META}`}>{lender.companyName}</span>
                    <span className={`mt-1 inline-block rounded px-1.5 text-xs font-bold ${meta.tint}`}>
                      {meta.label}
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <p className={`${META} max-w-prose pt-2`}>{lenderData.disclaimer}</p>
      <a
        id="fccpc-portal-link"
        href={lenderData.sourceUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand underline underline-offset-4"
      >
        Official FCCPC portal
        <ExternalLink className="size-4" aria-hidden="true" />
      </a>

      <dialog
        ref={dialogRef}
        className="sheet"
        aria-label={openLender ? `${openLender.appName} details` : 'Lender details'}
        onClose={() => setOpenId(null)}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        {openLender && <LenderDetail lender={openLender} onReportApp={onReportApp} onClose={close} />}
      </dialog>
    </section>
  )
}

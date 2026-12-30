import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { ArrowLeft, ChevronRight, ExternalLink, Flag, List, Search, ShieldAlert, X } from 'lucide-react'
import { findByName, flagged, lenderData, plain, useLenders } from '../lenders'
import LenderDetail from './LenderDetail'
import LenderList from './LenderList'
import { STATUS_META } from './status'
import { HEADING, META, OUTLINE, PANEL, PRIMARY, TITLE } from './ui'

const PAGE = 30
const RESULTS = 8
const GROUPS = ['approved', 'unconfirmed', 'watchlist']
const BROWSE_TITLES = {
  all: 'All lenders',
  approved: 'Approved lenders',
  unconfirmed: 'Unconfirmed lenders',
  watchlist: 'Watchlist',
}

const formatDate = (isoDate) =>
  new Date(`${isoDate}T00:00:00`).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

const letterOf = (lender) => {
  const first = lender.appName.replace(/^www\./i, '')[0].toUpperCase()
  return /[A-Z]/.test(first) ? first : '#'
}

// "#browse-approved" and friends, so the phone's Back button leaves the list.
const subscribe = (notify) => {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const readBrowse = () => {
  const group = window.location.hash.match(/^#browse-(\w+)$/)?.[1]
  return Object.hasOwn(BROWSE_TITLES, group ?? '') ? group : null
}

function Browse({ group, lenders, onOpen }) {
  const [letter, setLetter] = useState(null)
  const [shown, setShown] = useState(PAGE)

  const { letters, byLetter, list } = useMemo(() => {
    const inGroup = lenders
      .filter((l) => group === 'all' || l.group === group)
      .sort((a, b) => a.appName.localeCompare(b.appName))
    const map = Map.groupBy
      ? Map.groupBy(inGroup, letterOf)
      : inGroup.reduce((m, l) => m.set(letterOf(l), [...(m.get(letterOf(l)) ?? []), l]), new Map())
    return { list: inGroup, byLetter: map, letters: [...map.keys()].sort() }
  }, [group, lenders])

  // Short groups are shown whole; long ones one letter at a time.
  const long = list.length > PAGE
  const active = byLetter.has(letter) ? letter : letters[0]
  const visible = long ? byLetter.get(active) : list

  return (
    <div className="space-y-3">
      <a href="#verify" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Search
      </a>
      <h1 className={TITLE}>{BROWSE_TITLES[group]}</h1>

      {long && (
        <div className="sticky top-[calc(3.75rem+1px+env(safe-area-inset-top))] z-20 -mx-4 overflow-x-auto bg-page px-4 py-2 sm:-mx-6 sm:px-6">
          <div className="flex w-max gap-1.5 lg:w-auto lg:flex-wrap" role="group" aria-label="First letter">
            {letters.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={value === active}
                onClick={() => {
                  setLetter(value)
                  setShown(PAGE)
                  window.scrollTo(0, 0)
                }}
                className={`size-11 rounded-full border text-sm font-bold ${
                  value === active ? 'border-brand bg-brand text-white' : 'border-line bg-white'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      )}

      <LenderList label={BROWSE_TITLES[group]} lenders={visible.slice(0, shown)} onOpen={onOpen} />
      {visible.length > shown && (
        <button type="button" onClick={() => setShown(shown + PAGE)} className={`${OUTLINE} w-full`}>
          Show more ({visible.length - shown} left)
        </button>
      )}
    </div>
  )
}

export default function VerifyApp({ onReportApp }) {
  const { lenders, failed } = useLenders()
  const browse = useSyncExternalStore(subscribe, readBrowse)
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(RESULTS)
  const [open, setOpen] = useState(null)
  const [fuzzy, setFuzzy] = useState(null)
  const dialogRef = useRef(null)
  const inputRef = useRef(null)

  // The box updates at once; the list catches up when the phone is free.
  const deferred = useDeferredValue(query.trim())
  const key = plain(deferred)

  const matches = useMemo(() => (lenders && key ? findByName(lenders, key) : []), [lenders, key])
  const noMatch = Boolean(lenders && key && matches.length === 0)

  // Typo tolerance is only fetched when no name matches.
  useEffect(() => {
    if (!noMatch || fuzzy) return
    import('fuse.js').then(({ default: Fuse }) => {
      const index = new Fuse(lenders, {
        keys: ['appName', 'companyName', 'aliases'],
        threshold: 0.25,
        ignoreLocation: true,
        minMatchCharLength: 2,
      })
      setFuzzy(() => (text) => index.search(text, { limit: RESULTS }).map((r) => r.item))
    })
  }, [noMatch, fuzzy, lenders])

  const similar = useMemo(() => (noMatch && fuzzy ? fuzzy(deferred) : []), [noMatch, fuzzy, deferred])
  const results = noMatch ? similar : matches.map((m) => m.lender)

  const counts = useMemo(() => {
    const summary = { approved: 0, unconfirmed: 0, watchlist: 0 }
    for (const lender of lenders ?? []) summary[lender.group] += 1
    return summary
  }, [lenders])

  const openLender = useCallback((lender, title) => setOpen({ lender, title }), [])

  useEffect(() => {
    if (open && !dialogRef.current.open) dialogRef.current.showModal()
  }, [open])

  const close = () => dialogRef.current.close()

  const notFound = (
    <div id="not-found-warning" role="alert" className={`${PANEL} p-5`}>
      <span className="flex size-12 items-center justify-center rounded-full bg-danger-tint text-danger">
        <ShieldAlert className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-3 text-xl font-extrabold break-words">We couldn’t find “{deferred}”</h2>
      <p className="mt-2 max-w-prose text-[15px] leading-relaxed text-muted">
        Our offline list may be out of date. Don’t install the app or share your BVN until you find
        it on the official FCCPC register.
      </p>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <a href={lenderData.sourceUrl} target="_blank" rel="noopener noreferrer" className={PRIMARY}>
          Check the FCCPC register
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
        <button id="report-unlisted-btn" type="button" onClick={() => onReportApp(deferred, '')} className={OUTLINE}>
          <Flag className="size-4" aria-hidden="true" />
          Report this app
        </button>
      </div>
    </div>
  )

  const loading = (
    <p role="status" className={`${PANEL} p-5 text-sm text-muted`}>
      {failed ? 'The lender list did not load. Connect to the internet and reload the page.' : 'Loading the lender list…'}
    </p>
  )

  return (
    <section className="mx-auto max-w-2xl" aria-label="Verify a lender">
      {browse ? (
        lenders ? <Browse key={browse} group={browse} lenders={lenders} onOpen={openLender} /> : loading
      ) : (
        <div className="space-y-4">
          {/* While searching, the results get the room. */}
          <div className={key ? 'sr-only' : 'pt-1'}>
            <h1 className="text-[1.75rem] font-extrabold leading-tight tracking-tight lg:text-4xl">
              Check a lender before you borrow
            </h1>
            <p className="mt-1.5 text-[15px] text-muted">
              Based on the FCCPC page dated {formatDate(lenderData.registerDate)}.
            </p>
          </div>

          <div className="sticky top-[calc(3.75rem+1px+env(safe-area-inset-top))] z-20 -mx-4 bg-page px-4 py-2 sm:-mx-6 sm:px-6">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-brand" aria-hidden="true" />
              <input
                ref={inputRef}
                id="lender-search-input"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setShown(RESULTS)
                }}
                placeholder="App or company name"
                autoComplete="off"
                spellCheck="false"
                aria-label="Search lenders by app or company name"
                className="min-h-14 w-full rounded-full border-2 border-edge bg-white pr-14 pl-12 text-base font-medium placeholder:text-muted focus:border-brand focus-visible:!outline-none"
              />
              {query && (
                <button
                  id="clear-search-btn"
                  type="button"
                  onClick={() => {
                    setQuery('')
                    inputRef.current.focus()
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-1.5 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted"
                >
                  <X className="size-5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {key ? (
            !lenders || (noMatch && !fuzzy) ? (
              loading
            ) : results.length === 0 ? (
              notFound
            ) : (
              <div className="space-y-3">
                {noMatch ? (
                  <p role="status" className="rounded-panel bg-warn-tint p-4 text-sm font-semibold text-warn">
                    No exact match for “{deferred}”. These names are only similar and may be different
                    apps. Compare the company name before you borrow.
                  </p>
                ) : (
                  <p role="status" className={META}>
                    {results.length} {results.length === 1 ? 'match' : 'matches'}
                    {matches[0].rank > 0 && '. Similar names can be different apps, so check the company.'}
                  </p>
                )}
                <LenderList label="Matching lenders" lenders={results.slice(0, shown)} searchKey={key} onOpen={openLender} />
                {results.length > shown && (
                  <button type="button" onClick={() => setShown(shown + PAGE)} className={`${OUTLINE} w-full`}>
                    Show more ({results.length - shown} left)
                  </button>
                )}
                {noMatch && notFound}
              </div>
            )
          ) : (
            <>
              <nav aria-label="Lenders by status" className="grid grid-cols-3 gap-2.5">
                {GROUPS.map((group) => {
                  const meta = STATUS_META[group]
                  return (
                    <a
                      key={group}
                      id={`group-${group}`}
                      href={`#browse-${group}`}
                      className={`${PANEL} flex min-h-24 flex-col items-center justify-center gap-1 px-1 hover:border-brand`}
                    >
                      <meta.Icon className={`size-6 ${meta.tint.split(' ')[1]}`} aria-hidden="true" />
                      <span className="text-xl font-extrabold tabular-nums">{lenders ? counts[group] : '–'}</span>
                      <span className="text-xs font-semibold text-muted">{meta.label}</span>
                    </a>
                  )
                })}
              </nav>

              <div className="space-y-2 pt-1">
                <h2 className={HEADING}>Be careful with these</h2>
                <LenderList label="Lenders to be careful with" lenders={flagged} onOpen={openLender} />
              </div>

              <a href="#browse-all" id="browse-all" className={`${PANEL} flex min-h-16 items-center gap-3 px-4 hover:border-brand`}>
                <List className="size-5 text-brand" aria-hidden="true" />
                <span className="flex-1 font-bold">Browse all lenders A to Z</span>
                <ChevronRight className="size-4 text-muted" aria-hidden="true" />
              </a>
            </>
          )}
        </div>
      )}

      <div className="mt-5 space-y-1">
        <p className={META}>{lenderData.disclaimer}</p>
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
      </div>

      <dialog
        ref={dialogRef}
        className="sheet"
        aria-label={open ? `${open.title} details` : 'Lender details'}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        {open && <LenderDetail {...open} onReportApp={onReportApp} onClose={close} />}
      </dialog>
    </section>
  )
}

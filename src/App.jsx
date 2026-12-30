import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Check, FileWarning, ShieldCheck, SlidersHorizontal, WifiOff } from 'lucide-react'
import LoadGuard from './components/LoadGuard'
import VerifyApp from './components/VerifyApp'

// The other two screens are downloaded the first time they are opened.
const ComplaintBuilder = lazy(() => import('./components/ComplaintBuilder'))
const PermissionGuide = lazy(() => import('./components/PermissionGuide'))

const SECTIONS = [
  { id: 'verify', label: 'Verify', Icon: ShieldCheck },
  { id: 'permissions', label: 'Permissions', Icon: SlidersHorizontal },
  { id: 'report', label: 'Report', Icon: FileWarning },
]

// The section lives in the address, so the phone's Back button works.
const readSection = () => {
  const id = window.location.hash.slice(1)
  return SECTIONS.some((s) => s.id === id) ? id : 'verify'
}

export default function App() {
  const [active, setActive] = useState(readSection)
  const [appName, setAppName] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [online, setOnline] = useState(() => navigator.onLine)
  const [toast, setToast] = useState('')
  const toastTimer = useRef(null)

  // Once opened, a screen stays mounted so nothing typed is lost.
  const [visited, setVisited] = useState(() => new Set([active]))
  if (!visited.has(active)) setVisited(new Set(visited).add(active))

  useEffect(() => {
    const onHash = () => {
      setActive(readSection())
      window.scrollTo(0, 0)
    }
    const onNetwork = () => setOnline(navigator.onLine)
    window.addEventListener('hashchange', onHash)
    window.addEventListener('online', onNetwork)
    window.addEventListener('offline', onNetwork)
    return () => {
      window.removeEventListener('hashchange', onHash)
      window.removeEventListener('online', onNetwork)
      window.removeEventListener('offline', onNetwork)
      window.clearTimeout(toastTimer.current)
    }
  }, [])

  const showToast = useCallback((message) => {
    window.clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = window.setTimeout(() => setToast(''), 2400)
  }, [])

  const go = useCallback((id) => {
    window.location.hash = id
  }, [])

  const reportApp = useCallback(
    (name, company = '') => {
      setAppName(name)
      setCompanyName(company)
      go('report')
      showToast(`Complaint started for ${name}`)
    },
    [go, showToast]
  )

  const links = (className, iconClass) =>
    SECTIONS.map(({ id, label, Icon }) => (
      <a
        key={id}
        id={`tab-${className.name}-${id}`}
        href={`#${id}`}
        aria-current={active === id ? 'page' : undefined}
        className={className.of(active === id)}
      >
        <Icon className={iconClass} aria-hidden="true" />
        {label}
      </a>
    ))

  return (
    <div className="min-h-dvh pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-12">
      <header className="sticky top-0 z-30 border-b border-line bg-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-15 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#verify" className="flex min-h-11 items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-control bg-brand text-white">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold tracking-tight">LoanCheck</span>
          </a>

          <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex">
            {links(
              {
                name: 'desktop',
                of: (on) =>
                  `flex min-h-11 items-center gap-2 rounded-control px-4 text-[15px] font-semibold ${
                    on ? 'bg-brand-tint text-brand' : 'text-muted hover:bg-page hover:text-ink'
                  }`,
              },
              'size-[18px]'
            )}
          </nav>

          <p role="status" className="flex min-w-0 justify-end lg:w-36">
            {!online && (
              <span className="flex items-center gap-1.5 rounded-full bg-warn-tint px-3 py-1.5 text-[13px] font-semibold text-warn">
                <WifiOff className="size-4" aria-hidden="true" />
                Offline
              </span>
            )}
          </p>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 pt-5 sm:px-6 lg:pt-8">
        <div hidden={active !== 'verify'}>
          <VerifyApp onReportApp={reportApp} />
        </div>
        <div hidden={active !== 'permissions'}>
          {visited.has('permissions') && (
            <LoadGuard>
              <Suspense fallback={null}>
              <PermissionGuide onJumpToReport={() => go('report')} />
            </Suspense>
            </LoadGuard>
          )}
        </div>
        <div hidden={active !== 'report'}>
          {visited.has('report') && (
            <LoadGuard>
              <Suspense fallback={null}>
              <ComplaintBuilder
                appName={appName}
                setAppName={setAppName}
                companyName={companyName}
                setCompanyName={setCompanyName}
                onNotify={showToast}
              />
            </Suspense>
            </LoadGuard>
          )}
        </div>
      </main>

      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3">
          {links(
            {
              name: 'mobile',
              of: (on) =>
                `flex min-h-16 flex-col items-center justify-center gap-0.5 text-xs font-semibold [&>svg]:h-8 [&>svg]:w-14 [&>svg]:rounded-full [&>svg]:p-1.5 ${
                  on ? 'text-brand [&>svg]:bg-brand-tint' : 'text-muted'
                }`,
            },
            'size-[22px]'
          )}
        </div>
      </nav>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-6">
        {toast && (
          <span className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white">
            <Check className="size-4 shrink-0" aria-hidden="true" />
            {toast}
          </span>
        )}
      </div>
    </div>
  )
}

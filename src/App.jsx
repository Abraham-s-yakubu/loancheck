import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Check,
  Copy,
  FileWarning,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
  Wifi,
  WifiOff,
} from 'lucide-react'
import lenderData from './data/lenders.json'
import ComplaintBuilder from './components/ComplaintBuilder'
import PermissionGuide from './components/PermissionGuide'
import VerifyApp from './components/VerifyApp'

const FCCPC_EMAIL = 'lenderstaskforce@fccpc.gov.ng'

const NAV_ITEMS = [
  {
    id: 'verify',
    label: 'Verify App',
    shortLabel: 'Verify',
    subtitle: 'FCCPC register lookup',
    Icon: ShieldCheck,
  },
  {
    id: 'permissions',
    label: 'Permission Check',
    shortLabel: 'Permissions',
    subtitle: 'Audit app access',
    Icon: SlidersHorizontal,
  },
  {
    id: 'report',
    label: 'Report Harassment',
    shortLabel: 'Report',
    subtitle: 'FCCPC complaint mail',
    Icon: FileWarning,
  },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('verify')
  const [complaintAppName, setComplaintAppName] = useState('')
  const [complaintCompanyName, setComplaintCompanyName] = useState('')
  const [flaggedPermCount, setFlaggedPermCount] = useState(0)
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [swReady, setSwReady] = useState(false)
  const [toast, setToast] = useState(null)
  const [sidebarEmailCopied, setSidebarEmailCopied] = useState(false)
  const toastTimerRef = useRef(null)

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => {})
    }

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const showToast = useCallback((message) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    setToast({ id: Date.now(), message })
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400)
  }, [])

  const switchTab = useCallback((tabId) => {
    setActiveTab(tabId)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handleReportApp = useCallback((appName, companyName = '') => {
    setComplaintAppName(appName)
    setComplaintCompanyName(companyName)
    setActiveTab('report')
    window.scrollTo({ top: 0, behavior: 'smooth' })
    showToast(`Draft pre-filled for ${appName}`)
  }, [showToast])

  const copyFccpcEmail = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(FCCPC_EMAIL)
      } else {
        throw new Error('Clipboard unavailable')
      }
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = FCCPC_EMAIL
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setSidebarEmailCopied(true)
    showToast('FCCPC email address copied')
    window.setTimeout(() => setSidebarEmailCopied(false), 2000)
  }, [showToast])

  return (
    <div className="min-h-dvh bg-[#f6f7f8] text-[#0f172a]">
      {/* Desktop Left Sidebar Navigation */}
      <aside
        aria-label="Sidebar navigation"
        className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-[#e4e7ec] bg-white lg:flex"
      >
        {/* Brand Lockup */}
        <div className="flex h-16 items-center gap-3 border-b border-[#edf0f4] px-5">
          <button
            id="brand-home-btn-desktop"
            type="button"
            onClick={() => switchTab('verify')}
            className="focus-ring flex cursor-pointer items-center gap-2.5 rounded-lg text-left"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#0a6144] text-white shadow-[0_1px_2px_rgba(10,97,68,0.28)]">
              <ShieldCheck className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-[1.05rem] font-extrabold leading-none tracking-tight text-[#0f172a]">
                LoanCheck
              </span>
              <span className="mt-1 block text-[11px] font-medium text-[#64748b]">
                Nigeria Borrower Safety
              </span>
            </span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="flex-1 px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-[0.06em] uppercase text-[#94a3b8]">
            Workspace
          </p>
          <div role="tablist" aria-label="LoanCheck sections" className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id
              const Icon = item.Icon
              const badge =
                item.id === 'verify'
                  ? lenderData.lenders.length
                  : item.id === 'permissions' && flaggedPermCount > 0
                    ? flaggedPermCount
                    : null

              return (
                <button
                  key={item.id}
                  id={`tab-desktop-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => switchTab(item.id)}
                  className={`focus-ring group relative flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                    isActive
                      ? 'bg-[#f0f9f5] text-[#084d36]'
                      : 'text-[#475569] hover:bg-[#f4f6f8] hover:text-[#0f172a]'
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute top-2 bottom-2 left-0 w-[3px] rounded-r-full bg-[#0a6144]"
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? 'bg-white text-[#0a6144] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-[#d1e9de]'
                        : 'bg-[#f8fafc] text-[#64748b] group-hover:bg-white group-hover:text-[#0f172a]'
                    }`}
                  >
                    <Icon className="h-[17px] w-[17px]" strokeWidth={1.85} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.875rem] font-semibold leading-tight">
                      {item.label}
                    </span>
                    <span
                      className={`mt-0.5 block truncate text-[11px] ${
                        isActive ? 'text-[#2c6b54]' : 'text-[#64748b]'
                      }`}
                    >
                      {item.subtitle}
                    </span>
                  </span>
                  {badge !== null && (
                    <span
                      className={`tabular-nums rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
                        item.id === 'permissions'
                          ? 'bg-rose-100 text-rose-700'
                          : isActive
                            ? 'bg-white text-[#0a6144] ring-1 ring-[#d1e9de]'
                            : 'bg-[#f1f5f9] text-[#475569]'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </nav>

        {/* Bottom Utility Dock */}
        <div className="space-y-3 border-t border-[#edf0f4] p-4">
          <div
            id="offline-indicator"
            role="status"
            title={
              !isOnline
                ? 'Offline Mode — all lender data and tools still work on your device.'
                : swReady
                  ? 'All lender data and assets are cached for offline use.'
                  : 'Lender data is bundled locally on your device.'
            }
            className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${
              !isOnline
                ? 'border-amber-200 bg-amber-50/90 text-amber-900'
                : 'border-[#e4e7ec] bg-[#f8fafc] text-[#0f172a]'
            }`}
          >
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                !isOnline ? 'bg-amber-100 text-amber-700' : 'bg-emerald-50 text-emerald-700'
              }`}
            >
              {!isOnline ? (
                <WifiOff className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Wifi className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold leading-none">
                {!isOnline ? 'Offline Mode' : 'Offline Ready'}
              </p>
              <p className="mt-1 truncate text-[11px] text-[#64748b]">
                {!isOnline ? 'Using cached data' : 'Local database active'}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <button
              id="sidebar-copy-email-btn"
              type="button"
              onClick={copyFccpcEmail}
              className="focus-ring flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[#475569] transition-colors hover:bg-[#f4f6f8] hover:text-[#0f172a]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#64748b]" aria-hidden="true" />
                <span className="truncate font-medium">FCCPC Task Force</span>
              </span>
              {sidebarEmailCopied ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 shrink-0 text-[#94a3b8]" aria-hidden="true" />
              )}
            </button>

            <a
              href={lenderData.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="focus-ring flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[#475569] transition-colors hover:bg-[#f4f6f8] hover:text-[#0f172a]"
            >
              <span className="font-medium">Official FCCPC Portal</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#94a3b8]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </aside>

      {/* Mobile & Tablet Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#e4e7ec] bg-white/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            id="brand-home-btn"
            type="button"
            onClick={() => switchTab('verify')}
            className="focus-ring flex cursor-pointer items-center gap-2.5 rounded-lg text-left"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[#0a6144] text-white">
              <ShieldCheck className="h-[18px] w-[18px]" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="flex items-baseline gap-2">
              <span className="font-display text-[1.05rem] font-extrabold tracking-tight text-[#0f172a]">
                LoanCheck
              </span>
              <span className="hidden text-xs font-medium text-[#64748b] sm:inline">
                Borrower Safety
              </span>
            </span>
          </button>

          <div
            role="status"
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
              !isOnline
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-[#e4e7ec] bg-[#f8fafc] text-[#334155]'
            }`}
          >
            {!isOnline ? (
              <>
                <WifiOff className="h-3.5 w-3.5 text-amber-700" strokeWidth={2} aria-hidden="true" />
                <span>Offline</span>
              </>
            ) : (
              <>
                <Wifi className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} aria-hidden="true" />
                <span>Offline Ready</span>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="lg:pl-[260px]">
        <main className="mx-auto w-full max-w-[1120px] px-4 pt-5 pb-24 sm:px-6 sm:pt-7 lg:px-9 lg:py-8">
          <div role="tabpanel" aria-labelledby="tab-desktop-verify" hidden={activeTab !== 'verify'}>
            <VerifyApp onReportApp={handleReportApp} isActive={activeTab === 'verify'} />
          </div>
          <div
            role="tabpanel"
            aria-labelledby="tab-desktop-permissions"
            hidden={activeTab !== 'permissions'}
          >
            <PermissionGuide
              onCriticalCountChange={setFlaggedPermCount}
              onJumpToReport={() => switchTab('report')}
            />
          </div>
          <div role="tabpanel" aria-labelledby="tab-desktop-report" hidden={activeTab !== 'report'}>
            <ComplaintBuilder
              appName={complaintAppName}
              setAppName={setComplaintAppName}
              companyName={complaintCompanyName}
              setCompanyName={setComplaintCompanyName}
              onNotify={showToast}
            />
          </div>
        </main>
      </div>

      {/* Mobile & Tablet Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="safe-bottom fixed right-0 bottom-0 left-0 z-30 border-t border-[#e4e7ec] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div
          role="tablist"
          aria-label="LoanCheck mobile sections"
          className="mx-auto grid max-w-lg grid-cols-3 gap-1 px-2 pt-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id
            const Icon = item.Icon
            return (
              <button
                key={item.id}
                id={`tab-mobile-${item.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => switchTab(item.id)}
                className={`focus-ring relative flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors ${
                  isActive ? 'text-[#0a6144]' : 'text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                <span
                  className={`relative flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                    isActive ? 'bg-[#e6f5ee]' : 'bg-transparent'
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 2.15 : 1.8} aria-hidden="true" />
                  {item.id === 'permissions' && flaggedPermCount > 0 && (
                    <span className="tabular-nums absolute -top-0.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white">
                      {flaggedPermCount}
                    </span>
                  )}
                </span>
                <span className="truncate">{item.shortLabel}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Global Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="animate-toast fixed bottom-22 left-1/2 z-50 flex items-center gap-2 rounded-full bg-[#0f172a] px-4 py-2.5 text-xs font-semibold text-white shadow-[0_10px_28px_rgba(15,23,42,0.22)] lg:bottom-7"
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white">
            <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
          </span>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  )
}

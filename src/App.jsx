import { useCallback, useEffect, useState } from 'react'
import {
  FileWarning,
  ShieldCheck,
  Smartphone,
  WifiOff,
} from 'lucide-react'
import ComplaintBuilder from './components/ComplaintBuilder'
import PermissionGuide from './components/PermissionGuide'
import VerifyApp from './components/VerifyApp'

const TABS = [
  {
    id: 'verify',
    step: '1',
    label: 'Verify App',
    shortLabel: 'Verify App',
    Icon: ShieldCheck,
  },
  {
    id: 'permissions',
    step: '2',
    label: 'Permission Check',
    shortLabel: 'Permissions',
    Icon: Smartphone,
  },
  {
    id: 'report',
    step: '3',
    label: 'Report Harassment',
    shortLabel: 'Report',
    Icon: FileWarning,
  },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('verify')
  const [complaintAppName, setComplaintAppName] = useState('')
  const [complaintCompanyName, setComplaintCompanyName] = useState('')
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [swReady, setSwReady] = useState(false)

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
    }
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
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#dfe5e2] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <button
            id="brand-home-btn"
            type="button"
            onClick={() => switchTab('verify')}
            className="focus-ring flex cursor-pointer items-center gap-2.5 rounded-xl text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0b5d44] text-white shadow-sm">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block font-display text-lg font-extrabold leading-none tracking-tight text-[#111816]">
                LoanCheck
              </span>
              <span className="mt-0.5 block text-[11px] font-medium text-[#5c6d67]">
                Nigeria Borrower Safety Tool
              </span>
            </div>
          </button>

          {/* Offline Ready Indicator */}
          <div
            id="offline-indicator"
            role="status"
            title={
              !isOnline
                ? 'You are offline. All features continue to work from your device.'
                : swReady
                  ? 'All lender data is cached on your device for offline use.'
                  : 'All lender data is stored locally on your device.'
            }
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold sm:px-3 sm:text-xs ${
              !isOnline
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {!isOnline ? (
              <>
                <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Offline Mode</span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
                <span>Offline Ready</span>
              </>
            )}
          </div>
        </div>

        {/* Desktop / Tablet Top Tab Bar */}
        <nav
          aria-label="Primary navigation"
          className="hidden border-t border-[#edf1ef] bg-[#f8faf9]/90 sm:block"
        >
          <div role="tablist" aria-label="LoanCheck sections" className="mx-auto grid max-w-3xl grid-cols-3 gap-2 px-6 py-2">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id
              const Icon = tab.Icon
              return (
                <button
                  key={tab.id}
                  id={`tab-desktop-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => switchTab(tab.id)}
                  className={`focus-ring inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-white text-[#0b5d44] shadow-[0_1px_3px_rgba(17,24,22,0.08)] ring-1 ring-[#d3ded9]'
                      : 'text-[#52625d] hover:bg-white/60 hover:text-[#111816]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    <span className="tabular-nums mr-1 opacity-70">{tab.step}.</span>
                    {tab.label}
                  </span>
                </button>
              )
            })}
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-28 sm:px-6 sm:pt-7 sm:pb-12">
        <div role="tabpanel" aria-labelledby="tab-desktop-verify" hidden={activeTab !== 'verify'}>
          <VerifyApp onReportApp={handleReportApp} />
        </div>
        <div
          role="tabpanel"
          aria-labelledby="tab-desktop-permissions"
          hidden={activeTab !== 'permissions'}
        >
          <PermissionGuide />
        </div>
        <div role="tabpanel" aria-labelledby="tab-desktop-report" hidden={activeTab !== 'report'}>
          <ComplaintBuilder
            appName={complaintAppName}
            setAppName={setComplaintAppName}
            companyName={complaintCompanyName}
            setCompanyName={setComplaintCompanyName}
          />
        </div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="safe-bottom fixed right-0 bottom-0 left-0 z-30 border-t border-[#dfe5e2] bg-white/95 backdrop-blur-md sm:hidden"
      >
        <div role="tablist" aria-label="LoanCheck mobile sections" className="grid grid-cols-3 gap-1 px-2 pt-1.5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            const Icon = tab.Icon
            return (
              <button
                key={tab.id}
                id={`tab-mobile-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => switchTab(tab.id)}
                className={`focus-ring flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#effaf5] text-[#0b5d44]'
                    : 'text-[#5b6b66] hover:bg-[#f5f7f5]'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${isActive ? 'text-[#0b5d44]' : 'text-[#6a7a74]'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{tab.shortLabel}</span>
              </button>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

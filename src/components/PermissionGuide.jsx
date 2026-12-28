import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Camera,
  ChevronDown,
  Globe,
  Image as ImageIcon,
  MapPin,
  MessageSquareText,
  PhoneCall,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react'

const PERMISSION_GROUPS = [
  {
    id: 'critical',
    title: 'Prohibited Red Flags',
    subtitle: 'Banned under FCCPC DEON Guidelines — never grant these to a loan app.',
    badge: 'Prohibited',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    items: [
      {
        id: 'contacts',
        label: 'Contacts List',
        shortHint: 'Reads your saved phone numbers',
        Icon: Users,
        severity: 'critical',
        abuseReason:
          'Predatory apps copy your entire phonebook so collectors can broadcast shameful messages to your family, boss, and friends if a repayment is delayed.',
      },
      {
        id: 'call_logs',
        label: 'Call Logs',
        shortHint: 'Views incoming and outgoing calls',
        Icon: PhoneCall,
        severity: 'critical',
        abuseReason:
          'Abusive lenders check who you call most frequently to identify close relatives and coworkers, then harass or pressure them.',
      },
      {
        id: 'photos',
        label: 'Photos & Media Gallery',
        shortHint: 'Accesses saved photos and videos',
        Icon: ImageIcon,
        severity: 'critical',
        abuseReason:
          'Rogue recovery agents take personal images from your gallery to create fake defamatory flyers or threaten to share them online.',
      },
      {
        id: 'sms',
        label: 'Read SMS Messages',
        shortHint: 'Scans bank alerts, OTPs, and texts',
        Icon: MessageSquareText,
        severity: 'critical',
        abuseReason:
          'Reading text messages exposes bank alerts, private chats, and one-time passwords (OTPs), putting both your privacy and accounts at risk.',
      },
    ],
  },
  {
    id: 'caution',
    title: 'Caution / Context-Only',
    subtitle: 'Allow only temporarily for a clear verification step.',
    badge: 'Context-Only',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    items: [
      {
        id: 'camera',
        label: 'Camera',
        shortHint: 'Safe only for a live KYC selfie',
        Icon: Camera,
        severity: 'caution',
        abuseReason:
          'Legitimate lenders may need the camera once to capture a live selfie or ID photo. Choose “While using the app” or “Only this time”.',
      },
      {
        id: 'location',
        label: 'Precise Location',
        shortHint: 'Tracks exact GPS coordinates',
        Icon: MapPin,
        severity: 'caution',
        abuseReason:
          'Basic region checks are normal for fraud prevention, but always-on precise GPS tracking is rarely required for consumer loans.',
      },
    ],
  },
  {
    id: 'normal',
    title: 'Standard Permissions',
    subtitle: 'Expected by most legitimate financial apps.',
    badge: 'Normal',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    items: [
      {
        id: 'internet',
        label: 'Internet Access',
        shortHint: 'Connects securely to lender servers',
        Icon: Globe,
        severity: 'normal',
        abuseReason:
          'Required by every digital banking and lending app to fetch loan terms, submit applications, and confirm repayments.',
      },
      {
        id: 'notifications',
        label: 'Push Notifications',
        shortHint: 'Repayment reminders and alerts',
        Icon: Bell,
        severity: 'normal',
        abuseReason:
          'Sends due-date reminders and transaction updates. You can silence or disable notifications in Settings anytime.',
      },
    ],
  },
]

const REVOKE_STEPS = {
  android: [
    'Open Settings, then navigate to Apps.',
    'Select the loan app from your installed list.',
    'Tap Permissions to view active access.',
    'Set Contacts, Call logs, SMS, and Photos & videos to Don’t allow.',
    'Tap Uninstall if the app refuses to work without prohibited access.',
  ],
  ios: [
    'Open Settings and scroll down to Apps (or the app name).',
    'Tap the loan app’s name to inspect privacy settings.',
    'Turn off Contacts and set Photos access to None.',
    'Set Location to Never or Ask Next Time.',
    'Delete the app from your Home Screen if it behaves suspiciously.',
  ],
}

const ALL_ITEMS = PERMISSION_GROUPS.flatMap((group) => group.items)

function RiskGauge({ score, level }) {
  const radius = 58
  const circumference = Math.PI * radius
  const dashOffset = circumference - (Math.max(0, Math.min(100, score)) / 100) * circumference

  const strokeColor =
    level === 'high' ? '#dc2626' : level === 'caution' ? '#d97706' : '#059669'
  const trackColor = '#e9edf1'

  return (
    <div className="relative mx-auto flex w-[164px] flex-col items-center">
      <svg
        viewBox="0 0 148 86"
        className="w-full overflow-visible"
        role="img"
        aria-label={`Risk score ${score} out of 100`}
      >
        <path
          d="M 16 74 A 58 58 0 0 1 132 74"
          fill="none"
          stroke={trackColor}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M 16 74 A 58 58 0 0 1 132 74"
          fill="none"
          stroke={strokeColor}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 360ms cubic-bezier(0.22, 1, 0.36, 1), stroke 220ms ease',
          }}
        />
      </svg>
      <div className="-mt-8 text-center">
        <span className="tabular-nums block font-display text-3xl font-extrabold leading-none text-[#0f172a]">
          {score}
        </span>
        <span className="mt-1 block text-[11px] font-semibold tracking-wider uppercase text-[#64748b]">
          Risk Score
        </span>
      </div>
    </div>
  )
}

export default function PermissionGuide({ onCriticalCountChange, onJumpToReport }) {
  const [selectedIds, setSelectedIds] = useState([])
  const [revokeOpen, setRevokeOpen] = useState(false)
  const [revokePlatform, setRevokePlatform] = useState('android')

  const togglePermission = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const audit = useMemo(() => {
    const critical = ALL_ITEMS.filter(
      (item) => item.severity === 'critical' && selectedIds.includes(item.id)
    ).length
    const caution = ALL_ITEMS.filter(
      (item) => item.severity === 'caution' && selectedIds.includes(item.id)
    ).length
    const normal = ALL_ITEMS.filter(
      (item) => item.severity === 'normal' && selectedIds.includes(item.id)
    ).length

    if (critical > 0) {
      return {
        critical,
        caution,
        normal,
        level: 'high',
        score: Math.min(100, 65 + critical * 8 + caution * 3),
        title: 'High Risk — Predatory App',
        description: `${critical} prohibited permission${
          critical > 1 ? 's' : ''
        } selected. Under FCCPC DEON rules, loan apps are barred from demanding this data. Deny access or uninstall immediately.`,
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
        Icon: ShieldAlert,
        iconClass: 'text-rose-600',
      }
    }

    if (caution > 0) {
      return {
        critical,
        caution,
        normal,
        level: 'caution',
        score: Math.min(58, 30 + caution * 12),
        title: 'Proceed with Caution',
        description:
          'Only allow these temporarily during verification, and double-check the lender on the Verify App screen before proceeding.',
        badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
        Icon: AlertTriangle,
        iconClass: 'text-amber-600',
      }
    }

    return {
      critical,
      caution,
      normal,
      level: 'low',
      score: normal > 0 ? Math.min(16, 6 + normal * 4) : 0,
      title: 'Low Risk',
      description:
        selectedIds.length === 0
          ? 'Switch on every permission a loan app asks for to calculate its privacy risk.'
          : 'Only standard permissions are enabled. Still confirm the lender holds FCCPC approval.',
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      Icon: ShieldCheck,
      iconClass: 'text-emerald-600',
    }
  }, [selectedIds])

  useEffect(() => {
    onCriticalCountChange?.(audit.critical)
  }, [audit.critical, onCriticalCountChange])

  const VerdictIcon = audit.Icon

  return (
    <section className="animate-view space-y-5" aria-labelledby="permissions-heading">
      {/* Header */}
      <div className="space-y-1">
        <h1 id="permissions-heading" className="text-[1.6rem] font-bold text-[#0f172a] sm:text-[1.85rem]">
          Permission Check
        </h1>
        <p className="text-sm text-[#475569]">
          Audit what a loan app requests before you tap Allow. Red flags are banned under FCCPC guidelines.
        </p>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* Right-on-Desktop / Top-on-Mobile Live Risk Meter */}
        <aside
          id="risk-meter-card"
          role="status"
          aria-live="polite"
          className="order-1 rounded-2xl border border-[#e4e7ec] bg-white p-5 lg:sticky lg:top-8 lg:order-2 lg:col-span-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#edf0f4]">
            <span className="text-xs font-semibold tracking-wide uppercase text-[#64748b]">
              Live Risk Meter
            </span>
            {selectedIds.length > 0 && (
              <button
                id="reset-permissions-btn"
                type="button"
                onClick={() => setSelectedIds([])}
                className="focus-ring inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#f1f5f9] hover:text-[#0f172a]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>

          <div className="pt-5">
            <RiskGauge score={audit.score} level={audit.level} />

            <div className="mt-4 text-center">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${audit.badgeClass}`}
              >
                <VerdictIcon className={`h-3.5 w-3.5 ${audit.iconClass}`} aria-hidden="true" />
                {audit.title}
              </span>
              <p className="mt-2.5 text-sm leading-relaxed text-[#475569]">{audit.description}</p>
            </div>
          </div>

          {/* Breakdown Counters */}
          <div className="mt-5 grid grid-cols-3 divide-x divide-[#edf0f4] overflow-hidden rounded-xl border border-[#edf0f4] bg-[#f8fafc] text-center">
            <div className="py-2.5">
              <span className="tabular-nums block text-lg font-bold text-rose-700">
                {audit.critical}
              </span>
              <span className="block text-[11px] font-medium text-[#64748b]">Critical</span>
            </div>
            <div className="py-2.5">
              <span className="tabular-nums block text-lg font-bold text-amber-700">
                {audit.caution}
              </span>
              <span className="block text-[11px] font-medium text-[#64748b]">Caution</span>
            </div>
            <div className="py-2.5">
              <span className="tabular-nums block text-lg font-bold text-emerald-700">
                {audit.normal}
              </span>
              <span className="block text-[11px] font-medium text-[#64748b]">Normal</span>
            </div>
          </div>

          {audit.level === 'high' && (
            <button
              type="button"
              onClick={onJumpToReport}
              className="focus-ring mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
            >
              Report This App to FCCPC
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </aside>

        {/* Left Column: Inset Grouped Permission Switches */}
        <div className="order-2 space-y-4 lg:order-1 lg:col-span-7">
          {PERMISSION_GROUPS.map((group) => (
            <div
              key={group.id}
              className="overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[#edf0f4] px-4 py-3.5 sm:px-5">
                <div className="min-w-0">
                  <h2 className="text-[0.95rem] font-bold text-[#0f172a]">{group.title}</h2>
                  <p className="mt-0.5 text-xs text-[#64748b]">{group.subtitle}</p>
                </div>
                <span
                  className={`shrink-0 whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-semibold ${group.badgeClass}`}
                >
                  {group.badge}
                </span>
              </div>

              <div className="divide-y divide-[#edf0f4]">
                {group.items.map((item) => {
                  const checked = selectedIds.includes(item.id)
                  const ItemIcon = item.Icon

                  const iconTileClass = checked
                    ? item.severity === 'critical'
                      ? 'bg-rose-100 text-rose-700'
                      : item.severity === 'caution'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-100 text-emerald-700'
                    : 'bg-[#f4f6f8] text-[#475569]'

                  const switchTrackClass = checked
                    ? item.severity === 'critical'
                      ? 'bg-rose-600'
                      : item.severity === 'caution'
                        ? 'bg-amber-500'
                        : 'bg-[#0a6144]'
                    : 'bg-[#d0d5dd]'

                  return (
                    <div key={item.id} className={checked && item.severity === 'critical' ? 'bg-rose-50/40' : ''}>
                      <button
                        id={`perm-toggle-${item.id}`}
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        onClick={() => togglePermission(item.id)}
                        className="focus-ring flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#f8fafc] sm:px-5"
                      >
                        <span className="flex min-w-0 items-center gap-3.5">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${iconTileClass}`}
                            aria-hidden="true"
                          >
                            <ItemIcon className="h-[18px] w-[18px]" strokeWidth={1.85} />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[#0f172a]">
                              {item.label}
                            </span>
                            <span className="block text-xs text-[#64748b]">{item.shortHint}</span>
                          </span>
                        </span>

                        {/* iOS-style Sliding Toggle Switch */}
                        <span
                          aria-hidden="true"
                          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200 ${switchTrackClass}`}
                        >
                          <span
                            className={`h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                              checked ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </span>
                      </button>

                      {checked && (
                        <div className="px-4 pb-3.5 sm:px-5 sm:pl-[4.35rem]">
                          <p
                            className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                              item.severity === 'critical'
                                ? 'bg-rose-50 text-rose-950 ring-1 ring-inset ring-rose-200/70'
                                : item.severity === 'caution'
                                  ? 'bg-amber-50 text-amber-950 ring-1 ring-inset ring-amber-200/70'
                                  : 'bg-[#f4f6f8] text-[#334155]'
                            }`}
                          >
                            {item.severity === 'critical' && (
                              <strong className="font-semibold">Why apps abuse this: </strong>
                            )}
                            {item.abuseReason}
                          </p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Collapsible How to Revoke Panel with Platform Tabs */}
          <div className="overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white">
            <button
              id="revoke-guide-toggle"
              type="button"
              aria-expanded={revokeOpen}
              aria-controls="revoke-guide-panel"
              onClick={() => setRevokeOpen((open) => !open)}
              className="focus-ring flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-[#f8fafc] sm:px-5"
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f0f9f5] text-[#0a6144]">
                  <Smartphone className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-[#0f172a]">
                    How to Revoke Permissions on Android &amp; iOS
                  </span>
                  <span className="block text-xs text-[#64748b]">
                    Step-by-step instructions to remove access right now
                  </span>
                </span>
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[#64748b] transition-transform duration-200 ${
                  revokeOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {revokeOpen && (
              <div id="revoke-guide-panel" className="border-t border-[#edf0f4] bg-[#f8fafc] p-4 sm:p-5">
                <div
                  className="mb-4 inline-flex rounded-xl border border-[#e4e7ec] bg-white p-1"
                  role="tablist"
                  aria-label="Phone operating system"
                >
                  {[
                    { id: 'android', label: 'Android' },
                    { id: 'ios', label: 'iPhone (iOS)' },
                  ].map((os) => (
                    <button
                      key={os.id}
                      id={`os-tab-${os.id}`}
                      type="button"
                      role="tab"
                      aria-selected={revokePlatform === os.id}
                      onClick={() => setRevokePlatform(os.id)}
                      className={`focus-ring cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        revokePlatform === os.id
                          ? 'bg-[#0f172a] text-white'
                          : 'text-[#475569] hover:text-[#0f172a]'
                      }`}
                    >
                      {os.label}
                    </button>
                  ))}
                </div>

                <ol className="space-y-2.5">
                  {REVOKE_STEPS[revokePlatform].map((step, index) => (
                    <li key={step} className="flex items-start gap-3 text-sm text-[#334155]">
                      <span className="tabular-nums mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[11px] font-bold text-[#0f172a] ring-1 ring-[#d8dee6]">
                        {index + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

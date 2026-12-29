import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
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
  Smartphone,
  Users,
} from 'lucide-react'
import { DANGER, HEADING, META, PANEL, TITLE } from './ui'

const PERMISSION_GROUPS = [
  {
    id: 'critical',
    title: 'Never allow these',
    subtitle: 'Banned under FCCPC DEON Guidelines — never grant these to a loan app.',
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
    title: 'Allow only for a moment',
    subtitle: 'Allow only temporarily for a clear verification step.',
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
    title: 'Normal',
    subtitle: 'Expected by most legitimate financial apps.',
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

export default function PermissionGuide({ onJumpToReport }) {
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
        title: 'High risk: do not allow',
        description: `${critical} prohibited permission${
          critical > 1 ? 's' : ''
        } selected. Under FCCPC DEON rules, loan apps are barred from demanding this data. Deny access or uninstall immediately.`,
        Icon: ShieldAlert,
      }
    }

    if (caution > 0) {
      return {
        critical,
        caution,
        normal,
        level: 'caution',
        title: 'Proceed with caution',
        description:
          'Only allow these temporarily during verification, and double-check the lender on the Verify screen before proceeding.',
        Icon: AlertTriangle,
      }
    }

    return {
      critical,
      caution,
      normal,
      level: 'low',
      title: selectedIds.length === 0 ? 'What is the app asking for?' : 'Low risk',
      description:
        selectedIds.length === 0
          ? 'Switch on each permission the loan app requests.'
          : 'Only standard permissions are enabled. Still confirm the lender holds FCCPC approval.',
      Icon: selectedIds.length === 0 ? Smartphone : CheckCircle2,
    }
  }, [selectedIds])

  const VerdictIcon = audit.Icon
  const verdictColour =
    selectedIds.length === 0 ? 'bg-brand' : { high: 'bg-danger', caution: 'bg-warn', low: 'bg-safe' }[audit.level]

  return (
    <section className="space-y-4" aria-labelledby="permissions-heading">
      <div>
        <h1 id="permissions-heading" className={TITLE}>Permission check</h1>
        <p className="mt-1 text-[15px] text-muted">See what a loan app should never get, before you tap Allow.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:items-start">
        {/* Stays under the header, so the verdict is visible while switching. */}
        <aside id="risk-meter-card" className="sticky top-[calc(3.75rem+1px+env(safe-area-inset-top))] z-20 -mx-4 bg-page px-4 py-2 sm:-mx-6 sm:px-6 lg:top-24 lg:order-2 lg:col-span-5 lg:m-0 lg:p-0">
          <div className={`on-brand rounded-panel p-4 text-white lg:p-6 ${verdictColour}`}>
            <div role="status" aria-live="polite" className="flex items-center gap-3 lg:block">
              <VerdictIcon className="size-9 shrink-0 lg:mb-3 lg:size-12" strokeWidth={1.75} aria-hidden="true" />
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold leading-tight lg:text-2xl">{audit.title}</h2>
                <p className="text-[13px] font-semibold tabular-nums">
                  {audit.critical} banned, {audit.caution} caution, {audit.normal} normal
                </p>
                <p className="mt-2 hidden text-sm leading-relaxed lg:block">{audit.description}</p>
              </div>
            </div>
            {selectedIds.length > 0 && (
              <div className="mt-3 flex gap-2">
                {audit.level === 'high' && (
                  <button type="button" onClick={onJumpToReport} className={`${DANGER} flex-1 !border-white !bg-white !text-danger`}>
                    Report this app
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  id="reset-permissions-btn"
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border border-white/60 px-4 text-sm font-bold"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Reset
                </button>
              </div>
            )}
          </div>
        </aside>

        <div className="space-y-4 lg:col-span-7">
          <p className="text-sm leading-relaxed text-muted lg:hidden">{audit.description}</p>

          {PERMISSION_GROUPS.map((group) => (
            <div key={group.id} className={`${PANEL} overflow-hidden`}>
              <div className="border-b border-line px-4 py-3">
                <h2 className={HEADING}>{group.title}</h2>
                <p className={META}>{group.subtitle}</p>
              </div>
              <div className="divide-y divide-line">
                {group.items.map((item) => {
                  const checked = selectedIds.includes(item.id)
                  const ItemIcon = item.Icon
                  const tone = {
                    critical: { tint: 'bg-danger-tint text-danger', track: 'bg-danger' },
                    caution: { tint: 'bg-warn-tint text-warn', track: 'bg-warn' },
                    normal: { tint: 'bg-safe-tint text-safe', track: 'bg-safe' },
                  }[item.severity]

                  return (
                    <div key={item.id}>
                      <button
                        id={`perm-toggle-${item.id}`}
                        type="button"
                        role="switch"
                        aria-checked={checked}
                        onClick={() => togglePermission(item.id)}
                        className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left hover:bg-page focus-visible:!-outline-offset-3"
                      >
                        <span className={`flex size-10 shrink-0 items-center justify-center rounded-control ${checked ? tone.tint : 'bg-page text-muted'}`} aria-hidden="true">
                          <ItemIcon className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-bold">{item.label}</span>
                          <span className={`block ${META}`}>{item.shortHint}</span>
                        </span>
                        <span aria-hidden="true" className={`flex h-7 w-12 shrink-0 rounded-full p-0.5 transition-colors ${checked ? tone.track : 'bg-edge'}`}>
                          <span className={`size-6 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : ''}`} />
                        </span>
                      </button>
                      {checked && (
                        <p className={`mx-4 mb-3 rounded-control p-3 text-sm leading-relaxed text-ink ${tone.tint.split(' ')[0]}`}>
                          {item.abuseReason}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}

          <div className={`${PANEL} overflow-hidden`}>
            <button
              id="revoke-guide-toggle"
              type="button"
              aria-expanded={revokeOpen}
              aria-controls="revoke-guide-panel"
              onClick={() => setRevokeOpen((open) => !open)}
              className="flex min-h-16 w-full items-center gap-3 px-4 py-3 text-left focus-visible:!-outline-offset-3"
            >
              <Smartphone className="size-6 shrink-0 text-brand" aria-hidden="true" />
              <span className="flex-1 text-[15px] font-bold">How to remove permissions on your phone</span>
              <ChevronDown className={`size-5 shrink-0 text-muted transition-transform ${revokeOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>

            {revokeOpen && (
              <div id="revoke-guide-panel" className="border-t border-line p-4">
                <div className="mb-4 grid grid-cols-2 gap-1 rounded-panel border border-line p-1" role="group" aria-label="Phone type">
                  {[
                    { id: 'android', label: 'Android' },
                    { id: 'ios', label: 'iPhone' },
                  ].map((os) => (
                    <button
                      key={os.id}
                      id={`os-tab-${os.id}`}
                      type="button"
                      aria-pressed={revokePlatform === os.id}
                      onClick={() => setRevokePlatform(os.id)}
                      className={`min-h-11 rounded-control text-sm font-bold ${revokePlatform === os.id ? 'bg-brand text-white' : 'text-muted'}`}
                    >
                      {os.label}
                    </button>
                  ))}
                </div>
                <ol className="space-y-3">
                  {REVOKE_STEPS[revokePlatform].map((step, index) => (
                    <li key={step} className="flex items-start gap-3 text-sm leading-relaxed">
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xs font-bold text-brand">
                        {index + 1}
                      </span>
                      <span>{step}</span>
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

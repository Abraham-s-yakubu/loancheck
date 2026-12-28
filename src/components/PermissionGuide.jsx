import { useMemo, useState } from 'react'
import {
  AlertTriangle,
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
    title: 'Critical Red Flags',
    subtitle: 'Prohibited under FCCPC DEON Guidelines — deny and uninstall if demanded.',
    badge: 'Prohibited',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    items: [
      {
        id: 'contacts',
        label: 'Contacts List',
        shortHint: 'Access to saved phone numbers',
        Icon: Users,
        severity: 'critical',
        abuseReason:
          'Predatory apps copy your entire phonebook so debt collectors can send shameful broadcast messages to your family, boss, and friends if you miss a payment by even one day.',
      },
      {
        id: 'call_logs',
        label: 'Call Logs',
        shortHint: 'History of incoming & outgoing calls',
        Icon: PhoneCall,
        severity: 'critical',
        abuseReason:
          'Abusive lenders check who you call most often to figure out your closest relatives and coworkers, then pressure or harass those exact people.',
      },
      {
        id: 'photos',
        label: 'Photos & Media Gallery',
        shortHint: 'Saved pictures, videos, and files',
        Icon: ImageIcon,
        severity: 'critical',
        abuseReason:
          'Rogue recovery agents steal personal photos from your gallery to edit them into fake defamatory flyers or threaten to post them online.',
      },
      {
        id: 'sms',
        label: 'Read SMS Messages',
        shortHint: 'Bank alerts, OTPs, and private texts',
        Icon: MessageSquareText,
        severity: 'critical',
        abuseReason:
          'Reading your texts exposes bank alerts, personal chats, and one-time passwords (OTPs), letting shady apps spy on your finances or take over accounts.',
      },
    ],
  },
  {
    id: 'caution',
    title: 'Caution / Context-Only',
    subtitle: 'Only safe if used temporarily for a specific verification step.',
    badge: 'Check Context',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    items: [
      {
        id: 'camera',
        label: 'Camera',
        shortHint: 'Safe only for a live KYC selfie',
        Icon: Camera,
        severity: 'caution',
        abuseReason:
          'Legitimate lenders may ask for camera access once to take a live selfie or snap your ID card. Choose “While using the app” or “Only this time” — never let it run in the background.',
      },
      {
        id: 'location',
        label: 'Precise Location',
        shortHint: 'Exact GPS coordinates',
        Icon: MapPin,
        severity: 'caution',
        abuseReason:
          'Some apps request general location for fraud checks, but precise GPS tracking is rarely required. If an app won’t work without always-on location, be cautious.',
      },
    ],
  },
  {
    id: 'normal',
    title: 'Normal Permissions',
    subtitle: 'Standard features almost every legitimate mobile app needs.',
    badge: 'Normal',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    items: [
      {
        id: 'internet',
        label: 'Internet Access',
        shortHint: 'Connects to loan servers securely',
        Icon: Globe,
        severity: 'normal',
        abuseReason:
          'Every online banking or loan app needs internet access to check your account, display loan terms, and process transfers.',
      },
      {
        id: 'notifications',
        label: 'Push Notifications',
        shortHint: 'Repayment alerts & account updates',
        Icon: Bell,
        severity: 'normal',
        abuseReason:
          'Notifications remind you before a due date or alert you to account changes. You can safely mute or disable them anytime.',
      },
    ],
  },
]

const ALL_ITEMS = PERMISSION_GROUPS.flatMap((group) => group.items)

export default function PermissionGuide() {
  const [selectedIds, setSelectedIds] = useState([])
  const [revokeOpen, setRevokeOpen] = useState(false)

  const togglePermission = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const riskSummary = useMemo(() => {
    const criticalSelected = ALL_ITEMS.filter(
      (item) => item.severity === 'critical' && selectedIds.includes(item.id)
    )
    const cautionSelected = ALL_ITEMS.filter(
      (item) => item.severity === 'caution' && selectedIds.includes(item.id)
    )

    if (criticalSelected.length > 0) {
      return {
        level: 'high',
        title: 'High Risk — Predatory App',
        description: `This app asks for ${criticalSelected.length} prohibited permission${
          criticalSelected.length > 1 ? 's' : ''
        } banned under FCCPC guidelines. Do not accept these requests — cancel installation or revoke access immediately.`,
        meterPercent: Math.min(100, 68 + criticalSelected.length * 8),
        barClass: 'bg-rose-600',
        cardClass: 'border-rose-200 bg-rose-50/90',
        textClass: 'text-rose-950',
        subClass: 'text-rose-900/90',
        iconBg: 'bg-rose-100 text-rose-700',
        Icon: ShieldAlert,
      }
    }

    if (cautionSelected.length > 0) {
      return {
        level: 'caution',
        title: 'Proceed with Caution',
        description:
          'Only allow these permissions temporarily while completing identity verification, and double-check the lender on the Verify App tab first.',
        meterPercent: cautionSelected.length === 1 ? 42 : 56,
        barClass: 'bg-amber-500',
        cardClass: 'border-amber-200 bg-amber-50/90',
        textClass: 'text-amber-950',
        subClass: 'text-amber-900/90',
        iconBg: 'bg-amber-100 text-amber-700',
        Icon: AlertTriangle,
      }
    }

    return {
      level: 'low',
      title: 'Low Risk',
      description:
        selectedIds.length === 0
          ? 'Tap every permission a loan app is asking for below to see if it is safe or a warning sign.'
          : 'Only normal app permissions are selected. Still confirm the lender is FCCPC-approved before borrowing.',
      meterPercent: selectedIds.length === 0 ? 8 : 22,
      barClass: 'bg-emerald-600',
      cardClass: 'border-emerald-200 bg-emerald-50/80',
      textClass: 'text-emerald-950',
      subClass: 'text-emerald-900/90',
      iconBg: 'bg-emerald-100 text-emerald-700',
      Icon: ShieldCheck,
    }
  }, [selectedIds])

  const RiskIcon = riskSummary.Icon

  return (
    <section className="animate-panel space-y-5" aria-labelledby="permissions-heading">
      <div className="space-y-1.5">
        <h1 id="permissions-heading" className="text-2xl font-bold text-[#111816] sm:text-[1.75rem]">
          Check app permissions
        </h1>
        <p className="text-sm leading-relaxed text-[#4b5a55] sm:text-[0.95rem]">
          Tap every permission a loan app requests. We’ll flag anything banned under FCCPC rules in plain English.
        </p>
      </div>

      {/* Live Risk Meter */}
      <div
        id="risk-meter-card"
        role="status"
        aria-live="polite"
        className={`rounded-2xl border p-4 shadow-[0_1px_3px_rgba(17,24,22,0.04)] transition-colors duration-200 sm:p-5 ${riskSummary.cardClass}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${riskSummary.iconBg}`}
            >
              <RiskIcon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-bold tracking-wider uppercase text-[#566661]">
                Live Risk Meter
              </p>
              <h2 className={`text-lg font-bold leading-snug ${riskSummary.textClass}`}>
                {riskSummary.title}
              </h2>
              <p className={`text-sm leading-relaxed ${riskSummary.subClass}`}>
                {riskSummary.description}
              </p>
            </div>
          </div>

          {selectedIds.length > 0 && (
            <button
              id="reset-permissions-btn"
              type="button"
              onClick={() => setSelectedIds([])}
              className="focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-black/10 bg-white/80 px-2.5 py-1.5 text-xs font-semibold text-[#2d3b36] transition-colors hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        {/* Meter Bar */}
        <div className="mt-4">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/10">
            <div
              className={`h-full rounded-full transition-all duration-300 ease-out ${riskSummary.barClass}`}
              style={{ width: `${riskSummary.meterPercent}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#52625d]">
            <span>Low Risk</span>
            <span>Caution</span>
            <span>High Risk</span>
          </div>
        </div>
      </div>

      {/* Permission Groups */}
      <div className="space-y-4">
        {PERMISSION_GROUPS.map((group) => (
          <div
            key={group.id}
            className="rounded-2xl border border-[#dfe5e2] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,22,0.03)] sm:p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#edf1ef]">
              <div>
                <h3 className="text-[0.98rem] font-bold text-[#111816]">{group.title}</h3>
                <p className="mt-0.5 text-xs text-[#5b6b66]">{group.subtitle}</p>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${group.badgeClass}`}
              >
                {group.badge}
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {group.items.map((item) => {
                const checked = selectedIds.includes(item.id)
                const ItemIcon = item.Icon

                const selectedBoxClass =
                  item.severity === 'critical'
                    ? 'border-rose-300 bg-rose-50/70'
                    : item.severity === 'caution'
                      ? 'border-amber-300 bg-amber-50/70'
                      : 'border-emerald-300 bg-emerald-50/60'

                const checkBoxClass =
                  item.severity === 'critical'
                    ? 'border-rose-600 bg-rose-600 text-white'
                    : item.severity === 'caution'
                      ? 'border-amber-600 bg-amber-600 text-white'
                      : 'border-[#0b5d44] bg-[#0b5d44] text-white'

                return (
                  <div key={item.id} className="space-y-0">
                    <button
                      id={`perm-toggle-${item.id}`}
                      type="button"
                      role="checkbox"
                      aria-checked={checked}
                      onClick={() => togglePermission(item.id)}
                      className={`focus-ring flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-all ${
                        checked
                          ? selectedBoxClass
                          : 'border-[#e4eae7] bg-[#f9fbfa] hover:border-[#c8d2cd] hover:bg-[#f2f6f4]'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-bold transition-colors ${
                          checked ? checkBoxClass : 'border-[#b9c6c0] bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {checked ? '✓' : ''}
                      </span>

                      <ItemIcon
                        className={`h-4 w-4 shrink-0 ${
                          checked && item.severity === 'critical'
                            ? 'text-rose-700'
                            : checked && item.severity === 'caution'
                              ? 'text-amber-700'
                              : checked
                                ? 'text-[#0b5d44]'
                                : 'text-[#667570]'
                        }`}
                        aria-hidden="true"
                      />

                      <div className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-[#111816]">
                          {item.label}
                        </span>
                        <span className="block text-xs text-[#5b6b66]">{item.shortHint}</span>
                      </div>
                    </button>

                    {checked && (
                      <p
                        className={`mt-1.5 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed sm:text-[0.8125rem] ${
                          item.severity === 'critical'
                            ? 'bg-rose-100/70 text-rose-950'
                            : item.severity === 'caution'
                              ? 'bg-amber-100/60 text-amber-950'
                              : 'bg-emerald-50 text-emerald-900'
                        }`}
                      >
                        {item.severity === 'critical' && (
                          <strong className="font-semibold">Why predatory apps abuse this: </strong>
                        )}
                        {item.abuseReason}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Collapsible How to Revoke Card */}
      <div className="overflow-hidden rounded-2xl border border-[#dfe5e2] bg-white shadow-[0_1px_2px_rgba(17,24,22,0.03)]">
        <button
          id="revoke-guide-toggle"
          type="button"
          aria-expanded={revokeOpen}
          aria-controls="revoke-guide-panel"
          onClick={() => setRevokeOpen((open) => !open)}
          className="focus-ring flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors hover:bg-[#f7faf8] sm:px-5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#effaf5] text-[#0b5d44]">
              <Smartphone className="h-[18px] w-[18px]" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#111816] sm:text-[0.95rem]">
                How to Revoke Permissions on Android &amp; iOS
              </h3>
              <p className="text-xs text-[#5b6b66]">
                Quick steps to lock down an app you already installed
              </p>
            </div>
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-[#5b6b66] transition-transform duration-200 ${
              revokeOpen ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {revokeOpen && (
          <div
            id="revoke-guide-panel"
            className="grid gap-4 border-t border-[#edf1ef] bg-[#f8faf9] p-4 sm:grid-cols-2 sm:p-5"
          >
            <div className="space-y-2">
              <h4 className="text-xs font-bold tracking-wide uppercase text-[#0b5d44]">Android</h4>
              <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#2f3d38] sm:text-[0.8125rem]">
                <li>Open <strong>Settings</strong>, then tap <strong>Apps</strong>.</li>
                <li>Find and tap the loan app’s name.</li>
                <li>Tap <strong>Permissions</strong>.</li>
                <li>
                  Set <strong>Contacts</strong>, <strong>Call logs</strong>, <strong>SMS</strong>,
                  and <strong>Photos &amp; videos</strong> to <strong>Don’t allow</strong>.
                </li>
                <li>If you no longer need the app, tap <strong>Uninstall</strong>.</li>
              </ol>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold tracking-wide uppercase text-[#0b5d44]">
                iPhone (iOS)
              </h4>
              <ol className="list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#2f3d38] sm:text-[0.8125rem]">
                <li>Open <strong>Settings</strong> and scroll down to <strong>Apps</strong> (or the app name).</li>
                <li>Tap the loan app’s name.</li>
                <li>Switch off <strong>Contacts</strong> and set <strong>Photos</strong> to <strong>None</strong>.</li>
                <li>Set <strong>Location</strong> to <strong>Never</strong> or <strong>Ask Next Time</strong>.</li>
                <li>Return to the home screen and delete the app if it seems suspicious.</li>
              </ol>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

import { useMemo, useState } from 'react'
import {
  Check,
  Clock,
  Copy,
  Mail,
  MessageSquareWarning,
  Paperclip,
  PhoneCall,
  Receipt,
  RotateCcw,
  Store,
} from 'lucide-react'

const FCCPC_EMAIL = 'lenderstaskforce@fccpc.gov.ng'

const VIOLATIONS = [
  'Contact List Harassment',
  'Defamatory Messages to Family/Colleagues',
  'Unauthorized Data Access',
  'Hidden/Excessive Interest',
  'Threats/Intimidation',
]

const EVIDENCE_ITEMS = [
  {
    id: 'screenshots',
    label: 'Screenshots of harassing messages',
    hint: 'Include sender number, date, and full text.',
    Icon: MessageSquareWarning,
  },
  {
    id: 'callers',
    label: 'Caller phone numbers',
    hint: 'Numbers used for threatening calls or WhatsApp texts.',
    Icon: PhoneCall,
  },
  {
    id: 'proof',
    label: 'Proof of loan / repayment',
    hint: 'Transfer receipt, debit alert, or loan summary.',
    Icon: Receipt,
  },
  {
    id: 'store',
    label: 'Screenshot of app on Play Store',
    hint: 'Shows the app icon, exact name, and developer.',
    Icon: Store,
  },
]

const getTodayIso = () => new Date().toISOString().slice(0, 10)

export default function ComplaintBuilder({
  appName,
  setAppName,
  companyName,
  setCompanyName,
  onNotify,
}) {
  const [selectedViolations, setSelectedViolations] = useState([
    'Contact List Harassment',
  ])
  const [incidentDate, setIncidentDate] = useState(getTodayIso())
  const [description, setDescription] = useState('')
  const [fullName, setFullName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [copied, setCopied] = useState(false)
  const [checkedEvidence, setCheckedEvidence] = useState([])

  const toggleViolation = (violation) => {
    setSelectedViolations((prev) =>
      prev.includes(violation)
        ? prev.filter((item) => item !== violation)
        : [...prev, violation]
    )
  }

  const toggleEvidence = (id) => {
    setCheckedEvidence((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const resetForm = () => {
    setAppName('')
    setCompanyName('')
    setSelectedViolations(['Contact List Harassment'])
    setIncidentDate(getTodayIso())
    setDescription('')
    setFullName('')
    setPhoneNumber('')
    setCheckedEvidence([])
    setCopied(false)
    onNotify?.('Complaint form cleared')
  }

  const readiness = useMemo(() => {
    const checks = [
      { label: 'App Name', done: appName.trim().length > 0 },
      { label: 'Violation', done: selectedViolations.length > 0 },
      { label: 'Full Name', done: fullName.trim().length > 0 },
      { label: 'Phone', done: phoneNumber.trim().length > 0 },
    ]
    const completed = checks.filter((c) => c.done).length
    return { checks, completed, total: checks.length }
  }, [appName, fullName, phoneNumber, selectedViolations])

  const emailDraft = useMemo(() => {
    const cleanApp = appName.trim() || '[App Name]'
    const cleanCompany = companyName.trim()
    const cleanName = fullName.trim() || '[Your Full Name]'
    const cleanPhone = phoneNumber.trim() || '[Your Phone Number]'
    const cleanDate = incidentDate
      ? new Date(`${incidentDate}T00:00:00`).toLocaleDateString('en-NG', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        })
      : '[Date of Incident]'
    const violationsList =
      selectedViolations.length > 0
        ? selectedViolations.map((v) => `- ${v}`).join('\n')
        : '- [Select one or more violations]'
    const cleanDesc =
      description.trim() ||
      '[Briefly describe what happened, including any harassing messages sent to you or your contacts, unexpected fees, or threats.]'

    const subject = `Formal Complaint Against ${cleanApp} — Digital Lending Violation`
    const companyLine = cleanCompany ? `\nCompany / Developer Name: ${cleanCompany}` : ''
    const attachedLines =
      checkedEvidence.length > 0
        ? EVIDENCE_ITEMS.filter((item) => checkedEvidence.includes(item.id))
            .map((item) => `- ${item.label}`)
            .join('\n')
        : '- [Attach screenshots, caller numbers, loan receipts, and Play Store screenshot before sending]'

    const body = `To: The Head, Digital Lending Task Force
Federal Competition & Consumer Protection Commission (FCCPC)
Email: ${FCCPC_EMAIL}

Dear Sir/Madam,

I am writing to file a formal complaint against the digital lending app listed below for violating Nigeria's consumer protection and digital lending (DEON) guidelines.

DETAILS OF LENDER
App Name: ${cleanApp}${companyLine}
Date of Incident: ${cleanDate}

REPORTED VIOLATIONS
${violationsList}

SUMMARY OF INCIDENT
${cleanDesc}

REQUEST FOR ASSISTANCE
I kindly request that the Commission investigate this lender, order an immediate stop to all harassment and unlawful data use, and advise on next steps under the DEON Consumer Lending Regulations.

If the lender has an official support channel, I have kept a record of my attempt to resolve the issue directly (or was unable to safely resolve it due to ongoing harassment).

ATTACHED EVIDENCE
${attachedLines}

Yours faithfully,
${cleanName}
Phone Number: ${cleanPhone}`

    return { subject, body }
  }, [
    appName,
    checkedEvidence,
    companyName,
    description,
    fullName,
    incidentDate,
    phoneNumber,
    selectedViolations,
  ])

  const mailtoHref = useMemo(() => {
    const encodedSubject = encodeURIComponent(emailDraft.subject)
    const encodedBody = encodeURIComponent(emailDraft.body)
    return `mailto:${FCCPC_EMAIL}?subject=${encodedSubject}&body=${encodedBody}`
  }, [emailDraft])

  const handleCopy = async () => {
    const fullText = `To: ${FCCPC_EMAIL}\nSubject: ${emailDraft.subject}\n\n${emailDraft.body}`
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(fullText)
      } else {
        throw new Error('Clipboard API unavailable')
      }
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = fullText
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.focus()
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    onNotify?.('Complaint email copied to clipboard')
    window.setTimeout(() => setCopied(false), 2600)
  }

  const evidencePercent = Math.round((checkedEvidence.length / EVIDENCE_ITEMS.length) * 100)

  return (
    <section className="animate-view space-y-5" aria-labelledby="complaint-heading">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 id="complaint-heading" className="text-[1.6rem] font-bold text-[#0f172a] sm:text-[1.85rem]">
            Report Harassment
          </h1>
          <p className="text-sm text-[#475569]">
            Generate a formal complaint email addressed directly to the FCCPC Digital Lending Task Force.
          </p>
        </div>

        <button
          id="reset-complaint-btn"
          type="button"
          onClick={resetForm}
          className="focus-ring inline-flex shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-lg border border-[#e4e7ec] bg-white px-3 py-1.5 text-xs font-semibold text-[#475569] transition-colors hover:bg-[#f8fafc] hover:text-[#0f172a] sm:self-auto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Clear Form
        </button>
      </div>

      {/* 48-Hour Resolution Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#cde5db] bg-[#f2fbf7] px-4 py-3.5 text-sm text-[#123d2e]">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#0a6144] ring-1 ring-inset ring-[#cde5db]">
          <Clock className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
        <p className="leading-relaxed">
          <strong className="font-semibold">Before escalating:</strong> FCCPC guidelines advise
          messaging the lender’s official support channel first and allowing a{' '}
          <strong className="font-semibold">48-hour resolution window</strong>. Attach proof if the
          harassment continues or the lender is unregistered.
        </p>
      </div>

      {/* 2-Column Split Composer Workspace */}
      <div className="grid gap-5 lg:grid-cols-12 lg:items-start">
        {/* Left: Structured Form */}
        <form
          onSubmit={(e) => e.preventDefault()}
          className="divide-y divide-[#edf0f4] overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white lg:col-span-6"
        >
          {/* Section 1: Lender Details */}
          <div className="space-y-4 p-4 sm:p-5">
            <h2 className="text-xs font-bold tracking-wider uppercase text-[#64748b]">
              1. Lender Details
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="complaint-app-name"
                  className="mb-1.5 block text-xs font-semibold text-[#1e293b]"
                >
                  App Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="complaint-app-name"
                  type="text"
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="e.g., Cashlawn App"
                  className="focus-ring w-full rounded-xl border border-[#d0d5dd] bg-[#fafbfc] px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0a6144] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="complaint-company-name"
                  className="mb-1.5 block text-xs font-semibold text-[#1e293b]"
                >
                  Company / Developer{' '}
                  <span className="font-normal text-[#94a3b8]">(Optional)</span>
                </label>
                <input
                  id="complaint-company-name"
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="From Play Store listing"
                  className="focus-ring w-full rounded-xl border border-[#d0d5dd] bg-[#fafbfc] px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0a6144] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Violation Types */}
          <fieldset className="space-y-3 p-4 sm:p-5">
            <legend className="text-xs font-bold tracking-wider uppercase text-[#64748b]">
              2. Violation Type
            </legend>
            <div className="space-y-2">
              {VIOLATIONS.map((violation) => {
                const checked = selectedViolations.includes(violation)
                const safeId = `violation-${violation.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
                return (
                  <label
                    key={violation}
                    htmlFor={safeId}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3.5 py-2.5 text-[0.84rem] font-medium transition-all ${
                      checked
                        ? 'border-[#0a6144]/40 bg-[#f0f9f5] text-[#084d36]'
                        : 'border-[#e4e7ec] bg-white text-[#334155] hover:border-[#cbd5e1] hover:bg-[#f8fafc]'
                    }`}
                  >
                    <input
                      id={safeId}
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleViolation(violation)}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-colors ${
                        checked
                          ? 'border-[#0a6144] bg-[#0a6144] text-white'
                          : 'border-[#cbd5e1] bg-white'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <span>{violation}</span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          {/* Section 3: Incident & Your Details */}
          <div className="space-y-4 p-4 sm:p-5">
            <h2 className="text-xs font-bold tracking-wider uppercase text-[#64748b]">
              3. Incident &amp; Your Contact Info
            </h2>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="complaint-date"
                  className="mb-1.5 block text-xs font-semibold text-[#1e293b]"
                >
                  Date of Incident
                </label>
                <input
                  id="complaint-date"
                  type="date"
                  value={incidentDate}
                  onChange={(e) => setIncidentDate(e.target.value)}
                  className="focus-ring w-full rounded-xl border border-[#d0d5dd] bg-[#fafbfc] px-3.5 py-2.5 text-sm text-[#0f172a] transition-colors focus:border-[#0a6144] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="complaint-phone"
                  className="mb-1.5 block text-xs font-semibold text-[#1e293b]"
                >
                  Your Phone Number
                </label>
                <input
                  id="complaint-phone"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g., 0803 000 0000"
                  className="focus-ring w-full rounded-xl border border-[#d0d5dd] bg-[#fafbfc] px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0a6144] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="complaint-full-name"
                className="mb-1.5 block text-xs font-semibold text-[#1e293b]"
              >
                Your Full Name
              </label>
              <input
                id="complaint-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="First and last name"
                className="focus-ring w-full rounded-xl border border-[#d0d5dd] bg-[#fafbfc] px-3.5 py-2.5 text-sm text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0a6144] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="complaint-description"
                className="mb-1.5 block text-xs font-semibold text-[#1e293b]"
              >
                Brief Description
              </label>
              <textarea
                id="complaint-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe when the harassment began, who was contacted, and any threats or unexpected fees."
                className="focus-ring w-full resize-y rounded-xl border border-[#d0d5dd] bg-[#fafbfc] px-3.5 py-2.5 text-sm leading-relaxed text-[#0f172a] placeholder:text-[#94a3b8] transition-colors focus:border-[#0a6144] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </form>

        {/* Right: Sticky Email Composer + Evidence Checklist */}
        <div className="space-y-4 lg:sticky lg:top-8 lg:col-span-6">
          {/* Email Composer Card */}
          <div className="overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white">
            {/* Composer Chrome Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf0f4] bg-[#f8fafc] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#0a6144]" aria-hidden="true" />
                <span className="text-xs font-bold text-[#0f172a]">Complaint Email Preview</span>
              </div>
              <span className="tabular-nums text-[11px] font-semibold text-[#64748b]">
                {readiness.completed}/{readiness.total} fields ready
              </span>
            </div>

            {/* Headers (To / Subject) */}
            <div className="divide-y divide-[#edf0f4] border-b border-[#edf0f4] text-xs">
              <div className="flex items-center gap-2.5 px-4 py-2.5 sm:px-5">
                <span className="w-14 shrink-0 font-medium text-[#64748b]">To</span>
                <span className="inline-flex items-center rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-2 py-0.5 font-medium text-[#0f172a]">
                  {FCCPC_EMAIL}
                </span>
              </div>
              <div className="flex items-start gap-2.5 px-4 py-2.5 sm:px-5">
                <span className="w-14 shrink-0 font-medium text-[#64748b]">Subject</span>
                <span className="font-semibold text-[#0f172a]">{emailDraft.subject}</span>
              </div>
            </div>

            {/* Body */}
            <div className="clean-scroll max-h-[340px] overflow-y-auto px-4 py-4 sm:px-5">
              <pre className="whitespace-pre-wrap break-words font-sans text-[0.8125rem] leading-relaxed text-[#334155]">
                {emailDraft.body}
              </pre>
            </div>

            {/* Composer Actions */}
            <div className="border-t border-[#edf0f4] bg-[#fafbfc] p-4 sm:px-5">
              <div className="flex flex-col gap-2 sm:flex-row">
                <a
                  id="open-email-app-btn"
                  href={mailtoHref}
                  className="focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0a6144] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#084d36]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Open in Email App
                </a>
                <button
                  id="copy-email-btn"
                  type="button"
                  onClick={handleCopy}
                  className={`focus-ring inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                    copied
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-[#d0d5dd] bg-white text-[#0f172a] hover:border-[#94a3b8] hover:bg-[#f8fafc]'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      Copy Email Text
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Evidence Attachment Checklist */}
          <div className="overflow-hidden rounded-2xl border border-[#e4e7ec] bg-white">
            <div className="border-b border-[#edf0f4] px-4 py-3.5 sm:px-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f4f6f8] text-[#0f172a]">
                    <Paperclip className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[#0f172a]">
                      Evidence Attachment Checklist
                    </h3>
                    <p className="text-xs text-[#64748b]">
                      Attach these files in your email app before sending
                    </p>
                  </div>
                </div>
                <span className="tabular-nums rounded-md bg-[#f1f5f9] px-2 py-0.5 text-xs font-bold text-[#0f172a]">
                  {checkedEvidence.length}/{EVIDENCE_ITEMS.length}
                </span>
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#edf0f4]">
                <div
                  className="h-full rounded-full bg-[#0a6144] transition-all duration-300 ease-out"
                  style={{ width: `${evidencePercent}%` }}
                />
              </div>
            </div>

            <ul className="divide-y divide-[#edf0f4]">
              {EVIDENCE_ITEMS.map((item) => {
                const done = checkedEvidence.includes(item.id)
                const ItemIcon = item.Icon
                return (
                  <li key={item.id}>
                    <label
                      htmlFor={`evidence-${item.id}`}
                      className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors sm:px-5 ${
                        done ? 'bg-[#f4fbf7]' : 'hover:bg-[#f8fafc]'
                      }`}
                    >
                      <input
                        id={`evidence-${item.id}`}
                        type="checkbox"
                        checked={done}
                        onChange={() => toggleEvidence(item.id)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-md border transition-colors ${
                          done
                            ? 'border-[#0a6144] bg-[#0a6144] text-white'
                            : 'border-[#cbd5e1] bg-white'
                        }`}
                      >
                        {done && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <ItemIcon
                        className={`h-4 w-4 shrink-0 ${done ? 'text-[#0a6144]' : 'text-[#94a3b8]'}`}
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={`block text-[0.84rem] font-semibold ${
                            done
                              ? 'text-[#084d36] line-through decoration-[#0a6144]/50'
                              : 'text-[#0f172a]'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="block text-xs text-[#64748b]">{item.hint}</span>
                      </span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

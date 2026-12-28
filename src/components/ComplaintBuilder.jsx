import { useMemo, useState } from 'react'
import {
  Check,
  Copy,
  Info,
  Mail,
  Paperclip,
  RotateCcw,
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
    hint: 'Include sender number, date, and full message text.',
  },
  {
    id: 'callers',
    label: 'Caller phone numbers',
    hint: 'List numbers used for threatening calls or WhatsApp texts.',
  },
  {
    id: 'proof',
    label: 'Proof of loan / repayment',
    hint: 'Bank transfer receipt, debit alert, or in-app loan summary.',
  },
  {
    id: 'store',
    label: 'Screenshot of app on Play Store',
    hint: 'Shows the app logo, exact name, and developer listed.',
  },
]

const getTodayIso = () => new Date().toISOString().slice(0, 10)

export default function ComplaintBuilder({
  appName,
  setAppName,
  companyName,
  setCompanyName,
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
  }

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
    window.setTimeout(() => setCopied(false), 2600)
  }

  return (
    <section className="animate-panel space-y-5" aria-labelledby="complaint-heading">
      <div className="space-y-1.5">
        <h1 id="complaint-heading" className="text-2xl font-bold text-[#111816] sm:text-[1.75rem]">
          Report loan app harassment
        </h1>
        <p className="text-sm leading-relaxed text-[#4b5a55] sm:text-[0.95rem]">
          Fill in the details below to generate a ready-to-send formal complaint to the FCCPC Task Force.
        </p>
      </div>

      {/* 48-hour Info Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#b9ddd0] bg-[#effaf5] px-4 py-3.5 text-sm text-[#143d30]">
        <Info className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0b5d44]" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="font-semibold">Quick tip before sending:</strong> FCCPC guidelines
          recommend first messaging the lender’s official support email and giving them a{' '}
          <strong>48-hour resolution window</strong>. If they ignore you, keep harassing you, or
          operate illegally, send this email with your proof attached.
        </p>
      </div>

      {/* Form Card */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="space-y-4 rounded-2xl border border-[#dfe5e2] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,22,0.03)] sm:p-5"
      >
        <div className="flex items-center justify-between border-b border-[#edf1ef] pb-3">
          <h2 className="text-base font-bold text-[#111816]">Complaint Details</h2>
          <button
            id="reset-complaint-btn"
            type="button"
            onClick={resetForm}
            className="focus-ring inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#54645f] transition-colors hover:bg-[#f1f5f3] hover:text-[#111816]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Form
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="complaint-app-name"
              className="mb-1.5 block text-xs font-semibold text-[#23312d]"
            >
              App Name <span className="text-rose-600">*</span>
            </label>
            <input
              id="complaint-app-name"
              type="text"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="e.g., Cashlawn App"
              className="focus-ring w-full rounded-xl border border-[#cfd8d4] bg-[#f8faf9] px-3.5 py-2.5 text-sm text-[#111816] placeholder:text-[#7c8a85] transition-colors focus:border-[#0b5d44] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="complaint-company-name"
              className="mb-1.5 block text-xs font-semibold text-[#23312d]"
            >
              Company / Developer Name <span className="font-normal text-[#6a7974]">(Optional)</span>
            </label>
            <input
              id="complaint-company-name"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Listed on Play Store"
              className="focus-ring w-full rounded-xl border border-[#cfd8d4] bg-[#f8faf9] px-3.5 py-2.5 text-sm text-[#111816] placeholder:text-[#7c8a85] transition-colors focus:border-[#0b5d44] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        {/* Violations Multi-Select */}
        <fieldset>
          <legend className="mb-2 text-xs font-semibold text-[#23312d]">
            Violation Type <span className="font-normal text-[#6a7974]">(Select all that apply)</span>
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {VIOLATIONS.map((violation) => {
              const checked = selectedViolations.includes(violation)
              const safeId = `violation-${violation.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
              return (
                <label
                  key={violation}
                  htmlFor={safeId}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-xs font-medium transition-all sm:text-[0.8125rem] ${
                    checked
                      ? 'border-[#0b5d44] bg-[#effaf5] text-[#0c3d2d]'
                      : 'border-[#e0e6e3] bg-[#f9fbfa] text-[#35443f] hover:border-[#c3cdc8]'
                  }`}
                >
                  <input
                    id={safeId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleViolation(violation)}
                    className="h-4 w-4 shrink-0 rounded accent-[#0b5d44]"
                  />
                  <span>{violation}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="complaint-date"
              className="mb-1.5 block text-xs font-semibold text-[#23312d]"
            >
              Date of Incident
            </label>
            <input
              id="complaint-date"
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="focus-ring w-full rounded-xl border border-[#cfd8d4] bg-[#f8faf9] px-3.5 py-2.5 text-sm text-[#111816] transition-colors focus:border-[#0b5d44] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="complaint-phone"
              className="mb-1.5 block text-xs font-semibold text-[#23312d]"
            >
              Your Phone Number
            </label>
            <input
              id="complaint-phone"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="e.g., 0803 000 0000"
              className="focus-ring w-full rounded-xl border border-[#cfd8d4] bg-[#f8faf9] px-3.5 py-2.5 text-sm text-[#111816] placeholder:text-[#7c8a85] transition-colors focus:border-[#0b5d44] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="complaint-full-name"
            className="mb-1.5 block text-xs font-semibold text-[#23312d]"
          >
            Your Full Name
          </label>
          <input
            id="complaint-full-name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="First and last name"
            className="focus-ring w-full rounded-xl border border-[#cfd8d4] bg-[#f8faf9] px-3.5 py-2.5 text-sm text-[#111816] placeholder:text-[#7c8a85] transition-colors focus:border-[#0b5d44] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="complaint-description"
            className="mb-1.5 block text-xs font-semibold text-[#23312d]"
          >
            Brief Description of What Happened
          </label>
          <textarea
            id="complaint-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Explain when the harassment started, whether they contacted your family or coworkers, and any threats or hidden fees."
            className="focus-ring w-full resize-y rounded-xl border border-[#cfd8d4] bg-[#f8faf9] px-3.5 py-2.5 text-sm leading-relaxed text-[#111816] placeholder:text-[#7c8a85] transition-colors focus:border-[#0b5d44] focus:bg-white focus:outline-none"
          />
        </div>
      </form>

      {/* Email Preview & Actions */}
      <div className="rounded-2xl border border-[#dfe5e2] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,22,0.03)] sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#edf1ef] pb-3">
          <div>
            <h2 className="text-base font-bold text-[#111816]">Email Preview</h2>
            <p className="text-xs text-[#5b6b66]">
              Ready to send to <span className="font-semibold text-[#1f2e2a]">{FCCPC_EMAIL}</span>
            </p>
          </div>
          <span className="rounded-full bg-[#f1f5f3] px-2.5 py-1 text-[11px] font-semibold text-[#4b5a55]">
            Auto-generated
          </span>
        </div>

        <div className="mt-3 space-y-2 rounded-xl border border-[#e3e9e6] bg-[#f8faf9] p-3.5 text-xs sm:text-[0.8125rem]">
          <p className="text-[#4b5a55]">
            <strong className="text-[#111816]">To:</strong> {FCCPC_EMAIL}
          </p>
          <p className="text-[#4b5a55]">
            <strong className="text-[#111816]">Subject:</strong> {emailDraft.subject}
          </p>
          <hr className="border-[#dfe5e2]" />
          <pre className="whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[#22302c] sm:text-[0.8125rem]">
            {emailDraft.body}
          </pre>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <a
            id="open-email-app-btn"
            href={mailtoHref}
            className="focus-ring inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0b5d44] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#094a37]"
          >
            <Mail className="h-4 w-4" aria-hidden="true" />
            Open in Email App
          </a>
          <button
            id="copy-email-btn"
            type="button"
            onClick={handleCopy}
            className={`focus-ring inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${
              copied
                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                : 'border-[#c8d2cd] bg-white text-[#192622] hover:border-[#0b5d44] hover:bg-[#f5f9f7]'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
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

      {/* Evidence Attachment Checklist */}
      <div className="rounded-2xl border border-[#dfe5e2] bg-white p-4 shadow-[0_1px_2px_rgba(17,24,22,0.03)] sm:p-5">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#edf1ef]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#effaf5] text-[#0b5d44]">
              <Paperclip className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#111816] sm:text-[0.95rem]">
                Evidence Attachment Checklist
              </h3>
              <p className="text-xs text-[#5b6b66]">
                Remember to attach these files before hitting send
              </p>
            </div>
          </div>
          <span className="tabular-nums rounded-full bg-[#f1f5f3] px-2.5 py-1 text-[11px] font-bold text-[#0b5d44]">
            {checkedEvidence.length}/{EVIDENCE_ITEMS.length}
          </span>
        </div>

        <ul className="mt-3 space-y-2">
          {EVIDENCE_ITEMS.map((item) => {
            const done = checkedEvidence.includes(item.id)
            return (
              <li key={item.id}>
                <label
                  htmlFor={`evidence-${item.id}`}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 transition-all ${
                    done
                      ? 'border-emerald-200 bg-emerald-50/70'
                      : 'border-[#e4eae7] bg-[#f9fbfa] hover:border-[#c8d2cd]'
                  }`}
                >
                  <input
                    id={`evidence-${item.id}`}
                    type="checkbox"
                    checked={done}
                    onChange={() => toggleEvidence(item.id)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#0b5d44]"
                  />
                  <div>
                    <span
                      className={`block text-sm font-semibold ${
                        done ? 'text-emerald-900 line-through decoration-emerald-600/60' : 'text-[#111816]'
                      }`}
                    >
                      {item.label}
                    </span>
                    <span className="block text-xs text-[#5b6b66]">{item.hint}</span>
                  </div>
                </label>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

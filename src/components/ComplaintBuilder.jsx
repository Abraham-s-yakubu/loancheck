import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Mail,
  MessageSquareWarning,
  PhoneCall,
  Receipt,
  RotateCcw,
  Store,
} from 'lucide-react'
import { copyText } from '../clipboard'
import { FIELD, HEADING, LABEL, META, OUTLINE, PANEL, PRIMARY, TITLE } from './ui'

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

// The phone's own date; toISOString() would give yesterday just after midnight.
const getTodayIso = () => new Date().toLocaleDateString('en-CA')

const STEPS = ['Details', 'Evidence', 'Send']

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
  const [step, setStep] = useState(0)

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
    setStep(0)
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
    if (!(await copyText(fullText))) {
      onNotify?.('Could not copy. Select the text and copy it yourself.')
      return
    }
    setCopied(true)
    onNotify?.('Complaint email copied to clipboard')
    window.setTimeout(() => setCopied(false), 2600)
  }

  const missing = readiness.checks.filter((c) => !c.done).map((c) => c.label.toLowerCase())

  const goTo = (next) => {
    setStep(next)
    window.scrollTo(0, 0)
  }

  // On phones only the current step shows.
  const onStep = (n) => (step === n ? '' : 'max-lg:hidden')

  const field = (id, label, value, set, props) => (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <input id={id} value={value} onChange={(e) => set(e.target.value)} className={FIELD} {...props} />
    </div>
  )

  const choice = (id, checked, toggle, label, hint, Icon) => (
    <label
      key={id}
      htmlFor={id}
      className={`flex min-h-12 items-center gap-3 rounded-control border px-3.5 py-2.5 has-focus-visible:outline-3 has-focus-visible:outline-brand ${
        checked ? 'border-brand bg-brand-tint' : 'border-edge bg-white'
      }`}
    >
      <input id={id} type="checkbox" checked={checked} onChange={toggle} className="sr-only" />
      {Icon && <Icon className="size-5 shrink-0 text-brand" aria-hidden="true" />}
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold">{label}</span>
        {hint && <span className={`block ${META}`}>{hint}</span>}
      </span>
      <span
        aria-hidden="true"
        className={`flex size-6 shrink-0 items-center justify-center rounded-md border ${
          checked ? 'border-brand bg-brand text-white' : 'border-edge bg-white'
        }`}
      >
        {checked && <Check className="size-4" strokeWidth={3} />}
      </span>
    </label>
  )

  return (
    <section className="space-y-4" aria-labelledby="complaint-heading">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 id="complaint-heading" className={TITLE}>Report harassment</h1>
          <p className="mt-1 text-[15px] text-muted">Write a complaint to the FCCPC lending task force.</p>
        </div>
        <button id="reset-complaint-btn" type="button" onClick={resetForm} className={`${OUTLINE} shrink-0 !px-3`}>
          <RotateCcw className="size-4" aria-hidden="true" />
          <span className="max-sm:sr-only">Clear form</span>
        </button>
      </div>

      <ol className="grid grid-cols-3 gap-2 lg:hidden">
        {STEPS.map((name, n) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => goTo(n)}
              aria-current={step === n ? 'step' : undefined}
              className={`min-h-11 w-full border-b-4 text-sm font-bold ${
                step === n ? 'border-brand text-brand' : n < step ? 'border-brand/40 text-muted' : 'border-line text-muted'
              }`}
            >
              {n + 1}. {name}
            </button>
          </li>
        ))}
      </ol>

      <div className="grid gap-4 lg:grid-cols-2 lg:items-start">
        <div className={`space-y-4 ${step === 2 ? 'max-lg:hidden' : ''}`}>
          <form onSubmit={(e) => e.preventDefault()} className={`space-y-4 ${onStep(0)}`}>
            <div className="flex items-start gap-3 rounded-panel bg-brand-tint p-4 text-sm leading-relaxed">
              <Clock className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
              <p>Message the lender’s official support first and give them 48 hours. Report if it continues or the lender is unregistered.</p>
            </div>

            <div className={`${PANEL} space-y-4 p-4`}>
              <h2 className={HEADING}>The lender</h2>
              {field('complaint-app-name', 'App name', appName, setAppName, { type: 'text' })}
              {field('complaint-company-name', 'Company or developer (optional)', companyName, setCompanyName, { type: 'text', placeholder: 'From the Play Store listing' })}
            </div>

            <fieldset className={`${PANEL} space-y-2 p-4`}>
              <legend className="sr-only">What happened</legend>
              <h2 className={`${HEADING} pb-1`} aria-hidden="true">What happened</h2>
              {VIOLATIONS.map((violation) =>
                choice(
                  `violation-${violation.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
                  selectedViolations.includes(violation),
                  () => toggleViolation(violation),
                  violation
                )
              )}
            </fieldset>

            <div className={`${PANEL} space-y-4 p-4`}>
              <h2 className={HEADING}>You and the incident</h2>
              {field('complaint-full-name', 'Your full name', fullName, setFullName, { type: 'text', autoComplete: 'name' })}
              {field('complaint-phone', 'Your phone number', phoneNumber, setPhoneNumber, { type: 'tel', autoComplete: 'tel', placeholder: '0803 000 0000' })}
              {field('complaint-date', 'Date it happened', incidentDate, setIncidentDate, { type: 'date' })}
              <div>
                <label htmlFor="complaint-description" className={LABEL}>Description</label>
                <textarea
                  id="complaint-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="When it began, who was contacted, any threats or fees"
                  className={FIELD}
                />
              </div>
            </div>
          </form>

          <div className={`${PANEL} space-y-2 p-4 ${onStep(1)}`}>
            <h2 className={HEADING}>Evidence to attach</h2>
            <p className={`${META} pb-1`}>
              Tick what you have ({checkedEvidence.length} of {EVIDENCE_ITEMS.length}). Attach the files in your email app.
            </p>
            {EVIDENCE_ITEMS.map((item) =>
              choice(`evidence-${item.id}`, checkedEvidence.includes(item.id), () => toggleEvidence(item.id), item.label, item.hint, item.Icon)
            )}
          </div>
        </div>

        <div className={`space-y-3 lg:sticky lg:top-24 ${onStep(2)}`}>
          {missing.length > 0 && (
            <p className="rounded-panel bg-warn-tint p-3 text-sm font-semibold text-warn">
              Still missing: {missing.join(', ')}.
            </p>
          )}
          <div className={`${PANEL} overflow-hidden`}>
            <div className="space-y-1 border-b border-line bg-brand-tint p-4 text-sm break-words">
              <p><span className="text-muted">To </span><span className="font-semibold">{FCCPC_EMAIL}</span></p>
              <p className="font-bold">{emailDraft.subject}</p>
            </div>
            <pre tabIndex={0} aria-label="Email text" className="max-h-80 overflow-y-auto p-4 font-sans text-sm leading-relaxed break-words whitespace-pre-wrap">
              {emailDraft.body}
            </pre>
          </div>
          <a id="open-email-app-btn" href={mailtoHref} className={`${PRIMARY} w-full`}>
            <Mail className="size-4" aria-hidden="true" />
            Open in email app
          </a>
          <button id="copy-email-btn" type="button" onClick={handleCopy} className={`${OUTLINE} w-full`}>
            {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
            {copied ? 'Copied' : 'Copy email text'}
          </button>
        </div>
      </div>

      <div className="flex gap-2.5 lg:hidden">
        {step > 0 && (
          <button type="button" onClick={() => goTo(step - 1)} className={OUTLINE}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back
          </button>
        )}
        {step < 2 && (
          <button type="button" onClick={() => goTo(step + 1)} className={`${PRIMARY} flex-1`}>
            Next: {STEPS[step + 1].toLowerCase()}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  )
}

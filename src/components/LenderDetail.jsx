import { CheckCircle2, ExternalLink, Flag, ShieldAlert, X } from 'lucide-react'
import { lenderData } from '../lenders'
import { STATUS_META } from './status'
import { DANGER, HEADING, META, OUTLINE } from './ui'

export default function LenderDetail({ lender, title, onReportApp, onClose }) {
  const meta = STATUS_META[lender.status] ?? STATUS_META.unconfirmed
  const StatusIcon = meta.Icon
  const isWatchlist = lender.status === 'watchlist'
  const cleanCompany = lender.companyName.startsWith('Unknown') ? '' : lender.companyName

  const tips = isWatchlist
    ? [
        'Do not install this app, especially via APK links shared on WhatsApp or SMS.',
        'Never share your BVN, ID photos, or phone contacts with delisted operators.',
        'Keep screenshots of any calls or messages and report them to the FCCPC Task Force.',
      ]
    : lender.status === 'unconfirmed'
      ? [
          'Find the company on the live FCCPC register before you borrow.',
          'Refuse any app permission asking for Contacts, Call Logs, SMS, or Photos.',
          'Save a screenshot of the exact interest rate and repayment date before borrowing.',
        ]
      : [
          'Verify the developer name on Google Play matches the registered company above.',
          'Legitimate lenders are barred from contacting your family or coworkers for recovery.',
          'Read the total repayment schedule and fees before accepting any loan offer.',
        ]

  return (
    <>
      <div className={`on-brand px-5 pt-4 pb-5 text-white ${meta.solid}`}>
        <div className="flex items-start justify-between gap-3">
          <StatusIcon className="size-11" strokeWidth={1.75} aria-hidden="true" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-sm font-semibold">{meta.fullLabel}</p>
        <h2 className="text-2xl font-extrabold tracking-tight break-words">{title}</h2>
        <p className="text-sm">{lender.companyName}</p>
      </div>

      <div className="space-y-5 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <div className="space-y-2 text-[15px] leading-relaxed">
          <p>{lender.summary}</p>
          <p className="text-muted">{lender.notes}</p>
          {lender.aliases.length > (lender.fromList ? 1 : 0) && (
            <p className={META}>
              {lender.fromList ? 'Apps listed under this company: ' : 'Also searched as '}
              {lender.aliases.join(', ')}
            </p>
          )}
        </div>

        <div className="border-t border-line pt-4">
          <h3 className={HEADING}>Before you borrow</h3>
          <ul className="mt-3 space-y-3">
            {tips.map((tip) => (
              <li key={tip} className="flex items-start gap-3 text-sm leading-relaxed">
                {isWatchlist ? (
                  <ShieldAlert className="mt-0.5 size-[18px] shrink-0 text-danger" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="mt-0.5 size-[18px] shrink-0 text-brand" aria-hidden="true" />
                )}
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid gap-2.5">
          <button
            type="button"
            onClick={() => {
              onClose()
              onReportApp(title, cleanCompany)
            }}
            className={isWatchlist ? DANGER : OUTLINE}
          >
            <Flag className="size-4" aria-hidden="true" />
            Report this app
          </button>
          <a href={lenderData.sourceUrl} target="_blank" rel="noopener noreferrer" className={OUTLINE}>
            Check the FCCPC portal
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </>
  )
}

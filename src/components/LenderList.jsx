import { memo } from 'react'
import { ChevronRight } from 'lucide-react'
import { titleFor } from '../lenders'
import { STATUS_META } from './status'
import { META, PANEL } from './ui'

const Row = memo(function Row({ lender, title, onOpen }) {
  const meta = STATUS_META[lender.status] ?? STATUS_META.unconfirmed
  const more = lender.fromList ? lender.aliases.length - 1 : 0

  return (
    <li>
      <button
        id={`lender-row-${lender.id}`}
        type="button"
        onClick={() => onOpen(lender, title)}
        aria-haspopup="dialog"
        className="flex min-h-17 w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-page focus-visible:!-outline-offset-3 active:bg-brand-tint"
      >
        <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${meta.tint}`}>
          <meta.Icon className="size-5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1 break-words">
          <span className="block font-bold leading-snug">{title}</span>
          <span className={`block ${META}`}>{lender.companyName}</span>
          <span className="mt-0.5 flex flex-wrap gap-x-3 text-xs">
            <span className={`font-bold ${meta.tint.split(' ')[1]}`}>{meta.label}</span>
            {more > 0 && (
              <span className="text-muted">
                +{more} {more === 1 ? 'app' : 'apps'}
              </span>
            )}
          </span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
      </button>
    </li>
  )
})

/** One grouped list, as in a phone's settings screen. */
export default function LenderList({ lenders, searchKey = '', onOpen, label }) {
  return (
    <ul aria-label={label} className={`${PANEL} divide-y divide-line overflow-hidden`}>
      {lenders.map((lender) => (
        <Row key={lender.id} lender={lender} title={titleFor(lender, searchKey)} onOpen={onOpen} />
      ))}
    </ul>
  )
}

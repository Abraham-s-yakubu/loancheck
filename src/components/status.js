import { CircleHelp, Landmark, ShieldCheck, ShieldX } from 'lucide-react'

export const STATUS_META = {
  approved: {
    label: 'Approved',
    fullLabel: 'FCCPC full approval',
    tint: 'bg-safe-tint text-safe',
    solid: 'bg-safe',
    Icon: ShieldCheck,
  },
  cbn_mfb: {
    label: 'CBN licensed',
    fullLabel: 'CBN-licensed lender',
    tint: 'bg-safe-tint text-safe',
    solid: 'bg-safe',
    Icon: Landmark,
  },
  unconfirmed: {
    label: 'Unconfirmed',
    fullLabel: 'Status not confirmed',
    tint: 'bg-warn-tint text-warn',
    solid: 'bg-warn',
    Icon: CircleHelp,
  },
  watchlist: {
    label: 'Watchlist',
    fullLabel: 'Watchlist or delisted',
    tint: 'bg-danger-tint text-danger',
    solid: 'bg-danger',
    Icon: ShieldX,
  },
}

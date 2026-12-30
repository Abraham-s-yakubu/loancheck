import { useCallback, useEffect, useState } from 'react'
import lenderData from './data/lenders.json'

export { lenderData }

// "Palm Credit App" and "palmcredit" are the same name.
export const plain = (text) =>
  text.toLowerCase().replace(/\bapps?\b/g, '').replace(/[^a-z0-9]/g, '')

// Names are normalised once, so typing only compares strings.
const prepare = (lender) => ({
  ...lender,
  group: lender.status === 'cbn_mfb' ? 'approved' : lender.status,
  keys: [lender.appName, lender.companyName, ...lender.aliases].map(plain),
})

const curated = lenderData.lenders.map(prepare)
export const flagged = curated
  .filter((l) => l.group !== 'approved')
  .sort((a, b) => (b.group === 'watchlist') - (a.group === 'watchlist'))

const fromRegister = (register) => {
  const covered = new Set(lenderData.lenders.flatMap((l) => l.sn ?? []))
  return register
    .filter((r) => !covered.has(r.sn))
    .map((r) =>
      prepare({
        id: `fccpc-${r.sn}`,
        fromList: true,
        appName: r.apps[0] ?? r.company,
        companyName: r.company,
        status: 'approved',
        aliases: r.apps,
        summary: `Number ${r.sn} on the FCCPC full approval list.`,
        notes: 'Check that the developer name in your app store matches this company.',
      })
    )
}

/** Loads the large approval list after the first paint. */
export function useLenders() {
  const [lenders, setLenders] = useState(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(() => {
    import('./data/register.json').then(
      (module) => setLenders([...curated, ...fromRegister(module.default)]),
      () => setFailed(true)
    )
  }, [])

  useEffect(load, [load])

  return { lenders, failed }
}

/** Exact names first, then names starting with the text, then names containing it. */
export function findByName(lenders, key) {
  const found = []
  for (const lender of lenders) {
    let rank = 3
    for (const name of lender.keys) {
      if (name === key) rank = 0
      else if (name.startsWith(key)) rank = Math.min(rank, 1)
      else if (key.length > 2 && name.includes(key)) rank = Math.min(rank, 2)
    }
    if (rank < 3) found.push({ lender, rank })
  }
  return found.sort((a, b) => a.rank - b.rank)
}

/** A company can run several apps; show the one that was searched for. */
export const titleFor = (lender, key) =>
  (lender.fromList && key && lender.aliases.find((a) => plain(a).includes(key))) || lender.appName

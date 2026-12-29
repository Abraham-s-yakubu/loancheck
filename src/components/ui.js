/** Class names every screen shares, so buttons, fields and headings match. */

export const PANEL = 'rounded-panel border border-line bg-white'

// Nothing on a screen is smaller than 12px.
export const TITLE = 'text-2xl font-extrabold leading-tight tracking-tight lg:text-3xl'
export const HEADING = 'text-[17px] font-bold leading-snug'
export const META = 'text-[13px] leading-snug text-muted'

const BUTTON =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-control border px-4 text-[15px] font-bold transition-colors'

export const PRIMARY = `${BUTTON} border-brand bg-brand text-white hover:bg-brand-dark`
export const OUTLINE = `${BUTTON} border-edge bg-white text-brand hover:bg-brand-tint`
export const DANGER = `${BUTTON} border-danger bg-danger text-white hover:brightness-90`

/** A text box. 16px stops phones zooming in when it is tapped. */
export const FIELD =
  'min-h-12 w-full rounded-control border border-edge bg-white px-3.5 py-2.5 text-base text-ink placeholder:text-muted/80 focus:border-brand'
export const LABEL = 'mb-1.5 block text-sm font-semibold'

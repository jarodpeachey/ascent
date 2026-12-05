import { useEffect, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cx } from './cx.js'

// [-] value [+] in one control-height pill.
// editable: tap the value to type an exact number (format shows when not focused).
export function Stepper({ value, onChange, step = 1, min = 0, format = (v) => v, editable, label, className }) {
  const [draft, setDraft] = useState(null) // string while typing
  useEffect(() => setDraft(null), [value])

  const btn = 'grid size-control shrink-0 place-items-center text-ink transition active:bg-surface-muted disabled:opacity-30'
  const commit = () => {
    if (draft !== null && draft !== '' && !Number.isNaN(Number(draft))) onChange(Math.max(min, Number(draft)))
    setDraft(null)
  }

  return (
    <div className={cx('flex h-control items-center overflow-hidden rounded-md border-theme bg-surface', className)}>
      <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} aria-label="Decrease">
        <Minus size={16} strokeWidth={1.75} />
      </button>
      {editable ? (
        <input
          type="text"
          inputMode="decimal"
          aria-label={label}
          value={draft ?? format(value)}
          onFocus={(e) => {
            setDraft(String(value))
            requestAnimationFrame(() => e.target.select())
          }}
          onChange={(e) => setDraft(e.target.value.replace(/[^0-9.]/g, ''))}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className="h-full min-w-0 flex-1 bg-transparent text-center font-medium tabular-nums outline-none"
        />
      ) : (
        <span className="flex-1 text-center font-medium tabular-nums">{format(value)}</span>
      )}
      <button type="button" className={btn} onClick={() => onChange(value + step)} aria-label="Increase">
        <Plus size={16} strokeWidth={1.75} />
      </button>
    </div>
  )
}

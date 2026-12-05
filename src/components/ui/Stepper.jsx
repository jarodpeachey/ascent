import { Minus, Plus } from 'lucide-react'
import { cx } from './cx.js'

// [-] value [+] in one control-height pill.
export function Stepper({ value, onChange, step = 1, min = 0, format = (v) => v, className }) {
  const btn = 'grid size-control place-items-center text-ink transition active:bg-surface-muted disabled:opacity-30'
  return (
    <div className={cx('flex h-control items-center overflow-hidden rounded-md border-theme bg-surface', className)}>
      <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} aria-label="Decrease">
        <Minus size={16} strokeWidth={1.75} />
      </button>
      <span className="flex-1 text-center font-medium tabular-nums">{format(value)}</span>
      <button type="button" className={btn} onClick={() => onChange(value + step)} aria-label="Increase">
        <Plus size={16} strokeWidth={1.75} />
      </button>
    </div>
  )
}

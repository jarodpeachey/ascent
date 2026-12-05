import { Check } from 'lucide-react'
import { cx } from './cx.js'

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx('relative h-7 w-12 shrink-0 rounded-full transition', checked ? 'bg-primary' : 'bg-surface-muted border-theme')}
    >
      <span className={cx('absolute top-1/2 size-5 -translate-y-1/2 rounded-full bg-surface shadow-card transition-all', checked ? 'left-6' : 'left-1')} />
    </button>
  )
}

// Square check used for sets. Sized to the control height for big tap targets.
export function Checkbox({ checked, onChange, label, children, className }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx(
        'grid size-control shrink-0 place-items-center rounded-md text-sm font-medium tabular-nums transition',
        checked ? 'bg-primary text-on-primary' : 'border-theme bg-surface text-muted',
        className,
      )}
    >
      {checked ? <Check size={18} strokeWidth={2.25} /> : children}
    </button>
  )
}

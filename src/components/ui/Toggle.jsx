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

// Card row: title + hint on the left, switch on the right.
export function ToggleRow({ title, hint, checked, onChange, className }) {
  return (
    <div className={cx('flex min-h-control items-center gap-4 rounded-lg border-theme bg-surface p-4 shadow-card', className)}>
      <div className="flex-1">
        <p className="font-medium">{title}</p>
        {hint && <p className="text-sm text-muted">{hint}</p>}
      </div>
      <Toggle checked={checked} onChange={onChange} label={title} />
    </div>
  )
}

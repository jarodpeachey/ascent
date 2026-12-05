import { cx } from './cx.js'

// Same height as Button so rows line up.
export function Input({ className, size = 'md', ...props }) {
  return (
    <input
      className={cx(
        'w-full min-w-0 rounded-md border-theme bg-surface px-3 text-ink placeholder:text-muted outline-none transition focus:border-primary',
        size === 'sm' ? 'h-control-sm' : 'h-control',
        className,
      )}
      {...props}
    />
  )
}

export function Field({ label, children, className }) {
  return (
    <label className={cx('flex min-w-0 flex-col gap-1.5', className)}>
      <span className="eyebrow text-muted">{label}</span>
      {children}
    </label>
  )
}

// Numeric input that stores numbers, not strings.
export function NumberInput({ value, onChange, min = 0, step = 1, className, ...props }) {
  return (
    <Input
      type="number"
      inputMode={step % 1 ? 'decimal' : 'numeric'}
      min={min}
      step={step}
      value={value === '' ? '' : value}
      onChange={(e) => onChange(e.target.value === '' ? '' : Math.max(min, Number(e.target.value)))}
      onBlur={(e) => e.target.value === '' && onChange(min)}
      className={cx('text-center tabular-nums', className)}
      {...props}
    />
  )
}

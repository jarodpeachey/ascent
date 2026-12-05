import { cx } from './cx.js'

export function SegmentedControl({ options, value, onChange, size = 'md', className }) {
  return (
    <div className={cx('flex rounded-full bg-surface-muted p-1', size === 'sm' ? 'h-control-sm' : 'h-control', className)}>
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value
        const label = typeof o === 'string' ? o : o.label
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={cx(
              'flex-1 rounded-full text-[13px] font-medium transition',
              value === v ? 'bg-primary text-on-primary shadow-card' : 'text-muted',
            )}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

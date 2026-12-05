import { cx } from './cx.js'

const VARIANTS = {
  primary: 'bg-primary text-on-primary hover:brightness-110',
  secondary: 'bg-transparent text-ink border-theme hover:bg-surface-muted',
  subtle: 'bg-surface-muted text-ink hover:brightness-95',
  ghost: 'bg-transparent text-ink hover:bg-surface-muted',
  danger: 'bg-transparent text-primary border-theme hover:bg-surface-muted',
  inverse: 'bg-on-primary text-primary hover:brightness-95', // for use on primary-colored cards
}

// Every button is exactly one control height so it lines up with inputs.
const SIZES = {
  md: 'h-control px-5 text-[15px]',
  sm: 'h-control-sm px-4 text-sm',
}
const ICON_SIZES = { md: 'size-control', sm: 'size-control-sm' }

export function Button({ variant = 'primary', size = 'md', icon: Icon, iconRight: IconRight, block, className, children, ...props }) {
  const iconOnly = !children
  return (
    <button
      type="button"
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-2 rounded-md font-medium transition active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none',
        VARIANTS[variant],
        iconOnly ? ICON_SIZES[size] : SIZES[size],
        block && 'w-full',
        className,
      )}
      {...props}
    >
      {Icon && <Icon size={size === 'sm' ? 16 : 18} strokeWidth={1.75} />}
      {children}
      {IconRight && <IconRight size={size === 'sm' ? 16 : 18} strokeWidth={1.75} />}
    </button>
  )
}

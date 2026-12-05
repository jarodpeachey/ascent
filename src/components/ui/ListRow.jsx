import { ChevronRight } from 'lucide-react'
import { cx } from './cx.js'

export function ListRow({ icon: Icon, label, detail, onClick, className, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx('flex min-h-control w-full items-center gap-3 py-2 text-left transition active:opacity-60', className)}
    >
      {Icon && <Icon size={18} strokeWidth={1.5} className="shrink-0 text-muted" />}
      <span className="flex-1">{children ?? label}</span>
      {detail && <span className="text-sm text-muted">{detail}</span>}
      <ChevronRight size={18} strokeWidth={1.5} className="shrink-0 text-muted" />
    </button>
  )
}

import { Dumbbell } from 'lucide-react'
import { cx } from './ui/cx.js'

// Soft tinted tile standing in for a photo — tint rotates through the palette.
const TINTS = ['bg-rose', 'bg-accent', 'bg-taupe', 'bg-surface-muted', 'bg-primary']

export function WorkoutThumb({ index = 0, className }) {
  const tint = TINTS[index % TINTS.length]
  return (
    <div className={cx('relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-md', tint, className)}>
      <span className="absolute inset-0 bg-gradient-to-br from-white/25 to-black/10" />
      <Dumbbell size={22} strokeWidth={1.5} className={cx('relative', tint === 'bg-primary' ? 'text-on-primary' : 'text-ink/70')} />
    </div>
  )
}

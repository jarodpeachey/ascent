import { Plus } from 'lucide-react'
import { Button } from './ui/index.js'

// Rest timer card shown over the session between sets (Settings → Rest timer).
export function RestOverlay({ seconds, next, onSkip, onAdd }) {
  const m = Math.floor(seconds / 60)
  const s = String(seconds % 60).padStart(2, '0')
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 px-screen backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-lg border-theme bg-surface p-6 text-center shadow-raised">
        <p className="eyebrow text-muted">Rest</p>
        <p className="mt-2 font-heading text-[64px] font-light leading-none tabular-nums">
          {m}:{s}
        </p>
        <p className="mt-4 text-sm text-muted">Up next</p>
        <p className="font-medium">{next}</p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <Button variant="secondary" icon={Plus} onClick={onAdd}>15s</Button>
          <Button onClick={onSkip}>Skip Rest</Button>
        </div>
      </div>
    </div>
  )
}

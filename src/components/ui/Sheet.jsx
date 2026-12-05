import { useEffect } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button.jsx'

// Bottom sheet: dims the page, slides a panel up from the bottom. Tap outside or X to close.
export function Sheet({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-ink/30 backdrop-blur-sm" />
      <div
        role="dialog"
        aria-label={title}
        className="relative flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-lg bg-bg px-screen pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-raised"
      >
        <div className="flex min-h-control items-center gap-2 pb-1 pt-3">
          <h2 className="flex-1 text-[20px] font-normal">{title}</h2>
          <Button variant="ghost" icon={X} onClick={onClose} aria-label="Close" className="-mr-3" />
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

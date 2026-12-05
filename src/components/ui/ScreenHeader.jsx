import { ArrowLeft } from 'lucide-react'
import { goBack } from '../../lib/router.js'
import { Button } from './Button.jsx'

// Top bar: [back] title [action] — all one control height.
export function ScreenHeader({ title, back, backTo = '/', action }) {
  return (
    <header className="sticky top-0 z-20 -mx-screen mb-4 bg-bg/90 px-screen pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="flex min-h-control items-center gap-2 pt-3 pb-2">
        {back && <Button variant="ghost" icon={ArrowLeft} onClick={() => goBack(backTo)} aria-label="Back" className="-ml-3" />}
        <h1 className="flex-1 truncate text-[22px] font-normal">{title}</h1>
        {action}
      </div>
    </header>
  )
}

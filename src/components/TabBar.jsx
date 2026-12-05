import { House, Dumbbell, ChartColumn, User } from 'lucide-react'
import { navigate } from '../lib/router.js'
import { cx } from './ui/cx.js'

const TABS = [
  { key: '', label: 'Home', icon: House },
  { key: 'workouts', label: 'Workouts', icon: Dumbbell },
  { key: 'progress', label: 'Progress', icon: ChartColumn },
  { key: 'settings', label: 'Settings', icon: User },
]

export function TabBar({ active }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-theme bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto flex max-w-md">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            aria-label={label}
            onClick={() => navigate(`/${key}`)}
            className={cx('flex h-14 flex-1 items-center justify-center transition', active === key ? 'text-primary' : 'text-muted')}
          >
            <Icon size={22} strokeWidth={active === key ? 2 : 1.5} />
          </button>
        ))}
      </div>
    </nav>
  )
}

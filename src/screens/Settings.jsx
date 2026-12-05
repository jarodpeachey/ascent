import { Check, Share } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { LOGOS } from '../logos/logos.js'
import { Button, Card, Eyebrow, ScreenHeader, SegmentedControl, Stepper, cx } from '../components/ui/index.js'

export default function Settings() {
  const { settings, setSettings, resetWorkouts, clearHistory } = useStore()

  return (
    <>
      <ScreenHeader title="Settings" />

      <Eyebrow className="mb-2">Appearance</Eyebrow>
      <SegmentedControl
        value={settings.mode}
        onChange={(mode) => setSettings({ mode })}
        options={[
          { value: 'system', label: 'System' },
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
        ]}
      />

      <Eyebrow className="mb-2 mt-8">Home screen icon</Eyebrow>
      <div className="grid grid-cols-3 gap-3">
        {LOGOS.map((l) => {
          const active = settings.appIcon === l.id
          return (
            <button key={l.id} type="button" onClick={() => setSettings({ appIcon: l.id })} className="flex flex-col items-center gap-2">
              <span className={cx('relative block w-full overflow-hidden rounded-[22%] ring-offset-2 ring-offset-bg transition', active ? 'ring-2 ring-primary' : 'ring-1 ring-line')}>
                <img src={`/icons/${l.id}.svg`} alt={l.name} className="block aspect-square w-full" />
                {active && (
                  <span className="absolute right-1.5 top-1.5 grid size-5 place-items-center rounded-full bg-surface text-primary">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
              </span>
              <span className={cx('text-xs', active ? 'text-ink' : 'text-muted')}>{l.name.replace('The ', '')}</span>
            </button>
          )
        })}
      </div>
      <Card className="mt-3 flex gap-3 p-4 text-sm text-muted">
        <Share size={18} strokeWidth={1.5} className="mt-0.5 shrink-0" />
        <p>
          Pick an icon, then in Safari tap <span className="text-ink">Share → Add to Home Screen</span>. To change it later, remove the
          app from your home screen and add it again.
        </p>
      </Card>

      <Eyebrow className="mb-2 mt-8">Weekly goal</Eyebrow>
      <Stepper value={settings.weeklyGoal} min={1} onChange={(weeklyGoal) => setSettings({ weeklyGoal })} format={(v) => `${v} workouts`} />

      <Eyebrow className="mb-2 mt-8">Data</Eyebrow>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => confirm('Restore the 5 default workouts? Your edits will be lost.') && resetWorkouts()}>
          Reset Workouts
        </Button>
        <Button variant="danger" onClick={() => confirm('Delete all workout history?') && clearHistory()}>
          Clear History
        </Button>
      </div>
      <p className="mt-3 text-xs text-muted">Your workouts are saved on this device only.</p>
    </>
  )
}

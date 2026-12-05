import { Share, Cloud, CloudOff, RefreshCw } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { Button, Card, Eyebrow, ScreenHeader, Stepper, ToggleRow } from '../components/ui/index.js'

const SYNC_LABEL = {
  synced: 'All changes synced',
  pending: 'Syncing…',
  offline: 'Offline — changes are saved on this device and will sync later',
  locked: 'Locked',
}

const clock = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min` : `${s} sec`)

export default function Settings() {
  const { settings, setSettings, resetWorkouts, clearHistory, syncStatus, lockDevice } = useStore()

  return (
    <>
      <ScreenHeader title="Settings" />

      <Eyebrow className="mb-2">Workout</Eyebrow>
      <ToggleRow
        title="Rest timer"
        hint="Show a countdown between sets."
        checked={settings.restTimer}
        onChange={(restTimer) => setSettings({ restTimer })}
      />
      {settings.restTimer && (
        <Stepper
          className="mt-2"
          value={settings.restSeconds}
          min={15}
          step={15}
          onChange={(restSeconds) => setSettings({ restSeconds })}
          format={(v) => `Rest ${clock(v)}`}
        />
      )}

      <Eyebrow className="mb-2 mt-8">Weekly goal</Eyebrow>
      <Stepper value={settings.weeklyGoal} min={1} onChange={(weeklyGoal) => setSettings({ weeklyGoal })} format={(v) => `${v} workouts`} />

      <Eyebrow className="mb-2 mt-8">Home screen</Eyebrow>
      <Card className="flex items-center gap-4 p-4">
        <img src="/icons/ascent.svg" alt="Ascent icon" className="size-14 shrink-0 rounded-[22%] ring-1 ring-line" />
        <p className="text-sm text-muted">
          In Safari, tap <Share size={14} className="inline -mt-0.5" /> <span className="text-ink">Share → Add to Home Screen</span> to install
          Ascent like an app.
        </p>
      </Card>

      <Eyebrow className="mb-2 mt-8">Sync</Eyebrow>
      <Card className="flex min-h-control items-center gap-3 p-4">
        {syncStatus === 'offline' ? (
          <CloudOff size={20} strokeWidth={1.5} className="shrink-0 text-muted" />
        ) : syncStatus === 'pending' ? (
          <RefreshCw size={20} strokeWidth={1.5} className="shrink-0 animate-spin text-muted" />
        ) : (
          <Cloud size={20} strokeWidth={1.5} className="shrink-0 text-accent" />
        )}
        <p className="flex-1 text-sm">{SYNC_LABEL[syncStatus]}</p>
        <Button variant="secondary" size="sm" onClick={() => confirm('Lock this device? You’ll need the passcode to open Ascent again.') && lockDevice()}>
          Lock
        </Button>
      </Card>

      <Eyebrow className="mb-2 mt-8">Data</Eyebrow>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => confirm('Restore the 5 default workouts? Your edits will be lost.') && resetWorkouts()}>
          Reset Workouts
        </Button>
        <Button variant="danger" onClick={() => confirm('Delete all workout history?') && clearHistory()}>
          Clear History
        </Button>
      </div>
      <p className="mt-3 text-xs text-muted">Workouts and history sync to your Ascent database. Clearing history deletes it everywhere.</p>
    </>
  )
}

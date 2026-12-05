import { useState } from 'react'
import { Play, CalendarDays, Dumbbell, ChartColumn, User, ArrowLeftRight } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { navigate } from '../lib/router.js'
import { estimateMinutes, greeting, startOfWeek } from '../lib/workout.js'
import { Card, ListRow, ProgressBar, Button, Sheet } from '../components/ui/index.js'
import { WorkoutRow } from '../components/WorkoutRow.jsx'

export default function Home() {
  const { nextWorkout, history, settings, session, workouts, pickToday } = useStore()
  const [picking, setPicking] = useState(false)
  const weekStart = startOfWeek().getTime()
  const thisWeek = history.filter((h) => new Date(h.date).getTime() >= weekStart).length
  const featured = session ? { id: session.workoutId, name: session.name, exercises: session.exercises } : nextWorkout

  return (
    <div className="flex flex-col gap-6 pt-[env(safe-area-inset-top)]">
      <div className="flex items-center justify-between pt-3">
        <p className="eyebrow text-[13px] text-ink">Ascent</p>
        <Button variant="ghost" icon={User} aria-label="Settings" className="-mr-3" onClick={() => navigate('/settings')} />
      </div>

      <div>
        <h1 className="text-[28px] font-normal leading-tight">{greeting()}</h1>
        <p className="mt-1 text-muted">Let’s get stronger today.</p>
      </div>

      {featured && (
        <div className="relative overflow-hidden rounded-lg bg-primary p-5 text-on-primary shadow-raised transition active:scale-[0.99]">
          {/* Whole card opens the workout; the Change button sits above it */}
          <button
            type="button"
            aria-label={`Open ${featured.name}`}
            onClick={() => navigate(session ? '/session' : `/workout/${featured.id}`)}
            className="absolute inset-0"
          />
          <Dumbbell size={150} strokeWidth={1} className="pointer-events-none absolute -bottom-8 -right-6 rotate-[-25deg] opacity-15" />
          <div className="pointer-events-none relative flex min-h-control-sm items-center justify-between gap-2">
            <p className="text-xs opacity-80">{session ? 'In progress' : 'Today’s Workout'}</p>
            {!session && (
              <button
                type="button"
                onClick={() => setPicking(true)}
                className="pointer-events-auto -mr-1 inline-flex h-control-sm items-center gap-1.5 rounded-full bg-on-primary/15 px-3 text-[13px] font-medium transition active:bg-on-primary/25"
              >
                <ArrowLeftRight size={14} strokeWidth={1.75} />
                Change
              </button>
            )}
          </div>
          <div className="pointer-events-none relative">
            <p className="mt-1 max-w-[70%] font-heading text-[24px] leading-tight">{featured.name}</p>
            <div className="mt-5 flex items-center justify-between">
              <p className="text-sm opacity-80">
                {featured.exercises.length} exercises · {estimateMinutes(featured)} min
              </p>
              <span className="grid size-control place-items-center rounded-full bg-on-primary text-primary">
                <Play size={18} fill="currentColor" className="ml-0.5" />
              </span>
            </div>
          </div>
        </div>
      )}

      <Sheet open={picking} title="Today’s workout" onClose={() => setPicking(false)}>
        <div className="divide-y divide-line">
          {workouts.map((w, i) => (
            <WorkoutRow
              key={w.id}
              workout={w}
              index={i}
              selected={w.id === nextWorkout?.id}
              onClick={() => {
                pickToday(w.id)
                setPicking(false)
              }}
            />
          ))}
        </div>
      </Sheet>

      <Card className="flex flex-col gap-3 p-4">
        <div className="flex items-baseline justify-between">
          <p className="font-medium">This Week</p>
          <p className="text-xs text-muted">
            {thisWeek} / {settings.weeklyGoal} workouts
          </p>
        </div>
        <ProgressBar value={thisWeek} max={settings.weeklyGoal} />
      </Card>

      <div className="divide-y divide-line">
        <ListRow icon={CalendarDays} label="Program" onClick={() => navigate('/workouts')} />
        <ListRow icon={Dumbbell} label="Start a workout" onClick={() => navigate('/workouts')} />
        <ListRow icon={ChartColumn} label="Progress" onClick={() => navigate('/progress')} />
      </div>
    </div>
  )
}

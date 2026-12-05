import { Play, CalendarDays, Dumbbell, ChartColumn, User } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { navigate } from '../lib/router.js'
import { estimateMinutes, greeting, startOfWeek } from '../lib/workout.js'
import { Card, Eyebrow, ListRow, ProgressBar, Button } from '../components/ui/index.js'

export default function Home() {
  const { nextWorkout, history, settings, session } = useStore()
  const weekStart = startOfWeek().getTime()
  const thisWeek = history.filter((h) => new Date(h.date).getTime() >= weekStart).length
  const featured = session ? { id: session.workoutId, name: session.name, exercises: session.exercises } : nextWorkout

  return (
    <div className="flex flex-col gap-6 pt-[env(safe-area-inset-top)]">
      <div className="flex items-start justify-between pt-5">
        <p className="eyebrow leading-snug text-ink">
          The
          <br />
          Strength Edit
        </p>
        <Button variant="ghost" icon={User} aria-label="Settings" className="-mr-3 -mt-2" onClick={() => navigate('/settings')} />
      </div>

      <div>
        <h1 className="text-[28px] font-normal leading-tight">{greeting()}</h1>
        <p className="mt-1 text-muted">Let’s get stronger today.</p>
      </div>

      {featured && (
        <button
          type="button"
          onClick={() => navigate(session ? '/session' : `/workout/${featured.id}`)}
          className="relative overflow-hidden rounded-lg bg-primary p-5 text-left text-on-primary shadow-raised transition active:scale-[0.99]"
        >
          <Dumbbell size={150} strokeWidth={1} className="absolute -bottom-8 -right-6 rotate-[-25deg] opacity-15" />
          <p className="text-xs opacity-80">{session ? 'In progress' : 'Today’s Workout'}</p>
          <p className="mt-1 max-w-[70%] font-heading text-[24px] leading-tight">{featured.name}</p>
          <div className="mt-5 flex items-center justify-between">
            <p className="text-sm opacity-80">
              {featured.exercises.length} exercises · {estimateMinutes(featured)} min
            </p>
            <span className="grid size-control place-items-center rounded-full bg-on-primary text-primary">
              <Play size={18} fill="currentColor" className="ml-0.5" />
            </span>
          </div>
        </button>
      )}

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

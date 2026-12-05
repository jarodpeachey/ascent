import { ChevronRight, Pencil } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { navigate } from '../lib/router.js'
import { estimateMinutes, formatOf, formatWeight } from '../lib/workout.js'
import { Button, Card, Eyebrow, ScreenHeader, ToggleRow } from '../components/ui/index.js'
import NotFound from './NotFound.jsx'

export default function WorkoutDetail({ id }) {
  const { workouts, startSession, session, saveWorkout } = useStore()
  const w = workouts.find((x) => x.id === id)
  if (!w) return <NotFound />

  const start = () => {
    if (session && session.workoutId !== id && !confirm(`Discard your in-progress “${session.name}”?`)) return
    if (!session || session.workoutId !== id) startSession(id)
    navigate('/session')
  }

  return (
    <>
      <ScreenHeader
        back
        backTo="/workouts"
        title=""
        action={<Button variant="secondary" size="sm" icon={Pencil} onClick={() => navigate(`/workout/${id}/edit`)}>Edit</Button>}
      />
      <Eyebrow>{w.focus}</Eyebrow>
      <h2 className="mt-2 text-[28px] font-normal leading-tight">{w.name}</h2>
      <p className="mt-1 text-sm text-muted">
        {w.exercises.length} exercises · {estimateMinutes(w)} min
      </p>

      <ToggleRow
        className="mt-6"
        title="Cycle"
        hint="One set of each exercise, then back to the top."
        checked={!!w.cycle}
        onChange={(cycle) => saveWorkout({ ...w, cycle })}
      />

      <Card className="mt-3 divide-y divide-line px-4">
        <div className="grid grid-cols-[1fr_4.5rem_4rem] gap-2 py-3 eyebrow text-muted">
          <span>Exercise</span>
          <span className="text-right">Weight</span>
          <span className="text-right">Format</span>
        </div>
        {w.exercises.map((e) => (
          <div key={e.id} className="grid min-h-control grid-cols-[1fr_4.5rem_4rem] items-center gap-2 py-2 tabular-nums">
            <span className="font-medium">{e.name}</span>
            <span className="text-right">{formatWeight(e.weight)}</span>
            <span className="text-right">{formatOf(e).label}</span>
          </div>
        ))}
      </Card>

      <div className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] mt-6">
        <Button block iconRight={ChevronRight} onClick={start} className="shadow-raised">
          {session?.workoutId === id ? 'Resume Workout' : 'Start Workout'}
        </Button>
      </div>
    </>
  )
}

import { Plus } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { navigate } from '../lib/router.js'
import { Button, ScreenHeader } from '../components/ui/index.js'
import { WorkoutRow } from '../components/WorkoutRow.jsx'

export default function Workouts() {
  const { workouts, addWorkout } = useStore()
  return (
    <>
      <ScreenHeader
        title="Program"
        action={<Button variant="secondary" size="sm" icon={Plus} onClick={() => navigate(`/workout/${addWorkout()}/edit`)}>New</Button>}
      />
      <p className="-mt-2 mb-2 text-sm text-muted">Five full-body sessions. Rotate through them in order.</p>
      <div className="divide-y divide-line">
        {workouts.map((w, i) => (
          <WorkoutRow key={w.id} workout={w} index={i} onClick={() => navigate(`/workout/${w.id}`)} />
        ))}
      </div>
    </>
  )
}

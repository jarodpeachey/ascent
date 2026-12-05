import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { navigate, replace } from '../lib/router.js'
import { formatPrescription, formatReps } from '../lib/workout.js'
import { Button, Card, Checkbox, Eyebrow, ProgressBar, ScreenHeader, Stepper } from '../components/ui/index.js'

function useElapsed(since) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const s = Math.max(0, Math.floor((now - new Date(since)) / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function Session() {
  const { session, updateSession, finishSession, cancelSession } = useStore()
  const elapsed = useElapsed(session?.startedAt ?? Date.now())

  if (!session) {
    return (
      <div className="flex flex-col items-center gap-4 pt-32 text-center">
        <p className="text-muted">No workout in progress.</p>
        <Button onClick={() => navigate('/workouts')}>Choose a workout</Button>
      </div>
    )
  }

  const total = session.exercises.reduce((n, e) => n + e.done.length, 0)
  const done = session.exercises.reduce((n, e) => n + e.done.filter(Boolean).length, 0)

  const setWeight = (i, weight) =>
    updateSession((s) => ({ ...s, exercises: s.exercises.map((e, j) => (j === i ? { ...e, weight } : e)) }))
  const toggleSet = (i, k) =>
    updateSession((s) => ({
      ...s,
      exercises: s.exercises.map((e, j) => (j === i ? { ...e, done: e.done.map((d, m) => (m === k ? !d : d)) } : e)),
    }))

  const finish = () => {
    if (done < total && !confirm('Some sets aren’t checked off. Finish anyway?')) return
    finishSession()
    replace('/progress')
  }
  const cancel = () => {
    if (!confirm('Discard this workout? Nothing will be saved.')) return
    cancelSession()
    replace('/')
  }

  return (
    <>
      <ScreenHeader back title={session.name} action={<span className="text-sm tabular-nums text-muted">{elapsed}</span>} />

      <div className="mb-5 flex flex-col gap-2">
        <div className="flex justify-between text-sm">
          <span>Progress</span>
          <span className="tabular-nums text-muted">
            {done} / {total} sets
          </span>
        </div>
        <ProgressBar value={done} max={total} />
      </div>

      <div className="flex flex-col gap-3">
        {session.exercises.map((e, i) => {
          const complete = e.done.every(Boolean)
          return (
            <Card key={e.id} className="flex flex-col gap-3 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-heading text-[16px] font-medium">{e.name}</p>
                  <p className="text-sm text-muted">{formatPrescription(e)}</p>
                </div>
                {complete && (
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-surface">
                    <Check size={16} strokeWidth={2.5} />
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Eyebrow>Weight · every set</Eyebrow>
                <Stepper value={Number(e.weight)} step={5} onChange={(w) => setWeight(i, w)} format={(v) => (v > 0 ? `${v} lb` : 'Bodyweight')} />
              </div>

              <div className="flex flex-col gap-1.5">
                <Eyebrow>Sets · {e.type === 'time' ? 'seconds' : 'reps'}</Eyebrow>
                <div className="flex flex-wrap gap-2">
                  {e.done.map((d, k) => (
                    <Checkbox key={k} checked={d} onChange={() => toggleSet(i, k)} label={`Set ${k + 1}`}>
                      {formatReps(e)}
                    </Checkbox>
                  ))}
                </div>
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-6 grid grid-cols-[auto_1fr] gap-2">
        <Button variant="secondary" icon={X} onClick={cancel}>Discard</Button>
        <Button icon={Check} onClick={finish}>Finish Workout</Button>
      </div>
    </>
  )
}

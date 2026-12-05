import { useEffect, useState } from 'react'
import { ArrowLeft, Check, ChevronDown, ChevronUp, RotateCcw, X } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { goBack, navigate, replace } from '../lib/router.js'
import { formatOf, formatWeight } from '../lib/workout.js'
import { Button, Eyebrow, Input, ProgressBar, Stepper, cx } from '../components/ui/index.js'
import { RestOverlay } from '../components/RestOverlay.jsx'

// Live clock tick (once a second)
export function useNow() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`

// The session is one fixed screen — lock page scroll while it's open.
function useNoScroll() {
  useEffect(() => {
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prev
      document.body.style.overflow = ''
    }
  }, [])
}

// A compact row for a set in a list (upcoming / next).
function StepRow({ exercise, step, total, muted }) {
  return (
    <div className={cx('flex min-h-control items-center gap-3 border-b border-line py-2 last:border-0', muted && 'opacity-60')}>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{exercise.name}</p>
        <p className="text-sm text-muted">
          Set {step.set} of {total} · {formatOf(exercise).reps} reps
        </p>
      </div>
      <span className="text-sm tabular-nums text-muted">{exercise.needsWeight ? 'New' : formatWeight(exercise.weight)}</span>
    </div>
  )
}

// Collapsed group, e.g. "5 sets completed"
function Collapsed({ icon: Icon, children }) {
  return (
    <div className="flex h-control-sm shrink-0 items-center gap-2 rounded-md bg-surface-muted px-3 text-sm text-muted">
      <Icon size={16} strokeWidth={1.75} />
      {children}
    </div>
  )
}

// First time doing an exercise: ask for the weight before the first set.
function WeightPrompt({ exercise, onConfirm }) {
  const [value, setValue] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if (value !== '') onConfirm(Math.max(0, Number(value)))
  }
  return (
    <form onSubmit={submit} className="mt-4">
      <p className="eyebrow mb-1.5 opacity-80">First time · what weight are you using?</p>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Input
            autoFocus
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/[^0-9.]/g, ''))}
            placeholder={exercise.weight > 0 ? `e.g. ${exercise.weight}` : 'Weight'}
            aria-label={`Weight for ${exercise.name}`}
            className="border-transparent pr-10 tabular-nums"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted">lb</span>
        </div>
        <Button type="submit" variant="inverse" disabled={value === ''}>Set</Button>
      </div>
      <button type="button" onClick={() => onConfirm(0)} className="mt-2 h-control-sm text-sm underline underline-offset-4 opacity-80">
        No weight — bodyweight exercise
      </button>
    </form>
  )
}

function CurrentCard({ exercise, step, total, onWeight, onConfirmWeight }) {
  return (
    <div className="shrink-0 rounded-lg bg-primary p-5 text-on-primary shadow-raised">
      <p className="text-xs opacity-80">
        Now · Set {step.set} of {total}
      </p>
      <p className="mt-1 font-heading text-[26px] leading-tight">{exercise.name}</p>
      <p className="mt-1 text-sm opacity-80">
        {formatOf(exercise).reps} reps · {formatOf(exercise).label}
      </p>
      {exercise.needsWeight ? (
        <WeightPrompt key={exercise.id} exercise={exercise} onConfirm={onConfirmWeight} />
      ) : (
        <div className="mt-4">
          <p className="eyebrow mb-1.5 opacity-80">Weight · every set · tap to type</p>
          <Stepper
            editable
            label={`Weight for ${exercise.name}`}
            value={Number(exercise.weight)}
            step={5}
            onChange={onWeight}
            format={(v) => (v > 0 ? `${v} lb` : 'Bodyweight')}
            className="border-transparent text-ink"
          />
        </div>
      )}
    </div>
  )
}

export default function Session() {
  useNoScroll()
  const now = useNow()
  const { session, setSessionWeight, confirmWeight, completeSet, undoSet, endRest, addRest, finishSession, cancelSession } = useStore()

  // Auto-close the rest card when time is up.
  const restLeft = session?.restEndsAt ? Math.ceil((new Date(session.restEndsAt) - now) / 1000) : null
  useEffect(() => {
    if (restLeft !== null && restLeft <= 0) {
      navigator.vibrate?.(300)
      endRest()
    }
  }, [restLeft, endRest])

  if (!session) {
    return (
      <div className="flex flex-col items-center gap-4 pt-32 text-center">
        <p className="text-muted">No workout in progress.</p>
        <Button onClick={() => navigate('/workouts')}>Choose a workout</Button>
      </div>
    )
  }

  const { steps, index, exercises, cycle } = session
  const done = index >= steps.length
  const step = steps[index]
  const totalSets = (i) => formatOf(exercises[i]).sets
  const elapsed = clock(Math.max(0, Math.floor((now - new Date(session.startedAt)) / 1000)))
  const rounds = cycle ? Math.max(...steps.map((s) => s.round)) : 0

  const finish = () => {
    finishSession()
    replace('/progress')
  }
  const discard = () => {
    if (!confirm('Discard this workout? Nothing will be saved.')) return
    cancelSession()
    replace('/')
  }

  return (
    <div className="fixed inset-0 z-40 mx-auto flex max-w-md flex-col overflow-hidden bg-bg px-screen pb-[calc(1rem+env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)]">
      {/* Header */}
      <div className="flex min-h-control shrink-0 items-center gap-2 pb-2 pt-3">
        <Button variant="ghost" icon={ArrowLeft} onClick={() => goBack('/')} aria-label="Leave (keeps progress)" className="-ml-3" />
        <h1 className="flex-1 truncate text-[20px] font-normal">{session.name}</h1>
        <span className="text-sm tabular-nums text-muted">{elapsed}</span>
        <Button variant="ghost" icon={X} onClick={discard} aria-label="Discard workout" className="-mr-3" />
      </div>

      <div className="mb-4 flex shrink-0 flex-col gap-2">
        <div className="flex justify-between text-sm">
          <span>{cycle ? 'Cycle mode' : 'Progress'}</span>
          <span className="tabular-nums text-muted">
            {index} / {steps.length} sets
          </span>
        </div>
        <ProgressBar value={index} max={steps.length} />
      </div>

      {done ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
          <span className="mb-2 grid size-16 place-items-center rounded-full bg-accent-soft text-ink">
            <Check size={28} strokeWidth={2} />
          </span>
          <p className="font-heading text-[26px]">Workout complete</p>
          <p className="text-muted">
            {steps.length} sets · {elapsed}
          </p>
        </div>
      ) : cycle ? (
        /* ---------- Cycle mode: cycle indicator, current, then everything upcoming ---------- */
        <div className="flex min-h-0 flex-1 flex-col gap-4">
          <div className="flex shrink-0 gap-2">
            {Array.from({ length: rounds }, (_, r) => {
              const n = r + 1
              const state = n < step.round ? 'done' : n === step.round ? 'now' : 'next'
              return (
                <div
                  key={n}
                  className={cx(
                    'flex h-control-sm flex-1 items-center justify-center gap-1.5 rounded-full text-[13px] font-medium',
                    state === 'now' && 'bg-ink text-bg',
                    state === 'done' && 'bg-accent-soft text-ink',
                    state === 'next' && 'border-theme text-muted',
                  )}
                >
                  {state === 'done' && <Check size={14} strokeWidth={2.5} />}
                  Cycle {n}
                </div>
              )
            })}
          </div>

          <CurrentCard exercise={exercises[step.ex]} step={step} total={totalSets(step.ex)} onWeight={(w) => setSessionWeight(step.ex, w)} onConfirmWeight={(w) => confirmWeight(step.ex, w)} />

          <div className="relative min-h-0 flex-1 overflow-hidden">
            <Eyebrow className="mb-1">Up next</Eyebrow>
            {steps.slice(index + 1).map((s, k, arr) => {
              const newRound = s.round !== (k === 0 ? step.round : arr[k - 1].round)
              return (
                <div key={index + 1 + k}>
                  {newRound && <Eyebrow className="mb-1 mt-3 text-ink">Cycle {s.round}</Eyebrow>}
                  <StepRow exercise={exercises[s.ex]} step={s} total={totalSets(s.ex)} muted={s.round !== step.round} />
                </div>
              )
            })}
            {index === steps.length - 1 && <p className="py-3 text-sm text-muted">Last set — finish strong.</p>}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-bg to-transparent" />
          </div>
        </div>
      ) : (
        /* ---------- Standard mode: completed collapsed, current, next, rest collapsed ---------- */
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          {index > 0 && <Collapsed icon={ChevronUp}>{index} {index === 1 ? 'set' : 'sets'} completed</Collapsed>}

          <CurrentCard exercise={exercises[step.ex]} step={step} total={totalSets(step.ex)} onWeight={(w) => setSessionWeight(step.ex, w)} onConfirmWeight={(w) => confirmWeight(step.ex, w)} />

          {steps[index + 1] ? (
            <div className="shrink-0 rounded-lg border-theme bg-surface px-4 shadow-card">
              <Eyebrow className="pt-3">Next</Eyebrow>
              <StepRow exercise={exercises[steps[index + 1].ex]} step={steps[index + 1]} total={totalSets(steps[index + 1].ex)} />
            </div>
          ) : (
            <p className="text-sm text-muted">Last set — finish strong.</p>
          )}

          {steps.length - index - 2 > 0 && (
            <Collapsed icon={ChevronDown}>
              {steps.length - index - 2} more {steps.length - index - 2 === 1 ? 'set' : 'sets'}
            </Collapsed>
          )}
        </div>
      )}

      {/* Actions — one aligned row */}
      <div className="mt-4 flex shrink-0 gap-2">
        <Button variant="secondary" icon={RotateCcw} onClick={undoSet} disabled={index === 0} aria-label="Undo last set" />
        {done ? (
          <Button block icon={Check} onClick={finish}>Save Workout</Button>
        ) : (
          <Button block icon={Check} onClick={completeSet} disabled={exercises[step.ex].needsWeight}>
            Set Complete
          </Button>
        )}
      </div>

      {restLeft !== null && restLeft > 0 && step && (
        <RestOverlay
          seconds={restLeft}
          next={`${exercises[step.ex].name} · Set ${step.set} of ${totalSets(step.ex)}`}
          onSkip={endRest}
          onAdd={() => addRest(15)}
        />
      )}
    </div>
  )
}

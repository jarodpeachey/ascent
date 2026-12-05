import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { goBack, replace } from '../lib/router.js'
import { makeId } from '../data/defaultWorkouts.js'
import { Button, Field, Input, ScreenHeader, ToggleRow } from '../components/ui/index.js'
import { ExerciseEditor } from '../components/ExerciseEditor.jsx'
import NotFound from './NotFound.jsx'

// Edits a draft copy; nothing is saved until "Save".
export default function WorkoutEdit({ id }) {
  const { workouts, saveWorkout, deleteWorkout } = useStore()
  const original = workouts.find((x) => x.id === id)
  const [draft, setDraft] = useState(original)
  if (!original || !draft) return <NotFound />

  const setEx = (i, ex) => setDraft((d) => ({ ...d, exercises: d.exercises.map((e, j) => (j === i ? ex : e)) }))
  const move = (i, dir) =>
    setDraft((d) => {
      const list = [...d.exercises]
      ;[list[i], list[i + dir]] = [list[i + dir], list[i]]
      return { ...d, exercises: list }
    })
  const remove = (i) => setDraft((d) => ({ ...d, exercises: d.exercises.filter((_, j) => j !== i) }))
  const add = () =>
    setDraft((d) => ({
      ...d,
      exercises: [...d.exercises, { id: makeId(), name: '', weight: 0, format: '3x12' }],
    }))

  const save = () => {
    saveWorkout({
      ...draft,
      name: draft.name.trim() || 'Untitled Workout',
      exercises: draft.exercises.map((e) => ({ ...e, name: e.name.trim() || 'Exercise' })),
    })
    goBack(`/workout/${id}`)
  }

  const del = () => {
    if (!confirm(`Delete “${original.name}”? This can’t be undone.`)) return
    deleteWorkout(id)
    replace('/workouts')
  }

  return (
    <>
      <ScreenHeader back backTo={`/workout/${id}`} title="Edit Workout" action={<Button size="sm" onClick={save}>Save</Button>} />

      <div className="flex flex-col gap-3">
        <Field label="Name">
          <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        </Field>
        <Field label="Focus">
          <Input value={draft.focus} onChange={(e) => setDraft({ ...draft, focus: e.target.value })} />
        </Field>
        <ToggleRow
          title="Cycle"
          hint="One set of each exercise, then back to the top."
          checked={!!draft.cycle}
          onChange={(cycle) => setDraft({ ...draft, cycle })}
        />
      </div>

      <p className="eyebrow mb-3 mt-8 text-muted">Exercises</p>
      <div className="flex flex-col gap-3">
        {draft.exercises.map((e, i) => (
          <ExerciseEditor
            key={e.id}
            exercise={e}
            isFirst={i === 0}
            isLast={i === draft.exercises.length - 1}
            onChange={(ex) => setEx(i, ex)}
            onMove={(dir) => move(i, dir)}
            onRemove={() => remove(i)}
          />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" icon={Plus} onClick={add}>Add Exercise</Button>
        <Button variant="danger" icon={Trash2} onClick={del}>Delete Workout</Button>
      </div>
    </>
  )
}

import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react'
import { Button, Card, Field, Input, NumberInput, SegmentedControl } from './ui/index.js'

// One exercise in edit mode: name, then Weight / Sets / Reps on one aligned row.
export function ExerciseEditor({ exercise, onChange, onMove, onRemove, isFirst, isLast }) {
  const set = (patch) => onChange({ ...exercise, ...patch })
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <Input value={exercise.name} onChange={(e) => set({ name: e.target.value })} placeholder="Exercise name" aria-label="Exercise name" />
        <Button variant="secondary" icon={ChevronUp} disabled={isFirst} onClick={() => onMove(-1)} aria-label="Move up" />
        <Button variant="secondary" icon={ChevronDown} disabled={isLast} onClick={() => onMove(1)} aria-label="Move down" />
      </div>
      <div className="grid grid-cols-3 gap-2">
        <Field label="Weight lb">
          <NumberInput value={exercise.weight} step={2.5} onChange={(weight) => set({ weight })} />
        </Field>
        <Field label="Sets">
          <NumberInput value={exercise.sets} min={1} onChange={(sets) => set({ sets })} />
        </Field>
        <Field label={exercise.type === 'time' ? 'Seconds' : 'Reps'}>
          <NumberInput value={exercise.reps} min={1} onChange={(reps) => set({ reps })} />
        </Field>
      </div>
      <div className="flex items-center gap-2">
        <SegmentedControl
          size="sm"
          className="flex-1"
          value={exercise.type}
          onChange={(type) => set({ type })}
          options={[
            { value: 'reps', label: 'Reps' },
            { value: 'time', label: 'Timed' },
          ]}
        />
        <Button variant="danger" size="sm" icon={Trash2} onClick={onRemove}>
          Remove
        </Button>
      </div>
    </Card>
  )
}

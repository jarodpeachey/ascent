import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react'
import { FORMAT_OPTIONS } from '../lib/workout.js'
import { Button, Card, Field, Input, NumberInput, SegmentedControl } from './ui/index.js'

// One exercise in edit mode. Row 1: name + reorder. Row 2: weight, format, remove.
// Every control is one control-height, so both rows line up edge to edge.
export function ExerciseEditor({ exercise, onChange, onMove, onRemove, isFirst, isLast }) {
  const set = (patch) => onChange({ ...exercise, ...patch })
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-center gap-2">
        <Input value={exercise.name} onChange={(e) => set({ name: e.target.value })} placeholder="Exercise name" aria-label="Exercise name" />
        <Button variant="secondary" icon={ChevronUp} disabled={isFirst} onClick={() => onMove(-1)} aria-label="Move up" />
        <Button variant="secondary" icon={ChevronDown} disabled={isLast} onClick={() => onMove(1)} aria-label="Move down" />
      </div>
      <div className="flex items-end gap-2">
        <Field label="Weight lb" className="w-24 shrink-0">
          <NumberInput value={exercise.weight} step={2.5} onChange={(weight) => set({ weight })} />
        </Field>
        <Field label="Format" className="flex-1">
          <SegmentedControl value={exercise.format} onChange={(format) => set({ format })} options={FORMAT_OPTIONS} />
        </Field>
        <Button variant="danger" icon={Trash2} onClick={onRemove} aria-label="Remove exercise" />
      </div>
    </Card>
  )
}

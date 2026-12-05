import { Check, ChevronRight } from 'lucide-react'
import { estimateMinutes } from '../lib/workout.js'
import { WorkoutThumb } from './WorkoutThumb.jsx'

// selected: shows a check instead of the chevron (used in pickers).
export function WorkoutRow({ workout, index, onClick, selected }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-4 py-3 text-left transition active:opacity-60">
      <WorkoutThumb index={index} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-heading text-[16px] font-medium">{workout.name}</p>
        <p className="truncate text-sm text-muted">
          {workout.exercises.length} exercises · {estimateMinutes(workout)} min
        </p>
      </div>
      {selected ? (
        <span className="grid size-7 place-items-center rounded-full bg-primary text-on-primary">
          <Check size={16} strokeWidth={2.5} />
        </span>
      ) : (
        <ChevronRight size={18} strokeWidth={1.5} className="text-muted" />
      )}
    </button>
  )
}

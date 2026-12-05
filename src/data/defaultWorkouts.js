// Five full-body workouts. Each exercise has ONE weight used for every set.
// weight: 0 = bodyweight. type: 'reps' or 'time' (reps field = seconds).

const ex = (name, weight, sets, reps, type = 'reps') => ({ name, weight, sets, reps, type })

const RAW = [
  {
    id: 'full-body-strength',
    name: 'Full Body Strength',
    focus: 'Heavy compound lifts',
    exercises: [
      ex('Back Squat', 95, 4, 6),
      ex('Bench Press', 75, 4, 6),
      ex('Bent-Over Row', 65, 3, 8),
      ex('Romanian Deadlift', 85, 3, 8),
      ex('Overhead Press', 45, 3, 8),
      ex('Plank', 0, 3, 45, 'time'),
    ],
  },
  {
    id: 'full-body-sculpt',
    name: 'Full Body Sculpt',
    focus: 'Dumbbell hypertrophy',
    exercises: [
      ex('Goblet Squat', 35, 3, 12),
      ex('Incline Dumbbell Press', 25, 3, 10),
      ex('Single-Arm Dumbbell Row', 30, 3, 10),
      ex('Hip Thrust', 95, 3, 12),
      ex('Lateral Raise', 10, 3, 15),
      ex('Dead Bug', 0, 3, 10),
    ],
  },
  {
    id: 'full-body-power',
    name: 'Full Body Power',
    focus: 'Pull, hinge & press',
    exercises: [
      ex('Deadlift', 135, 4, 5),
      ex('Walking Lunge', 25, 3, 10),
      ex('Lat Pulldown', 70, 3, 10),
      ex('Push-Up', 0, 3, 12),
      ex('Dumbbell Shoulder Press', 20, 3, 10),
      ex('Hanging Knee Raise', 0, 3, 12),
    ],
  },
  {
    id: 'full-body-conditioning',
    name: 'Full Body Conditioning',
    focus: 'Kettlebell circuit',
    exercises: [
      ex('Kettlebell Swing', 35, 4, 15),
      ex('Dumbbell Thruster', 20, 3, 10),
      ex('Renegade Row', 20, 3, 8),
      ex('Reverse Lunge', 20, 3, 10),
      ex('Push Press', 45, 3, 8),
      ex('Mountain Climber', 0, 3, 30, 'time'),
    ],
  },
  {
    id: 'full-body-foundations',
    name: 'Full Body Foundations',
    focus: 'Stability & control',
    exercises: [
      ex('Trap Bar Deadlift', 115, 3, 8),
      ex('Bulgarian Split Squat', 20, 3, 8),
      ex('Seated Cable Row', 60, 3, 10),
      ex('Dumbbell Bench Press', 30, 3, 10),
      ex("Farmer's Carry", 40, 3, 40, 'time'),
      ex('Pallof Press', 20, 3, 10),
    ],
  },
]

let n = 0
export const makeId = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const defaultWorkouts = () =>
  RAW.map((w) => ({ ...w, exercises: w.exercises.map((e) => ({ ...e, id: makeId() })) }))

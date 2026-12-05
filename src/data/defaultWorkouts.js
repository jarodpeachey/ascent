// Five full-body workouts. Each exercise has ONE weight used for every set,
// and a format: '3x8' (heavier) or '3x12' (lighter / accessory). weight 0 = bodyweight.
// cycle: true = one set of each exercise, then back to the top (circuit style).

const ex = (name, weight, format) => ({ name, weight, format })

const RAW = [
  {
    id: 'full-body-strength',
    name: 'Full Body Strength',
    focus: 'Heavy compound lifts',
    cycle: false,
    exercises: [
      ex('Back Squat', 95, '3x8'),
      ex('Bench Press', 75, '3x8'),
      ex('Bent-Over Row', 65, '3x8'),
      ex('Romanian Deadlift', 85, '3x8'),
      ex('Overhead Press', 45, '3x8'),
      ex('Cable Crunch', 40, '3x12'),
    ],
  },
  {
    id: 'full-body-sculpt',
    name: 'Full Body Sculpt',
    focus: 'Dumbbell hypertrophy',
    cycle: false,
    exercises: [
      ex('Goblet Squat', 35, '3x12'),
      ex('Incline Dumbbell Press', 25, '3x12'),
      ex('Single-Arm Dumbbell Row', 30, '3x12'),
      ex('Hip Thrust', 95, '3x12'),
      ex('Lateral Raise', 10, '3x12'),
      ex('Dead Bug', 0, '3x12'),
    ],
  },
  {
    id: 'full-body-power',
    name: 'Full Body Power',
    focus: 'Pull, hinge & press',
    cycle: false,
    exercises: [
      ex('Deadlift', 135, '3x8'),
      ex('Walking Lunge', 25, '3x12'),
      ex('Lat Pulldown', 70, '3x8'),
      ex('Push-Up', 0, '3x12'),
      ex('Dumbbell Shoulder Press', 20, '3x8'),
      ex('Hanging Knee Raise', 0, '3x12'),
    ],
  },
  {
    id: 'full-body-conditioning',
    name: 'Full Body Conditioning',
    focus: 'Kettlebell circuit',
    cycle: true,
    exercises: [
      ex('Kettlebell Swing', 35, '3x12'),
      ex('Dumbbell Thruster', 20, '3x12'),
      ex('Renegade Row', 20, '3x8'),
      ex('Reverse Lunge', 20, '3x12'),
      ex('Push Press', 45, '3x8'),
      ex('Mountain Climber', 0, '3x12'),
    ],
  },
  {
    id: 'full-body-foundations',
    name: 'Full Body Foundations',
    focus: 'Stability & control',
    cycle: false,
    exercises: [
      ex('Trap Bar Deadlift', 115, '3x8'),
      ex('Bulgarian Split Squat', 20, '3x8'),
      ex('Seated Cable Row', 60, '3x12'),
      ex('Dumbbell Bench Press', 30, '3x12'),
      ex('Dumbbell Step-Up', 20, '3x12'),
      ex('Pallof Press', 20, '3x12'),
    ],
  },
]

let n = 0
export const makeId = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const defaultWorkouts = () =>
  RAW.map((w) => ({ ...w, exercises: w.exercises.map((e) => ({ ...e, id: makeId() })) }))

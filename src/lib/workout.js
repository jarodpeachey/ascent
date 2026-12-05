// Small helpers for formatting and stats.

// The two set/rep formats an exercise can use.
export const FORMATS = {
  '3x12': { sets: 3, reps: 12, label: '3 × 12' },
  '3x8': { sets: 3, reps: 8, label: '3 × 8' },
}
export const FORMAT_OPTIONS = Object.entries(FORMATS).map(([value, f]) => ({ value, label: f.label }))
export const formatOf = (e) => FORMATS[e.format] ?? FORMATS['3x12']

export const formatWeight = (w) => (Number(w) > 0 ? `${w} lb` : 'BW')

// ~2.5 min per set incl. rest, rounded to nearest 5
export const estimateMinutes = (w) => {
  const sets = w.exercises.reduce((s, e) => s + formatOf(e).sets, 0)
  return Math.max(5, Math.round((sets * 2.5) / 5) * 5)
}

// The ordered list of sets for a session.
// Standard: every set of exercise 1, then exercise 2…
// Cycle:    set 1 of every exercise, back to the top for set 2, and so on.
export function buildSteps(exercises, cycle) {
  const steps = []
  if (cycle) {
    const rounds = Math.max(0, ...exercises.map((e) => formatOf(e).sets))
    for (let r = 1; r <= rounds; r++)
      exercises.forEach((e, ex) => r <= formatOf(e).sets && steps.push({ ex, set: r, round: r }))
  } else {
    exercises.forEach((e, ex) => {
      for (let s = 1; s <= formatOf(e).sets; s++) steps.push({ ex, set: s })
    })
  }
  return steps
}

export const greeting = (d = new Date()) => {
  const h = d.getHours()
  return h < 12 ? 'Good morning.' : h < 18 ? 'Good afternoon.' : 'Good evening.'
}

export const startOfWeek = (d = new Date()) => {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)) // Monday
  return x
}

export const addDays = (d, n) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

// Consecutive weeks (ending this week or last) with at least one workout.
export const weekStreak = (history) => {
  const weeks = new Set(history.map((h) => startOfWeek(new Date(h.date)).getTime()))
  let cursor = startOfWeek()
  if (!weeks.has(cursor.getTime())) cursor = addDays(cursor, -7)
  let streak = 0
  while (weeks.has(cursor.getTime())) {
    streak++
    cursor = addDays(cursor, -7)
  }
  return streak
}

export const shortDate = (iso) =>
  new Date(iso).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

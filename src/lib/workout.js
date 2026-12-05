// Small helpers for formatting and stats.

export const formatWeight = (w) => (Number(w) > 0 ? `${w} lb` : 'BW')

export const formatReps = (e) => (e.type === 'time' ? `${e.reps}s` : `${e.reps}`)

export const formatPrescription = (e) => `${e.sets} × ${formatReps(e)} · ${formatWeight(e.weight)}`

// ~2.5 min per set incl. rest, rounded to nearest 5
export const estimateMinutes = (w) => {
  const sets = w.exercises.reduce((s, e) => s + Number(e.sets || 0), 0)
  return Math.max(5, Math.round((sets * 2.5) / 5) * 5)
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

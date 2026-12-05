import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { defaultWorkouts, makeId } from '../data/defaultWorkouts.js'
import { buildSteps, formatOf } from '../lib/workout.js'
import { enqueue, lock } from '../lib/api.js'
import { useSync } from './useSync.js'

// Data is kept on the device (works offline) and synced to Netlify Database
// by useSync once the passcode has been entered.
const DATA_KEY = 'ascent:data'
const SETTINGS_KEY = 'ascent:settings'

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback()
  } catch {
    return fallback()
  }
}

const freshData = () => ({ workouts: defaultWorkouts(), history: [], session: null, todayPick: null })

// Local calendar date, e.g. "2026-12-05" — a manual pick only lasts for that day.
const todayKey = () => new Date().toLocaleDateString('en-CA')
const defaultSettings = () => ({ weeklyGoal: 4, restTimer: false, restSeconds: 90 })

// Has this exercise been logged before (in any workout)? Matched by id or name.
const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase()
export const hasLogged = (history, exercise) =>
  history.some((h) =>
    h.exercises.some((e) => e.completedSets > 0 && (e.id === exercise.id || sameName(e.name, exercise.name))),
  )

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => load(DATA_KEY, freshData))
  const [settings, setSettingsState] = useState(() => ({ ...defaultSettings(), ...load(SETTINGS_KEY, () => ({})) }))

  useEffect(() => localStorage.setItem(DATA_KEY, JSON.stringify(data)), [data])
  useEffect(() => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)), [settings])

  const setSettings = (patch) => setSettingsState((s) => ({ ...s, ...patch }))

  const syncStatus = useSync({ data, setData, settings, setSettingsState })

  const updateSession = (fn) => setData((d) => (d.session ? { ...d, session: fn(d.session) } : d))

  const actions = {
    saveWorkout: (workout) =>
      setData((d) => ({ ...d, workouts: d.workouts.map((w) => (w.id === workout.id ? workout : w)) })),

    addWorkout: () => {
      const w = {
        id: makeId(),
        name: 'New Workout',
        focus: 'Full body',
        cycle: false,
        exercises: [{ id: makeId(), name: 'New Exercise', weight: 0, format: '3x12' }],
      }
      setData((d) => ({ ...d, workouts: [...d.workouts, w] }))
      return w.id
    },

    deleteWorkout: (id) => setData((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== id) })),
    resetWorkouts: () => setData((d) => ({ ...d, workouts: defaultWorkouts() })),
    clearHistory: () => {
      setData((d) => ({ ...d, history: [] }))
      enqueue('DELETE', 'sessions')
    },

    // Override today's suggested workout (Home → Change).
    pickToday: (workoutId) => setData((d) => ({ ...d, todayPick: { date: todayKey(), workoutId } })),

    // ----- workout session -----
    startSession: (workoutId) =>
      setData((d) => {
        const w = d.workouts.find((x) => x.id === workoutId)
        if (!w) return d
        // First time doing an exercise → ask for a weight before its first set.
        const exercises = w.exercises.map((e) => ({ ...e, needsWeight: !hasLogged(d.history, e) }))
        return {
          ...d,
          session: {
            workoutId,
            name: w.name,
            cycle: !!w.cycle,
            startedAt: new Date().toISOString(),
            exercises,
            steps: buildSteps(exercises, !!w.cycle),
            index: 0, // current step
            restEndsAt: null, // ISO time while the rest timer is showing
          },
        }
      }),

    // One weight per exercise — applies to every one of its sets.
    setSessionWeight: (exIdx, weight) =>
      updateSession((s) => ({ ...s, exercises: s.exercises.map((e, i) => (i === exIdx ? { ...e, weight } : e)) })),

    // Answer to the first-time prompt.
    confirmWeight: (exIdx, weight) =>
      updateSession((s) => ({
        ...s,
        exercises: s.exercises.map((e, i) => (i === exIdx ? { ...e, weight, needsWeight: false } : e)),
      })),

    completeSet: () =>
      updateSession((s) => {
        const index = Math.min(s.index + 1, s.steps.length)
        const rest = settings.restTimer && index < s.steps.length
        return { ...s, index, restEndsAt: rest ? new Date(Date.now() + settings.restSeconds * 1000).toISOString() : null }
      }),

    undoSet: () => updateSession((s) => ({ ...s, index: Math.max(0, s.index - 1), restEndsAt: null })),
    endRest: () => updateSession((s) => ({ ...s, restEndsAt: null })),
    addRest: (sec) =>
      updateSession((s) => (s.restEndsAt ? { ...s, restEndsAt: new Date(new Date(s.restEndsAt).getTime() + sec * 1000).toISOString() } : s)),

    cancelSession: () => setData((d) => ({ ...d, session: null })),

    // Saves the log and carries this session's weights forward into the workout.
    // The entry is built once, outside the state updater, so it gets one id
    // and is uploaded exactly once.
    finishSession: () => {
      const s = data.session
      if (!s) return
      const done = s.steps.slice(0, s.index)
      const entry = {
        id: makeId(),
        workoutId: s.workoutId,
        name: s.name,
        date: new Date().toISOString(),
        minutes: Math.max(1, Math.round((Date.now() - new Date(s.startedAt)) / 60000)),
        exercises: s.exercises.map((e, i) => ({
          id: e.id,
          name: e.name,
          weight: e.weight,
          format: e.format,
          reps: formatOf(e).reps,
          completedSets: done.filter((st) => st.ex === i).length,
        })),
      }
      const carried = (x) => (x && !x.needsWeight ? x.weight : undefined)
      setData((d) => {
        const workouts = d.workouts.map((w) =>
          w.id !== s.workoutId
            ? w
            : { ...w, exercises: w.exercises.map((e) => ({ ...e, weight: carried(s.exercises.find((x) => x.id === e.id)) ?? e.weight })) },
        )
        // Finishing clears any manual pick so the rotation carries on from here.
        return { ...d, workouts, history: [entry, ...d.history], session: null, todayPick: null }
      })
      enqueue('POST', 'sessions', { session: entry }, `session ${entry.id}`)
    },

    // Forget the passcode on this device (data stays on the device).
    lockDevice: lock,
  }

  // Today's workout: a manual pick made today, otherwise the one after the last completed.
  const nextWorkout = useMemo(() => {
    const { workouts, history, todayPick } = data
    if (!workouts.length) return null
    if (todayPick?.date === todayKey()) {
      const picked = workouts.find((w) => w.id === todayPick.workoutId)
      if (picked) return picked
    }
    const lastIdx = history.length ? workouts.findIndex((w) => w.id === history[0].workoutId) : -1
    return workouts[(lastIdx + 1) % workouts.length]
  }, [data])

  const value = { ...data, settings, setSettings, nextWorkout, syncStatus, ...actions }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)

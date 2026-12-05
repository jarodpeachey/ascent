import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { defaultWorkouts, makeId } from '../data/defaultWorkouts.js'
import { buildSteps, formatOf } from '../lib/workout.js'

// All app data lives in localStorage on the device — no account needed.
const DATA_KEY = 'ascent:data'
const SETTINGS_KEY = 'ascent:settings'

const load = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback()
  } catch {
    return fallback()
  }
}

const freshData = () => ({ workouts: defaultWorkouts(), history: [], session: null })
const defaultSettings = () => ({ weeklyGoal: 4, restTimer: false, restSeconds: 90 })

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => load(DATA_KEY, freshData))
  const [settings, setSettingsState] = useState(() => ({ ...defaultSettings(), ...load(SETTINGS_KEY, () => ({})) }))

  useEffect(() => localStorage.setItem(DATA_KEY, JSON.stringify(data)), [data])
  useEffect(() => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)), [settings])

  const setSettings = (patch) => setSettingsState((s) => ({ ...s, ...patch }))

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
    clearHistory: () => setData((d) => ({ ...d, history: [] })),

    // ----- workout session -----
    startSession: (workoutId) =>
      setData((d) => {
        const w = d.workouts.find((x) => x.id === workoutId)
        if (!w) return d
        const exercises = w.exercises.map((e) => ({ ...e }))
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
    finishSession: () =>
      setData((d) => {
        const s = d.session
        if (!s) return d
        const done = s.steps.slice(0, s.index)
        const entry = {
          id: makeId(),
          workoutId: s.workoutId,
          name: s.name,
          date: new Date().toISOString(),
          minutes: Math.max(1, Math.round((Date.now() - new Date(s.startedAt)) / 60000)),
          exercises: s.exercises.map((e, i) => ({
            name: e.name,
            weight: e.weight,
            format: e.format,
            reps: formatOf(e).reps,
            completedSets: done.filter((st) => st.ex === i).length,
          })),
        }
        const workouts = d.workouts.map((w) =>
          w.id !== s.workoutId
            ? w
            : { ...w, exercises: w.exercises.map((e) => ({ ...e, weight: s.exercises.find((x) => x.id === e.id)?.weight ?? e.weight })) },
        )
        return { workouts, history: [entry, ...d.history], session: null }
      }),
  }

  // Suggest the workout after the last one completed.
  const nextWorkout = useMemo(() => {
    const { workouts, history } = data
    if (!workouts.length) return null
    const lastIdx = history.length ? workouts.findIndex((w) => w.id === history[0].workoutId) : -1
    return workouts[(lastIdx + 1) % workouts.length]
  }, [data])

  const value = { ...data, settings, setSettings, nextWorkout, ...actions }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)

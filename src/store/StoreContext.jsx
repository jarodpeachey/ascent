import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import theme from '../../theme.config.json'
import { defaultWorkouts, makeId } from '../data/defaultWorkouts.js'

// All app data lives in localStorage on the device — no account needed.
const DATA_KEY = 'tse:data'
const SETTINGS_KEY = 'tse:settings' // also read by the inline script in index.html

const load = (key, fallback) => {
  try {
    const v = JSON.parse(localStorage.getItem(key))
    return v ?? fallback()
  } catch {
    return fallback()
  }
}

const freshData = () => ({ workouts: defaultWorkouts(), history: [], session: null })
const defaultSettings = () => ({ mode: 'system', appIcon: theme.appIcon, weeklyGoal: 4 })

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const [data, setData] = useState(() => load(DATA_KEY, freshData))
  const [settings, setSettingsState] = useState(() => ({ ...defaultSettings(), ...load(SETTINGS_KEY, () => ({})) }))

  useEffect(() => localStorage.setItem(DATA_KEY, JSON.stringify(data)), [data])
  useEffect(() => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)), [settings])

  // Light / dark mode
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const apply = () =>
      document.documentElement.classList.toggle(
        'dark',
        settings.mode === 'dark' || (settings.mode === 'system' && mq.matches),
      )
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [settings.mode])

  // Home-screen icon (iOS reads apple-touch-icon when you "Add to Home Screen")
  useEffect(() => {
    document.getElementById('apple-touch-icon')?.setAttribute('href', `/icons/${settings.appIcon}-180.png`)
    document.getElementById('favicon')?.setAttribute('href', `/icons/${settings.appIcon}.svg`)
  }, [settings.appIcon])

  const setSettings = useCallback((patch) => setSettingsState((s) => ({ ...s, ...patch })), [])

  const actions = useMemo(
    () => ({
      saveWorkout: (workout) =>
        setData((d) => ({ ...d, workouts: d.workouts.map((w) => (w.id === workout.id ? workout : w)) })),

      addWorkout: () => {
        const w = {
          id: makeId(),
          name: 'New Workout',
          focus: 'Full body',
          exercises: [{ id: makeId(), name: 'New Exercise', weight: 0, sets: 3, reps: 10, type: 'reps' }],
        }
        setData((d) => ({ ...d, workouts: [...d.workouts, w] }))
        return w.id
      },

      deleteWorkout: (id) => setData((d) => ({ ...d, workouts: d.workouts.filter((w) => w.id !== id) })),

      resetWorkouts: () => setData((d) => ({ ...d, workouts: defaultWorkouts() })),
      clearHistory: () => setData((d) => ({ ...d, history: [] })),

      startSession: (workoutId) =>
        setData((d) => {
          const w = d.workouts.find((x) => x.id === workoutId)
          if (!w) return d
          return {
            ...d,
            session: {
              workoutId,
              name: w.name,
              startedAt: new Date().toISOString(),
              exercises: w.exercises.map((e) => ({ ...e, done: Array(Number(e.sets)).fill(false) })),
            },
          }
        }),

      updateSession: (fn) => setData((d) => (d.session ? { ...d, session: fn(d.session) } : d)),

      cancelSession: () => setData((d) => ({ ...d, session: null })),

      // Saves the log and carries this session's weights/sets/reps forward
      // into the workout, so next time starts where you left off.
      finishSession: () =>
        setData((d) => {
          const s = d.session
          if (!s) return d
          const entry = {
            id: makeId(),
            workoutId: s.workoutId,
            name: s.name,
            date: new Date().toISOString(),
            minutes: Math.max(1, Math.round((Date.now() - new Date(s.startedAt)) / 60000)),
            exercises: s.exercises.map(({ done, ...e }) => ({ ...e, completedSets: done.filter(Boolean).length })),
          }
          const workouts = d.workouts.map((w) =>
            w.id !== s.workoutId
              ? w
              : {
                  ...w,
                  exercises: w.exercises.map((e) => {
                    const se = s.exercises.find((x) => x.id === e.id)
                    return se ? { ...e, weight: se.weight, sets: se.sets, reps: se.reps } : e
                  }),
                },
          )
          return { workouts, history: [entry, ...d.history], session: null }
        }),
    }),
    [],
  )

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

// Keeps the on-device copy and the Netlify Database in step.
// - On open (and when the app comes back to the foreground): send anything
//   waiting in the outbox, then load the server's copy.
// - If the server is empty, this device's data is uploaded (first-time move).
// - Edits to workouts/settings are queued and sent in the background.
// The device copy always works offline; the server is the shared source of truth.
import { useCallback, useEffect, useRef, useState } from 'react'
import { enqueue, fetchAll, flush, getStatus, getToken, hasPending, onStatus } from '../lib/api.js'

// Settings that follow you between devices.
export const syncedSettings = (s) => ({ weeklyGoal: s.weeklyGoal, restTimer: s.restTimer, restSeconds: s.restSeconds })

export function useSync({ data, setData, settings, setSettingsState }) {
  const [status, setStatus] = useState(getStatus)
  useEffect(() => onStatus(setStatus), [])

  const dataRef = useRef(data)
  const settingsRef = useRef(settings)
  dataRef.current = data
  settingsRef.current = settings

  const ready = useRef(false) // no uploads until the first load decides who wins
  const lastWorkouts = useRef(null)
  const lastSettings = useRef(null)
  const lastPull = useRef(0)

  const pull = useCallback(async () => {
    if (!getToken()) return
    lastPull.current = Date.now()
    try {
      await flush()
      if (hasPending()) return // offline: keep the device copy, retry later
      const server = await fetchAll()

      if (server.workouts.length === 0) {
        // First sync: move this device's data into the database.
        const d = dataRef.current
        lastWorkouts.current = JSON.stringify(d.workouts)
        enqueue('PUT', 'workouts', { workouts: d.workouts })
        ;[...d.history].reverse().forEach((h) => enqueue('POST', 'sessions', { session: h }, `session ${h.id}`))
      } else {
        lastWorkouts.current = JSON.stringify(server.workouts)
        setData((d) => ({ ...d, workouts: server.workouts, history: server.history }))
      }

      if (server.settings) {
        const merged = { ...settingsRef.current, ...server.settings }
        lastSettings.current = JSON.stringify(syncedSettings(merged))
        setSettingsState(merged)
      } else {
        const s = syncedSettings(settingsRef.current)
        lastSettings.current = JSON.stringify(s)
        enqueue('PUT', 'settings', { settings: s })
      }
    } catch (e) {
      console.warn('Sync failed', e)
    } finally {
      ready.current = true
    }
  }, [setData, setSettingsState])

  // Load on open and right after unlocking.
  const locked = status === 'locked'
  useEffect(() => {
    if (!locked) pull()
  }, [locked, pull])

  // Coming back to the app: refresh (picks up changes from your other device).
  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && Date.now() - lastPull.current > 15000 && pull()
    const onOnline = () => flush()
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('online', onOnline)
    return () => {
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('online', onOnline)
    }
  }, [pull])

  // Upload edits.
  useEffect(() => {
    if (!ready.current || !getToken()) return
    const s = JSON.stringify(data.workouts)
    if (s === lastWorkouts.current) return
    lastWorkouts.current = s
    enqueue('PUT', 'workouts', { workouts: data.workouts })
  }, [data.workouts])

  useEffect(() => {
    if (!ready.current || !getToken()) return
    const s = JSON.stringify(syncedSettings(settings))
    if (s === lastSettings.current) return
    lastSettings.current = s
    enqueue('PUT', 'settings', { settings: syncedSettings(settings) })
  }, [settings])

  return status
}

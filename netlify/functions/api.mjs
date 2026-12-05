// Ascent API — one Netlify Function serving /api/*.
// Every route except /api/login needs the token issued for the passcode,
// which is stored only in the APP_PASSCODE environment variable on Netlify.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { getDatabase } from '@netlify/database'

export const config = { path: '/api/*' }

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

// The token is derived from the passcode, so changing APP_PASSCODE signs out every device.
const tokenFor = (passcode) => createHmac('sha256', passcode).update('ascent-sync-v1').digest('hex')
const same = (a, b) => {
  const x = Buffer.from(String(a))
  const y = Buffer.from(String(b))
  return x.length === y.length && timingSafeEqual(x, y)
}
const authorized = (req) => {
  const pass = process.env.APP_PASSCODE
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')
  return Boolean(pass && token && same(token, tokenFor(pass)))
}

const num = (v) => Number(v)

// ---------- reads ----------
async function loadAll(db) {
  const [workouts, exercises, sessions, sessionEx, settings] = await Promise.all([
    db.sql`SELECT id, name, focus, cycle FROM workouts ORDER BY position`,
    db.sql`SELECT id, workout_id, name, weight, format FROM exercises ORDER BY workout_id, position`,
    db.sql`SELECT id, workout_id, name, completed_at, minutes FROM sessions ORDER BY completed_at DESC`,
    db.sql`SELECT session_id, exercise_id, name, weight, format, reps, completed_sets FROM session_exercises ORDER BY session_id, position`,
    db.sql`SELECT value FROM app_settings WHERE key = 'settings'`,
  ])
  return {
    workouts: workouts.map((w) => ({
      ...w,
      exercises: exercises
        .filter((e) => e.workout_id === w.id)
        .map((e) => ({ id: e.id, name: e.name, weight: num(e.weight), format: e.format })),
    })),
    history: sessions.map((s) => ({
      id: s.id,
      workoutId: s.workout_id,
      name: s.name,
      date: new Date(s.completed_at).toISOString(),
      minutes: s.minutes,
      exercises: sessionEx
        .filter((e) => e.session_id === s.id)
        .map((e) => ({ id: e.exercise_id, name: e.name, weight: num(e.weight), format: e.format, reps: e.reps, completedSets: e.completed_sets })),
    })),
    settings: settings[0]?.value ?? null,
  }
}

// ---------- writes ----------
async function inTransaction(db, fn) {
  const client = await db.pool.connect()
  try {
    await client.query('BEGIN')
    await fn(client)
    await client.query('COMMIT')
  } catch (e) {
    await client.query('ROLLBACK')
    throw e
  } finally {
    client.release()
  }
}

// Replace the whole program (small: a handful of workouts).
const saveWorkouts = (db, workouts) =>
  inTransaction(db, async (c) => {
    await c.query('DELETE FROM workouts') // cascades to exercises
    for (const [i, w] of workouts.entries()) {
      await c.query('INSERT INTO workouts (id, position, name, focus, cycle) VALUES ($1, $2, $3, $4, $5)', [
        w.id, i, String(w.name), String(w.focus ?? ''), Boolean(w.cycle),
      ])
      for (const [j, e] of (w.exercises ?? []).entries()) {
        await c.query('INSERT INTO exercises (id, workout_id, position, name, weight, format) VALUES ($1, $2, $3, $4, $5, $6)', [
          e.id, w.id, j, String(e.name), Number(e.weight) || 0, e.format === '3x8' ? '3x8' : '3x12',
        ])
      }
    }
  })

// Idempotent: re-sending the same session (offline retry) is a no-op.
const saveSession = (db, s) =>
  inTransaction(db, async (c) => {
    const { rowCount } = await c.query(
      'INSERT INTO sessions (id, workout_id, name, completed_at, minutes) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING',
      [s.id, s.workoutId ?? null, String(s.name), new Date(s.date), Math.round(Number(s.minutes) || 0)],
    )
    if (!rowCount) return
    for (const [i, e] of (s.exercises ?? []).entries()) {
      await c.query(
        'INSERT INTO session_exercises (session_id, position, exercise_id, name, weight, format, reps, completed_sets) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [s.id, i, e.id ?? null, String(e.name), Number(e.weight) || 0, String(e.format ?? ''), Number(e.reps) || 0, Number(e.completedSets) || 0],
      )
    }
  })

// ---------- router ----------
export default async (req) => {
  const route = new URL(req.url).pathname.replace(/^\/api\/?/, '').replace(/\/$/, '')
  const method = req.method

  try {
    if (route === 'login' && method === 'POST') {
      const pass = process.env.APP_PASSCODE
      if (!pass) return json({ error: 'APP_PASSCODE is not set on the server' }, 500)
      const { passcode } = await req.json().catch(() => ({}))
      if (!same(String(passcode ?? '').trim().toLowerCase(), pass.trim().toLowerCase())) {
        await new Promise((r) => setTimeout(r, 800)) // slow down guessing
        return json({ error: 'Wrong passcode' }, 401)
      }
      return json({ token: tokenFor(pass) })
    }

    if (!authorized(req)) return json({ error: 'Unauthorized' }, 401)
    const db = getDatabase()

    if (route === 'data' && method === 'GET') return json(await loadAll(db))

    if (route === 'workouts' && method === 'PUT') {
      const { workouts } = await req.json()
      if (!Array.isArray(workouts)) return json({ error: 'workouts must be an array' }, 400)
      await saveWorkouts(db, workouts)
      return json({ ok: true })
    }

    if (route === 'settings' && method === 'PUT') {
      const { settings } = await req.json()
      await db.sql`INSERT INTO app_settings (key, value, updated_at) VALUES ('settings', ${JSON.stringify(settings ?? {})}::jsonb, now())
                   ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`
      return json({ ok: true })
    }

    if (route === 'sessions' && method === 'POST') {
      const { session } = await req.json()
      if (!session?.id) return json({ error: 'session.id required' }, 400)
      await saveSession(db, session)
      return json({ ok: true })
    }

    if (route === 'sessions' && method === 'DELETE') {
      await db.sql`DELETE FROM sessions`
      return json({ ok: true })
    }

    return json({ error: 'Not found' }, 404)
  } catch (e) {
    console.error(e)
    return json({ error: 'Server error' }, 500)
  }
}

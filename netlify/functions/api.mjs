// Ascent API — one Netlify Function serving /api/*. Data lives in Netlify Blobs:
//   workouts            → the program: [{ id, name, focus, cycle, exercises: [{ id, name, weight, format }] }]
//   settings            → { weeklyGoal, restTimer, restSeconds }
//   sessions/<id>       → one completed workout: { id, workoutId, name, date, minutes,
//                          exercises: [{ id, name, weight, format, reps, completedSets }] }
// One key per completed workout, so two devices finishing workouts never overwrite each other.
// Every route except /api/login needs the token issued for the passcode,
// which is stored only in the APP_PASSCODE environment variable on Netlify.
import { createHmac, timingSafeEqual } from 'node:crypto'
import { getStore } from '@netlify/blobs'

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

const store = () => getStore({ name: 'ascent', consistency: 'strong' })

// ---------- clean incoming data ----------
const cleanWorkouts = (workouts) =>
  workouts.map((w) => ({
    id: String(w.id),
    name: String(w.name ?? ''),
    focus: String(w.focus ?? ''),
    cycle: Boolean(w.cycle),
    exercises: (w.exercises ?? []).map((e) => ({
      id: String(e.id),
      name: String(e.name ?? ''),
      weight: Number(e.weight) || 0,
      format: e.format === '3x8' ? '3x8' : '3x12',
    })),
  }))

const cleanSession = (s) => ({
  id: String(s.id),
  workoutId: s.workoutId ?? null,
  name: String(s.name ?? ''),
  date: new Date(s.date).toISOString(),
  minutes: Math.round(Number(s.minutes) || 0),
  exercises: (s.exercises ?? []).map((e) => ({
    id: e.id ?? null,
    name: String(e.name ?? ''),
    weight: Number(e.weight) || 0,
    format: String(e.format ?? ''),
    reps: Number(e.reps) || 0,
    completedSets: Number(e.completedSets) || 0,
  })),
})

// ---------- reads ----------
async function loadAll(db) {
  const [workouts, settings, { blobs }] = await Promise.all([
    db.get('workouts', { type: 'json' }),
    db.get('settings', { type: 'json' }),
    db.list({ prefix: 'sessions/' }),
  ])
  const history = (await Promise.all(blobs.map((b) => db.get(b.key, { type: 'json' })))).filter(Boolean)
  history.sort((a, b) => (a.date < b.date ? 1 : -1)) // newest first
  return { workouts: workouts ?? [], history, settings: settings ?? null }
}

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
    const db = store()

    if (route === 'data' && method === 'GET') return json(await loadAll(db))

    if (route === 'workouts' && method === 'PUT') {
      const { workouts } = await req.json()
      if (!Array.isArray(workouts)) return json({ error: 'workouts must be an array' }, 400)
      await db.setJSON('workouts', cleanWorkouts(workouts))
      return json({ ok: true })
    }

    if (route === 'settings' && method === 'PUT') {
      const { settings } = await req.json()
      const { weeklyGoal, restTimer, restSeconds } = settings ?? {}
      await db.setJSON('settings', { weeklyGoal: Number(weeklyGoal) || 4, restTimer: Boolean(restTimer), restSeconds: Number(restSeconds) || 90 })
      return json({ ok: true })
    }

    if (route === 'sessions' && method === 'POST') {
      const { session } = await req.json()
      if (!/^[\w-]{1,64}$/.test(String(session?.id ?? ''))) return json({ error: 'valid session.id required' }, 400)
      // onlyIfNew: re-sending the same workout (offline retry) is a no-op
      await db.setJSON(`sessions/${session.id}`, cleanSession(session), { onlyIfNew: true })
      return json({ ok: true })
    }

    if (route === 'sessions' && method === 'DELETE') {
      const { blobs } = await db.list({ prefix: 'sessions/' })
      await Promise.all(blobs.map((b) => db.delete(b.key)))
      return json({ ok: true })
    }

    return json({ error: 'Not found' }, 404)
  } catch (e) {
    console.error(e)
    return json({ error: 'Server error' }, 500)
  }
}

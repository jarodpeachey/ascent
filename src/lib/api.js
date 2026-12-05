// Talks to netlify/functions/api.mjs.
// Writes go through an "outbox" kept in localStorage, so changes made offline
// (or while the server is unreachable) are sent as soon as it's reachable again.

const TOKEN_KEY = 'ascent:token'
const OUTBOX_KEY = 'ascent:outbox'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
const setToken = (t) => localStorage.setItem(TOKEN_KEY, t)

// ---------- status (Settings shows this) ----------
// 'synced' | 'pending' | 'offline' | 'locked'
let status = getToken() ? 'pending' : 'locked'
const listeners = new Set()
const setStatus = (s) => {
  status = s
  listeners.forEach((fn) => fn(s))
}
export const getStatus = () => status
export const onStatus = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function lock() {
  localStorage.removeItem(TOKEN_KEY)
  setStatus('locked')
}

class LockedError extends Error {}

async function request(method, path, body) {
  const res = await fetch(`/api/${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken() ?? ''}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (res.status === 401) {
    lock()
    throw new LockedError('Locked')
  }
  if (!res.ok) {
    const err = new Error(`${method} /api/${path} → ${res.status}`)
    err.status = res.status
    throw err
  }
  return res.json()
}

const OFFLINE_MSG = 'Can’t reach the server. Check your connection and try again.'

export async function login(passcode) {
  const res = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passcode }),
  }).catch(() => {
    throw new Error(OFFLINE_MSG)
  })
  if (res.status === 401) throw new Error('That passcode isn’t right.')
  if (!res.ok) throw new Error(OFFLINE_MSG)
  const { token } = await res.json()
  setToken(token)
  setStatus('pending')
}

export const fetchAll = () => request('GET', 'data')

// ---------- outbox ----------
const readOutbox = () => {
  try {
    return JSON.parse(localStorage.getItem(OUTBOX_KEY)) ?? []
  } catch {
    return []
  }
}
const writeOutbox = (items) => localStorage.setItem(OUTBOX_KEY, JSON.stringify(items))
export const hasPending = () => readOutbox().length > 0

let timer
// key: a newer item with the same key replaces the older one (e.g. the whole program).
export function enqueue(method, path, body, key = `${method} ${path}`) {
  writeOutbox([...readOutbox().filter((i) => i.key !== key), { id: `${Date.now()}-${Math.random()}`, key, method, path, body }])
  if (status !== 'locked') setStatus('pending')
  clearTimeout(timer)
  timer = setTimeout(flush, 600)
}

let flushing = null
export function flush() {
  if (!getToken()) return Promise.resolve(false)
  if (flushing) return flushing
  // .finally runs after the assignment, so `flushing` can't get stuck
  // (sendAll can finish synchronously when the outbox is empty).
  flushing = sendAll().finally(() => {
    flushing = null
  })
  return flushing
}

async function sendAll() {
  for (;;) {
    const [item] = readOutbox()
    if (!item) break
    try {
      await request(item.method, item.path, item.body)
    } catch (e) {
      if (e instanceof LockedError) return false
      // 4xx other than 401 will never succeed — drop it; network/5xx: try later
      if (!(e.status >= 400 && e.status < 500)) {
        setStatus('offline')
        return false
      }
      console.warn('Dropping sync item', item.key, e)
    }
    writeOutbox(readOutbox().filter((i) => i.id !== item.id)) // a newer copy queued meanwhile stays
  }
  setStatus('synced')
  return true
}

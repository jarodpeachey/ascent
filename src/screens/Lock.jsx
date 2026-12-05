import { useState } from 'react'
import { Lock as LockIcon } from 'lucide-react'
import { login } from '../lib/api.js'
import { Button, Input } from '../components/ui/index.js'

// Shown until this device has entered the passcode once.
export default function Lock() {
  const [passcode, setPasscode] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!passcode) return
    setBusy(true)
    setError('')
    try {
      await login(passcode)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-screen pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]">
      <img src="/icons/ascent.svg" alt="" className="size-16 rounded-[22%] shadow-card ring-1 ring-line" />
      <h1 className="mt-6 text-[28px] font-normal leading-tight">Welcome to Ascent.</h1>
      <p className="mt-1 text-muted">Enter your passcode to sync your workouts.</p>

      <form onSubmit={submit} className="mt-8 flex gap-2">
        <Input
          type="password"
          autoComplete="current-password"
          autoCapitalize="none"
          autoCorrect="off"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          placeholder="Passcode"
          aria-label="Passcode"
          autoFocus
        />
        <Button type="submit" icon={LockIcon} disabled={busy || !passcode}>
          {busy ? 'Checking…' : 'Unlock'}
        </Button>
      </form>
      <p className="mt-3 min-h-5 text-sm text-primary" role="alert">
        {error}
      </p>
    </div>
  )
}

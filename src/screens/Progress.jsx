import { useMemo, useState } from 'react'
import { Award } from 'lucide-react'
import { useStore } from '../store/StoreContext.jsx'
import { addDays, shortDate, startOfWeek, weekStreak } from '../lib/workout.js'
import { Card, Eyebrow, ScreenHeader, SegmentedControl } from '../components/ui/index.js'

const RANGES = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: '3m', label: '3 Months' },
  { value: 'year', label: 'Year' },
]

// Buckets for the bar chart: [start, end) dates
function buckets(range) {
  const now = new Date()
  if (range === 'week') {
    const s = startOfWeek()
    return Array.from({ length: 7 }, (_, i) => [addDays(s, i), addDays(s, i + 1)])
  }
  if (range === 'year') {
    return Array.from({ length: 12 }, (_, i) => {
      const s = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1)
      return [s, new Date(s.getFullYear(), s.getMonth() + 1, 1)]
    })
  }
  const weeks = range === 'month' ? 5 : 13
  const s = addDays(startOfWeek(), -7 * (weeks - 1))
  return Array.from({ length: weeks }, (_, i) => [addDays(s, 7 * i), addDays(s, 7 * (i + 1))])
}

export default function Progress() {
  const { history } = useStore()
  const [range, setRange] = useState('month')

  const { bars, count, change, lifts } = useMemo(() => {
    const b = buckets(range)
    const from = b[0][0]
    const prevFrom = new Date(from.getTime() - (b.at(-1)[1] - from))
    const inRange = history.filter((h) => new Date(h.date) >= from)
    const prev = history.filter((h) => new Date(h.date) >= prevFrom && new Date(h.date) < from).length
    const bars = b.map(([s, e]) => history.filter((h) => new Date(h.date) >= s && new Date(h.date) < e).length)

    // Weight change per exercise: earliest vs latest log in range (oldest first)
    const map = new Map()
    for (const h of [...inRange].reverse()) {
      for (const e of h.exercises) {
        if (!(Number(e.weight) > 0)) continue
        const m = map.get(e.name) ?? { first: Number(e.weight), last: Number(e.weight) }
        m.last = Number(e.weight)
        map.set(e.name, m)
      }
    }
    const lifts = [...map.entries()]
      .map(([name, m]) => ({ name, diff: m.last - m.first, last: m.last }))
      .sort((a, b) => b.diff - a.diff || b.last - a.last)
      .slice(0, 5)

    const change = prev ? Math.round(((inRange.length - prev) / prev) * 100) : null
    return { bars, count: inRange.length, change, lifts }
  }, [history, range])

  const max = Math.max(1, ...bars)
  const streak = weekStreak(history)

  return (
    <>
      <ScreenHeader title="Progress" />
      <SegmentedControl size="sm" options={RANGES} value={range} onChange={setRange} />

      <Card className="mt-5 flex items-end justify-between gap-4 p-4">
        <div>
          <p className="font-medium">Workouts</p>
          <p className="mt-1 font-heading text-[40px] leading-none tabular-nums">{count}</p>
          {change !== null && (
            <span className="mt-2 inline-block rounded-full bg-accent-soft px-2 py-0.5 text-xs tabular-nums">
              {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
            </span>
          )}
        </div>
        <div className="flex h-20 flex-1 items-end justify-end gap-1">
          {bars.map((v, i) => (
            <div
              key={i}
              className="max-w-3 flex-1 rounded-t-sm bg-primary transition-all"
              style={{ height: `${Math.max(6, (v / max) * 100)}%`, opacity: v ? 0.45 + 0.55 * (v / max) : 0.15 }}
            />
          ))}
        </div>
      </Card>

      <Card className="mt-3 px-4 pb-2 pt-4">
        <p className="font-medium">Strength Progress</p>
        {lifts.length ? (
          <div className="mt-2 divide-y divide-line">
            {lifts.map((l) => (
              <div key={l.name} className="flex min-h-control items-center justify-between text-sm">
                <span className="text-muted">{l.name}</span>
                <span className="font-medium tabular-nums">
                  {l.diff > 0 ? `+${l.diff} lb` : `${l.last} lb`}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-3 text-sm text-muted">Finish a workout to start tracking your lifts.</p>
        )}
      </Card>

      <div className="mt-3 flex items-center gap-3 rounded-lg bg-accent-soft p-4">
        <Award size={26} strokeWidth={1.25} className="text-ink/70" />
        <div>
          <p className="text-sm font-medium">Consistency</p>
          <p className="text-sm text-muted">
            {streak ? `${streak} week streak` : 'Start your streak this week'}
          </p>
        </div>
      </div>

      {history.length > 0 && (
        <>
          <Eyebrow className="mb-2 mt-8">History</Eyebrow>
          <div className="divide-y divide-line">
            {history.slice(0, 20).map((h) => (
              <div key={h.id} className="flex min-h-control items-center justify-between py-2">
                <div>
                  <p className="font-medium">{h.name}</p>
                  <p className="text-sm text-muted">{shortDate(h.date)}</p>
                </div>
                <span className="text-sm tabular-nums text-muted">{h.minutes} min</span>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  )
}

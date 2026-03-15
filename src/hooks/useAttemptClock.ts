import { useState, useEffect } from 'react'
import { RealtimeMeet } from '../types/realtime'

interface UseAttemptClockResult {
  displaySeconds: number
  isRunning: boolean
  isWarning: boolean
  isDanger: boolean
}

export function useAttemptClock(meet: RealtimeMeet | null): UseAttemptClockResult {
  const [displaySeconds, setDisplaySeconds] = useState(meet?.clock_seconds ?? 60)

  useEffect(() => {
    if (!meet) return

    if (!meet.clock_running) {
      setDisplaySeconds(meet.clock_seconds)
      return
    }

    // Calculate how many seconds have elapsed since the clock started
    const startedAt = meet.clock_started_at ? new Date(meet.clock_started_at).getTime() : Date.now()

    const tick = () => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000)
      const remaining = Math.max(0, meet.clock_seconds - elapsed)
      setDisplaySeconds(remaining)
    }

    tick()
    const interval = setInterval(tick, 250)
    return () => clearInterval(interval)
  }, [meet?.clock_running, meet?.clock_seconds, meet?.clock_started_at])

  return {
    displaySeconds,
    isRunning: meet?.clock_running ?? false,
    isWarning: displaySeconds <= 30 && displaySeconds > 10,
    isDanger: displaySeconds <= 10,
  }
}

import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { RealtimeMeet, RealtimeLifter, AttemptInfo, LiftType } from '../types/realtime'

const LIFT_LABELS: Record<LiftType, string> = {
  squat: 'Squat',
  bench: 'Bench Press',
  deadlift: 'Deadlift',
}

function deriveAttemptInfo(meet: RealtimeMeet, lifter: RealtimeLifter | null): AttemptInfo {
  const liftType = meet.current_lift_type
  const round = meet.current_round

  let weightKg: number | null = null
  if (lifter) {
    if (liftType === 'squat') {
      weightKg = round === 1 ? (lifter.squat_opener_kg ?? null)
        : round === 2 ? (lifter.squat_2_kg ?? null)
        : (lifter.squat_3_kg ?? null)
    } else if (liftType === 'bench') {
      weightKg = round === 1 ? (lifter.bench_opener_kg ?? null)
        : round === 2 ? (lifter.bench_2_kg ?? null)
        : (lifter.bench_3_kg ?? null)
    } else {
      weightKg = round === 1 ? (lifter.deadlift_opener_kg ?? null)
        : round === 2 ? (lifter.deadlift_2_kg ?? null)
        : (lifter.deadlift_3_kg ?? null)
    }
  }

  return {
    liftType,
    round,
    weightKg,
    label: `${LIFT_LABELS[liftType]} — Attempt ${round}`,
  }
}

interface UseRealtimeMeetResult {
  meet: RealtimeMeet | null
  lifters: RealtimeLifter[]
  currentLifter: RealtimeLifter | null
  attemptInfo: AttemptInfo | null
  isLoading: boolean
  error: string | null
}

export function useRealtimeMeet(meetId: string): UseRealtimeMeetResult {
  const [meet, setMeet] = useState<RealtimeMeet | null>(null)
  const [lifters, setLifters] = useState<RealtimeLifter[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const [meetRes, liftersRes] = await Promise.all([
          supabase.from('meets').select('*').eq('id', meetId).single(),
          supabase.from('lifters').select('*').eq('meet_id', meetId),
        ])

        if (cancelled) return

        if (meetRes.error) throw meetRes.error
        if (liftersRes.error) throw liftersRes.error

        setMeet(meetRes.data as RealtimeMeet)
        setLifters((liftersRes.data ?? []) as RealtimeLifter[])
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load meet')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()

    // Subscribe to meets changes
    const meetChannel = supabase
      .channel(`meet-${meetId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'meets', filter: `id=eq.${meetId}` }, (payload) => {
        if (!cancelled) setMeet(payload.new as RealtimeMeet)
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'lifters', filter: `meet_id=eq.${meetId}` }, (payload) => {
        if (cancelled) return
        if (payload.eventType === 'INSERT') {
          setLifters((prev) => [...prev, payload.new as RealtimeLifter])
        } else if (payload.eventType === 'UPDATE') {
          setLifters((prev) => prev.map((l) => l.id === (payload.new as RealtimeLifter).id ? payload.new as RealtimeLifter : l))
        } else if (payload.eventType === 'DELETE') {
          setLifters((prev) => prev.filter((l) => l.id !== (payload.old as { id: string }).id))
        }
      })
      .subscribe()

    return () => {
      cancelled = true
      supabase.removeChannel(meetChannel)
    }
  }, [meetId])

  const currentLifter = meet?.current_lifter_id
    ? lifters.find((l) => l.id === meet.current_lifter_id) ?? null
    : null

  const attemptInfo = meet ? deriveAttemptInfo(meet, currentLifter) : null

  return { meet, lifters, currentLifter, attemptInfo, isLoading, error }
}

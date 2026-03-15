import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { JudgeDecisionRecord, LiftType } from '../types/realtime'

function getResult(decisions: JudgeDecisionRecord[]): 'good' | 'no_lift' | null {
  if (decisions.length < 3) return null
  const whites = decisions.filter((d) => d.decision === 'white').length
  return whites >= 2 ? 'good' : 'no_lift'
}

interface UseJudgeDecisionsResult {
  decisions: JudgeDecisionRecord[]
  allSubmitted: boolean
  result: 'good' | 'no_lift' | null
}

export function useJudgeDecisions(
  meetId: string,
  lifterId: string | null | undefined,
  liftType: LiftType,
  round: 1 | 2 | 3
): UseJudgeDecisionsResult {
  const [decisions, setDecisions] = useState<JudgeDecisionRecord[]>([])

  useEffect(() => {
    // Clear decisions whenever lifter or round changes
    setDecisions([])

    if (!lifterId) return

    let cancelled = false

    const load = async () => {
      try {
        const { data, error } = await supabase
          .from('judge_decisions')
          .select('*')
          .eq('meet_id', meetId)
          .eq('lifter_id', lifterId)
          .eq('lift_type', liftType)
          .eq('round', round)

        if (!cancelled && !error && data) {
          setDecisions(data as JudgeDecisionRecord[])
        }
      } catch {
        // ignore load errors — realtime will fill in
      }
    }

    load()

    const channel = supabase
      .channel(`decisions-${meetId}-${lifterId}-${liftType}-${round}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'judge_decisions',
          filter: `meet_id=eq.${meetId}`,
        },
        (payload) => {
          if (cancelled) return
          const rec = payload.new as JudgeDecisionRecord
          if (rec.lifter_id === lifterId && rec.lift_type === liftType && rec.round === round) {
            setDecisions((prev) => {
              // Replace if same judge position already submitted
              const filtered = prev.filter((d) => d.judge_position !== rec.judge_position)
              return [...filtered, rec]
            })
          }
        }
      )
      .subscribe()

    return () => {
      cancelled = true
      supabase.removeChannel(channel)
    }
  }, [meetId, lifterId, liftType, round])

  return {
    decisions,
    allSubmitted: decisions.length >= 3,
    result: getResult(decisions),
  }
}

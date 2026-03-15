import React, { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useRealtimeMeet } from '../../hooks/useRealtimeMeet'
import { useJudgeDecisions } from '../../hooks/useJudgeDecisions'
import { useAttemptClock } from '../../hooks/useAttemptClock'
import { JudgeDecisionRecord, JudgePosition } from '../../types/realtime'

// ── Plate Calculator ─────────────────────────────────────────────────────────

function calculatePlates(totalKg: number): number[] {
  const barKg = 20
  const collarKg = 2.5
  let remaining = Math.round(((totalKg - barKg - collarKg * 2) / 2) * 1000) / 1000
  const sizes = [25, 20, 15, 10, 5, 2.5, 1.25]
  const plates: number[] = []
  for (const size of sizes) {
    while (remaining >= size - 0.001) {
      plates.push(size)
      remaining = Math.round((remaining - size) * 1000) / 1000
    }
  }
  return plates
}

const PLATE_COLORS: Record<number, string> = {
  25: '#dc2626',
  20: '#2563eb',
  15: '#ca8a04',
  10: '#16a34a',
  5: '#f3f4f6',
  2.5: '#b91c1c',
  1.25: '#9ca3af',
}

const PlateVisualiser: React.FC<{ weightKg: number }> = ({ weightKg }) => {
  if (weightKg <= 25) return null
  const plates = calculatePlates(weightKg)
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 2, height: 36 }}>
      {/* Bar left */}
      <div style={{ width: 40, height: 8, background: '#9ca3af', borderRadius: 2 }} />
      {/* Plates left to right (inner to outer) */}
      {[...plates].reverse().map((size, i) => (
        <div
          key={`${size}-${i}`}
          style={{
            width: 10,
            height: 24 + size * 0.5,
            background: PLATE_COLORS[size] ?? '#6b7280',
            borderRadius: 2,
            maxHeight: 36,
          }}
        />
      ))}
      {/* Collar */}
      <div style={{ width: 6, height: 30, background: '#4b5563', borderRadius: 2 }} />
      {/* Bar right */}
      <div style={{ width: 40, height: 8, background: '#9ca3af', borderRadius: 2 }} />
    </div>
  )
}

// ── Judge Cards ───────────────────────────────────────────────────────────────

const JudgeCards: React.FC<{ decisions: JudgeDecisionRecord[] }> = ({ decisions }) => {
  const positions: JudgePosition[] = ['left', 'center', 'right']
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      {positions.map((pos) => {
        const dec = decisions.find((d) => d.judge_position === pos)
        return (
          <div
            key={pos}
            style={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              background: !dec ? '#374151' : dec.decision === 'white' ? '#f0ede8' : '#c93030',
              border: '1px solid #4b5563',
              transition: 'background 0.3s',
            }}
          />
        )
      })}
    </div>
  )
}

// ── Overlay Attempt ────────────────────────────────────────────────────────────

const OverlayAttempt: React.FC = () => {
  const { meetId } = useParams<{ meetId: string }>()
  const [searchParams] = useSearchParams()
  const id = meetId ?? ''

  const showPlates = searchParams.get('show_plates') !== 'false'
  const showClock = searchParams.get('show_clock') !== 'false'
  const accent = searchParams.get('accent') ?? 'amber'

  const { meet, currentLifter, attemptInfo } = useRealtimeMeet(id)
  const liftType = meet?.current_lift_type ?? 'squat'
  const round = (meet?.current_round ?? 1) as 1 | 2 | 3
  const { decisions, result } = useJudgeDecisions(id, currentLifter?.id, liftType, round)
  const clock = useAttemptClock(meet)

  const [flashResult, setFlashResult] = useState<'good' | 'no_lift' | null>(null)

  // Set transparent background on mount
  useEffect(() => {
    document.body.style.background = 'transparent'
    document.body.style.margin = '0'
    return () => {
      document.body.style.background = ''
      document.body.style.margin = ''
    }
  }, [])

  // Show flash when result fires
  useEffect(() => {
    if (result !== null && decisions.length >= 3) {
      setFlashResult(result)
      const t = setTimeout(() => setFlashResult(null), 3000)
      return () => clearTimeout(t)
    }
  }, [result, decisions.length])

  const accentColor = accent === 'white' ? '#f3f4f6' : accent === 'blue' ? '#3b82f6' : accent === 'green' ? '#22c55e' : '#f59e0b'
  const clockColor = clock.isDanger ? '#ef4444' : clock.isWarning ? '#f59e0b' : '#22c55e'

  const weightDisplay = attemptInfo?.weightKg != null ? `${attemptInfo.weightKg.toFixed(1)} kg` : '—'

  // Full-screen flash overlay
  if (flashResult) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        background: flashResult === 'good' ? 'rgba(22,163,74,0.97)' : 'rgba(185,28,28,0.97)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'DM Mono, monospace',
      }}>
        <div style={{ fontSize: 96, fontWeight: 800, color: '#fff', letterSpacing: '0.05em' }}>
          {flashResult === 'good' ? 'GOOD LIFT' : 'NO LIFT'}
        </div>
        <div style={{ display: 'flex', gap: 16, marginTop: 24 }}>
          {decisions.map((d) => (
            <div key={d.judge_position} style={{
              width: 48, height: 48, borderRadius: '50%',
              background: d.decision === 'white' ? '#f0ede8' : '#c93030',
              border: '3px solid rgba(255,255,255,0.5)',
            }} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div style={{
      background: 'rgba(13,13,13,0.88)',
      backdropFilter: 'blur(8px)',
      padding: '10px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      fontFamily: 'DM Mono, monospace',
      color: '#f3f4f6',
      minHeight: 80,
    }}>
      {/* Lifter Name */}
      <div style={{ fontSize: 22, fontWeight: 600, color: '#f3f4f6', minWidth: 200 }}>
        {currentLifter?.name ?? '—'}
      </div>

      {/* Weight */}
      <div style={{ fontSize: 52, fontWeight: 700, color: accentColor, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
        {weightDisplay}
      </div>

      {/* Lift label */}
      <div style={{ fontSize: 16, color: '#9ca3af', whiteSpace: 'nowrap' }}>
        {liftType.toUpperCase().slice(0, 2)} R{round}
      </div>

      {/* Plate visualiser */}
      {showPlates && attemptInfo?.weightKg && attemptInfo.weightKg > 25 && (
        <PlateVisualiser weightKg={attemptInfo.weightKg} />
      )}

      {/* Judge cards */}
      <JudgeCards decisions={decisions} />

      {/* Clock */}
      {showClock && meet?.clock_running !== undefined && (
        <div style={{ fontSize: 28, fontWeight: 700, color: clockColor, fontVariantNumeric: 'tabular-nums', marginLeft: 'auto' }}>
          {String(Math.floor(clock.displaySeconds / 60)).padStart(1, '0')}:{String(clock.displaySeconds % 60).padStart(2, '0')}
        </div>
      )}
    </div>
  )
}

export default OverlayAttempt

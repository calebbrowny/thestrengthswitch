import React, { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { useRealtimeMeet } from '../../hooks/useRealtimeMeet'
import { RealtimeLifter } from '../../types/realtime'

const PODIUM_COLORS = ['#f59e0b', '#9ca3af', '#b45309'] // gold, silver, bronze
const PODIUM_LABELS = ['1st', '2nd', '3rd']

function groupByDivision(lifters: RealtimeLifter[]): Record<string, RealtimeLifter[]> {
  return lifters.reduce<Record<string, RealtimeLifter[]>>((acc, lifter) => {
    const div = lifter.division
    if (!acc[div]) acc[div] = []
    acc[div].push(lifter)
    return acc
  }, {})
}

function top3(lifters: RealtimeLifter[]): RealtimeLifter[] {
  return [...lifters]
    .filter((l) => l.total_kg != null && l.total_kg > 0)
    .sort((a, b) => (b.total_kg ?? 0) - (a.total_kg ?? 0))
    .slice(0, 3)
}

const OverlayResults: React.FC = () => {
  const { meetId } = useParams<{ meetId: string }>()
  const id = meetId ?? ''

  const { meet, lifters } = useRealtimeMeet(id)

  useEffect(() => {
    document.body.style.background = 'transparent'
    document.body.style.margin = '0'
    return () => {
      document.body.style.background = ''
      document.body.style.margin = ''
    }
  }, [])

  const byDivision = groupByDivision(lifters)
  const divisions = Object.keys(byDivision).sort()

  return (
    <div style={{
      background: 'rgba(13,13,13,0.95)',
      fontFamily: 'DM Mono, monospace',
      color: '#f3f4f6',
      minHeight: '100vh',
      padding: 40,
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{ fontSize: 48, fontWeight: 800, color: '#f59e0b', letterSpacing: '0.05em' }}>
          FINAL RESULTS
        </div>
        <div style={{ fontSize: 24, color: '#9ca3af', marginTop: 8 }}>{meet?.name ?? ''}</div>
      </div>

      {/* Divisions */}
      {divisions.map((division) => {
        const winners = top3(byDivision[division])
        if (winners.length === 0) return null

        return (
          <div key={division} style={{ marginBottom: 64 }}>
            <div style={{
              fontSize: 22,
              fontWeight: 700,
              color: '#9ca3af',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              borderBottom: '1px solid #374151',
              paddingBottom: 12,
              marginBottom: 32,
            }}>
              {division} · {byDivision[division][0]?.equipment ?? ''}
            </div>

            {/* Podium display */}
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 24 }}>
              {/* Reorder: 2nd | 1st | 3rd */}
              {[1, 0, 2].map((idx) => {
                const lifter = winners[idx]
                if (!lifter) return <div key={idx} style={{ width: 280 }} />
                const podiumIdx = idx
                const height = idx === 0 ? 200 : idx === 1 ? 160 : 130
                return (
                  <div key={lifter.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 280 }}>
                    {/* Info card */}
                    <div style={{
                      background: '#111827',
                      border: `2px solid ${PODIUM_COLORS[podiumIdx]}`,
                      borderRadius: 12,
                      padding: '20px 24px',
                      textAlign: 'center',
                      marginBottom: 12,
                      width: '100%',
                    }}>
                      <div style={{ fontSize: 40, fontWeight: 800, color: PODIUM_COLORS[podiumIdx], marginBottom: 4 }}>
                        {PODIUM_LABELS[podiumIdx]}
                      </div>
                      <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 4 }}>{lifter.name}</div>
                      <div style={{ fontSize: 16, color: '#9ca3af', marginBottom: 12 }}>
                        {lifter.weight_class_kg}kg · BW {lifter.bodyweight_kg?.toFixed(1) ?? '–'}
                      </div>
                      <div style={{ fontSize: 48, fontWeight: 800, color: '#f59e0b' }}>
                        {lifter.total_kg?.toFixed(1) ?? '–'}<span style={{ fontSize: 20, color: '#6b7280' }}> kg</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 12, fontSize: 14, color: '#9ca3af' }}>
                        <span>SQ {lifter.best_squat_kg?.toFixed(1) ?? '–'}</span>
                        <span>·</span>
                        <span>BP {lifter.best_bench_kg?.toFixed(1) ?? '–'}</span>
                        <span>·</span>
                        <span>DL {lifter.best_deadlift_kg?.toFixed(1) ?? '–'}</span>
                      </div>
                      {lifter.dots_points && (
                        <div style={{ fontSize: 14, color: '#6b7280', marginTop: 4 }}>
                          Dots {lifter.dots_points.toFixed(2)}
                        </div>
                      )}
                    </div>
                    {/* Podium block */}
                    <div style={{
                      width: '100%',
                      height,
                      background: `linear-gradient(to bottom, ${PODIUM_COLORS[podiumIdx]}33, ${PODIUM_COLORS[podiumIdx]}11)`,
                      border: `2px solid ${PODIUM_COLORS[podiumIdx]}44`,
                      borderRadius: '8px 8px 0 0',
                    }} />
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

      {lifters.length === 0 && (
        <div style={{ textAlign: 'center', color: '#4b5563', fontSize: 24, marginTop: 80 }}>
          No results available yet
        </div>
      )}
    </div>
  )
}

export default OverlayResults

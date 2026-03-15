import React, { useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useRealtimeMeet } from '../../hooks/useRealtimeMeet'
import { RealtimeLifter } from '../../types/realtime'

function getBest(lifter: RealtimeLifter, lift: 'squat' | 'bench' | 'deadlift'): number {
  if (lift === 'squat') return lifter.best_squat_kg ?? 0
  if (lift === 'bench') return lifter.best_bench_kg ?? 0
  return lifter.best_deadlift_kg ?? 0
}

function liftCell(lifter: RealtimeLifter, lift: 'squat' | 'bench' | 'deadlift', round: 1 | 2 | 3): React.ReactElement {
  let weight: number | undefined
  let result: string | undefined

  if (lift === 'squat') {
    weight = round === 1 ? lifter.squat_opener_kg : round === 2 ? lifter.squat_2_kg : lifter.squat_3_kg
    result = round === 1 ? lifter.squat_1_result : round === 2 ? lifter.squat_2_result : lifter.squat_3_result
  } else if (lift === 'bench') {
    weight = round === 1 ? lifter.bench_opener_kg : round === 2 ? lifter.bench_2_kg : lifter.bench_3_kg
    result = round === 1 ? lifter.bench_1_result : round === 2 ? lifter.bench_2_result : lifter.bench_3_result
  } else {
    weight = round === 1 ? lifter.deadlift_opener_kg : round === 2 ? lifter.deadlift_2_kg : lifter.deadlift_3_kg
    result = round === 1 ? lifter.deadlift_1_result : round === 2 ? lifter.deadlift_2_result : lifter.deadlift_3_result
  }

  if (!weight) return <span style={{ color: '#374151' }}>–</span>
  if (result === 'good') return <span style={{ color: '#f3f4f6' }}>{weight.toFixed(1)}</span>
  if (result === 'no_lift') return <span style={{ color: '#6b7280', textDecoration: 'line-through' }}>{weight.toFixed(1)}</span>
  return <span style={{ color: '#f59e0b' }}>{weight.toFixed(1)}</span>
}

const OverlayScoreboard: React.FC = () => {
  const { meetId } = useParams<{ meetId: string }>()
  const [searchParams] = useSearchParams()
  const id = meetId ?? ''

  const divisionFilter = searchParams.get('division') ?? null
  const flightFilter = searchParams.get('flight') ?? null

  const { meet, lifters, currentLifter } = useRealtimeMeet(id)

  useEffect(() => {
    document.body.style.background = 'transparent'
    document.body.style.margin = '0'
    return () => {
      document.body.style.background = ''
      document.body.style.margin = ''
    }
  }, [])

  const filtered = lifters
    .filter((l) => !divisionFilter || l.division === divisionFilter)
    .filter((l) => !flightFilter || l.flight === flightFilter)

  const sorted = [...filtered].sort((a, b) => (b.total_kg ?? 0) - (a.total_kg ?? 0))
  const shouldScroll = sorted.length > 10

  return (
    <div style={{
      background: 'rgba(13,13,13,0.92)',
      fontFamily: 'DM Mono, monospace',
      color: '#f3f4f6',
      width: '100%',
      minHeight: '100vh',
      overflow: shouldScroll ? 'hidden' : 'visible',
    }}>
      <style>{`
        @keyframes scrollUp {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
        .scroll-container {
          animation: ${shouldScroll ? 'scrollUp 30s linear infinite' : 'none'};
        }
      `}</style>

      {/* Header */}
      <div style={{ background: '#111827', padding: '16px 24px', borderBottom: '2px solid #374151', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 28, fontWeight: 700 }}>{meet?.name ?? 'Loading...'}</div>
        <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
          {divisionFilter && <span style={{ color: '#9ca3af', fontSize: 18 }}>{divisionFilter}</span>}
          {flightFilter && <span style={{ color: '#9ca3af', fontSize: 18 }}>Flight {flightFilter}</span>}
          {meet?.status === 'active' && (
            <span style={{ background: '#dc2626', color: '#fff', padding: '4px 12px', borderRadius: 4, fontSize: 14, fontWeight: 700 }}>● LIVE</span>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="scroll-container">
        {[sorted, ...(shouldScroll ? [sorted] : [])].map((rows, pass) => (
          <table key={pass} style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#1f2937', color: '#9ca3af', fontSize: 14 }}>
                <th style={th}>#</th>
                <th style={{ ...th, textAlign: 'left' }}>Athlete</th>
                <th style={th}>BW</th>
                <th style={th} colSpan={4}>Squat</th>
                <th style={th} colSpan={4}>Bench</th>
                <th style={th} colSpan={4}>Deadlift</th>
                <th style={th}>Total</th>
                <th style={th}>Dots</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((lifter, idx) => {
                const isActive = lifter.id === currentLifter?.id
                return (
                  <tr key={`${lifter.id}-${pass}`} style={{
                    background: isActive ? '#1c2a3a' : idx % 2 === 0 ? '#0d0d0d' : '#111827',
                    borderLeft: isActive ? '4px solid #f59e0b' : '4px solid transparent',
                    fontSize: 28,
                  }}>
                    <td style={td}>{lifter.total_kg ? idx + 1 : '–'}</td>
                    <td style={{ ...td, fontWeight: 600, textAlign: 'left' }}>{lifter.name}</td>
                    <td style={{ ...td, color: '#9ca3af', fontSize: 20 }}>{lifter.bodyweight_kg?.toFixed(1) ?? '–'}</td>
                    <td style={td}>{liftCell(lifter, 'squat', 1)}</td>
                    <td style={td}>{liftCell(lifter, 'squat', 2)}</td>
                    <td style={td}>{liftCell(lifter, 'squat', 3)}</td>
                    <td style={{ ...td, color: '#22c55e', fontWeight: 700, borderRight: '1px solid #374151' }}>
                      {getBest(lifter, 'squat') > 0 ? getBest(lifter, 'squat').toFixed(1) : '–'}
                    </td>
                    <td style={td}>{liftCell(lifter, 'bench', 1)}</td>
                    <td style={td}>{liftCell(lifter, 'bench', 2)}</td>
                    <td style={td}>{liftCell(lifter, 'bench', 3)}</td>
                    <td style={{ ...td, color: '#22c55e', fontWeight: 700, borderRight: '1px solid #374151' }}>
                      {getBest(lifter, 'bench') > 0 ? getBest(lifter, 'bench').toFixed(1) : '–'}
                    </td>
                    <td style={td}>{liftCell(lifter, 'deadlift', 1)}</td>
                    <td style={td}>{liftCell(lifter, 'deadlift', 2)}</td>
                    <td style={td}>{liftCell(lifter, 'deadlift', 3)}</td>
                    <td style={{ ...td, color: '#22c55e', fontWeight: 700, borderRight: '1px solid #374151' }}>
                      {getBest(lifter, 'deadlift') > 0 ? getBest(lifter, 'deadlift').toFixed(1) : '–'}
                    </td>
                    <td style={{ ...td, color: '#f59e0b', fontWeight: 800, fontSize: 32 }}>{lifter.total_kg?.toFixed(1) ?? '–'}</td>
                    <td style={{ ...td, color: '#9ca3af', fontSize: 20 }}>{lifter.dots_points?.toFixed(2) ?? '–'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ))}
      </div>
    </div>
  )
}

const th: React.CSSProperties = {
  padding: '12px 10px',
  textAlign: 'center',
  fontSize: 14,
  fontWeight: 600,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
}

const td: React.CSSProperties = {
  padding: '14px 10px',
  textAlign: 'center',
  borderBottom: '1px solid #1f2937',
}

export default OverlayScoreboard

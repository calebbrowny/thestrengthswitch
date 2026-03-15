import React, { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useRealtimeMeet } from '../hooks/useRealtimeMeet'
import { RealtimeLifter } from '../types/realtime'

function getBestLift(lifter: RealtimeLifter, lift: 'squat' | 'bench' | 'deadlift'): number {
  if (lift === 'squat') return lifter.best_squat_kg ?? 0
  if (lift === 'bench') return lifter.best_bench_kg ?? 0
  return lifter.best_deadlift_kg ?? 0
}

function getAttemptDisplay(lifter: RealtimeLifter, lift: 'squat' | 'bench' | 'deadlift', round: 1 | 2 | 3): React.ReactElement {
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

  if (!weight) return <span style={{ color: '#4b5563' }}>–</span>
  const display = weight.toFixed(1)
  if (result === 'good') return <span style={{ color: '#f3f4f6' }}>{display}</span>
  if (result === 'no_lift') return <span style={{ color: '#6b7280', textDecoration: 'line-through' }}>{display}</span>
  return <span style={{ color: '#f59e0b' }}>{display}</span>
}

const Scoreboard: React.FC = () => {
  const { meetId } = useParams<{ meetId: string }>()
  const id = meetId ?? ''
  const { meet, lifters, currentLifter, isLoading, error } = useRealtimeMeet(id)

  const [divisionFilter, setDivisionFilter] = useState<string>('all')

  if (isLoading) return (
    <div style={styles.page}>
      <div style={{ color: '#9ca3af', padding: 40, textAlign: 'center' }}>Loading...</div>
    </div>
  )

  if (error) return (
    <div style={styles.page}>
      <div style={{ color: '#ef4444', padding: 40, textAlign: 'center' }}>Error: {error}</div>
    </div>
  )

  if (!meet) return (
    <div style={styles.page}>
      <div style={{ color: '#9ca3af', padding: 40, textAlign: 'center' }}>Meet not found</div>
    </div>
  )

  const divisions = [...new Set(lifters.map((l) => l.division))].sort()

  const filtered = divisionFilter === 'all'
    ? lifters
    : lifters.filter((l) => l.division === divisionFilter)

  const sorted = [...filtered].sort((a, b) => {
    const ta = a.total_kg ?? 0
    const tb = b.total_kg ?? 0
    return tb - ta
  })

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={styles.meetName}>{meet.name}</span>
          {meet.status === 'active' && (
            <span style={styles.liveBadge}>● LIVE</span>
          )}
          {meet.status === 'complete' && (
            <span style={styles.completeBadge}>FINAL RESULTS</span>
          )}
        </div>
        <div style={{ fontSize: 13, color: '#9ca3af' }}>{meet.date} · {meet.location ?? meet.country}</div>
      </div>

      {/* Division filter tabs */}
      <div style={styles.tabs}>
        <button
          style={{ ...styles.tab, ...(divisionFilter === 'all' ? styles.tabActive : {}) }}
          onClick={() => setDivisionFilter('all')}
        >
          All
        </button>
        {divisions.map((div) => (
          <button
            key={div}
            style={{ ...styles.tab, ...(divisionFilter === div ? styles.tabActive : {}) }}
            onClick={() => setDivisionFilter(div)}
          >
            {div}
          </button>
        ))}
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={styles.table}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>#</th>
              <th style={styles.th}>Athlete</th>
              <th style={{ ...styles.th, display: 'none' } as React.CSSProperties} className="hide-mobile">Division</th>
              <th style={styles.th}>BW</th>
              <th style={styles.th} colSpan={3}>Squat</th>
              <th style={styles.th} colSpan={3}>Bench</th>
              <th style={styles.th} colSpan={3}>Deadlift</th>
              <th style={styles.th}>Total</th>
              <th style={styles.th}>Dots</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((lifter, idx) => {
              const isActive = lifter.id === currentLifter?.id
              return (
                <tr
                  key={lifter.id}
                  style={{
                    background: isActive ? '#1c2a3a' : idx % 2 === 0 ? '#0d0d0d' : '#111827',
                    borderLeft: isActive ? '3px solid #f59e0b' : '3px solid transparent',
                  }}
                >
                  <td style={styles.td}>{lifter.total_kg ? idx + 1 : '–'}</td>
                  <td style={{ ...styles.td, fontWeight: 600 }}>{lifter.name}</td>
                  <td style={{ ...styles.td, color: '#9ca3af', fontSize: 12 }}>{lifter.bodyweight_kg?.toFixed(1) ?? '–'}</td>
                  <td style={styles.td}>{getAttemptDisplay(lifter, 'squat', 1)}</td>
                  <td style={styles.td}>{getAttemptDisplay(lifter, 'squat', 2)}</td>
                  <td style={{ ...styles.td, fontWeight: 600, color: '#22c55e', borderRight: '1px solid #374151' }}>
                    {getBestLift(lifter, 'squat') > 0 ? getBestLift(lifter, 'squat').toFixed(1) : '–'}
                  </td>
                  <td style={styles.td}>{getAttemptDisplay(lifter, 'bench', 1)}</td>
                  <td style={styles.td}>{getAttemptDisplay(lifter, 'bench', 2)}</td>
                  <td style={{ ...styles.td, fontWeight: 600, color: '#22c55e', borderRight: '1px solid #374151' }}>
                    {getBestLift(lifter, 'bench') > 0 ? getBestLift(lifter, 'bench').toFixed(1) : '–'}
                  </td>
                  <td style={styles.td}>{getAttemptDisplay(lifter, 'deadlift', 1)}</td>
                  <td style={styles.td}>{getAttemptDisplay(lifter, 'deadlift', 2)}</td>
                  <td style={{ ...styles.td, fontWeight: 600, color: '#22c55e', borderRight: '1px solid #374151' }}>
                    {getBestLift(lifter, 'deadlift') > 0 ? getBestLift(lifter, 'deadlift').toFixed(1) : '–'}
                  </td>
                  <td style={{ ...styles.td, fontWeight: 700, fontSize: 16, color: '#f59e0b' }}>
                    {lifter.total_kg?.toFixed(1) ?? '–'}
                  </td>
                  <td style={{ ...styles.td, color: '#9ca3af' }}>
                    {lifter.dots_points?.toFixed(2) ?? '–'}
                  </td>
                </tr>
              )
            })}
            {sorted.length === 0 && (
              <tr>
                <td colSpan={14} style={{ padding: 40, textAlign: 'center', color: '#4b5563' }}>
                  No results yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div style={{ padding: '12px 16px', color: '#4b5563', fontSize: 12 }}>
        Realtime results · TheStrengthSwitch · Powered by OpenLifter
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    background: '#0d0d0d',
    color: '#f3f4f6',
    minHeight: '100vh',
    fontFamily: 'DM Sans, sans-serif',
  },
  header: {
    background: '#111827',
    borderBottom: '1px solid #1f2937',
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  meetName: {
    fontSize: 'clamp(18px, 4vw, 28px)',
    fontWeight: 700,
    fontFamily: 'DM Mono, monospace',
  },
  liveBadge: {
    background: '#dc2626',
    color: '#fff',
    borderRadius: 4,
    padding: '2px 8px',
    fontSize: 12,
    fontWeight: 700,
    letterSpacing: '0.05em',
    animation: 'pulse 2s infinite',
  },
  completeBadge: {
    background: '#16a34a',
    color: '#fff',
    borderRadius: 4,
    padding: '2px 8px',
    fontSize: 12,
    fontWeight: 700,
  },
  tabs: {
    display: 'flex',
    gap: 4,
    padding: '12px 16px',
    overflowX: 'auto',
    borderBottom: '1px solid #1f2937',
  },
  tab: {
    background: '#1f2937',
    color: '#9ca3af',
    border: 'none',
    borderRadius: 4,
    padding: '6px 14px',
    fontSize: 13,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  tabActive: {
    background: '#f59e0b',
    color: '#000',
    fontWeight: 700,
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 'clamp(12px, 2vw, 15px)',
  },
  thead: {
    background: '#1f2937',
  },
  th: {
    padding: '10px 8px',
    textAlign: 'left',
    color: '#9ca3af',
    fontSize: 11,
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '10px 8px',
    borderBottom: '1px solid #1f2937',
    whiteSpace: 'nowrap',
  },
}

export default Scoreboard

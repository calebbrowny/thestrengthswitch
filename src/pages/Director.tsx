import React, { useState, useEffect, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../supabase'
import { useRealtimeMeet } from '../hooks/useRealtimeMeet'
import { useJudgeDecisions } from '../hooks/useJudgeDecisions'
import { useAttemptClock } from '../hooks/useAttemptClock'
import { RealtimeLifter, LiftType, JudgeDecisionRecord } from '../types/realtime'

// ── Helpers ─────────────────────────────────────────────────────────────────

function getAttemptWeight(lifter: RealtimeLifter, liftType: LiftType, round: 1 | 2 | 3): number | null {
  if (liftType === 'squat') {
    return round === 1 ? (lifter.squat_opener_kg ?? null) : round === 2 ? (lifter.squat_2_kg ?? null) : (lifter.squat_3_kg ?? null)
  } else if (liftType === 'bench') {
    return round === 1 ? (lifter.bench_opener_kg ?? null) : round === 2 ? (lifter.bench_2_kg ?? null) : (lifter.bench_3_kg ?? null)
  } else {
    return round === 1 ? (lifter.deadlift_opener_kg ?? null) : round === 2 ? (lifter.deadlift_2_kg ?? null) : (lifter.deadlift_3_kg ?? null)
  }
}

function getAttemptResult(lifter: RealtimeLifter, liftType: LiftType, round: 1 | 2 | 3): string | null | undefined {
  if (liftType === 'squat') return round === 1 ? lifter.squat_1_result : round === 2 ? lifter.squat_2_result : lifter.squat_3_result
  if (liftType === 'bench') return round === 1 ? lifter.bench_1_result : round === 2 ? lifter.bench_2_result : lifter.bench_3_result
  return round === 1 ? lifter.deadlift_1_result : round === 2 ? lifter.deadlift_2_result : lifter.deadlift_3_result
}

type ResultValue = 'good' | 'no_lift' | 'did_not_attempt'

function resultBadge(result: string | null | undefined): React.ReactElement {
  if (result === 'good') return <span style={{ color: '#22c55e', fontWeight: 700 }}>✓</span>
  if (result === 'no_lift') return <span style={{ color: '#ef4444', fontWeight: 700 }}>✗</span>
  return <span style={{ color: '#6b7280' }}>–</span>
}

function copyToClipboard(text: string) {
  navigator.clipboard.writeText(text).catch(() => {
    const el = document.createElement('textarea')
    el.value = text
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  })
}

// ── Director Component ────────────────────────────────────────────────────────

const Director: React.FC = () => {
  const { meetId } = useParams<{ meetId: string }>()
  const id = meetId ?? ''

  const { meet, lifters, currentLifter, isLoading, error } = useRealtimeMeet(id)
  const liftType = meet?.current_lift_type ?? 'squat'
  const round = (meet?.current_round ?? 1) as 1 | 2 | 3
  const { decisions, result: judgeResult } = useJudgeDecisions(id, currentLifter?.id, liftType, round)
  const clock = useAttemptClock(meet)

  const [nextAttemptInput, setNextAttemptInput] = useState('')
  const [resultBanner, setResultBanner] = useState<'good' | 'no_lift' | null>(null)
  const [showJudgeLinks, setShowJudgeLinks] = useState(false)
  const [showOBSLinks, setShowOBSLinks] = useState(false)
  const [copyMsg, setCopyMsg] = useState<string | null>(null)
  const [savingError, setSavingError] = useState<string | null>(null)

  const origin = window.location.origin

  // Auto-show banner when all 3 judges submit, then auto-advance
  useEffect(() => {
    if (judgeResult !== null && decisions.length >= 3) {
      setResultBanner(judgeResult)
      const timer = setTimeout(() => {
        setResultBanner(null)
        advanceAttempt()
      }, 3000)
      return () => clearTimeout(timer)
    }
  }, [judgeResult, decisions.length]) // eslint-disable-line react-hooks/exhaustive-deps

  const flightLifters = lifters.filter((l) => l.flight === meet?.current_flight)

  // ── Supabase mutations ────────────────────────────────────────────────────

  const updateMeet = async (updates: Record<string, unknown>) => {
    setSavingError(null)
    try {
      const { error: err } = await supabase.from('meets').update(updates).eq('id', id)
      if (err) throw err
    } catch (err) {
      setSavingError(err instanceof Error ? err.message : 'Save failed')
    }
  }

  const startClock = async () => {
    await updateMeet({ clock_running: true, clock_started_at: new Date().toISOString() })
  }

  const stopClock = async () => {
    // Calculate remaining seconds to persist
    const elapsed = meet?.clock_started_at
      ? Math.floor((Date.now() - new Date(meet.clock_started_at).getTime()) / 1000)
      : 0
    const remaining = Math.max(0, (meet?.clock_seconds ?? 60) - elapsed)
    await updateMeet({ clock_running: false, clock_seconds: remaining })
  }

  const resetClock = async () => {
    await updateMeet({ clock_running: false, clock_seconds: 60, clock_started_at: null })
  }

  const confirmNextAttempt = async () => {
    const kg = parseFloat(nextAttemptInput)
    if (!currentLifter || isNaN(kg)) return
    const col = liftType === 'squat'
      ? (round === 1 ? 'squat_opener_kg' : round === 2 ? 'squat_2_kg' : 'squat_3_kg')
      : liftType === 'bench'
      ? (round === 1 ? 'bench_opener_kg' : round === 2 ? 'bench_2_kg' : 'bench_3_kg')
      : (round === 1 ? 'deadlift_opener_kg' : round === 2 ? 'deadlift_2_kg' : 'deadlift_3_kg')
    setSavingError(null)
    try {
      const { error: err } = await supabase.from('lifters').update({ [col]: kg }).eq('id', currentLifter.id)
      if (err) throw err
      setNextAttemptInput('')
    } catch (err) {
      setSavingError(err instanceof Error ? err.message : 'Save failed')
    }
  }

  const recordManualResult = async (res: ResultValue) => {
    if (!currentLifter) return
    const col = liftType === 'squat'
      ? (round === 1 ? 'squat_1_result' : round === 2 ? 'squat_2_result' : 'squat_3_result')
      : liftType === 'bench'
      ? (round === 1 ? 'bench_1_result' : round === 2 ? 'bench_2_result' : 'bench_3_result')
      : (round === 1 ? 'deadlift_1_result' : round === 2 ? 'deadlift_2_result' : 'deadlift_3_result')
    setSavingError(null)
    try {
      const { error: err } = await supabase.from('lifters').update({ [col]: res }).eq('id', currentLifter.id)
      if (err) throw err
    } catch (err) {
      setSavingError(err instanceof Error ? err.message : 'Save failed')
    }
  }

  const advanceAttempt = useCallback(async () => {
    if (!meet) return
    const flight = meet.current_flight
    const currentRound = meet.current_round as 1 | 2 | 3
    const currentLift = meet.current_lift_type

    const flightLiftersSorted = lifters
      .filter((l) => l.flight === flight)
      .sort((a, b) => {
        const wa = getAttemptWeight(a, currentLift, currentRound) ?? 999
        const wb = getAttemptWeight(b, currentLift, currentRound) ?? 999
        if (wa !== wb) return wa - wb
        return (a.lot_number ?? 0) - (b.lot_number ?? 0)
      })

    // Find next lifter in this round who hasn't taken their attempt
    const nextLifter = flightLiftersSorted.find((l) => {
      const res = getAttemptResult(l, currentLift, currentRound)
      return res === null || res === undefined
    })

    if (nextLifter) {
      await updateMeet({ current_lifter_id: nextLifter.id, clock_running: false, clock_seconds: 60 })
      return
    }

    // All done in this round
    if (currentRound < 3) {
      const nextRound = (currentRound + 1) as 1 | 2 | 3
      // First lifter of next round
      const nextRoundLiftersSorted = [...flightLiftersSorted].sort((a, b) => {
        const wa = getAttemptWeight(a, currentLift, nextRound) ?? 999
        const wb = getAttemptWeight(b, currentLift, nextRound) ?? 999
        if (wa !== wb) return wa - wb
        return (a.lot_number ?? 0) - (b.lot_number ?? 0)
      })
      const firstLifterNextRound = nextRoundLiftersSorted[0]
      await updateMeet({
        current_round: nextRound,
        current_lifter_id: firstLifterNextRound?.id ?? null,
        clock_running: false,
        clock_seconds: 60,
      })
      return
    }

    // Round 3 complete — prompt to advance lift type
    const liftOrder: LiftType[] = ['squat', 'bench', 'deadlift']
    const liftIdx = liftOrder.indexOf(currentLift)
    if (liftIdx < 2) {
      const nextLift = liftOrder[liftIdx + 1]
      if (window.confirm(`All round 3 attempts complete. Advance to ${nextLift.toUpperCase()}?`)) {
        const nextLiftLiftersSorted = [...flightLiftersSorted].sort((a, b) => {
          const wa = getAttemptWeight(a, nextLift, 1) ?? 999
          const wb = getAttemptWeight(b, nextLift, 1) ?? 999
          if (wa !== wb) return wa - wb
          return (a.lot_number ?? 0) - (b.lot_number ?? 0)
        })
        await updateMeet({
          current_lift_type: nextLift,
          current_round: 1,
          current_lifter_id: nextLiftLiftersSorted[0]?.id ?? null,
          clock_running: false,
          clock_seconds: 60,
        })
      }
    } else {
      window.alert('Meet complete! All lifts done.')
      await updateMeet({ status: 'complete' })
    }
  }, [meet, lifters]) // eslint-disable-line react-hooks/exhaustive-deps

  const skipLifter = async () => {
    await advanceAttempt()
  }

  // ── Clock display color ───────────────────────────────────────────────────

  const clockColor = clock.isDanger ? '#ef4444' : clock.isWarning ? '#f59e0b' : '#22c55e'
  const clockFlash = clock.isDanger && clock.displaySeconds <= 5 && clock.isRunning

  // ── Judge cards display ───────────────────────────────────────────────────

  const getDecision = (pos: 'left' | 'center' | 'right') =>
    decisions.find((d: JudgeDecisionRecord) => d.judge_position === pos)

  const judgeSlot = (label: string, pos: 'left' | 'center' | 'right') => {
    const dec = getDecision(pos)
    const bg = !dec ? '#1f2937' : dec.decision === 'white' ? '#f0ede8' : '#c93030'
    const color = !dec ? '#9ca3af' : dec.decision === 'white' ? '#111' : '#fff'
    return (
      <div key={pos} style={{ flex: 1, background: bg, color, borderRadius: 8, padding: '12px 8px', textAlign: 'center', fontSize: 18, fontWeight: 700, transition: 'background 0.3s' }}>
        <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 4 }}>{label}</div>
        {dec ? dec.decision.toUpperCase() : <span style={{ animation: 'pulse 1.5s infinite' }}>–</span>}
      </div>
    )
  }

  // ── Copy helper ───────────────────────────────────────────────────────────

  const handleCopy = (url: string, label: string) => {
    copyToClipboard(url)
    setCopyMsg(`Copied ${label}`)
    setTimeout(() => setCopyMsg(null), 2000)
  }

  // ── Render ────────────────────────────────────────────────────────────────

  if (isLoading) return <div style={styles.page}><div style={{ color: '#9ca3af', padding: 40 }}>Loading meet...</div></div>
  if (error) return <div style={styles.page}><div style={{ color: '#ef4444', padding: 40 }}>Error: {error}</div></div>
  if (!meet) return <div style={styles.page}><div style={{ color: '#9ca3af', padding: 40 }}>Meet not found</div></div>

  const flights = [...new Set(lifters.map((l) => l.flight))].sort()

  return (
    <div style={styles.page}>
      <style>{`
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.3 } }
        @keyframes flash { 0%,100% { opacity:1 } 50% { opacity:0.5 } }
      `}</style>

      {/* Result Banner */}
      {resultBanner && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: resultBanner === 'good' ? 'rgba(22,163,74,0.95)' : 'rgba(185,28,28,0.95)',
        }}>
          <div style={{ color: '#fff', fontSize: 96, fontWeight: 800, letterSpacing: '0.1em', fontFamily: 'DM Mono, monospace' }}>
            {resultBanner === 'good' ? 'GOOD LIFT' : 'NO LIFT'}
          </div>
        </div>
      )}

      {savingError && (
        <div style={{ background: '#7f1d1d', color: '#fca5a5', padding: '6px 16px', fontSize: 13 }}>{savingError}</div>
      )}
      {copyMsg && (
        <div style={{ background: '#1d4ed8', color: '#bfdbfe', padding: '6px 16px', fontSize: 13 }}>{copyMsg}</div>
      )}

      {/* Top Bar */}
      <div style={styles.topBar}>
        <span style={{ fontWeight: 700, fontSize: 18, marginRight: 24 }}>{meet.name}</span>

        <div style={styles.toggleGroup}>
          {(['squat', 'bench', 'deadlift'] as LiftType[]).map((lt) => (
            <button key={lt} style={{ ...styles.toggleBtn, background: liftType === lt ? '#f59e0b' : '#374151', color: liftType === lt ? '#000' : '#d1d5db' }}
              onClick={() => updateMeet({ current_lift_type: lt, current_round: 1 })}>
              {lt === 'squat' ? 'SQ' : lt === 'bench' ? 'BP' : 'DL'}
            </button>
          ))}
        </div>

        <div style={styles.toggleGroup}>
          {[1, 2, 3].map((r) => (
            <button key={r} style={{ ...styles.toggleBtn, background: round === r ? '#f59e0b' : '#374151', color: round === r ? '#000' : '#d1d5db' }}
              onClick={() => updateMeet({ current_round: r })}>
              R{r}
            </button>
          ))}
        </div>

        <select style={styles.select} value={meet.current_flight ?? ''} onChange={(e) => updateMeet({ current_flight: e.target.value })}>
          <option value="">Flight</option>
          {flights.map((f) => <option key={f} value={f}>{f}</option>)}
        </select>

        <button
          style={{ ...styles.btn, background: meet.status === 'active' ? '#dc2626' : '#16a34a', marginLeft: 'auto' }}
          onClick={() => updateMeet({ status: meet.status === 'active' ? 'setup' : 'active' })}>
          {meet.status === 'active' ? '🔴 LIVE' : 'GO LIVE'}
        </button>
      </div>

      <div style={styles.body}>
        {/* Left column: active lifter + clock */}
        <div style={{ flex: '0 0 340px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Active Lifter Panel */}
          <div style={styles.card}>
            <div style={{ color: '#9ca3af', fontSize: 12, marginBottom: 4 }}>ON PLATFORM</div>
            {currentLifter ? (
              <>
                <div style={{ fontSize: 22, fontWeight: 700 }}>{currentLifter.name}</div>
                <div style={{ color: '#9ca3af', fontSize: 13 }}>
                  Lot {currentLifter.lot_number ?? '–'} · {currentLifter.weight_class_kg}kg · {currentLifter.division}
                </div>
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: 80, fontWeight: 700, color: '#f59e0b', lineHeight: 1, margin: '12px 0' }}>
                  {getAttemptWeight(currentLifter, liftType, round)?.toFixed(1) ?? '—'}
                  <span style={{ fontSize: 20, color: '#6b7280', marginLeft: 4 }}>kg</span>
                </div>
                <div style={{ color: '#9ca3af', fontSize: 14, marginBottom: 16 }}>
                  {liftType.toUpperCase()} — ATTEMPT {round}
                </div>

                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <input
                    style={styles.input}
                    type="number"
                    placeholder="Next attempt kg"
                    value={nextAttemptInput}
                    onChange={(e) => setNextAttemptInput(e.target.value)}
                    step="0.5"
                  />
                  <button style={styles.btn} onClick={confirmNextAttempt}>Set</button>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button style={{ ...styles.btn, background: '#374151', fontSize: 12 }} onClick={skipLifter}>Skip</button>
                  <button style={{ ...styles.btn, background: '#16a34a', fontSize: 12 }} onClick={() => recordManualResult('good')}>✓ Good</button>
                  <button style={{ ...styles.btn, background: '#dc2626', fontSize: 12 }} onClick={() => recordManualResult('no_lift')}>✗ No Lift</button>
                </div>
              </>
            ) : (
              <div style={{ color: '#6b7280', padding: '20px 0' }}>No lifter selected</div>
            )}
          </div>

          {/* Clock */}
          <div style={styles.card}>
            <div style={{ color: '#9ca3af', fontSize: 12, marginBottom: 8 }}>CLOCK</div>
            <div style={{
              fontFamily: 'DM Mono, monospace',
              fontSize: 72,
              fontWeight: 700,
              color: clockColor,
              animation: clockFlash ? 'flash 0.5s infinite' : 'none',
              textAlign: 'center',
              lineHeight: 1,
              marginBottom: 12,
            }}>
              {clock.isRunning ? `${clock.displaySeconds}` : (clock.displaySeconds === 60 ? 'WAITING' : `${clock.displaySeconds}`)}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button style={{ ...styles.btn, background: '#16a34a' }} onClick={startClock} disabled={clock.isRunning}>Start</button>
              <button style={{ ...styles.btn, background: '#374151' }} onClick={stopClock} disabled={!clock.isRunning}>Stop</button>
              <button style={{ ...styles.btn, background: '#374151' }} onClick={resetClock}>Reset</button>
            </div>
          </div>

          {/* Judge Decisions */}
          <div style={styles.card}>
            <div style={{ color: '#9ca3af', fontSize: 12, marginBottom: 8 }}>JUDGE DECISIONS</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {judgeSlot('LEFT', 'left')}
              {judgeSlot('CENTER', 'center')}
              {judgeSlot('RIGHT', 'right')}
            </div>
          </div>
        </div>

        {/* Right column: flight table + links */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Flight Table */}
          <div style={styles.card}>
            <div style={{ color: '#9ca3af', fontSize: 12, marginBottom: 8 }}>
              FLIGHT {meet.current_flight ?? '—'} · {liftType.toUpperCase()}
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ color: '#6b7280', borderBottom: '1px solid #374151' }}>
                  <th style={styles.th}>Lot</th>
                  <th style={styles.th}>Name</th>
                  <th style={styles.th}>R1</th>
                  <th style={styles.th}>R2</th>
                  <th style={styles.th}>R3</th>
                </tr>
              </thead>
              <tbody>
                {flightLifters.map((l) => {
                  const isActive = l.id === currentLifter?.id
                  return (
                    <tr
                      key={l.id}
                      style={{
                        borderLeft: isActive ? '3px solid #f59e0b' : '3px solid transparent',
                        background: isActive ? '#1f2937' : 'transparent',
                        cursor: 'pointer',
                      }}
                      onClick={() => updateMeet({ current_lifter_id: l.id })}
                    >
                      <td style={styles.td}>{l.lot_number ?? '–'}</td>
                      <td style={styles.td}>{l.name}</td>
                      <td style={styles.td}>
                        {getAttemptWeight(l, liftType, 1)?.toFixed(1) ?? '–'} {resultBadge(getAttemptResult(l, liftType, 1))}
                      </td>
                      <td style={styles.td}>
                        {getAttemptWeight(l, liftType, 2)?.toFixed(1) ?? '–'} {resultBadge(getAttemptResult(l, liftType, 2))}
                      </td>
                      <td style={styles.td}>
                        {getAttemptWeight(l, liftType, 3)?.toFixed(1) ?? '–'} {resultBadge(getAttemptResult(l, liftType, 3))}
                      </td>
                    </tr>
                  )
                })}
                {flightLifters.length === 0 && (
                  <tr><td colSpan={5} style={{ color: '#6b7280', padding: 12, textAlign: 'center' }}>No lifters in this flight</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Judge Links */}
          <div style={styles.card}>
            <button style={styles.collapsibleBtn} onClick={() => setShowJudgeLinks(!showJudgeLinks)}>
              JUDGE LINKS {showJudgeLinks ? '▲' : '▼'}
            </button>
            {showJudgeLinks && (
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(['left', 'center', 'right'] as const).map((pos) => {
                  const url = `${origin}/judge/${id}/${pos}`
                  return (
                    <div key={pos} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: '#9ca3af', fontSize: 12, width: 50 }}>{pos.toUpperCase()}</span>
                      <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 12, color: '#d1d5db', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url}</span>
                      <button style={{ ...styles.btn, fontSize: 11, padding: '4px 8px' }} onClick={() => handleCopy(url, pos)}>Copy</button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* OBS Links */}
          <div style={styles.card}>
            <button style={styles.collapsibleBtn} onClick={() => setShowOBSLinks(!showOBSLinks)}>
              OBS OVERLAY LINKS {showOBSLinks ? '▲' : '▼'}
            </button>
            {showOBSLinks && (
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Attempt (lower-third)', path: `overlay/${id}/attempt` },
                  { label: 'Scoreboard', path: `overlay/${id}/scoreboard` },
                  { label: 'Results', path: `overlay/${id}/results` },
                  { label: 'Public Scoreboard', path: `meet/${id}/scoreboard` },
                ].map(({ label, path }) => {
                  const url = `${origin}/${path}`
                  return (
                    <div key={path} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ color: '#9ca3af', fontSize: 12, width: 140, flexShrink: 0 }}>{label}</span>
                      <span style={{ fontFamily: 'DM Mono, monospace', fontSize: 12, color: '#d1d5db', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url}</span>
                      <button style={{ ...styles.btn, fontSize: 11, padding: '4px 8px' }} onClick={() => handleCopy(url, label)}>Copy</button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  page: {
    background: '#0d0d0d',
    color: '#f3f4f6',
    minHeight: '100vh',
    fontFamily: 'DM Mono, monospace',
  },
  topBar: {
    background: '#111827',
    borderBottom: '1px solid #374151',
    padding: '10px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  body: {
    display: 'flex',
    gap: 16,
    padding: 16,
    alignItems: 'flex-start',
  },
  card: {
    background: '#111827',
    border: '1px solid #1f2937',
    borderRadius: 8,
    padding: 16,
  },
  toggleGroup: {
    display: 'flex',
    gap: 4,
  },
  toggleBtn: {
    border: 'none',
    borderRadius: 4,
    padding: '6px 12px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'DM Mono, monospace',
  },
  select: {
    background: '#374151',
    color: '#d1d5db',
    border: '1px solid #4b5563',
    borderRadius: 4,
    padding: '6px 10px',
    fontSize: 13,
    fontFamily: 'DM Mono, monospace',
  },
  btn: {
    background: '#1d4ed8',
    color: '#fff',
    border: 'none',
    borderRadius: 4,
    padding: '8px 14px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'DM Mono, monospace',
    whiteSpace: 'nowrap',
  },
  input: {
    background: '#1f2937',
    color: '#f3f4f6',
    border: '1px solid #374151',
    borderRadius: 4,
    padding: '6px 10px',
    fontSize: 14,
    fontFamily: 'DM Mono, monospace',
    flex: 1,
    minWidth: 0,
  },
  th: {
    textAlign: 'left' as const,
    padding: '6px 8px',
    fontWeight: 600,
    fontSize: 11,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.05em',
  },
  td: {
    padding: '8px 8px',
    borderBottom: '1px solid #1f2937',
  },
  collapsibleBtn: {
    background: 'none',
    border: 'none',
    color: '#9ca3af',
    fontSize: 12,
    cursor: 'pointer',
    padding: 0,
    fontFamily: 'DM Mono, monospace',
    letterSpacing: '0.05em',
  },
}

export default Director

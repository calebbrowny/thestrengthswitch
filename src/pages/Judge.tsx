import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../supabase'
import { useRealtimeMeet } from '../hooks/useRealtimeMeet'
import { JudgePosition, JudgeDecision } from '../types/realtime'

const INFRACTION_TYPES = [
  'Pressout',
  'Hitching',
  'Depth',
  'Foot movement',
  'Bar not level',
  'Elbow touch',
]

const POSITION_LABEL: Record<JudgePosition, string> = {
  left: 'LEFT',
  center: 'CENTER',
  right: 'RIGHT',
}

const Judge: React.FC = () => {
  const { meetId, position } = useParams<{ meetId: string; position: string }>()
  const id = meetId ?? ''
  const pos = (position ?? 'left') as JudgePosition

  const { meet, currentLifter, attemptInfo } = useRealtimeMeet(id)

  const [lastDecision, setLastDecision] = useState<{ decision: JudgeDecision; time: string } | null>(null)
  const [disabled, setDisabled] = useState(false)
  const [showInfractions, setShowInfractions] = useState(false)
  const [selectedInfractions, setSelectedInfractions] = useState<string[]>([])
  const [confirmedLifterId, setConfirmedLifterId] = useState<string | null>(null)

  // Reset to READY when lifter changes
  useEffect(() => {
    if (currentLifter?.id && currentLifter.id !== confirmedLifterId) {
      setLastDecision(null)
      setShowInfractions(false)
      setSelectedInfractions([])
      setDisabled(false)
      setConfirmedLifterId(currentLifter.id)
    }
  }, [currentLifter?.id, confirmedLifterId])

  const submitDecision = useCallback(async (decision: JudgeDecision, cards: string[] = []) => {
    if (disabled || !currentLifter || !meet || !attemptInfo) return

    setDisabled(true)
    const time = new Date().toLocaleTimeString()

    try {
      const { error } = await supabase.from('judge_decisions').insert({
        meet_id: id,
        lifter_id: currentLifter.id,
        lift_type: attemptInfo.liftType,
        round: attemptInfo.round,
        judge_position: pos,
        decision,
        cards,
      })
      if (error) throw error
      setLastDecision({ decision, time })
    } catch (err) {
      console.error('Failed to submit decision', err)
    } finally {
      setTimeout(() => setDisabled(false), 1500)
    }
  }, [disabled, currentLifter, meet, attemptInfo, id, pos])

  const handleWhiteTouch = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault()
    setShowInfractions(false)
    submitDecision('white')
  }, [submitDecision])

  const handleRedTouch = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault()
    setShowInfractions(false)
    submitDecision('red')
  }, [submitDecision])

  const handleBlueTouch = useCallback((e: React.TouchEvent | React.MouseEvent) => {
    e.preventDefault()
    setShowInfractions((prev) => !prev)
  }, [])

  const toggleInfraction = (inf: string) => {
    setSelectedInfractions((prev) =>
      prev.includes(inf) ? prev.filter((i) => i !== inf) : [...prev, inf]
    )
  }

  const confirmBlue = () => {
    submitDecision('red', selectedInfractions)
    setShowInfractions(false)
    setSelectedInfractions([])
  }

  const weightDisplay = attemptInfo?.weightKg != null ? `${attemptInfo.weightKg.toFixed(1)} kg` : '—'
  const liftLabel = attemptInfo?.label ?? '—'

  return (
    <div className="judge-page">
      <style>{`
        .judge-page {
          height: 100dvh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          background: #0d0d0d;
          font-family: 'DM Mono', monospace;
          user-select: none;
          -webkit-user-select: none;
        }
        .judge-header {
          flex: 0 0 5%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 16px;
          background: #111827;
          font-size: 12px;
          color: #9ca3af;
        }
        .judge-position-badge {
          color: #f59e0b;
          font-weight: 700;
          font-size: 14px;
        }
        .judge-lifter {
          flex: 0 0 15%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          background: #111827;
          border-bottom: 1px solid #1f2937;
          text-align: center;
          padding: 8px;
        }
        .judge-lifter-name {
          font-size: clamp(16px, 4vw, 24px);
          font-weight: 700;
          color: #f3f4f6;
        }
        .judge-lifter-weight {
          font-size: clamp(22px, 6vw, 40px);
          font-weight: 700;
          color: #f59e0b;
          font-family: 'DM Mono', monospace;
        }
        .judge-lifter-label {
          font-size: 12px;
          color: #6b7280;
        }
        .judge-buttons {
          flex: 1;
          display: flex;
        }
        .judge-btn {
          flex: 1;
          border: none;
          cursor: pointer;
          font-size: clamp(28px, 8vw, 64px);
          font-weight: 600;
          letter-spacing: 0.08em;
          transition: filter 80ms ease, transform 80ms ease;
          -webkit-tap-highlight-color: transparent;
          font-family: 'DM Mono', monospace;
          touch-action: manipulation;
        }
        .judge-btn:active {
          filter: brightness(0.85);
          transform: scale(0.98);
        }
        .judge-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .judge-btn-white {
          background: #f0ede8;
          color: #111;
        }
        .judge-btn-red {
          background: #c93030;
          color: #fff;
        }
        .judge-btn-blue {
          background: #2563eb;
          color: #fff;
        }
        .judge-status {
          flex: 0 0 10%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #111827;
          border-top: 1px solid #1f2937;
          font-size: 14px;
        }
        .judge-infractions {
          position: absolute;
          bottom: 10%;
          left: 0; right: 0;
          background: #1f2937;
          border-top: 2px solid #2563eb;
          padding: 16px;
          z-index: 100;
        }
        .infraction-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-bottom: 12px;
        }
        .infraction-btn {
          padding: 10px;
          border-radius: 6px;
          border: 1px solid #374151;
          background: #111827;
          color: #d1d5db;
          font-size: 13px;
          font-family: 'DM Mono', monospace;
          cursor: pointer;
          text-align: left;
          -webkit-tap-highlight-color: transparent;
        }
        .infraction-btn.selected {
          background: #1d4ed8;
          border-color: #2563eb;
          color: #fff;
        }
        .infraction-confirm {
          width: 100%;
          padding: 14px;
          background: #2563eb;
          color: #fff;
          border: none;
          border-radius: 6px;
          font-size: 16px;
          font-weight: 700;
          font-family: 'DM Mono', monospace;
          cursor: pointer;
        }
      `}</style>

      {/* Header */}
      <div className="judge-header">
        <span>{meet?.name ?? 'Loading...'}</span>
        <span className="judge-position-badge">{POSITION_LABEL[pos]} JUDGE</span>
      </div>

      {/* Lifter Info */}
      <div className="judge-lifter">
        <div className="judge-lifter-name">{currentLifter?.name ?? '—'}</div>
        <div className="judge-lifter-weight">{weightDisplay}</div>
        <div className="judge-lifter-label">{liftLabel}</div>
      </div>

      {/* Decision Buttons */}
      <div className="judge-buttons">
        <button
          className="judge-btn judge-btn-white"
          disabled={disabled}
          onTouchStart={handleWhiteTouch}
          onClick={handleWhiteTouch}
        >
          WHITE
        </button>
        <button
          className="judge-btn judge-btn-red"
          disabled={disabled}
          onTouchStart={handleRedTouch}
          onClick={handleRedTouch}
        >
          RED
        </button>
        <button
          className="judge-btn judge-btn-blue"
          disabled={disabled}
          onTouchStart={handleBlueTouch}
          onClick={handleBlueTouch}
        >
          BLUE
        </button>
      </div>

      {/* Infraction Selector */}
      {showInfractions && (
        <div className="judge-infractions">
          <div style={{ color: '#9ca3af', fontSize: 12, marginBottom: 8 }}>SELECT INFRACTIONS (BLUE CARD)</div>
          <div className="infraction-grid">
            {INFRACTION_TYPES.map((inf) => (
              <button
                key={inf}
                className={`infraction-btn${selectedInfractions.includes(inf) ? ' selected' : ''}`}
                onTouchStart={(e) => { e.preventDefault(); toggleInfraction(inf) }}
                onClick={() => toggleInfraction(inf)}
              >
                {inf}
              </button>
            ))}
          </div>
          <button className="infraction-confirm" onClick={confirmBlue}>
            SUBMIT BLUE CARD
          </button>
        </div>
      )}

      {/* Status Strip */}
      <div className="judge-status">
        {lastDecision ? (
          <span style={{ color: lastDecision.decision === 'white' ? '#f0ede8' : '#ef4444', fontWeight: 700 }}>
            {lastDecision.decision.toUpperCase()} · {lastDecision.time}
          </span>
        ) : (
          <span style={{ color: '#6b7280' }}>READY</span>
        )}
      </div>
    </div>
  )
}

export default Judge

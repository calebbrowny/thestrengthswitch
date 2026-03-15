import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase'
import { RealtimeMeet } from '../types/realtime'

const STATUS_COLORS: Record<string, string> = {
  active: '#22c55e',
  setup: '#f59e0b',
  complete: '#6b7280',
}

const STATUS_LABELS: Record<string, string> = {
  active: '● LIVE',
  setup: '⚙ SETUP',
  complete: '✓ COMPLETE',
}

const MeetsList: React.FC = () => {
  const navigate = useNavigate()
  const [meets, setMeets] = useState<RealtimeMeet[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase
      .from('meets')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(err.message)
        else setMeets((data as RealtimeMeet[]) ?? [])
        setLoading(false)
      })
  }, [])

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logo}>TheStrengthSwitch</div>
        <button onClick={() => navigate('/meets/new')} style={styles.createBtn}>
          + Create Meet
        </button>
      </div>

      <div style={styles.content}>
        <h2 style={styles.sectionTitle}>Your Meets</h2>

        {loading && (
          <div style={styles.empty}>Loading meets…</div>
        )}

        {error && (
          <div style={styles.errorBox}>{error}</div>
        )}

        {!loading && !error && meets.length === 0 && (
          <div style={styles.empty}>
            No meets yet.{' '}
            <button onClick={() => navigate('/meets/new')} style={styles.linkBtn}>
              Create your first meet →
            </button>
          </div>
        )}

        <div style={styles.grid}>
          {meets.map((meet) => {
            const status = meet.status ?? 'setup'
            return (
              <div key={meet.id} style={styles.card}>
                <div style={styles.cardTop}>
                  <div style={{ ...styles.statusBadge, color: STATUS_COLORS[status] ?? '#6b7280' }}>
                    {STATUS_LABELS[status] ?? status.toUpperCase()}
                  </div>
                  <div style={styles.meetName}>{meet.name}</div>
                  <div style={styles.meetMeta}>
                    {meet.date && <span>{meet.date}</span>}
                    {meet.federation && <span> · {meet.federation}</span>}
                    {meet.country && <span> · {meet.country}</span>}
                  </div>
                </div>
                <div style={styles.cardActions}>
                  <button
                    onClick={() => navigate(`/meet/${meet.id}/director`)}
                    style={styles.directorBtn}
                  >
                    Open Director →
                  </button>
                  <button
                    onClick={() => navigate(`/meet/${meet.id}/scoreboard`)}
                    style={styles.scoreboardBtn}
                  >
                    Scoreboard
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {/* Local workflow link */}
        <div style={styles.localSection}>
          <div style={styles.localTitle}>Local Workflow</div>
          <div style={styles.localDesc}>
            Use the tabs above for the full meet management interface (Meet Setup, Registration, Lifting, etc.).
            These now sync automatically to Supabase when a meet is active.
          </div>
        </div>
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    background: '#0d0d0d',
    minHeight: '100vh',
    fontFamily: 'DM Mono, monospace',
    color: '#f3f4f6',
  },
  header: {
    background: '#111827',
    borderBottom: '1px solid #1f2937',
    padding: '16px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    color: '#f59e0b',
    fontWeight: 800,
    fontSize: 22,
  },
  createBtn: {
    background: '#f59e0b',
    color: '#000',
    border: 'none',
    borderRadius: 8,
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'DM Mono, monospace',
  },
  content: {
    maxWidth: 1000,
    margin: '0 auto',
    padding: '40px 24px',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#9ca3af',
    marginBottom: 24,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: 20,
    marginBottom: 48,
  },
  card: {
    background: '#111827',
    border: '1px solid #1f2937',
    borderRadius: 12,
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  cardTop: {
    flex: 1,
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.08em',
    marginBottom: 8,
  },
  meetName: {
    fontSize: 20,
    fontWeight: 700,
    color: '#f3f4f6',
    marginBottom: 6,
    lineHeight: 1.3,
  },
  meetMeta: {
    fontSize: 13,
    color: '#6b7280',
  },
  cardActions: {
    display: 'flex',
    gap: 8,
  },
  directorBtn: {
    flex: 1,
    background: '#f59e0b',
    color: '#000',
    border: 'none',
    borderRadius: 8,
    padding: '10px 0',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'DM Mono, monospace',
  },
  scoreboardBtn: {
    background: 'transparent',
    color: '#9ca3af',
    border: '1px solid #374151',
    borderRadius: 8,
    padding: '10px 14px',
    fontSize: 13,
    cursor: 'pointer',
    fontFamily: 'DM Mono, monospace',
  },
  empty: {
    color: '#4b5563',
    fontSize: 18,
    textAlign: 'center',
    padding: '60px 0',
  },
  errorBox: {
    background: '#450a0a',
    border: '1px solid #991b1b',
    borderRadius: 8,
    color: '#fca5a5',
    padding: '12px 16px',
    marginBottom: 24,
  },
  linkBtn: {
    background: 'none',
    border: 'none',
    color: '#f59e0b',
    fontSize: 18,
    cursor: 'pointer',
    fontFamily: 'DM Mono, monospace',
    textDecoration: 'underline',
  },
  localSection: {
    borderTop: '1px solid #1f2937',
    paddingTop: 32,
  },
  localTitle: {
    fontSize: 14,
    fontWeight: 700,
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 8,
  },
  localDesc: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 1.6,
  },
}

export default MeetsList

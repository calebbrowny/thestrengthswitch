import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { supabase } from '../supabase'

const CreateMeet: React.FC = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [name, setName] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [federation, setFederation] = useState('IPL')
  const [country, setCountry] = useState('Australia')
  const [city, setCity] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) { setError('Meet name is required.'); return }
    if (!date) { setError('Date is required.'); return }
    if (!password) { setError('Password is required.'); return }
    if (password !== confirmPassword) { setError('Passwords do not match.'); return }

    setLoading(true)

    const { data, error: insertError } = await supabase
      .from('meets')
      .insert({
        name: name.trim(),
        date,
        federation,
        country,
        city: city.trim() || null,
        status: 'setup',
        password,
      })
      .select('id')
      .single()

    if (insertError || !data) {
      setError(insertError?.message ?? 'Failed to create meet. Please try again.')
      setLoading(false)
      return
    }

    const meetId = data.id

    // Auth the creator immediately
    sessionStorage.setItem(`tss_auth_${meetId}`, 'true')

    // Sync into Redux so existing OpenLifter tabs are pre-populated
    dispatch({ type: 'SET_MEET_NAME', name: name.trim() })
    dispatch({ type: 'SET_FEDERATION', federation })
    dispatch({ type: 'SET_MEET_DATE', date })
    dispatch({ type: 'SET_SUPABASE_ID', supabaseId: meetId })

    navigate(`/meet/${meetId}/director`)
  }

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <button onClick={() => navigate('/')} style={styles.back}>← Back</button>
          <h1 style={styles.title}>Create New Meet</h1>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Meet Name *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. State Championships 2025"
              style={styles.input}
              required
            />
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Date *</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={styles.input}
                required
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Federation</label>
              <input
                type="text"
                value={federation}
                onChange={(e) => setFederation(e.target.value)}
                placeholder="IPL"
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="Australia"
                style={styles.input}
              />
            </div>
            <div style={{ ...styles.field, flex: 1 }}>
              <label style={styles.label}>City / State</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Melbourne, VIC"
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.field}>
            <label style={styles.label}>Password *</label>
            <div style={styles.passwordRow}>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Set a meet password"
                style={{ ...styles.input, flex: 1, marginBottom: 0 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.showBtn}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <div style={styles.hint}>
              Judges and the director will need this to access the meet.
            </div>
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Confirm Password *</label>
            <input
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repeat password"
              style={styles.input}
              required
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading ? 'Creating Meet…' : 'Create Meet →'}
          </button>
        </form>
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
    padding: '40px 16px',
  },
  container: {
    maxWidth: 640,
    margin: '0 auto',
  },
  header: {
    marginBottom: 40,
  },
  back: {
    background: 'none',
    border: 'none',
    color: '#6b7280',
    fontSize: 14,
    cursor: 'pointer',
    padding: 0,
    marginBottom: 16,
    fontFamily: 'DM Mono, monospace',
  },
  title: {
    fontSize: 32,
    fontWeight: 800,
    color: '#f59e0b',
    margin: 0,
  },
  form: {
    background: '#111827',
    border: '1px solid #1f2937',
    borderRadius: 16,
    padding: '32px 28px',
  },
  field: {
    marginBottom: 20,
  },
  label: {
    display: 'block',
    fontSize: 12,
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: 6,
  },
  input: {
    width: '100%',
    background: '#1f2937',
    border: '1px solid #374151',
    borderRadius: 8,
    color: '#f3f4f6',
    padding: '10px 14px',
    fontSize: 15,
    marginBottom: 0,
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'DM Mono, monospace',
  },
  row: {
    display: 'flex',
    gap: 16,
    marginBottom: 0,
  },
  divider: {
    borderTop: '1px solid #1f2937',
    margin: '24px 0',
  },
  passwordRow: {
    display: 'flex',
    gap: 8,
    alignItems: 'center',
  },
  showBtn: {
    background: '#1f2937',
    border: '1px solid #374151',
    borderRadius: 8,
    color: '#9ca3af',
    padding: '10px 14px',
    fontSize: 13,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontFamily: 'DM Mono, monospace',
  },
  hint: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 6,
  },
  error: {
    background: '#450a0a',
    border: '1px solid #991b1b',
    borderRadius: 8,
    color: '#fca5a5',
    padding: '12px 16px',
    fontSize: 14,
    marginBottom: 20,
  },
  submitBtn: {
    width: '100%',
    background: '#f59e0b',
    color: '#000',
    border: 'none',
    borderRadius: 10,
    padding: '14px 0',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    marginTop: 8,
    fontFamily: 'DM Mono, monospace',
  },
}

export default CreateMeet

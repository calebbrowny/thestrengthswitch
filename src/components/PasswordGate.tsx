import React, { useState, useEffect } from 'react'
import { supabase } from '../supabase'

interface Props {
  meetId: string
  children: React.ReactNode
}

const PasswordGate: React.FC<Props> = ({ meetId, children }) => {
  const storageKey = `tss_auth_${meetId}`
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(storageKey) === 'true')
  const [input, setInput] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [checkingPassword, setCheckingPassword] = useState(false)
  const [hasPassword, setHasPassword] = useState(true)

  useEffect(() => {
    if (authed) return
    // Check if meet even has a password — if not, let them in
    supabase.from('meets').select('password').eq('id', meetId).single().then(({ data }) => {
      if (data && !data.password) {
        sessionStorage.setItem(storageKey, 'true')
        setAuthed(true)
      } else {
        setHasPassword(true)
      }
      setCheckingPassword(false)
    })
    setCheckingPassword(true)
  }, [meetId])

  if (authed) return <>{children}</>

  if (checkingPassword) {
    return (
      <div style={styles.page}>
        <div style={styles.box}>
          <div style={styles.spinner}>Loading…</div>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const { data } = await supabase.from('meets').select('password').eq('id', meetId).single()

    if (!data) {
      setError('Meet not found.')
      setLoading(false)
      return
    }

    if (!data.password || data.password === input) {
      sessionStorage.setItem(storageKey, 'true')
      setAuthed(true)
    } else {
      setError('Incorrect password. Try again.')
    }
    setLoading(false)
  }

  return (
    <div style={styles.page}>
      <div style={styles.box}>
        <div style={styles.logo}>TheStrengthSwitch</div>
        <div style={styles.subtitle}>This meet is password protected.</div>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            placeholder="Enter password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            style={styles.input}
            autoFocus
          />
          {error && <div style={styles.error}>{error}</div>}
          <button type="submit" disabled={loading || !input} style={styles.btn}>
            {loading ? 'Checking…' : 'Enter'}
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
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'DM Mono, monospace',
  },
  box: {
    background: '#111827',
    border: '1px solid #374151',
    borderRadius: 16,
    padding: '48px 40px',
    width: 360,
    textAlign: 'center',
  },
  logo: {
    color: '#f59e0b',
    fontWeight: 800,
    fontSize: 24,
    marginBottom: 8,
  },
  subtitle: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 32,
  },
  input: {
    width: '100%',
    background: '#1f2937',
    border: '1px solid #374151',
    borderRadius: 8,
    color: '#f3f4f6',
    padding: '12px 16px',
    fontSize: 16,
    marginBottom: 12,
    outline: 'none',
    boxSizing: 'border-box',
  },
  error: {
    color: '#f87171',
    fontSize: 13,
    marginBottom: 12,
  },
  btn: {
    width: '100%',
    background: '#f59e0b',
    color: '#000',
    border: 'none',
    borderRadius: 8,
    padding: '12px 0',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'DM Mono, monospace',
  },
  spinner: {
    color: '#6b7280',
    fontSize: 16,
  },
}

export default PasswordGate

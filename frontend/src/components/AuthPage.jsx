import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuthStore } from '../store'

export default function AuthPage() {
  const [mode, setMode]       = useState('login')
  const [form, setForm]       = useState({ name: '', email: '', password: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)
  const { login }             = useAuthStore()
  const navigate              = useNavigate()

  const handle = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const payload  = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password }

      const { data } = await api.post(endpoint, payload)
      login(data.user, data.token)
      navigate('/chat')
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const s = {
    wrap:  { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' },
    card:  { background: 'var(--surface)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', padding: '40px', width: '100%', maxWidth: '400px' },
    logo:  { fontSize: '28px', fontWeight: '600', color: 'var(--accent)', textAlign: 'center', marginBottom: '6px' },
    sub:   { textAlign: 'center', color: 'var(--muted)', fontSize: '14px', marginBottom: '32px' },
    label: { display: 'block', fontSize: '13px', fontWeight: '500', color: 'var(--muted)', marginBottom: '6px' },
    field: { marginBottom: '16px' },
    btn:   { width: '100%', background: 'var(--accent)', color: '#fff', padding: '12px', borderRadius: '8px', fontSize: '15px', fontWeight: '500', marginTop: '8px' },
    err:   { background: 'var(--danger-lt)', color: 'var(--danger)', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', marginBottom: '16px' },
    toggle:{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--muted)' },
  }

  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.logo}>Serene</div>
        <div style={s.sub}>Your compassionate AI companion</div>

        {error && <div style={s.err}>{error}</div>}

        <form onSubmit={handle}>
          {mode === 'register' && (
            <div style={s.field}>
              <label style={s.label}>Name</label>
              <input placeholder="Your name" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
          )}
          <div style={s.field}>
            <label style={s.label}>Email</label>
            <input type="email" placeholder="you@email.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} required />
          </div>
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} required />
          </div>
          <button style={s.btn} disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div style={s.toggle}>
          {mode === 'login' ? (
            <>Don't have an account? <a href="#" onClick={() => setMode('register')}>Sign up</a></>
          ) : (
            <>Already have an account? <a href="#" onClick={() => setMode('login')}>Sign in</a></>
          )}
        </div>
      </div>
    </div>
  )
}

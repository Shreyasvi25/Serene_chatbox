import { useEffect } from 'react'
import { useChatStore, useAuthStore } from '../store'
import api from '../services/api'

export default function Sidebar({ view, setView }) {
  const { sessions, activeSession, setSessions, setActiveSession, setMessages } = useChatStore()
  const { user, logout } = useAuthStore()

  useEffect(() => { fetchSessions() }, [])

  const fetchSessions = async () => {
    try {
      const { data } = await api.get('/chat/sessions')
      setSessions(data)
    } catch {}
  }

  const newSession = async () => {
    try {
      const { data } = await api.post('/chat/session', { title: 'New conversation' })
      setSessions([data, ...sessions])
      setActiveSession(data)
      setMessages([])
      setView('chat')
    } catch {}
  }

  const openSession = async (session) => {
    setActiveSession(session)
    setView('chat')
    try {
      const { data } = await api.get(`/chat/session/${session.id}/messages`)
      setMessages(data)
    } catch {}
  }

  const s = {
    wrap:    { width: '240px', height: '100%', background: 'var(--surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' },
    top:     { padding: '20px 16px 12px', borderBottom: '1px solid var(--border)' },
    logo:    { fontSize: '20px', fontWeight: '700', color: 'var(--accent)', marginBottom: '12px' },
    newbtn:  { width: '100%', background: 'var(--accent-lt)', color: 'var(--accent)', padding: '9px', borderRadius: '8px', fontSize: '14px', fontWeight: '500' },
    nav:     { padding: '12px 8px', borderBottom: '1px solid var(--border)', display: 'flex', gap: '4px' },
    navbtn:  (active) => ({ flex: 1, padding: '8px', borderRadius: '8px', fontSize: '13px', fontWeight: '500', background: active ? 'var(--accent)' : 'transparent', color: active ? '#fff' : 'var(--muted)' }),
    list:    { flex: 1, overflowY: 'auto', padding: '8px' },
    sitem:   (active) => ({ padding: '10px 12px', borderRadius: '8px', marginBottom: '2px', cursor: 'pointer', background: active ? 'var(--accent-lt)' : 'transparent', fontSize: '13px', color: active ? 'var(--accent)' : 'var(--text)', fontWeight: active ? '500' : '400', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }),
    foot:    { padding: '12px 16px', borderTop: '1px solid var(--border)' },
    uname:   { fontSize: '13px', fontWeight: '500', marginBottom: '4px' },
    uemail:  { fontSize: '12px', color: 'var(--muted)', marginBottom: '10px' },
    logbtn:  { width: '100%', background: 'transparent', color: 'var(--muted)', fontSize: '13px', padding: '6px', borderRadius: '6px', border: '1px solid var(--border)' },
  }

  return (
    <div style={s.wrap}>
      <div style={s.top}>
        <div style={s.logo}>Serene</div>
        <button style={s.newbtn} onClick={newSession}>+ New conversation</button>
      </div>

      <div style={s.nav}>
        <button style={s.navbtn(view === 'chat')} onClick={() => setView('chat')}>Chat</button>
        <button style={s.navbtn(view === 'mood')} onClick={() => setView('mood')}>Mood</button>
      </div>

      <div style={s.list}>
        {sessions.length === 0 && (
          <div style={{ fontSize: '13px', color: 'var(--muted)', padding: '12px', textAlign: 'center' }}>
            No conversations yet
          </div>
        )}
        {sessions.map(s2 => (
          <div
            key={s2.id}
            style={s.sitem(activeSession?.id === s2.id)}
            onClick={() => openSession(s2)}
            title={s2.title}
          >
            {s2.title}
          </div>
        ))}
      </div>

      <div style={s.foot}>
        <div style={s.uname}>{user?.name}</div>
        <div style={s.uemail}>{user?.email}</div>
        <button style={s.logbtn} onClick={logout}>Sign out</button>
      </div>
    </div>
  )
}

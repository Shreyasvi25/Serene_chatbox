import { useState } from 'react'
import Sidebar from '../components/Sidebar'
import ChatWindow from '../components/ChatWindow'
import MoodTracker from '../components/MoodTracker'
import { useChatStore } from '../store'

export default function ChatPage() {
  const [view, setView]        = useState('chat')
  const { activeSession }      = useChatStore()

  const s = {
    wrap:   { display: 'flex', height: '100vh', overflow: 'hidden' },
    main:   { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    header: { padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--surface)', display: 'flex', alignItems: 'center', gap: '12px' },
    htitle: { fontWeight: '600', fontSize: '15px' },
    hsub:   { fontSize: '13px', color: 'var(--muted)' },
    dot:    { width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' },
    body:   { flex: 1, overflow: 'hidden' },
    empty:  { display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column', gap: '12px', color: 'var(--muted)' },
  }

  return (
    <div style={s.wrap}>
      <Sidebar view={view} setView={setView} />
      <div style={s.main}>
        <div style={s.header}>
          <div style={s.dot} />
          <div>
            <div style={s.htitle}>
              {view === 'chat' ? (activeSession?.title || 'Serene') : 'Mood Tracker'}
            </div>
            <div style={s.hsub}>
              {view === 'chat' ? 'AI mental health companion · confidential' : 'Track your emotional wellbeing over time'}
            </div>
          </div>
        </div>

        <div style={s.body}>
          {view === 'chat' && !activeSession && (
            <div style={s.empty}>
              <div style={{ fontSize: '32px' }}>💬</div>
              <div style={{ fontWeight: '600', color: 'var(--text)' }}>Start a conversation</div>
              <div style={{ fontSize: '14px' }}>Click "+ New conversation" in the sidebar</div>
            </div>
          )}
          {view === 'chat' && activeSession && <ChatWindow />}
          {view === 'mood' && <MoodTracker />}
        </div>
      </div>
    </div>
  )
}

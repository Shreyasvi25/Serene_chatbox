import { useState, useRef, useEffect } from 'react'
import { useChatStore } from '../store'
import CrisisAlert from './CrisisAlert'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function ChatWindow() {
  const [input, setInput]   = useState('')
  const bottomRef           = useRef(null)
  const {
    messages, isStreaming, activeSession, crisisData,
    appendMessage, appendToken, finalizeStreaming,
    setStreaming, setCrisisData
  } = useChatStore()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!input.trim() || isStreaming || !activeSession) return

    const text = input.trim()
    setInput('')
    setStreaming(true)

    // Add user bubble immediately
    appendMessage({ id: `u-${Date.now()}`, role: 'user', content: text })
    // Add empty assistant bubble with streaming flag
    appendMessage({ id: `a-${Date.now()}`, role: 'assistant', content: '', streaming: true })

    try {
      const response = await fetch(`${API_URL}/chat/message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('serene_token')}`,
        },
        body: JSON.stringify({
          session_id: activeSession.id,
          content: text
        }),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }

      const reader  = response.body.getReader()
      const decoder = new TextDecoder()
      let   buffer  = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })

        // SSE lines end with \n\n — process complete events only
        const parts = buffer.split('\n\n')
        buffer = parts.pop() // keep incomplete last part

        for (const part of parts) {
          const line = part.trim()
          if (!line.startsWith('data: ')) continue
          try {
            const evt = JSON.parse(line.slice(6))
            if (evt.type === 'crisis') setCrisisData(evt.data)
            if (evt.type === 'token')  appendToken(evt.data)
            if (evt.type === 'done')   finalizeStreaming()
          } catch {
            // ignore malformed SSE chunks
          }
        }
      }
    } catch (err) {
      console.error('Stream error:', err)
      finalizeStreaming()
    }
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const s = {
    wrap:    { display: 'flex', flexDirection: 'column', height: '100%' },
    msgs:    { flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' },
    empty:   { textAlign: 'center', color: 'var(--muted)', marginTop: '80px' },
    ename:   { fontSize: '22px', fontWeight: '600', marginBottom: '8px', color: 'var(--text)' },
    esub:    { fontSize: '14px', lineHeight: 1.7, color: 'var(--muted)' },
    bubble:  (role) => ({
      maxWidth: '72%',
      padding: '12px 16px',
      borderRadius: role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
      background: role === 'user' ? 'var(--accent)' : 'var(--surface)',
      color: role === 'user' ? '#fff' : 'var(--text)',
      border: role === 'assistant' ? '1px solid var(--border)' : 'none',
      alignSelf: role === 'user' ? 'flex-end' : 'flex-start',
      fontSize: '14px',
      lineHeight: '1.65',
      whiteSpace: 'pre-wrap',
    }),
    thinking: { color: 'var(--muted)', fontSize: '13px', fontStyle: 'italic' },
    cursor:  {
      display: 'inline-block', width: '2px', height: '14px',
      background: 'var(--accent)', marginLeft: '2px',
      animation: 'blink 1s step-end infinite', verticalAlign: 'middle'
    },
    foot:    { padding: '16px 20px', borderTop: '1px solid var(--border)', background: 'var(--surface)' },
    row:     { display: 'flex', gap: '10px', alignItems: 'flex-end' },
    area:    { flex: 1, resize: 'none', borderRadius: '12px', fontSize: '14px', lineHeight: 1.5, maxHeight: '120px' },
    sendbtn: {
      background: 'var(--accent)', color: '#fff',
      padding: '10px 22px', borderRadius: '10px',
      fontWeight: '500', fontSize: '14px', whiteSpace: 'nowrap'
    },
  }

  return (
    <div style={s.wrap}>
      <style>{`@keyframes blink { 0%,100%{opacity:1} 50%{opacity:0} }`}</style>

      <div style={s.msgs}>
        {messages.length === 0 && (
          <div style={s.empty}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>🌿</div>
            <div style={s.ename}>Hi, I'm Serene</div>
            <div style={s.esub}>
              A safe, judgment-free space to talk.<br />
              What's on your mind today?
            </div>
          </div>
        )}

        {crisisData && <CrisisAlert />}

        {messages.map((msg) => (
          <div key={msg.id} style={s.bubble(msg.role)}>
            {msg.content === '' && msg.streaming
              ? <span style={s.thinking}>Serene is thinking…</span>
              : msg.content
            }
            {msg.streaming && msg.content !== '' && <span style={s.cursor} />}
          </div>
        ))}

        <div ref={bottomRef} />
      </div>

      <div style={s.foot}>
        <div style={s.row}>
          <textarea
            style={s.area}
            placeholder="Share what's on your mind… (Enter to send)"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            rows={1}
            disabled={isStreaming}
          />
          <button
            style={s.sendbtn}
            onClick={send}
            disabled={isStreaming || !input.trim()}
          >
            {isStreaming ? '…' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}

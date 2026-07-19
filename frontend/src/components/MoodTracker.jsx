import { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useMoodStore, useAuthStore } from '../store'
import api from '../services/api'
import { format } from 'date-fns'

export default function MoodTracker() {
  const [score, setScore]     = useState(5)
  const [note, setNote]       = useState('')
  const [saving, setSaving]   = useState(false)
  const [saved, setSaved]     = useState(false)
  const { moodHistory, summary, setHistory, setSummary } = useMoodStore()

  useEffect(() => {
    fetchHistory()
    fetchSummary()
  }, [])

  const fetchHistory = async () => {
    try {
      const { data } = await api.get('/mood/history?days=14')
      setHistory(data)
    } catch {}
  }

  const fetchSummary = async () => {
    try {
      const { data } = await api.get('/mood/summary')
      setSummary(data)
    } catch {}
  }

  const logMood = async () => {
    setSaving(true)
    try {
      await api.post('/mood/log', { score, note })
      setSaved(true)
      setNote('')
      fetchHistory()
      fetchSummary()
      setTimeout(() => setSaved(false), 2000)
    } catch {}
    setSaving(false)
  }

  const chartData = moodHistory.map(l => ({
    date:  format(new Date(l.logged_at), 'MMM d'),
    score: l.score,
  }))

  const trendColor = summary?.trend === 'improving' ? 'var(--success)'
    : summary?.trend === 'declining' ? 'var(--danger)' : 'var(--muted)'

  const s = {
    wrap:    { padding: '24px', overflowY: 'auto', height: '100%' },
    card:    { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px', marginBottom: '20px' },
    title:   { fontWeight: '600', fontSize: '15px', marginBottom: '16px', color: 'var(--text)' },
    emojis:  { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' },
    emoji:   { fontSize: '20px' },
    slider:  { width: '100%', accentColor: 'var(--accent)', margin: '8px 0 16px' },
    scorelbl:{ textAlign: 'center', fontSize: '28px', fontWeight: '700', color: 'var(--accent)', marginBottom: '12px' },
    textarea:{ resize: 'none', marginBottom: '12px', fontSize: '14px' },
    btn:     { background: saved ? 'var(--success)' : 'var(--accent)', color: '#fff', padding: '10px 20px', borderRadius: '8px', fontSize: '14px', fontWeight: '500' },
    stats:   { display: 'flex', gap: '12px' },
    stat:    { flex: 1, background: 'var(--bg)', borderRadius: '8px', padding: '14px', textAlign: 'center' },
    sval:    { fontSize: '22px', fontWeight: '700', color: 'var(--accent)' },
    slbl:    { fontSize: '12px', color: 'var(--muted)', marginTop: '4px' },
    trend:   { fontSize: '13px', fontWeight: '600', color: trendColor },
  }

  const emojis = ['😔','😟','😐','🙂','😊']

  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <div style={s.title}>How are you feeling today?</div>
        <div style={s.emojis}>
          {emojis.map((e, i) => <span key={i} style={s.emoji}>{e}</span>)}
        </div>
        <input
          type="range" min="1" max="10" value={score}
          onChange={e => setScore(Number(e.target.value))}
          style={s.slider}
        />
        <div style={s.scorelbl}>{score} / 10</div>
        <textarea
          style={s.textarea}
          placeholder="Any thoughts to add? (optional)"
          value={note}
          onChange={e => setNote(e.target.value)}
          rows={2}
        />
        <button style={s.btn} onClick={logMood} disabled={saving}>
          {saved ? 'Logged!' : saving ? 'Saving...' : 'Log mood'}
        </button>
      </div>

      {summary && summary.count > 0 && (
        <div style={s.card}>
          <div style={s.title}>This week</div>
          <div style={s.stats}>
            <div style={s.stat}>
              <div style={s.sval}>{summary.average}</div>
              <div style={s.slbl}>Average mood</div>
            </div>
            <div style={s.stat}>
              <div style={s.sval}>{summary.count}</div>
              <div style={s.slbl}>Entries</div>
            </div>
            <div style={s.stat}>
              <div style={{ ...s.sval, fontSize: '15px', ...{ color: trendColor } }}>{summary.trend}</div>
              <div style={s.slbl}>Trend</div>
            </div>
          </div>
        </div>
      )}

      {chartData.length > 1 && (
        <div style={s.card}>
          <div style={s.title}>Mood over time</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis domain={[1, 10]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}

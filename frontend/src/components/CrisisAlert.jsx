import { useChatStore } from '../store'

export default function CrisisAlert() {
  const { crisisData, clearCrisis } = useChatStore()
  if (!crisisData) return null

  const s = {
    wrap:   { background: 'var(--danger-lt)', border: '1px solid var(--danger)', borderRadius: 'var(--radius)', padding: '16px 20px', margin: '12px 0' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' },
    title:  { color: 'var(--danger)', fontWeight: '600', fontSize: '15px', marginBottom: '6px' },
    msg:    { color: '#5a1e1e', fontSize: '14px', lineHeight: '1.5', marginBottom: '14px' },
    lines:  { display: 'flex', flexDirection: 'column', gap: '8px' },
    line:   { background: '#fff', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px 14px' },
    lname:  { fontWeight: '600', fontSize: '13px', color: 'var(--text)' },
    lnum:   { fontSize: '15px', color: 'var(--accent)', fontWeight: '500' },
    lhrs:   { fontSize: '12px', color: 'var(--muted)', marginTop: '2px' },
    close:  { background: 'transparent', color: 'var(--danger)', fontSize: '18px', padding: '0', lineHeight: 1 },
  }

  return (
    <div style={s.wrap}>
      <div style={s.header}>
        <div style={s.title}>We noticed you might be struggling</div>
        <button style={s.close} onClick={clearCrisis}>✕</button>
      </div>
      <div style={s.msg}>
        You don't have to go through this alone. Please consider reaching out to a professional — they're here to help.
      </div>
      <div style={s.lines}>
        {crisisData.helplines.map((h) => (
          <div key={h.name} style={s.line}>
            <div style={s.lname}>{h.name}</div>
            <div style={s.lnum}>{h.number}</div>
            <div style={s.lhrs}>{h.hours}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

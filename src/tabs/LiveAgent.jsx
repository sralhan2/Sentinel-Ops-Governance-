import React, { useState } from 'react'
import { Bot, Send, Cpu, GitBranch } from 'lucide-react'
import { T } from '../data.js'
import { Card, Eyebrow } from '../ui.jsx'
import { classifyAnomaly, PRESET_ANOMALIES } from '../agent.js'

export default function LiveAgentPanel({ onClassified }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState(null)

  const run = async (anomalyText) => {
    const a = (anomalyText || text).trim()
    if (!a || busy) return
    setBusy(true)
    setLast(null)
    const result = await classifyAnomaly(a)
    setLast({ ...result, anomaly: a })
    onClassified(a, result)
    setBusy(false)
    setText('')
  }

  return (
    <Card style={{ border: `1.5px solid ${T.green}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div style={{
          width: 32, height: 32, borderRadius: 9, background: T.green,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Bot size={17} color={T.mintBright} strokeWidth={2} />
        </div>
        <div style={{ flex: 1 }}>
          <Eyebrow color={T.green}>Live agent — inject an anomaly</Eyebrow>
          <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 2 }}>
            Real classification per event: known patterns auto-execute, novel patterns queue for your approval. Every decision lands in the log.
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12 }}>
        {PRESET_ANOMALIES.map(p => (
          <button key={p.label} onClick={() => run(p.text)} disabled={busy} style={{
            background: T.ivory, border: `1px solid ${T.line}`, borderRadius: 999,
            padding: '5px 12px', fontSize: 11.5, fontWeight: 600, color: T.ink,
            cursor: busy ? 'wait' : 'pointer',
          }}>{p.label}</button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && run()}
          placeholder="…or describe an incoming anomaly in your own words"
          disabled={busy}
          style={{
            flex: 1, border: `1px solid ${T.line}`, borderRadius: 9, padding: '9px 12px',
            fontSize: 13, background: T.paper, color: T.ink, outline: 'none',
          }}
        />
        <button onClick={() => run()} disabled={busy || !text.trim()} style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          background: busy ? T.inkSoft : T.green, color: '#F4F1E8', border: 'none',
          borderRadius: 9, padding: '9px 16px', fontSize: 12.5, fontWeight: 700,
          cursor: busy ? 'wait' : 'pointer',
        }}>
          <Send size={13} /> {busy ? 'Classifying…' : 'Send to agent'}
        </button>
      </div>

      {busy && (
        <div style={{
          marginTop: 12, display: 'flex', alignItems: 'center', gap: 8,
          fontFamily: T.mono, fontSize: 11.5, color: T.brass,
        }}>
          <Cpu size={14} style={{ animation: 'pulse 1s infinite' }} /> Agent reasoning over policy…
        </div>
      )}

      {last && !busy && (
        <div style={{
          marginTop: 12, padding: '11px 13px', borderRadius: 10,
          background: last.classification === 'known' ? '#E8F4EC' : T.brassSoft,
          border: `1px solid ${last.classification === 'known' ? T.mint : T.brass}`,
        }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{
              fontFamily: T.mono, fontSize: 10.5, fontWeight: 700,
              color: last.classification === 'known' ? T.mint : T.brass,
            }}>
              {last.classification === 'known' ? 'KNOWN — AUTO-EXECUTED' : 'NOVEL — SENT TO PENDING APPROVALS'}
            </span>
            <span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.inkSoft }}>{last.severity}</span>
            {last.confidence != null && (
              <span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.inkSoft }}>
                confidence {(last.confidence * 100).toFixed(0)}%
              </span>
            )}
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 4, marginLeft: 'auto',
              fontFamily: T.mono, fontSize: 10, color: T.inkSoft,
            }}>
              <GitBranch size={11} /> engine: {last.engine === 'llm' ? 'LLM' : 'rules (fallback)'}
            </span>
          </div>
          <div style={{ fontSize: 12.5, marginTop: 7, lineHeight: 1.55 }}><strong>Reasoning —</strong> {last.reasoning}</div>
          <div style={{ fontSize: 12.5, marginTop: 5, lineHeight: 1.55 }}><strong>Action —</strong> {last.action}</div>
        </div>
      )}
    </Card>
  )
}

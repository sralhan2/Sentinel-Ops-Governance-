import React, { useState, useRef, useEffect } from 'react'
import { Bot, Send, User, GitBranch } from 'lucide-react'
import { T } from '../data.js'
import { Card, Eyebrow } from '../ui.jsx'
import { askSentinel, ROLE_OPTIONS, SUGGESTED_QUESTIONS } from '../copilot.js'

export default function AskTab({ snapshot, role, setRole }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const scrollRef = useRef(null)

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages, busy])

  const send = async (text) => {
    const q = (text || input).trim()
    if (!q || busy) return
    const next = [...messages, { role: 'user', content: q }]
    setMessages(next)
    setInput('')
    setBusy(true)
    const result = await askSentinel(next, snapshot, role)
    setMessages([...next, { role: 'assistant', content: result.answer, engine: result.engine }])
    setBusy(false)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 16, alignItems: 'start' }}>
      {/* Chat column */}
      <Card pad={0} style={{ display: 'flex', flexDirection: 'column', height: 620, overflow: 'hidden' }}>
        <div style={{ background: T.green, padding: '13px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8, background: 'rgba(244,241,232,0.14)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Bot size={16} color={T.mintBright} />
          </div>
          <div>
            <div style={{ color: '#F4F1E8', fontWeight: 700, fontSize: 14 }}>Ask Sentinel</div>
            <div style={{ color: T.mintBright, fontFamily: T.mono, fontSize: 10 }}>
              GROUNDED IN LIVE OPERATIONAL STATE · ANSWERS ADAPT TO YOUR ROLE
            </div>
          </div>
        </div>

        <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '16px 18px', display: 'grid', gap: 12, alignContent: 'start' }}>
          {messages.length === 0 && (
            <div style={{ color: T.inkSoft, fontSize: 13, lineHeight: 1.6, padding: '18px 8px' }}>
              Ask about network health, weak nodes, wastage, risk exposure, pending decisions,
              or where to improve. Answers are grounded in the live dashboard state and framed
              for the role you select on the right.
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: 'flex', gap: 10,
              flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                background: msg.role === 'user' ? T.ivory : T.green,
                border: msg.role === 'user' ? `1px solid ${T.line}` : 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {msg.role === 'user'
                  ? <User size={14} color={T.inkSoft} />
                  : <Bot size={14} color={T.mintBright} />}
              </div>
              <div style={{
                maxWidth: '78%', padding: '10px 13px', borderRadius: 12, fontSize: 13, lineHeight: 1.6,
                background: msg.role === 'user' ? T.green : T.ivory,
                color: msg.role === 'user' ? '#F4F1E8' : T.ink,
                border: msg.role === 'user' ? 'none' : `1px solid ${T.line}`,
                whiteSpace: 'pre-wrap',
              }}>
                {msg.content}
                {msg.role === 'assistant' && msg.engine && (
                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 4, marginTop: 7,
                    fontFamily: T.mono, fontSize: 9.5, color: T.inkSoft,
                  }}>
                    <GitBranch size={10} /> engine: {msg.engine === 'llm' ? 'LLM' : 'rules (fallback)'}
                  </div>
                )}
              </div>
            </div>
          ))}
          {busy && (
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8, background: T.green,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Bot size={14} color={T.mintBright} />
              </div>
              <div style={{
                padding: '10px 13px', borderRadius: 12, fontSize: 13,
                background: T.ivory, border: `1px solid ${T.line}`,
                fontFamily: T.mono, color: T.brass, animation: 'pulse 1.2s infinite',
              }}>
                Analyzing operational state…
              </div>
            </div>
          )}
        </div>

        <div style={{ borderTop: `1px solid ${T.line}`, padding: '12px 14px', display: 'flex', gap: 8 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Ask about operations health, risks, or improvements…"
            disabled={busy}
            style={{
              flex: 1, border: `1px solid ${T.line}`, borderRadius: 9, padding: '10px 13px',
              fontSize: 13, background: T.paper, color: T.ink, outline: 'none',
            }}
          />
          <button onClick={() => send()} disabled={busy || !input.trim()} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: busy || !input.trim() ? T.inkSoft : T.green, color: '#F4F1E8',
            border: 'none', borderRadius: 9, padding: '10px 16px',
            fontSize: 12.5, fontWeight: 700, cursor: busy ? 'wait' : 'pointer',
          }}>
            <Send size={13} />
          </button>
        </div>
      </Card>

      {/* Role + suggestions column */}
      <div style={{ display: 'grid', gap: 16 }}>
        <Card>
          <Eyebrow>Answering for</Eyebrow>
          <div style={{ display: 'grid', gap: 7, marginTop: 10 }}>
            {ROLE_OPTIONS.map(r => (
              <button key={r.id} onClick={() => setRole(r.id)} style={{
                textAlign: 'left', padding: '10px 12px', borderRadius: 9,
                border: `1.5px solid ${role === r.id ? T.green : T.line}`,
                background: role === r.id ? '#E8F4EC' : T.paper,
                fontSize: 12.5, fontWeight: role === r.id ? 700 : 500,
                color: T.ink, cursor: 'pointer',
              }}>{r.label}</button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: T.inkSoft, marginTop: 10, lineHeight: 1.5 }}>
            Same data, different altitude — operators get task-level answers, leadership gets
            trend and risk framing.
          </div>
        </Card>

        <Card>
          <Eyebrow>Try asking</Eyebrow>
          <div style={{ display: 'grid', gap: 6, marginTop: 10 }}>
            {(SUGGESTED_QUESTIONS[role] || []).map(sq => (
              <button key={sq} onClick={() => send(sq)} disabled={busy} style={{
                textAlign: 'left', padding: '8px 11px', borderRadius: 8,
                border: `1px solid ${T.line}`, background: T.ivory,
                fontSize: 12, color: T.ink, cursor: busy ? 'wait' : 'pointer', lineHeight: 1.4,
              }}>{sq}</button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

import React from 'react'
import { Zap, Bell, ArrowUpRight } from 'lucide-react'
import { T, DARKSTORES, ESCALATIONS } from '../data.js'
import { Card, Eyebrow, Badge, SevChip, AgentBadge, ReasoningLine, ApprovalCard } from '../ui.jsx'
import LiveAgentPanel from './LiveAgent.jsx'

const FEED_ICON = { AUTO: Zap, ALERT: Bell, ESCALATE: ArrowUpRight }
const FEED_COLOR = { AUTO: T.mint, ALERT: T.amber, ESCALATE: T.claret }

export default function CommandTab({ feed, pendingApprovals, onApprove, onReject, onClassified, canApprove, onOperatorEscalate }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 16, alignItems: 'start' }}>
      <div style={{ display: 'grid', gap: 16 }}>
        <LiveAgentPanel onClassified={onClassified} />
        {pendingApprovals.length > 0 && (
          <Card>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
              <Eyebrow color={T.brass}>Pending approvals — novel patterns, agent needs a call</Eyebrow>
              <span style={{
                fontFamily: T.mono, fontSize: 11, fontWeight: 700, color: T.brass,
                background: T.brassSoft, padding: '2px 9px', borderRadius: 999,
              }}>{pendingApprovals.length}</span>
            </div>
            <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              {pendingApprovals.map(item => (
                <ApprovalCard key={item.id} item={item} onApprove={onApprove} onReject={onReject} canApprove={canApprove} onOperatorEscalate={onOperatorEscalate} />
              ))}
            </div>
          </Card>
        )}

        <Card>
          <Eyebrow>Dark store network — 6 nodes</Eyebrow>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10, fontSize: 12.5 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: T.inkSoft, fontSize: 10.5 }}>
                {['DARK STORE', 'FILL RATE', 'COVERAGE', 'ACTIVE ORDERS', 'STATUS'].map(h =>
                  <th key={h} style={{ padding: '8px 6px', fontWeight: 600, letterSpacing: '0.06em' }}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {DARKSTORES.map(c => (
                <tr key={c.id} style={{ borderTop: `1px solid ${T.line}` }}>
                  <td style={{ padding: '10px 6px' }}>
                    <div style={{ fontWeight: 600 }}>{c.area}</div>
                    <div style={{ fontSize: 10.5, color: T.inkSoft, fontFamily: T.mono }}>{c.id}</div>
                  </td>
                  <td style={{ padding: '10px 6px', fontFamily: T.mono, fontWeight: 600, color: c.fill >= 95 ? T.mint : c.fill >= 90 ? T.amber : T.claret }}>
                    {c.fill.toFixed(1)}%
                  </td>
                  <td style={{ padding: '10px 6px', fontFamily: T.mono, color: c.coverage < 2 ? T.claret : T.ink }}>{c.coverage.toFixed(1)}d</td>
                  <td style={{ padding: '10px 6px', fontFamily: T.mono }}>{c.active}</td>
                  <td style={{ padding: '10px 6px' }}><Badge label={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card>
          <Eyebrow>Escalation matrix — cross-functional ownership on every breach</Eyebrow>
          <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
            {ESCALATIONS.filter(e => !pendingApprovals.find(p => p.id === e.id)).map((e) => (
              <div key={e.id} style={{ border: `1px solid ${T.line}`, borderRadius: 12, padding: '12px 14px' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <SevChip sev={e.sev} />
                  <span style={{ fontWeight: 700, fontSize: 13.5, flex: 1 }}>{e.title}</span>
                  <AgentBadge autoResolved={e.autoResolved} classification={e.classification} />
                  <Badge label={e.state} />
                  <span style={{ fontFamily: T.mono, fontSize: 11, color: T.inkSoft }}>{e.age}</span>
                </div>
                <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 7, lineHeight: 1.55 }}>{e.detail}</div>
                <div style={{ fontSize: 11, fontFamily: T.mono, color: T.brass, marginTop: 7 }}>OWNERS · {e.owners}</div>
                <ReasoningLine reasoning={e.reasoning} agentAction={e.agentAction} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card pad={0} style={{ position: 'sticky', top: 16, overflow: 'hidden' }}>
        <div style={{ background: T.green, padding: '14px 16px' }}>
          <div style={{ color: T.mintBright, fontFamily: T.mono, fontSize: 11, letterSpacing: '0.14em', fontWeight: 600 }}>
            DECISION VELOCITY
          </div>
          <div style={{ color: '#F4F1E8', fontSize: 12.5, marginTop: 4, lineHeight: 1.5 }}>
            What the tower did about it — escalations opened, alerts raised, interventions fired without waiting for a meeting.
          </div>
        </div>
        <div style={{ padding: '8px 16px 16px', display: 'grid', gap: 0 }}>
          {feed.map((f, i) => {
            const Icon = FEED_ICON[f.kind] || Zap
            return (
              <div key={f.text + i} style={{
                display: 'flex', gap: 12, padding: '12px 0',
                borderBottom: i < feed.length - 1 ? `1px solid ${T.line}` : 'none',
                animation: i === 0 ? 'slideIn 500ms ease' : 'none',
              }}>
                <div style={{
                  width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                  background: FEED_COLOR[f.kind] + '1F',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={14} color={FEED_COLOR[f.kind]} strokeWidth={2.2} />
                </div>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'baseline' }}>
                    <span style={{ fontFamily: T.mono, fontSize: 10.5, fontWeight: 600, color: FEED_COLOR[f.kind] }}>{f.kind}</span>
                    <span style={{ fontFamily: T.mono, fontSize: 10.5, color: T.inkSoft }}>{f.at}</span>
                  </div>
                  <div style={{ fontSize: 12.5, marginTop: 3, lineHeight: 1.5 }}>{f.text}</div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}

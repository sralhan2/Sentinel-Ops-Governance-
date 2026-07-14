import React from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { Leaf, Package, Bike, HeartHandshake } from 'lucide-react'
import { T, fmtINR, WASTAGE_BY_CAT, DARKSTORES, ESCALATIONS } from '../data.js'
import { Card, Eyebrow, Num, Badge, AgentBadge, ReasoningLine } from '../ui.jsx'

const ICON_MAP = { leaf: Leaf, package: Package, bike: Bike, heart: HeartHandshake }

function QualityKPI({ icon, label, value, sub, tone = T.mint }) {
  const Icon = ICON_MAP[icon] || Leaf
  return (
    <Card style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10, background: T.green,
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Icon size={20} color={T.mintBright} strokeWidth={1.8} />
      </div>
      <div>
        <div style={{ fontSize: 12, color: T.inkSoft, fontWeight: 600 }}>{label}</div>
        <Num size={26} color={tone}>{value}</Num>
        <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 3, lineHeight: 1.45 }}>{sub}</div>
      </div>
    </Card>
  )
}

export default function QualityTab({ m }) {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        <QualityKPI icon="leaf" label="Freshness compliance" value={m.freshnessCompliance.toFixed(1) + '%'}
          sub="23 SKUs on freshness hold at Whitefield — pulled from app automatically" tone={m.freshnessCompliance >= 97 ? T.mint : T.amber} />
        <QualityKPI icon="package" label="Packaging compliance" value={m.packagingCompliance.toFixed(1) + '%'}
          sub="Sustainable pack standard; condensation-damage pattern under review at HSR" />
        <QualityKPI icon="bike" label="Rider hygiene verified" value={m.riderHygiene.toFixed(1) + '%'}
          sub="Morning grooming and kit verification across all active batches" />
        <QualityKPI icon="heart" label="Customer NPS" value={m.npsOverall}
          sub={`Quality refunds today ${fmtINR(m.qualityRefunds)} · ${m.complaintsPer1k.toFixed(1)} complaints per 1,000 orders`} tone={T.brass} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr', gap: 16 }}>
        <Card>
          <Eyebrow>Wastage vs plan by category — today</Eyebrow>
          <div style={{ height: 260, marginTop: 12 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WASTAGE_BY_CAT} margin={{ top: 8, right: 8, bottom: 0, left: -22 }}>
                <CartesianGrid stroke={T.line} strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="cat" tick={{ fontSize: 10.5, fill: T.inkSoft }} axisLine={false} tickLine={false} interval={0} />
                <YAxis unit="%" tick={{ fontSize: 11, fill: T.inkSoft, fontFamily: T.mono }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: T.paper, border: `1px solid ${T.line}`, borderRadius: 10, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="plan" name="Plan" fill={T.line} radius={[4, 4, 0, 0]} />
                <Bar dataKey="actual" name="Actual" fill={T.green} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 6 }}>
            Wastage is the tax a premium assortment pays for freshness. The tower keeps it a managed number, not a surprise.
          </div>
        </Card>

        <Card>
          <Eyebrow>Customer trust by dark store</Eyebrow>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 12, fontSize: 13 }}>
            <thead>
              <tr style={{ textAlign: 'left', color: T.inkSoft, fontSize: 11 }}>
                <th style={{ padding: '6px 4px', fontWeight: 600 }}>DARK STORE</th>
                <th style={{ padding: '6px 4px', fontWeight: 600 }}>FRESHNESS</th>
                <th style={{ padding: '6px 4px', fontWeight: 600 }}>NPS</th>
                <th style={{ padding: '6px 4px', fontWeight: 600 }}>STATUS</th>
              </tr>
            </thead>
            <tbody>
              {DARKSTORES.map(c => (
                <tr key={c.id} style={{ borderTop: `1px solid ${T.line}` }}>
                  <td style={{ padding: '9px 4px' }}>
                    <div style={{ fontWeight: 600 }}>{c.area}</div>
                    <div style={{ fontSize: 10.5, color: T.inkSoft, fontFamily: T.mono }}>{c.id}</div>
                  </td>
                  <td style={{ padding: '9px 4px', fontFamily: T.mono, fontWeight: 600, color: c.freshness >= 96 ? T.mint : T.amber }}>
                    {c.freshness.toFixed(1)}%
                  </td>
                  <td style={{ padding: '9px 4px', fontFamily: T.mono, fontWeight: 600, color: c.nps >= 70 ? T.brass : T.amber }}>{c.nps}</td>
                  <td style={{ padding: '9px 4px' }}><Badge label={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Card>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
          <Eyebrow>Agent activity — quality signals</Eyebrow>
          <span style={{ fontSize: 11.5, color: T.inkSoft }}>Auto-resolved on known patterns · escalated when novel</span>
        </div>
        <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
          {ESCALATIONS.filter(e => e.owners.includes('Quality')).map(e => (
            <div key={e.id} style={{ border: `1px solid ${T.line}`, borderRadius: 12, padding: '12px 14px' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 700, fontSize: 13.5, flex: 1 }}>{e.title}</span>
                <AgentBadge autoResolved={e.autoResolved} classification={e.classification} />
              </div>
              <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 6, lineHeight: 1.5 }}>{e.detail}</div>
              <ReasoningLine reasoning={e.reasoning} agentAction={e.agentAction} />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

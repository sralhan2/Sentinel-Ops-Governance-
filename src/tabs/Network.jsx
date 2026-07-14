import React from 'react'
import { PackageCheck, ArrowRight } from 'lucide-react'
import { T, GRN_RECORDS } from '../data.js'
import { Card, Eyebrow, Num, Delta, MiniBar } from '../ui.jsx'

export default function NetworkTab({ m, setTab }) {
  const speed = [
    { band: '≤ 15 min', share: 54.2, target: 50 },
    { band: '≤ 20 min', share: 76.8, target: 72 },
    { band: '≤ 25 min', share: 89.1, target: 86 },
    { band: '≤ 30 min', share: 96.4, target: 94 },
  ]
  const kpis = [
    { label: 'Order fill rate', v: m.fillRate, unit: '%', target: 95, delta: +0.4, note: 'In-full against customer basket, all dark stores' },
    { label: 'SLA adherence', v: m.slaAdherence, unit: '%', target: 95, delta: -0.6, note: 'Whitefield leg is the active drag — reefer excursion' },
    { label: 'Inventory health', v: m.inventoryHealth, unit: '%', target: 92, delta: -0.8, note: 'Coverage vs 3-day safety stock; weekend spike forecast' },
    { label: 'Throughput', v: m.throughput, unit: '/hr', target: null, delta: +2.1, note: 'Orders dispatched per hour, hub dock utilization 81%' },
  ]
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {kpis.map(k => (
          <Card key={k.label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <Eyebrow>{k.label}</Eyebrow>
              <Delta value={k.delta} />
            </div>
            <Num size={32} color={k.target && k.v < k.target ? T.amber : T.ink}>
              {k.unit === '/hr' ? k.v.toLocaleString('en-IN') : k.v.toFixed(1)}
              <span style={{ fontSize: 15, color: T.inkSoft }}>{k.unit}</span>
            </Num>
            {k.target && (
              <div style={{ fontSize: 11, color: T.inkSoft, fontFamily: T.mono, marginTop: 2 }}>target {k.target}%</div>
            )}
            <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 8, lineHeight: 1.5 }}>{k.note}</div>
          </Card>
        ))}
      </div>

      <Card>
        <Eyebrow>Promise-time distribution — today</Eyebrow>
        <div style={{ fontSize: 12.5, color: T.inkSoft, margin: '6px 0 14px' }}>
          Sentinel Ops promises a window, not a race. Share of customer orders delivered within each band, against target.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 24 }}>
          {speed.map(s => (
            <MiniBar key={s.band} label={s.band} value={s.share} target={s.target} />
          ))}
        </div>
      </Card>

      <Card
        onClick={() => setTab && setTab('inbound')}
        style={{ cursor: setTab ? 'pointer' : 'default', border: `1.5px solid ${T.brass}` }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: T.brassSoft,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <PackageCheck size={18} color={T.brass} />
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <Eyebrow color={T.brass}>Inbound is a network health input too</Eyebrow>
            <div style={{ fontSize: 12.5, color: T.inkSoft, marginTop: 3 }}>
              A short receipt or a delayed dock clearance shows up here as coverage risk before it shows up as a stockout.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>RECEIPTS TODAY</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{GRN_RECORDS.length}</div>
            </div>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>NEED A DECISION</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: T.brass }}>
                {GRN_RECORDS.filter(g => !g.autoResolved).length}
              </div>
            </div>
          </div>
          <ArrowRight size={18} color={T.brass} />
        </div>
      </Card>
    </div>
  )
}

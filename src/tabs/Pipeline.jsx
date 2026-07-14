import React from 'react'
import { Tractor, Warehouse, Bike } from 'lucide-react'
import { T, FIRST_MILE, MIDDLE_MILE, LAST_MILE } from '../data.js'
import { Card, Eyebrow, Badge } from '../ui.jsx'

const ICON_MAP = { first: Tractor, middle: Warehouse, last: Bike }

function Leg({ icon, title, sub, rows, cols }) {
  const Icon = ICON_MAP[icon] || Warehouse
  return (
    <Card pad={0} style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px', borderBottom: `1px solid ${T.line}` }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: T.green, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={17} color={T.mintBright} strokeWidth={1.8} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 14.5 }}>{title}</div>
          <div style={{ fontSize: 11.5, color: T.inkSoft }}>{sub}</div>
        </div>
      </div>
      <div style={{ padding: '4px 16px 14px', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5, minWidth: 560 }}>
          <thead>
            <tr style={{ textAlign: 'left', color: T.inkSoft, fontSize: 10.5 }}>
              {cols.map(c => <th key={c} style={{ padding: '10px 6px 6px', fontWeight: 600, letterSpacing: '0.06em' }}>{c}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} style={{ borderTop: `1px solid ${T.line}` }}>
                {r.map((cell, j) => (
                  <td key={j} style={{ padding: '9px 6px', verticalAlign: 'top' }}>
                    {typeof cell === 'string' ? cell : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

const qcColor = (qc) => qc.startsWith('HOLD') ? T.claret : qc === 'SAMPLING' ? T.brass : T.mint

export default function PipelineTab() {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Leg
        icon="first" title="First mile" sub="Farm, dairy and supplier inbound → FC-BLR Hub · quality gate at receiving"
        cols={['SOURCE ROUTE', 'CARRIER', 'SKUS', 'CATEGORY', 'TEMP', 'QC GATE', 'ETA', 'STATUS']}
        rows={FIRST_MILE.map(r => [
          <span style={{ fontWeight: 600 }}>{r.route}</span>, r.carrier,
          <span style={{ fontFamily: T.mono }}>{r.skus.toLocaleString('en-IN')}</span>, r.type,
          <span style={{ fontFamily: T.mono }}>{r.temp}</span>,
          <span style={{ fontFamily: T.mono, fontWeight: 600, color: qcColor(r.qc), fontSize: 11.5 }}>{r.qc}</span>,
          <span style={{ fontFamily: T.mono, color: r.eta === 'On SLA' ? T.mint : T.amber }}>{r.eta}</span>,
          <Badge label={r.status} />,
        ])}
      />
      <Leg
        icon="middle" title="Middle mile" sub="FC-BLR Hub → dark stores · cold chain telemetry on every reefer"
        cols={['ROUTE', 'CARRIER', 'SKUS', 'COLD CHAIN', 'ETA', 'STATUS']}
        rows={MIDDLE_MILE.map(r => [
          <span style={{ fontWeight: 600 }}>{r.route}</span>, r.carrier,
          <span style={{ fontFamily: T.mono }}>{r.skus.toLocaleString('en-IN')}</span>,
          <span style={{ fontFamily: T.mono, fontSize: 11.5, color: r.coldChain.includes('Excursion') ? T.claret : T.mint }}>{r.coldChain}</span>,
          <span style={{ fontFamily: T.mono, color: r.eta === 'On SLA' ? T.mint : T.amber }}>{r.eta}</span>,
          <Badge label={r.status} />,
        ])}
      />
      <Leg
        icon="last" title="Last mile" sub="Dark store → customer doorstep · hygiene verification before every dispatch"
        cols={['ROUTE', 'RIDER BATCH', 'HYGIENE CHECK', 'DOORSTEP', 'ETA', 'STATUS']}
        rows={LAST_MILE.map(r => [
          <span style={{ fontWeight: 600 }}>{r.route}</span>, r.rider,
          <span style={{ fontFamily: T.mono, fontSize: 11.5, color: r.hygiene.includes('/') && r.hygiene.split('/')[0].slice(-1) !== r.hygiene.split('/')[1][0] ? T.amber : T.mint }}>{r.hygiene}</span>,
          <span style={{ color: r.doorstep === 'Clean' ? T.mint : T.claret, fontWeight: 600, fontSize: 12 }}>{r.doorstep}</span>,
          <span style={{ fontFamily: T.mono, color: r.eta === 'On promise' ? T.mint : T.amber }}>{r.eta}</span>,
          <Badge label={r.status} />,
        ])}
      />
    </div>
  )
}

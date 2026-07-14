import React from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { T, fmtINR, PROMISE_TREND } from '../data.js'
import { Card, Eyebrow, Num, Delta, PromiseRing, MiniBar } from '../ui.jsx'

export default function PromiseTab({ m }) {
  const funnel = [
    { label: 'Orders placed', v: m.ordersToday, sub: 'last 12 hrs', color: T.ink },
    { label: 'Perfect', v: Math.round(m.ordersToday * m.perfectOrder / 100), sub: 'on-time · in-full · undamaged · fresh', color: T.mint },
    { label: 'Promise missed', v: Math.round(m.ordersToday * (100 - m.perfectOrder) / 100), sub: 'any leg of the promise broken', color: T.claret },
  ]
  const misses = [
    { label: 'Late delivery', share: 38 },
    { label: 'Item substituted / short', share: 27 },
    { label: 'Freshness or quality reject', share: 21 },
    { label: 'Packaging damage', share: 14 },
  ]
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {/* hero row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: 16 }}>
        <Card style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <Eyebrow>The customer promise, live</Eyebrow>
          <PromiseRing value={m.perfectOrder} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 22px', width: '100%' }}>
            {[
              ['On time', m.onTime], ['In full', m.inFull],
              ['Undamaged', m.undamaged], ['Fresh', m.fresh],
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
                <span style={{ color: T.inkSoft }}>{l}</span>
                <span style={{ fontFamily: T.mono, fontWeight: 600, color: v >= 97 ? T.mint : T.amber }}>{v.toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Eyebrow>Perfect order trend — this week</Eyebrow>
            <Delta value={+0.8} />
          </div>
          <div style={{ height: 210, marginTop: 10 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={PROMISE_TREND} margin={{ top: 8, right: 12, bottom: 0, left: -18 }}>
                <CartesianGrid stroke={T.line} strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="d" tick={{ fontSize: 11, fill: T.inkSoft, fontFamily: T.mono }} axisLine={false} tickLine={false} />
                <YAxis domain={[90, 100]} tick={{ fontSize: 11, fill: T.inkSoft, fontFamily: T.mono }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: T.paper, border: `1px solid ${T.line}`, borderRadius: 10, fontSize: 12 }} />
                <Line type="monotone" dataKey="perfect" name="Perfect order %" stroke={T.green} strokeWidth={2.4} dot={false} />
                <Line type="monotone" dataKey="otp" name="On-time %" stroke={T.brass} strokeWidth={1.6} dot={false} />
                <Line type="monotone" dataKey="fresh" name="Freshness %" stroke={T.mint} strokeWidth={1.6} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* order funnel + why we miss */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
        <Card>
          <Eyebrow>Order funnel — today</Eyebrow>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 14 }}>
            {funnel.map(f => (
              <div key={f.label} style={{ borderLeft: `3px solid ${f.color}`, paddingLeft: 12 }}>
                <Num size={28} color={f.color}>{f.v.toLocaleString('en-IN')}</Num>
                <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>{f.label}</div>
                <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 2 }}>{f.sub}</div>
              </div>
            ))}
          </div>
          <div style={{ height: 1, background: T.line, margin: '18px 0' }} />
          <Eyebrow>GMV guarded — today</Eyebrow>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginTop: 14 }}>
            <div>
              <Num size={24}>{fmtINR(m.grossGMV)}</Num>
              <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 2 }}>Gross customer GMV</div>
            </div>
            <div>
              <Num size={24} color={T.mint}>{fmtINR(m.netGMV)}</Num>
              <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 2 }}>Delivered perfect</div>
            </div>
            <div>
              <Num size={24} color={T.claret}>{fmtINR(m.gmvAtRisk)}</Num>
              <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 2 }}>At risk — in-flight exceptions</div>
            </div>
          </div>
        </Card>

        <Card>
          <Eyebrow>Why we miss the promise</Eyebrow>
          <div style={{ display: 'grid', gap: 14, marginTop: 16 }}>
            {misses.map(x => (
              <div key={x.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                  <span>{x.label}</span>
                  <span style={{ fontFamily: T.mono, fontWeight: 600, color: T.inkSoft }}>{x.share}%</span>
                </div>
                <div style={{ height: 6, background: T.line, borderRadius: 3 }}>
                  <div style={{ height: 6, width: `${x.share}%`, background: T.green, borderRadius: 3 }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, fontSize: 12, color: T.inkSoft, lineHeight: 1.5 }}>
            Share of promise misses by root cause, trailing 7 days. Every bar is a workstream, not a mystery.
          </div>
        </Card>
      </div>

      {/* quality snapshot strip */}
      <Card>
        <Eyebrow>Quality guardrails — live against target</Eyebrow>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22, marginTop: 16 }}>
          <MiniBar label="Freshness compliance" value={m.freshnessCompliance} target={97} />
          <MiniBar label="Packaging compliance" value={m.packagingCompliance} target={98} />
          <MiniBar label="Rider hygiene verified" value={m.riderHygiene} target={99} />
          <MiniBar label="Wastage vs plan" value={m.wastagePct} target={m.wastagePlan} unit="%" invert />
        </div>
      </Card>
    </div>
  )
}

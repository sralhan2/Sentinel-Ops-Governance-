import React, { useState } from 'react'
import { PackageCheck, ChevronDown, ChevronRight } from 'lucide-react'
import { T, GRN_RECORDS } from '../data.js'
import { Card, Eyebrow, AgentBadge, ReasoningLine, ApprovalCard } from '../ui.jsx'

const STATUS_LABEL = {
  CLEAN: 'Clean match', SHORT_RECEIPT: 'Short receipt', PRICE_VARIANCE: 'Price variance',
  QUALITY_HOLD: 'Quality hold', NEW_VENDOR: 'New vendor',
}
const STATUS_COLOR = {
  CLEAN: T.mint, SHORT_RECEIPT: T.amber, PRICE_VARIANCE: T.claret,
  QUALITY_HOLD: T.amber, NEW_VENDOR: T.brass,
}

function money(n) {
  return '₹' + n.toLocaleString('en-IN', { maximumFractionDigits: 0 })
}

function ReceiptRow({ g }) {
  const [open, setOpen] = useState(false)
  return (
    <div style={{ border: `1px solid ${T.line}`, borderRadius: 12, padding: open ? '13px 15px' : '10px 15px' }}>
      <div
        onClick={() => setOpen(o => !o)}
        style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', cursor: 'pointer' }}
      >
        {open ? <ChevronDown size={15} color={T.inkSoft} /> : <ChevronRight size={15} color={T.inkSoft} />}
        <span style={{
          fontFamily: T.mono, fontSize: 10.5, fontWeight: 700, color: STATUS_COLOR[g.matchStatus],
          background: STATUS_COLOR[g.matchStatus] + '1A', padding: '3px 9px', borderRadius: 999,
        }}>{STATUS_LABEL[g.matchStatus]}</span>
        <span style={{ fontWeight: 700, fontSize: 13.5, flex: 1 }}>{g.sku}</span>
        <span style={{ fontSize: 11.5, color: T.inkSoft }}>{g.vendor}</span>
        <AgentBadge autoResolved={g.autoResolved} classification={g.classification} />
      </div>

      {open && (
        <>
          <div style={{ fontSize: 12, color: T.inkSoft, marginTop: 8, marginLeft: 25 }}>
            {g.dock} dock · {g.id} · {g.po} · {g.invoice}
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 10, marginLeft: 25,
            background: T.ivory, borderRadius: 9, padding: '9px 11px', fontSize: 12,
          }}>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>PO QTY / RATE</div>
              <div style={{ fontWeight: 600 }}>{g.poQty} @ {money(g.poRate)}</div>
            </div>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>RECEIVED QTY</div>
              <div style={{ fontWeight: 600, color: g.receivedQty !== g.poQty ? T.amber : T.ink }}>{g.receivedQty}</div>
            </div>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>INVOICE QTY / RATE</div>
              <div style={{ fontWeight: 600, color: g.invoiceRate !== g.poRate ? T.claret : T.ink }}>{g.invoiceQty} @ {money(g.invoiceRate)}</div>
            </div>
            <div>
              <div style={{ fontFamily: T.mono, fontSize: 10, color: T.inkSoft }}>CONDITION</div>
              <div style={{ fontWeight: 600 }}>{g.condition}</div>
            </div>
          </div>
          <div style={{ marginLeft: 25 }}>
            <ReasoningLine reasoning={g.reasoning} agentAction={g.agentAction} />
          </div>
        </>
      )}
    </div>
  )
}

export default function InboundOpsTab({ inboundApprovals, onApprove, onReject, canApprove, onOperatorEscalate }) {
  const clean = GRN_RECORDS.filter(g => g.matchStatus === 'CLEAN').length
  const autoResolved = GRN_RECORDS.filter(g => g.autoResolved).length
  const needsHuman = GRN_RECORDS.length - autoResolved
  const totalValue = GRN_RECORDS.reduce((s, g) => s + g.invoiceQty * g.invoiceRate, 0)
  const heldValue = GRN_RECORDS.filter(g => g.classification === 'novel')
    .reduce((s, g) => s + g.invoiceQty * g.invoiceRate, 0)

  const autoItems = GRN_RECORDS.filter(g => g.autoResolved)
  const humanItems = GRN_RECORDS.filter(g => !g.autoResolved)

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        <Card>
          <Eyebrow>Receipts today</Eyebrow>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: T.serif, marginTop: 4 }}>{GRN_RECORDS.length}</div>
        </Card>
        <Card>
          <Eyebrow>Resolved without a human</Eyebrow>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: T.serif, marginTop: 4, color: T.mint }}>
            {autoResolved}<span style={{ fontSize: 15, color: T.inkSoft }}> / {GRN_RECORDS.length}</span>
          </div>
          <div style={{ fontSize: 11, color: T.inkSoft, marginTop: 2 }}>vs. all {GRN_RECORDS.length} in a manual process</div>
        </Card>
        <Card>
          <Eyebrow>Needs a decision</Eyebrow>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: T.serif, marginTop: 4, color: T.brass }}>{needsHuman}</div>
        </Card>
        <Card>
          <Eyebrow>Payment value held for review</Eyebrow>
          <div style={{ fontSize: 22, fontWeight: 700, fontFamily: T.serif, marginTop: 4 }}>{money(heldValue)}</div>
          <div style={{ fontSize: 11, color: T.inkSoft, marginTop: 2 }}>of {money(totalValue)} total inbound value</div>
        </Card>
      </div>

      {humanItems.length > 0 && (
        <Card>
          <Eyebrow color={T.brass}>Needs your decision</Eyebrow>
          <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 4 }}>
            Approve from here, or head to the Command tab, both queue into the same Decision Log.
          </div>
          <div style={{ display: 'grid', gap: 10, marginTop: 12 }}>
            {humanItems.map(g => {
              const pending = inboundApprovals.find(p => p.id === g.id)
              if (!pending) {
                return (
                  <div key={g.id} style={{ border: `1px solid ${T.line}`, borderRadius: 12, padding: '12px 14px', opacity: 0.6 }}>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{g.sku}</span>
                    <span style={{ fontSize: 12, color: T.inkSoft, marginLeft: 8 }}>— already actioned, see Decision Log</span>
                  </div>
                )
              }
              return <ApprovalCard key={g.id} item={pending} onApprove={onApprove} onReject={onReject} canApprove={canApprove} onOperatorEscalate={onOperatorEscalate} />
            })}
          </div>
        </Card>
      )}

      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <PackageCheck size={16} color={T.green} />
          <Eyebrow>Goods receipt — PO / GRN / Invoice three-way match</Eyebrow>
        </div>
        <div style={{ fontSize: 11.5, color: T.inkSoft, marginTop: 4 }}>
          Every inbound receipt is checked against its purchase order and vendor invoice. Rows are collapsed by default
          once resolved, since resolved is exactly what you don't need to look at. Click to expand any row for the full match.
        </div>

        <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
          {[...humanItems, ...autoItems].map(g => <ReceiptRow key={g.id} g={g} />)}
        </div>
      </Card>
    </div>
  )
}

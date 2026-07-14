import React, { useEffect, useMemo, useState } from 'react'
import { ShieldCheck, Sparkles, Activity, Route, Radio, AlertTriangle, Bot, MessageCircle, PackageCheck } from 'lucide-react'
import { T, BASE, VELOCITY_FEED, ESCALATIONS, DECISION_LOG_SEED, DARKSTORES, GRN_RECORDS } from './data.js'
import { DecisionLogPanel } from './ui.jsx'
import PromiseTab from './tabs/Promise.jsx'
import QualityTab from './tabs/Quality.jsx'
import NetworkTab from './tabs/Network.jsx'
import PipelineTab from './tabs/Pipeline.jsx'
import CommandTab from './tabs/Command.jsx'
import AskTab from './tabs/Ask.jsx'
import InboundOpsTab from './tabs/InboundOps.jsx'

const ICON_MAP = {
  promise: ShieldCheck, quality: Sparkles, network: Activity,
  pipeline: Route, command: Radio, ask: MessageCircle, inbound: PackageCheck,
}

const STATUS_LABEL_MAP = {
  CLEAN: 'Clean match', SHORT_RECEIPT: 'Short receipt', PRICE_VARIANCE: 'Price variance',
  QUALITY_HOLD: 'Quality hold', NEW_VENDOR: 'New vendor',
}

const TABS = [
  { id: 'promise', label: 'Customer Promise' },
  { id: 'quality', label: 'Quality Watch' },
  { id: 'network', label: 'Network Pulse' },
  { id: 'pipeline', label: 'Pipeline' },
  { id: 'inbound', label: 'Inbound Operations' },
  { id: 'command', label: 'Command' },
  { id: 'ask', label: 'Ask Sentinel' },
]

const jitter = (v, amt, min, max) =>
  Math.min(max, Math.max(min, v + (Math.random() - 0.5) * amt))

export default function App() {
  const [tab, setTab] = useState('promise')
  const [m, setM] = useState(BASE)
  const [feed, setFeed] = useState(VELOCITY_FEED)
  const [clock, setClock] = useState(new Date())
  const [role, setRole] = useState('manager')
  const canApprove = role === 'manager' || role === 'leadership'
  const [pendingApprovals, setPendingApprovals] = useState([
    ...ESCALATIONS.filter(e => e.classification === 'novel'),
    ...GRN_RECORDS.filter(g => g.classification === 'novel').map(g => ({
      id: g.id, sev: 'SEV-2', title: `${g.sku} — ${STATUS_LABEL_MAP[g.matchStatus] || g.matchStatus}`,
      detail: `${g.vendor}, ${g.dock} dock. ${g.po} / ${g.invoice}. PO ${g.poQty} @ ₹${g.poRate} vs invoice ${g.invoiceQty} @ ₹${g.invoiceRate}. ${g.condition}.`,
      owners: 'Accounts Payable', state: 'OPEN', age: 'now',
      classification: 'novel', autoResolved: false,
      reasoning: g.reasoning, agentAction: g.agentAction,
    })),
  ])
  const [decisionLog, setDecisionLog] = useState(DECISION_LOG_SEED)
  const [logOpen, setLogOpen] = useState(false)

  // Tracks how many times each known-pattern rule has auto-resolved this session.
  // A repeating "known" pattern past the cap is no longer routine, it's a trend, and gets escalated.
  const [ruleFireCounts, setRuleFireCounts] = useState({})
  const AUTO_RESOLVE_CAP = 3

  const handleApprove = (item) => {
    if (!canApprove) return // defense in depth: state layer enforces the same rule as the UI
    setPendingApprovals(p => p.filter(x => x.id !== item.id))
    setDecisionLog(l => [{
      id: 'DL-' + Date.now(), ts: 'now', trigger: item.title, classification: 'novel',
      action: item.agentAction, actor: `human:${role === 'leadership' ? 'Leadership' : 'Manager'} (Saurabh Ralhan)`, outcome: 'Approved — action executed',
    }, ...l])
    setFeed(f => [{ kind: 'ESCALATE', text: `Approved: ${item.agentAction}`, at: 'now' }, ...f].slice(0, 9))
  }
  const handleReject = (item) => {
    if (!canApprove) return
    setPendingApprovals(p => p.filter(x => x.id !== item.id))
    setDecisionLog(l => [{
      id: 'DL-' + Date.now(), ts: 'now', trigger: item.title, classification: 'novel',
      action: item.agentAction, actor: `human:${role === 'leadership' ? 'Leadership' : 'Manager'} (Saurabh Ralhan)`, outcome: 'Rejected',
    }, ...l])
  }
  // Operators can't approve or reject, they can flag something for their manager's attention,
  // which is a different action from an approval decision.
  const handleOperatorEscalate = (item) => {
    setDecisionLog(l => [{
      id: 'DL-' + Date.now(), ts: 'now', trigger: item.title, classification: item.classification,
      action: 'Flagged to manager for review', actor: 'human:Operator (Saurabh Ralhan)', outcome: 'Escalated, awaiting manager',
    }, ...l])
    setFeed(f => [{ kind: 'ALERT', text: `Operator flagged for manager review: ${item.title}`, at: 'now' }, ...f].slice(0, 9))
  }

  // Live agent output → route by classification
  const handleClassified = (anomalyText, result) => {
    const title = anomalyText.length > 72 ? anomalyText.slice(0, 72) + '…' : anomalyText
    // Cap check: a known pattern that keeps firing stops being routine and gets escalated instead,
    // regardless of what the classifier said this one time. Short receipts on the same vendor three
    // times in a session is a supplier problem, not three independent tolerance cases.
    const ruleKey = result.reasoning?.slice(0, 40) || title.slice(0, 40)
    const priorFires = ruleFireCounts[ruleKey] || 0
    const capBreached = result.classification === 'known' && priorFires >= AUTO_RESOLVE_CAP

    if (result.classification === 'known' && !capBreached) {
      setRuleFireCounts(c => ({ ...c, [ruleKey]: priorFires + 1 }))
      setDecisionLog(l => [{
        id: 'DL-' + Date.now(), ts: 'now', trigger: title, classification: 'known',
        action: result.action, actor: 'agent', outcome: 'Executed',
      }, ...l])
      setFeed(f => [{ kind: 'AUTO', text: result.action, at: 'now' }, ...f].slice(0, 9))
    } else {
      const escalationReason = capBreached
        ? `This matches a known pattern, but it has now auto-resolved ${priorFires} times this session. Repeating past the policy cap of ${AUTO_RESOLVE_CAP} stops being routine tolerance and starts looking like a systemic issue, escalating for a human to look at the pattern, not just this instance.`
        : result.reasoning
      setPendingApprovals(p => [{
        id: 'ESC-' + Date.now(), sev: result.severity, title,
        detail: anomalyText, owners: 'Triage', state: 'OPEN', age: 'now',
        classification: 'novel', autoResolved: false,
        reasoning: escalationReason, agentAction: result.action,
      }, ...p])
      setFeed(f => [{ kind: 'ESCALATE', text: `Escalated for approval: ${title}`, at: 'now' }, ...f].slice(0, 9))
    }
  }

  // live simulation tick
  useEffect(() => {
    const t = setInterval(() => {
      setClock(new Date())
      setM(prev => ({
        ...prev,
        ordersToday: prev.ordersToday + Math.floor(Math.random() * 4) + 1,
        perfectOrder: jitter(prev.perfectOrder, 0.18, 93.8, 96.2),
        onTime: jitter(prev.onTime, 0.2, 96.8, 98.4),
        inFull: jitter(prev.inFull, 0.15, 97.2, 98.6),
        undamaged: jitter(prev.undamaged, 0.08, 98.7, 99.5),
        fresh: jitter(prev.fresh, 0.12, 97.8, 98.9),
        fillRate: jitter(prev.fillRate, 0.2, 94.8, 97.0),
        slaAdherence: jitter(prev.slaAdherence, 0.25, 94.4, 96.4),
        throughput: Math.round(jitter(prev.throughput, 24, 1700, 2000)),
        gmvAtRisk: Math.round(jitter(prev.gmvAtRisk, 3500, 52000, 130000)),
        grossGMV: prev.grossGMV + Math.floor(Math.random() * 2600) + 900,
        netGMV: prev.netGMV + Math.floor(Math.random() * 2400) + 850,
      }))
    }, 3500)
    return () => clearInterval(t)
  }, [])

  const exceptions = 5

  // Live snapshot the copilot reasons over
  const snapshot = useMemo(() => ({
    metrics: m,
    darkStores: DARKSTORES,
    escalations: ESCALATIONS.map(e => ({
      sev: e.sev, title: e.title, detail: e.detail, owners: e.owners,
      state: e.state, classification: e.classification, autoResolved: e.autoResolved,
    })),
    inboundReceipts: GRN_RECORDS.map(g => ({
      sku: g.sku, vendor: g.vendor, dock: g.dock, matchStatus: g.matchStatus,
      classification: g.classification, autoResolved: g.autoResolved,
      poQty: g.poQty, receivedQty: g.receivedQty, invoiceQty: g.invoiceQty,
      poRate: g.poRate, invoiceRate: g.invoiceRate,
    })),
    pendingApprovals: pendingApprovals.map(p => ({ sev: p.sev, title: p.title })),
    recentDecisions: decisionLog.slice(0, 8),
  }), [m, pendingApprovals, decisionLog])

  const Body = { promise: PromiseTab, quality: QualityTab, network: NetworkTab, pipeline: PipelineTab, inbound: InboundOpsTab, command: CommandTab, ask: AskTab }[tab]

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* header */}
      <header style={{ background: T.green, color: '#F4F1E8' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, height: 62, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
              <span style={{ fontFamily: T.serif, fontWeight: 700, fontSize: 21, letterSpacing: '0.01em' }}>
                Sentinel Ops
              </span>
              <span style={{ fontFamily: T.mono, fontSize: 10.5, letterSpacing: '0.18em', color: T.mintBright, fontWeight: 500 }}>
                UNIFIED CONTROL TOWER
              </span>
            </div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: T.mono, fontSize: 11 }}>
              <span style={{ width: 7, height: 7, borderRadius: 99, background: T.mintBright, animation: 'pulse 2s infinite' }} />
              LIVE
            </span>
            <div style={{ flex: 1 }} />
            <span style={{ fontFamily: T.mono, fontSize: 11.5, opacity: 0.85 }}>
              {clock.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })} IST
            </span>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: T.mono, fontSize: 11.5,
              background: 'rgba(244,241,232,0.12)', padding: '5px 11px', borderRadius: 8,
            }}>
              <AlertTriangle size={13} /> {exceptions} exceptions
            </span>
            <select
              value={role}
              onChange={e => setRole(e.target.value)}
              style={{
                fontFamily: T.mono, fontSize: 11.5, background: 'rgba(244,241,232,0.12)',
                color: '#F4F1E8', border: 'none', borderRadius: 8, padding: '7px 10px',
                fontWeight: 700, cursor: 'pointer',
              }}>
              <option value="operator" style={{ color: '#1E2B24' }}>Viewing as: Operator</option>
              <option value="manager" style={{ color: '#1E2B24' }}>Viewing as: Manager</option>
              <option value="leadership" style={{ color: '#1E2B24' }}>Viewing as: Leadership</option>
            </select>
            <button
              onClick={() => setLogOpen(true)}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                background: 'rgba(244,241,232,0.12)', color: '#F4F1E8',
                border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 12, fontWeight: 700,
              }}>
              <Bot size={14} /> Decision Log
            </button>
          </div>

          {/* tabs */}
          <nav style={{ display: 'flex', gap: 4, overflowX: 'auto' }}>
            {TABS.map(t0 => {
              const Icon = ICON_MAP[t0.id] || Activity
              const active = tab === t0.id
              return (
                <button key={t0.id} onClick={() => setTab(t0.id)} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  background: 'transparent', border: 'none',
                  borderBottom: active ? `2.5px solid ${T.brass}` : '2.5px solid transparent',
                  color: active ? '#FFFFFF' : 'rgba(244,241,232,0.66)',
                  padding: '11px 14px', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
                }}>
                  <Icon size={15} strokeWidth={2} /> {t0.label}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      {/* body */}
      <main style={{ maxWidth: 1240, margin: '0 auto', padding: '20px 24px 56px' }}>
        <Body
          m={m} feed={feed} pendingApprovals={pendingApprovals} onApprove={handleApprove} onReject={handleReject}
          onClassified={handleClassified} snapshot={snapshot}
          inboundApprovals={pendingApprovals} setTab={setTab}
          role={role} setRole={setRole} canApprove={canApprove} onOperatorEscalate={handleOperatorEscalate}
        />
        <footer style={{ marginTop: 28, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: T.inkSoft, fontFamily: T.mono, flexWrap: 'wrap', gap: 8 }}>
          <span>Sentinel Ops — Agentic Control Tower — working prototype · illustrative data</span>
          <span>Designed & built by Saurabh Ralhan · July 2026</span>
        </footer>
      </main>

      <DecisionLogPanel open={logOpen} onClose={() => setLogOpen(false)} log={decisionLog} />
    </div>
  )
}

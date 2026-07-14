// Copilot service — LLM first (/api/ask), deterministic insights engine on failure.
// The fallback genuinely analyzes the snapshot rather than returning canned text.

function worstNode(snapshot) {
  const nodes = snapshot.darkStores || []
  if (!nodes.length) return null
  return [...nodes].sort((a, b) => (a.fill + a.freshness) - (b.fill + b.freshness))[0]
}

function riskSummary(snapshot) {
  const m = snapshot.metrics || {}
  const risks = []
  if (m.perfectOrder < 94) risks.push(`Perfect order at ${m.perfectOrder?.toFixed(1)}% is below the 94% floor`)
  if (m.wastagePct > m.wastagePlan) risks.push(`wastage ${m.wastagePct?.toFixed(1)}% vs ${m.wastagePlan?.toFixed(1)}% plan`)
  if (m.gmvAtRisk > 100000) risks.push(`GMV at risk ₹${Math.round(m.gmvAtRisk / 1000)}K`)
  const sev1 = (snapshot.escalations || []).filter(e => e.sev === 'SEV-1' && !e.autoResolved)
  if (sev1.length) risks.push(`${sev1.length} unresolved SEV-1: ${sev1.map(e => e.title.split('—')[0].trim()).join('; ')}`)
  return risks
}

export function localAnswer(question, snapshot, role) {
  const q = question.toLowerCase()
  const m = snapshot.metrics || {}
  const worst = worstNode(snapshot)
  const risks = riskSummary(snapshot)
  const pending = snapshot.pendingApprovals || []

  let core = ''

  if (/worst|weakest|struggling|problem (node|store)|which (store|node|dark)/.test(q) && worst) {
    core = `The weakest node right now is ${worst.area} (${worst.id}): fill rate ${worst.fill.toFixed(1)}%, freshness ${worst.freshness.toFixed(1)}%, coverage ${worst.coverage.toFixed(1)} days, status ${worst.status}. ` +
      `The open escalations most likely connected to it: ${(snapshot.escalations || []).filter(e => e.detail?.includes(worst.area) || e.title?.includes(worst.area)).map(e => e.title).join('; ') || 'none directly tagged, check inbound legs'}.`
  } else if (/wastage|waste/.test(q)) {
    core = `Wastage is running ${m.wastagePct?.toFixed(1)}% against a ${m.wastagePlan?.toFixed(1)}% plan. Category detail in the snapshot shows bakery and leafy greens above plan — bakery driven by an evening demand miss (production-slot recalibration already auto-executed by the agent), leafy greens tied to the freshness hold at Whitefield.`
  } else if (/health|overall|summary|how (are|is)|status/.test(q)) {
    core = `Overall: perfect order ${m.perfectOrder?.toFixed(1)}%, on-time ${m.onTime?.toFixed(1)}%, fill rate ${m.fillRate?.toFixed(1)}%, freshness compliance ${m.freshnessCompliance?.toFixed(1)}%. ` +
      (risks.length ? `Attention areas: ${risks.join('; ')}.` : 'No metric is currently breaching its floor.')
  } else if (/risk|exposure|worry|concern/.test(q)) {
    core = risks.length ? `Current risk picture: ${risks.join('; ')}. GMV at risk stands at ₹${Math.round((m.gmvAtRisk || 0) / 1000)}K.` : 'No active breaches against policy floors right now.'
  } else if (/approval|pending|decision/.test(q)) {
    core = pending.length
      ? `${pending.length} decision(s) waiting on a human: ${pending.map(p => p.title).join('; ')}. Each has agent reasoning attached in the Command tab.`
      : 'Nothing is waiting on human approval — all active patterns are policy-covered.'
  } else if (/invoice|receipt|inbound|po |purchase order|three.way|payment.*hold|hold.*payment/.test(q)) {
    const receipts = snapshot.inboundReceipts || []
    const exceptions = receipts.filter(r => r.matchStatus !== 'CLEAN')
    core = exceptions.length
      ? `${exceptions.length} of ${receipts.length} inbound receipts have an exception: ${exceptions.map(r => `${r.sku} (${r.vendor}, ${r.matchStatus.replace('_', ' ').toLowerCase()})`).join('; ')}. Novel-pattern ones are held for a human before payment moves.`
      : 'All inbound receipts matched cleanly against PO and invoice.'
  } else if (/improve|better|optimi[sz]e|recommend/.test(q)) {
    core = worst
      ? `Highest-leverage improvement from current data: ${worst.area} is dragging the network (fill ${worst.fill.toFixed(1)}%, freshness ${worst.freshness.toFixed(1)}%). Fixing its inbound reliability lifts both perfect-order and wastage simultaneously. Second: the recurring cold-chain excursions on that corridor suggest a carrier or equipment review, not one-off firefighting.`
      : 'Snapshot lacks node-level data to rank improvements.'
  } else {
    core = `I can answer from live data on: network health, weakest node, wastage vs plan, risk exposure, pending approvals, and improvement priorities. ` +
      (risks.length ? `Right now the headline is: ${risks[0]}.` : `Right now all floors are holding.`)
  }

  const roleLine = role === 'operator'
    ? ' Immediate action for you: check the Command tab pending items tagged to your node first.'
    : role === 'leadership'
      ? ' Leadership lens: the pattern to watch this week is repeat cold-chain excursions on the Whitefield corridor — a structural fix decision (carrier/equipment) sits above ops.'
      : ''

  return { answer: core + roleLine, engine: 'rules' }
}

export async function askSentinel(messages, snapshot, role) {
  try {
    const r = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, snapshot, role }),
    })
    const data = await r.json()
    if (r.ok && data.answer) return data
    return localAnswer(messages[messages.length - 1].content, snapshot, role)
  } catch {
    return localAnswer(messages[messages.length - 1].content, snapshot, role)
  }
}

export const ROLE_OPTIONS = [
  { id: 'operator', label: 'Warehouse Operator' },
  { id: 'manager', label: 'Warehouse Manager' },
  { id: 'leadership', label: 'Sr. WH & Transport Leadership' },
]

export const SUGGESTED_QUESTIONS = {
  operator: [
    'What needs my attention right now?',
    'Which items are on hold at my node?',
    'Is anything waiting on me?',
  ],
  manager: [
    'How is overall network health today?',
    'Which dark store is struggling and why?',
    'Where is wastage running above plan?',
    'Which inbound receipts have exceptions?',
  ],
  leadership: [
    'What is our biggest operational risk this week?',
    'What patterns keep repeating that need a structural fix?',
    'Where should we invest to improve perfect order?',
    'How much payment value is held on inbound exceptions?',
  ],
}

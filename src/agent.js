// Agent service — calls the LLM brain (/api/classify); if unavailable,
// degrades to a deterministic rules engine so the product never goes dark.

// ---------- Deterministic rules engine (fallback) ----------
// Mirrors the same policy the LLM is prompted with, expressed as code.
const RULES = [
  {
    id: 'freshness-breach',
    match: /freshness|shelf life|past.*threshold|leafy|expiry/i,
    classification: 'known', severity: 'SEV-2',
    action: 'Auto-pull affected SKUs from customer app; markdown-vs-wastage decision routed to Category.',
    why: 'Matches freshness-threshold policy: auto-pull is pre-approved and reversible.',
  },
  {
    id: 'rider-hygiene',
    match: /rider|hygiene|grooming|verification gap/i,
    classification: 'known', severity: 'SEV-2',
    action: 'Pause dispatch for the unverified rider only; release the rest of the batch; notify Fleet.',
    why: 'Single-rider verification gap has a fixed policy response with no discretion required.',
  },
  {
    id: 'wastage-demand-miss',
    match: /wastage|demand miss|above plan|production slot/i,
    classification: 'known', severity: 'SEV-3',
    action: 'Trim next production slot by the observed miss percentage; flag Planning for review.',
    why: 'Recurring low-risk pattern with a standard recalibration playbook.',
  },
  {
    id: 'reorder-coverage',
    match: /coverage|stockout|reorder|below.*day/i,
    classification: 'known', severity: 'SEV-3',
    action: 'Fire reorder on affected hero SKUs within standing PO limits.',
    why: 'Coverage floor breach on hero SKUs is covered by standing purchase-order policy.',
  },
  {
    id: 'short-receipt-tolerance',
    match: /short.receipt|receiv\w+ (below|less than|short)/i,
    classification: 'known', severity: 'SEV-3',
    action: 'Auto-adjust invoice to received quantity within the standing shrinkage tolerance; log against vendor scorecard.',
    why: 'Short receipt within the standing perishable-shrinkage tolerance band is a pre-approved auto-adjustment, capped at 3 auto-resolutions per vendor per session before it escalates as a pattern.',
  },
]

const NOVEL_TRIGGERS = [
  { match: /spec|vendor terms|contract|policy change|packaging change/i, why: 'Action would be a one-way door (spec/terms change) — outside agent authority.' },
  { match: /first (time|occurrence)|never seen|new pattern/i, why: 'First occurrence of this failure mode — no policy precedent exists.' },
  { match: /(\d{2,}) ?min|hours/i, why: 'Duration appears to exceed the policy band for auto-handling.' },
  { match: /safety|contamination|recall|injur/i, why: 'Customer safety directly implicated — always a human decision.' },
  { match: /lakh|crore|₹\s?[5-9]\d,?\d{3,}/i, why: 'Estimated financial impact above the ₹50,000 agent authority ceiling.' },
]

export function rulesClassify(anomaly) {
  // Novel triggers take precedence — err on the side of escalation
  for (const t of NOVEL_TRIGGERS) {
    if (t.match.test(anomaly)) {
      return {
        classification: 'novel', severity: 'SEV-1',
        reasoning: `${t.why} Rules engine escalates when any novel trigger fires, regardless of pattern match.`,
        action: 'Recommend: hold affected scope, assemble owning functions, human decision required.',
        confidence: null, engine: 'rules',
      }
    }
  }
  for (const r of RULES) {
    if (r.match.test(anomaly)) {
      return {
        classification: 'known', severity: r.severity,
        reasoning: `${r.why} Matched rule "${r.id}" in the deterministic policy engine.`,
        action: r.action,
        confidence: null, engine: 'rules',
      }
    }
  }
  // Unmatched → by definition novel
  return {
    classification: 'novel', severity: 'SEV-2',
    reasoning: 'No policy rule matched this anomaly. Anything the policy engine cannot place is treated as novel by design — the agent never guesses on unrecognized patterns.',
    action: 'Recommend: triage with owning function and codify a policy line if this recurs.',
    confidence: null, engine: 'rules',
  }
}

// ---------- Main entry: LLM first, rules on failure ----------
export async function classifyAnomaly(anomaly) {
  try {
    const r = await fetch('/api/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ anomaly }),
    })
    const data = await r.json()
    if (r.ok && data.classification) return data
    // 503 / validation failure / non-JSON → fall back
    return rulesClassify(anomaly)
  } catch {
    return rulesClassify(anomaly)
  }
}

// Preset scenarios for one-click demo (mix designed to exercise both paths)
export const PRESET_ANOMALIES = [
  { label: 'Freshness breach — spinach, HSR', text: 'DS-BLR-04 HSR Layout: 14 SKUs of spinach and kale crossed 70% shelf life threshold at 16:40. No orders placed against them yet.' },
  { label: 'Cold-chain excursion — 14 min', text: 'Reefer KA-07 on the Jayanagar leg logged 9.1°C for 14 minutes against a 4°C ceiling. 180 dairy SKUs on board including A2 milk. First excursion on this route this quarter.' },
  { label: 'Rider verification gap', text: 'Batch M-2 Marathahalli: 1 of 7 riders missed morning grooming verification. Remaining 6 verified clean.' },
  { label: 'Invoice price variance vs PO', text: 'GRN-8850: invoice INV-5540 from vendor Coastal Cold Chain Logistics bills 7.5% above the PO rate for 200 units of frozen prawns. No prior rate change on file for this vendor.' },
  { label: 'Vendor demands spec change', text: 'Packaging vendor proposes switching chilled-pack liner material citywide to cut cost 12%. Would change customer-facing pack feel. Contract amendment needed.' },
]

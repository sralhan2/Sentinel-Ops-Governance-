// ---------- Sentinel Ops design tokens ----------
export const T = {
  green: '#0F3527',      // club green (primary dark)
  pine: '#1B4A38',       // surface dark
  pineSoft: '#2A5C48',
  ivory: '#F4F1E8',      // page background
  paper: '#FDFCF8',      // card background
  line: '#E4DFCE',       // hairline
  ink: '#1E2B24',        // primary text
  inkSoft: '#5C6B61',    // secondary text
  mint: '#3FA776',       // positive
  mintBright: '#7ED9A7',
  brass: '#B8963E',      // premium accent
  brassSoft: '#F0E7D0',
  amber: '#C77E1B',      // warning
  amberSoft: '#FBF1DF',
  claret: '#A63B32',     // critical
  claretSoft: '#F9E9E6',
  mono: "'IBM Plex Mono', monospace",
  serif: "'Fraunces', serif",
}

export const fmtINR = (n) => {
  if (n >= 1e7) return '₹' + (n / 1e7).toFixed(2) + 'Cr'
  if (n >= 1e5) return '₹' + (n / 1e5).toFixed(2) + 'L'
  if (n >= 1e3) return '₹' + (n / 1e3).toFixed(1) + 'K'
  return '₹' + Math.round(n)
}
export const pct = (n, d = 1) => n.toFixed(d) + '%'

// ---------- Inbound Operations — PO / GRN / Invoice three-way match ----------
export const GRN_RECORDS = [
  { id: 'GRN-8841', po: 'PO-22190', invoice: 'INV-5501', vendor: 'Akshayakalpa Dairy', dock: 'Whitefield', sku: 'A2 Milk 1L (case of 12)',
    poQty: 480, poRate: 68.0, receivedQty: 480, invoiceQty: 480, invoiceRate: 68.0, condition: 'Good', matchStatus: 'CLEAN',
    classification: 'known', autoResolved: true,
    reasoning: 'PO quantity, received quantity, and invoiced quantity all agree, and the rate matches the PO exactly. Textbook three-way match.',
    agentAction: 'Auto-approved for payment. No exception raised.' },
  { id: 'GRN-8842', po: 'PO-22204', invoice: 'INV-5512', vendor: 'GreenLeaf Farms', dock: 'HSR Layout', sku: 'Spinach 200g (case of 40)',
    poQty: 300, poRate: 22.5, receivedQty: 274, invoiceQty: 300, invoiceRate: 22.5, condition: 'Good', matchStatus: 'SHORT_RECEIPT',
    classification: 'known', autoResolved: true,
    reasoning: 'Received quantity is 8.7% below PO and invoice quantity, within the standing 10% perishable-shrinkage tolerance for this vendor category. Policy allows auto-adjustment within tolerance, capped at 3 auto-resolutions per vendor before it escalates as a pattern rather than a one-off.',
    agentAction: 'Auto-adjusted invoice to received quantity (274 units). Payment cleared for adjusted amount; short-receipt logged against vendor scorecard.' },
  { id: 'GRN-8843', po: 'PO-22167', invoice: 'INV-5498', vendor: 'Coastal Cold Chain Logistics', dock: 'Marathahalli', sku: 'Frozen Prawns 500g (case of 20)',
    poQty: 150, poRate: 340.0, receivedQty: 150, invoiceQty: 150, invoiceRate: 361.0, condition: 'Good', matchStatus: 'PRICE_VARIANCE',
    classification: 'novel', autoResolved: false,
    reasoning: 'Invoice rate is 6.2% above the PO rate, first occurrence with this vendor this quarter, and above the 3% auto-tolerance for price variance. No prior precedent to auto-approve or auto-reject, so this needs a person to confirm whether it is a rate revision, a billing error, or a contract change nobody logged.',
    agentAction: 'Recommends: hold payment on the variance amount, request rate justification from vendor, release the undisputed PO-rate portion.' },
  { id: 'GRN-8844', po: 'PO-22211', invoice: 'INV-5519', vendor: 'Sundrop Bakery Inputs', dock: 'Koramangala', sku: 'Wheat Flour 25kg',
    poQty: 40, poRate: 1180.0, receivedQty: 40, invoiceQty: 40, invoiceRate: 1180.0, condition: 'Damaged (6 units, torn packaging)', matchStatus: 'QUALITY_HOLD',
    classification: 'known', autoResolved: true,
    reasoning: 'Damaged-on-receipt with a clear photo-documented count is a recurring pattern with a fixed policy: hold payment on the damaged portion, clear the rest, no discretion needed.',
    agentAction: 'Auto-executed: payment split, 34 undamaged units cleared for payment, 6 damaged units held and debit note auto-generated to vendor.' },
  { id: 'GRN-8845', po: 'PO-22226', invoice: 'INV-5527', vendor: 'Nandan Foods Pvt Ltd', dock: 'Jayanagar', sku: 'Mixed Snacks Bundle (new SKU)',
    poQty: 200, poRate: 145.0, receivedQty: 200, invoiceQty: 200, invoiceRate: 145.0, condition: 'Good', matchStatus: 'NEW_VENDOR',
    classification: 'novel', autoResolved: false,
    reasoning: 'First transaction with this vendor and this SKU. Quantities and rate all match cleanly, but a first-time vendor relationship carries onboarding and banking-verification risk that policy does not allow the agent to clear on its own, regardless of how clean the match looks.',
    agentAction: 'Recommends: approve for payment, but flag account for standard new-vendor verification (banking details, GST match) before funds release.' },
]
export const DARKSTORES = [
  { id: 'DS-BLR-01', area: 'Koramangala',  fill: 96.2, freshness: 98.4, coverage: 2.8, active: 312, nps: 74, status: 'OPERATIONAL' },
  { id: 'DS-BLR-02', area: 'Whitefield',   fill: 88.4, freshness: 93.1, coverage: 1.4, active: 187, nps: 61, status: 'DEGRADED' },
  { id: 'DS-BLR-03', area: 'Indiranagar',  fill: 97.1, freshness: 98.9, coverage: 4.1, active: 521, nps: 78, status: 'OPERATIONAL' },
  { id: 'DS-BLR-04', area: 'HSR Layout',   fill: 91.8, freshness: 95.6, coverage: 1.9, active: 203, nps: 68, status: 'WATCH' },
  { id: 'DS-BLR-05', area: 'Jayanagar',    fill: 94.7, freshness: 97.2, coverage: 3.4, active: 445, nps: 72, status: 'OPERATIONAL' },
  { id: 'DS-BLR-06', area: 'Marathahalli', fill: 93.2, freshness: 96.0, coverage: 2.1, active: 278, nps: 70, status: 'OPERATIONAL' },
]

export const FIRST_MILE = [
  { route: 'Farm Collective — Doddaballapur', carrier: 'Cold Chain Express', skus: 340, type: 'Fresh produce', eta: 'On SLA', temp: '3.8°C', qc: 'PASSED', status: 'ON TIME' },
  { route: 'Akshayakalpa Dairy — Tiptur', carrier: 'Reefer Fleet KA-05', skus: 120, type: 'Dairy', eta: '+38m', temp: '5.1°C', qc: 'HOLD — temp drift', status: 'WATCH' },
  { route: 'Artisan Bakery Hub — Domlur', carrier: 'Own Fleet AM-2', skus: 85, type: 'Bakery fresh', eta: 'On SLA', temp: 'Ambient', qc: 'PASSED', status: 'ON TIME' },
  { route: 'Organic Staples WH — Peenya', carrier: 'BlueDart Freight', skus: 1240, type: 'Pantry', eta: 'On SLA', temp: 'Ambient', qc: 'PASSED', status: 'ON TIME' },
  { route: 'Premium Meats — Hosur Road', carrier: 'Cold Chain Express', skus: 96, type: 'Meats & seafood', eta: '+95m', temp: '1.2°C', qc: 'SAMPLING', status: 'DELAYED' },
]

export const MIDDLE_MILE = [
  { route: 'FC-BLR Hub → Indiranagar', carrier: 'Own Fleet KA-01', skus: 780, coldChain: 'Stable 4.0°C', eta: 'On SLA', status: 'ON TIME' },
  { route: 'FC-BLR Hub → Whitefield', carrier: 'Own Fleet KA-03', skus: 290, coldChain: 'Excursion 8.6°C · 11 min', eta: '+62m', status: 'CRITICAL' },
  { route: 'FC-BLR Hub → Jayanagar', carrier: 'Own Fleet KA-02', skus: 610, coldChain: 'Stable 3.7°C', eta: 'On SLA', status: 'ON TIME' },
  { route: 'FC-BLR Hub → Marathahalli', carrier: 'Partner Reefer P-11', skus: 220, coldChain: 'Stable 4.4°C', eta: '+28m', status: 'WATCH' },
  { route: 'FC-BLR Hub → Koramangala', carrier: 'Own Fleet KA-04', skus: 380, coldChain: 'Stable 3.9°C', eta: 'On SLA', status: 'ON TIME' },
]

export const LAST_MILE = [
  { route: 'Koramangala → Sector 12', rider: 'Batch K-7 · 6 riders', hygiene: '6/6 verified', doorstep: 'Clean', eta: 'On promise', status: 'ON TIME' },
  { route: 'Whitefield → ITPL Main Rd', rider: 'Batch W-3 · 4 riders', hygiene: '3/4 verified', doorstep: '1 damage flag', eta: '+18m', status: 'CRITICAL' },
  { route: 'Indiranagar → CMH Cluster', rider: 'Batch I-9 · 11 riders', hygiene: '11/11 verified', doorstep: 'Clean', eta: 'On promise', status: 'ON TIME' },
  { route: 'Jayanagar → 4th Block', rider: 'Batch J-5 · 9 riders', hygiene: '9/9 verified', doorstep: 'Clean', eta: 'On promise', status: 'ON TIME' },
  { route: 'Marathahalli → Bridge Zone', rider: 'Batch M-2 · 7 riders', hygiene: '7/7 verified', doorstep: 'Clean', eta: '+9m', status: 'WATCH' },
]

export const ESCALATIONS = [
  { id: 'ESC-101', sev: 'SEV-1', title: 'Cold-chain excursion — dairy inbound, Whitefield leg', detail: 'Reefer KA-03 logged 8.6°C for 11 minutes. 290 SKUs affected including A2 milk (top-10 customer item). Batch held pending quality sampling at dark store receiving.', owners: 'Quality + Logistics', state: 'BREACHED', age: '14m',
    classification: 'novel', autoResolved: false,
    reasoning: 'Excursion duration (11m) and magnitude (+4.6°C over threshold) exceed the auto-hold policy band seen in the last 90 days — closest precedent (6-min excursion, Koramangala) resolved differently. Routed for human judgment rather than auto-applied.',
    agentAction: 'Recommends: hold full batch, notify Akshayakalpa quality cell, pre-stage replacement stock from Koramangala buffer.' },
  { id: 'ESC-102', sev: 'SEV-1', title: 'Freshness hold — leafy greens past 70% shelf life', detail: 'DS-BLR-02 Whitefield: 23 SKUs of leafy greens crossed freshness threshold. Auto-pulled from customer app. Markdown-vs-wastage decision needed within 2 hours.', owners: 'Quality + Category', state: 'OPEN', age: '32m',
    classification: 'known', autoResolved: true,
    reasoning: 'Matches the freshness-threshold-breach pattern (47th occurrence this quarter) with a pre-approved response: auto-pull from app is within policy and executes without waiting on a human. Markdown-vs-wastage call sits above the policy threshold and stays with Category.',
    agentAction: 'Auto-executed: pulled 23 SKUs from customer app before any order placed. Markdown decision escalated to Category.' },
  { id: 'ESC-103', sev: 'SEV-2', title: 'Rider hygiene verification gap — Batch W-3', detail: '1 of 4 riders missed morning grooming verification at Whitefield. Batch flagged; customer-facing dispatch paused for the unverified rider.', owners: 'Fleet + People Ops', state: 'ACK\u2019D', age: '48m',
    classification: 'known', autoResolved: true,
    reasoning: 'Standard verification-gap pattern with a fixed policy response — pause dispatch for the unverified rider only, let the batch proceed. No discretion required.',
    agentAction: 'Auto-executed: paused dispatch for 1 rider, released remaining 3. Fleet notified for re-verification.' },
  { id: 'ESC-104', sev: 'SEV-2', title: 'Customer complaint spike — packaging, HSR Layout', detail: 'Quality complaints at 4.1 per 1,000 orders (threshold 2.5). Pattern: condensation damage on chilled packs. Packaging spec review triggered.', owners: 'Quality + Packaging', state: 'OPEN', age: '1h 12m',
    classification: 'novel', autoResolved: false,
    reasoning: 'First occurrence of this specific failure mode (condensation damage) at this location. No prior policy covers a packaging-spec change — a spec revision is a one-way door with cost and vendor implications, so it stays with a human.',
    agentAction: 'Recommends: pilot reinforced condensation liner at HSR for 5 days before a citywide spec change.' },
  { id: 'ESC-105', sev: 'SEV-3', title: 'Wastage tracking above plan — bakery, citywide', detail: 'Bakery wastage at 3.4% vs 2.5% plan, driven by evening demand miss. Production-slot recalibration recommended for Domlur bakery hub.', owners: 'Category + Planning', state: 'OPEN', age: '2h 05m',
    classification: 'known', autoResolved: true,
    reasoning: 'Demand-miss-driven wastage above plan is a recurring, low-risk pattern with a standard playbook: recalibrate the next production slot down by the observed miss %.',
    agentAction: 'Auto-executed: evening production slot at Domlur trimmed by 8% for tomorrow, flagged to Planning for review.' },
]

// ---------- Agent decision log — audit trail across all tabs ----------
export const DECISION_LOG_SEED = [
  { id: 'DL-001', ts: '09:14', trigger: 'Freshness threshold breach — leafy greens, Whitefield', classification: 'known', action: 'Auto-pulled 23 SKUs from customer app', actor: 'agent', outcome: 'Executed' },
  { id: 'DL-002', ts: '09:22', trigger: 'Rider hygiene verification gap — Batch W-3', classification: 'known', action: 'Paused dispatch for 1 unverified rider', actor: 'agent', outcome: 'Executed' },
  { id: 'DL-003', ts: '10:05', trigger: 'Bakery wastage above plan — Domlur', classification: 'known', action: 'Trimmed evening production slot by 8%', actor: 'agent', outcome: 'Executed' },
  { id: 'DL-004', ts: '08:41', trigger: 'Cold-chain excursion — Marathahalli leg (resolved)', classification: 'novel', action: 'Held batch, routed to quality sampling', actor: 'human:Saurabh Ralhan', outcome: 'Approved' },
  { id: 'DL-005', ts: 'Yesterday 17:52', trigger: 'Packaging damage pattern — Koramangala (first seen)', classification: 'novel', action: 'Spec review recommendation', actor: 'human:Saurabh Ralhan', outcome: 'Rejected — insufficient sample size' },
]

export const VELOCITY_FEED = [
  { kind: 'ESCALATE', text: 'Dairy batch held at Whitefield — bridge call opened with Akshayakalpa quality cell', at: '2m ago' },
  { kind: 'AUTO', text: 'Freshness engine pulled 23 leafy-green SKUs from customer app before a single order was placed', at: '9m ago' },
  { kind: 'AUTO', text: 'Rider surge: +2 verified riders dispatched to Whitefield zone; promise time protected', at: '17m ago' },
  { kind: 'ALERT', text: 'Packaging damage pattern detected at HSR — spec review ticket raised with photos attached', at: '41m ago' },
  { kind: 'AUTO', text: 'Reorder fired on 6 hero SKUs at Koramangala — PO #FC-2847 raised before stockout', at: '1h ago' },
]

export const PROMISE_TREND = [
  { d: '1 Jul', perfect: 93.1, otp: 96.8, fresh: 97.9 },
  { d: '2 Jul', perfect: 93.8, otp: 97.1, fresh: 98.2 },
  { d: '3 Jul', perfect: 94.4, otp: 97.6, fresh: 98.0 },
  { d: '4 Jul', perfect: 92.9, otp: 96.2, fresh: 97.4 },
  { d: '5 Jul', perfect: 94.1, otp: 97.3, fresh: 98.3 },
  { d: '6 Jul', perfect: 94.9, otp: 97.8, fresh: 98.6 },
  { d: '7 Jul', perfect: 94.6, otp: 97.5, fresh: 98.4 },
]

export const WASTAGE_BY_CAT = [
  { cat: 'Leafy greens', plan: 4.0, actual: 4.6 },
  { cat: 'Dairy', plan: 1.5, actual: 1.3 },
  { cat: 'Bakery', plan: 2.5, actual: 3.4 },
  { cat: 'Meats & seafood', plan: 2.0, actual: 1.8 },
  { cat: 'Fruits', plan: 3.5, actual: 3.2 },
  { cat: 'Pantry', plan: 0.4, actual: 0.3 },
]

// initial headline metrics
export const BASE = {
  ordersToday: 4380,
  perfectOrder: 94.6,     // hero: on-time, in-full, undamaged, fresh
  onTime: 97.5,
  inFull: 97.9,
  undamaged: 99.1,
  fresh: 98.4,
  fillRate: 96.1,
  slaAdherence: 95.2,
  inventoryHealth: 91.4,
  throughput: 1847,
  freshnessCompliance: 97.6,
  wastagePct: 2.1,
  wastagePlan: 2.5,
  packagingCompliance: 98.8,
  riderHygiene: 99.2,
  qualityRefunds: 41300,
  complaintsPer1k: 1.8,
  npsOverall: 71,
  grossGMV: 3854000,
  netGMV: 3660000,
  gmvAtRisk: 86000,
}

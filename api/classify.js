// Vercel serverless function — the agent brain.
// Keeps the Anthropic API key server-side (env var ANTHROPIC_API_KEY).
// Returns strict JSON: { classification, severity, reasoning, action, confidence }

const SYSTEM_PROMPT = `You are the classification brain of Sentinel Ops, an agentic supply chain control tower for a premium quick-commerce grocery network in Bengaluru (6 dark stores, cold-chain inbound, own rider fleet).

Your job: given an incoming operational anomaly, decide whether it is a KNOWN pattern (covered by pre-approved policy, safe to auto-execute) or a NOVEL pattern (requires human judgment).

Policy for KNOWN (auto-execute allowed):
- Freshness threshold breaches -> auto-pull SKUs from customer app
- Single-rider hygiene verification gaps -> pause dispatch for that rider only
- Wastage above plan driven by demand miss -> trim next production slot by observed miss %
- Cold-chain excursions under 8 minutes AND under +3 deg C over threshold -> hold affected pallet only
- Stock coverage below 1.5 days on hero SKUs -> fire reorder within standing PO limits

Classify as NOVEL (escalate to human) when ANY of these hold:
- The action would be a one-way door (spec changes, vendor terms, customer-facing policy)
- Magnitude or duration exceeds the policy band above
- First occurrence of a failure mode at a location
- Estimated financial impact above Rs 50,000
- Customer trust or safety is directly implicated

Respond with ONLY a JSON object, no markdown, no preamble:
{
  "classification": "known" | "novel",
  "severity": "SEV-1" | "SEV-2" | "SEV-3",
  "reasoning": "2-3 sentences: which policy line applied or why none did, and the decisive factor",
  "action": "one sentence: the auto-executed action (known) or the recommendation for human approval (novel)",
  "confidence": 0.0-1.0
}`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'POST only' })
  }

  const { anomaly } = req.body || {}
  if (!anomaly || typeof anomaly !== 'string' || anomaly.length > 2000) {
    return res.status(400).json({ error: 'Provide anomaly text (max 2000 chars)' })
  }

  const key = process.env.ANTHROPIC_API_KEY
  if (!key) {
    // Signal the client to use its local rules engine fallback
    return res.status(503).json({ fallback: true, error: 'No model configured' })
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5',
        max_tokens: 400,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: `Incoming anomaly:\n${anomaly}` }],
      }),
    })

    if (!r.ok) {
      const detail = await r.text()
      return res.status(502).json({ fallback: true, error: `Model call failed: ${r.status}`, detail: detail.slice(0, 300) })
    }

    const data = await r.json()
    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n')
    const clean = text.replace(/```json|```/g, '').trim()

    let parsed
    try {
      parsed = JSON.parse(clean)
    } catch {
      return res.status(502).json({ fallback: true, error: 'Model returned non-JSON output' })
    }

    // Validate shape before trusting it
    const okClass = ['known', 'novel'].includes(parsed.classification)
    const okSev = ['SEV-1', 'SEV-2', 'SEV-3'].includes(parsed.severity)
    if (!okClass || !okSev || !parsed.reasoning || !parsed.action) {
      return res.status(502).json({ fallback: true, error: 'Model output failed validation' })
    }

    return res.status(200).json({
      classification: parsed.classification,
      severity: parsed.severity,
      reasoning: String(parsed.reasoning).slice(0, 600),
      action: String(parsed.action).slice(0, 400),
      confidence: typeof parsed.confidence === 'number' ? Math.max(0, Math.min(1, parsed.confidence)) : null,
      engine: 'llm',
    })
  } catch (err) {
    return res.status(502).json({ fallback: true, error: 'Model call errored' })
  }
}

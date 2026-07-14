// Vercel serverless function — conversational ops copilot.
// Receives the current operational snapshot + chat history + user role,
// answers grounded ONLY in that data.

const ROLE_FRAMING = {
  operator: `The user is a WAREHOUSE OPERATOR. Answer at task level: which items need action now, in what order, and exactly what to do. Short, direct, no strategy talk. Max 120 words.`,
  manager: `The user is a WAREHOUSE MANAGER. Answer at shift/day level: what needs attention, root causes, which team owns it, and what to check before end of day. Practical and specific. Max 180 words.`,
  leadership: `The user is SENIOR WAREHOUSE & TRANSPORTATION LEADERSHIP. Answer at trend and risk level: what patterns matter this week, financial exposure, systemic causes, and the one or two decisions only leadership can make. No task minutiae. Max 200 words.`,
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })

  const { messages, snapshot, role } = req.body || {}
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
    return res.status(400).json({ error: 'Provide 1-30 messages' })
  }
  const framing = ROLE_FRAMING[role] || ROLE_FRAMING.manager

  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return res.status(503).json({ fallback: true, error: 'No model configured' })

  const system = `You are Sentinel, the operations copilot inside an agentic supply chain control tower for a premium quick-commerce grocery network in Bengaluru (6 dark stores, cold-chain inbound, own rider fleet).

${framing}

You answer questions about operational health grounded ONLY in the live snapshot below. Rules:
- Cite specific numbers, node names, and escalation titles from the snapshot — never invent data
- If the snapshot doesn't contain what's asked, say so plainly and suggest what data would answer it
- When relevant, connect symptoms to likely root causes visible in the data (e.g., a degraded node + a cold-chain excalation on its inbound leg)
- End with one concrete improvement action when the question invites it, not generic advice
- Plain text only, no markdown headers or bullets. Short paragraphs.

LIVE OPERATIONAL SNAPSHOT (JSON):
${JSON.stringify(snapshot).slice(0, 12000)}`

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
        max_tokens: 600,
        system,
        messages: messages.slice(-12).map(m => ({
          role: m.role === 'user' ? 'user' : 'assistant',
          content: String(m.content).slice(0, 2000),
        })),
      }),
    })

    if (!r.ok) return res.status(502).json({ fallback: true, error: `Model call failed: ${r.status}` })

    const data = await r.json()
    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim()
    if (!text) return res.status(502).json({ fallback: true, error: 'Empty model response' })

    return res.status(200).json({ answer: text, engine: 'llm' })
  } catch {
    return res.status(502).json({ fallback: true, error: 'Model call errored' })
  }
}

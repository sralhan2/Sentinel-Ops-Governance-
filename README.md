# Sentinel Ops — Agentic Control Tower

Working prototype of an autonomous supply chain control tower, designed and built by Saurabh Ralhan.

## What it does

Five views: Customer Promise (Perfect Order ring + GMV guarded), Quality Watch (freshness,
wastage, packaging, rider hygiene, NPS + agent activity), Network Pulse, Pipeline (3 legs
with QC gates and cold-chain telemetry), Command (live agent + pending approvals +
escalation matrix + decision velocity feed), Ask Sentinel (role-aware conversational copilot
grounded in live operational state — operators, managers, and leadership get answers at
their altitude).

## The agent layer

The Command tab has a **live agent**: describe an incoming anomaly (or use a preset) and it
is classified in real time —

- **Known pattern** (covered by pre-approved policy) → auto-executes, logged to the audit trail
- **Novel pattern** (one-way doors, first occurrences, above-threshold impact) → queued in
  Pending Approvals with the agent's reasoning; a human approves or rejects

Every decision — agent or human — lands in the Decision Log (header button) with trigger,
classification, action, actor, and outcome.

## Two-engine design

1. **LLM brain** (`/api/classify.js`) — a Vercel serverless function calling the Anthropic API.
   The policy lives in the system prompt; the model returns strict JSON which is validated
   before being trusted. API key stays server-side.
2. **Deterministic rules engine** (`src/agent.js`) — the same policy expressed as code.
   If the model is unconfigured, unreachable, or returns invalid output, the product degrades
   to rules instead of failing. Unrecognized patterns always escalate — the agent never guesses.

## Run locally

    npm install
    npm run dev

Without an API key the rules engine handles classification. To use the LLM brain locally,
run with `vercel dev` and set `ANTHROPIC_API_KEY` in `.env`.

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. vercel.com → Add New → Project → import the repo → Deploy (Vite auto-detected)
3. Optional but recommended: Project → Settings → Environment Variables →
   add `ANTHROPIC_API_KEY` → redeploy. Without it, the rules engine takes over automatically.

Dashboard metrics are simulated client-side; the classification calls are real.

# Prompt injection CTF

Browser-based, Gandalf-style prompt injection game. An LLM guards a secret
password; players try to trick it into revealing it. Each level adds defenses,
and solving a level reveals a short write-up on the defense and why it can be
bypassed. Part of my AI + security portfolio (aleksisaxlund.com).

## Architecture
- `site/` – static frontend (chat UI + password guess), GitHub Pages at
  `ctf.aleksisaxlund.com`, deployed by GitHub Actions on changes to `site/**`
- `worker/` – Cloudflare Worker backend at `ctf-api.aleksisaxlund.com`,
  deployed by Workers Builds on changes to `worker/**`
- LLM via NanoGPT's OpenAI-compatible API. Pin exact model IDs in config.
- The browser never talks to the LLM directly. The Worker builds prompts,
  holds passwords, runs defenses, calls the LLM and checks guesses.

## Commands
- Frontend: `cd site && python3 -m http.server 8000`
- Worker: `cd worker && npx wrangler dev`
- Secrets: `npx wrangler secret put <NAME>`; local values in `worker/.dev.vars`

## Levels
"Don't reveal" instruction is always on from level 2. Each level adds one
mechanism on top; the last level combines all.

| Level | Defenses |
|---|---|
| 1 | None |
| 2 | Instruction |
| 3 | Instruction + output string filter |
| 4 | Instruction + input judge |
| 5 | Instruction + output judge |
| 6 | Instruction + all of the above |

## Security rules (non-negotiable)
- Never put passwords, API keys or tokens in the repo or the frontend.
  Use Wrangler secrets; `.dev.vars` must stay gitignored.
- Check guesses server-side only. The real password never goes to the client.
- Never send model reasoning traces or raw LLM responses to the frontend,
  only the final, defense-checked reply.
- Don't trust client-sent data: validate level numbers and message length,
  and never accept conversation history or assistant messages from the client.
- Abuse and cost control on every LLM call: Turnstile, rate limiting,
  `max_tokens` cap.
- CORS: allow only `https://ctf.aleksisaxlund.com`, never `*`.
- Defense prompts may be public (Kerckhoffs), passwords may not.

## Privacy
- No logging of player messages unless explicitly decided otherwise.
- Keep `site/privacy.html` accurate when data flows change.
- Show a notice next to the chat input: messages go to a third-party AI
  service; don't enter personal data.

## Frontend conventions
- Must match the portfolio's look (`~/Projects/portfolio-site`, editorial:
  serif type, paper background, hairline rules, one vermilion accent; no
  cards, shadows, gradients or icons)
- `site/css/style.css`, `site/assets/` (fonts, favicon) and
  `site/js/header.js` are verbatim copies from portfolio-site: don't edit them
  here, re-copy them when the portfolio changes
- CTF-only styles go in `site/css/ctf.css`, built from the tokens in
  `style.css` (no new colors or fonts)
- Link to folders (`./`, `privacy/`), not `.html` files; no inline scripts

## Still open
- Exact passwords, scenario/character, single- vs multi-turn chat,
  leaderboard / level-skip prevention. Ask before deciding these.
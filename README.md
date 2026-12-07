# K-Shield AI Guardrail & APAC PII API (v1.0.0)

Zero-retention, sub-5ms Korean/APAC PII checksum redaction, reversible LLM tokenization, bilingual KR/EN prompt injection firewall, and MCP tool poisoning auditor.

- **Live Interactive Playground (Zero-Retention Browser Edge):** https://ontechnologyco.github.io/kshield-ai-guardrail/
- **OpenAPI 3.1.0 Spec:** https://ontechnologyco.github.io/kshield-ai-guardrail/openapi.json
- **x402 Discovery Manifest:** https://ontechnologyco.github.io/kshield-ai-guardrail/.well-known/x402.json
- **LLMs.txt:** https://ontechnologyco.github.io/kshield-ai-guardrail/llms.txt
- **Release Package (v1.0.0 ZIP):** https://github.com/OnTechnologyCo/kshield-ai-guardrail/releases/tag/v1.0.0

Built for **$0 infrastructure cost** on Cloudflare Workers Free Tier (100,000 req/day) with dual monetization:
1. **RapidAPI Hub** (`Basic $0` / `Pro $19.99` / `Ultra $99.99` / `Mega $299`)
2. **x402 Protocol** (`$0.002 USDC/call` on Base Mainnet `eip155:8453`, 0% protocol fee)

## Project Structure
- `src/engine.js` — Zero-dependency deterministic engine (13 PII types incl. KR RRN/Foreigner/BRN/CRN, JP My Number, SG NRIC, Luhn; KR/EN Prompt Firewall; Batch Scan; MCP Auditor)
- `src/worker.js` — Cloudflare Workers ESM entrypoint (10 endpoints, RapidAPI + x402 dual auth, `.well-known/x402.json`, `/llms.txt`)
- `src/openapi.js` & `openapi/kshield-openapi-3.1.json` — Complete OpenAPI 3.1.0 spec for 1-click RapidAPI Studio import
- `src/playground-html.js` & `public/playground.html` — 0% `innerHTML` interactive browser playground
- `test/test_all.js` — 6-suite unit + 10-endpoint Worker integration test
- `wrangler.toml` — Cloudflare Workers deployment configuration
- `RAPIDAPI_LISTING.md` — RapidAPI Hub listing copy, pricing tiers & SDK snippets
- `PRIVACY_POLICY.md` — Zero-Retention privacy & compliance statement

## Local Verification
```bash
npm run export:openapi
npm test
node scripts/local_server.mjs
# Open http://127.0.0.1:18996/
```

## 5-Minute $0 Production Deployment
1. **Deploy Worker (Free Tier):**
   ```bash
   npx wrangler login
   npx wrangler deploy
   ```
2. **Set Production Secrets:**
   ```bash
   npx wrangler secret put RAPIDAPI_PROXY_SECRET
   npx wrangler secret put X402_PAY_TO
   ```
   Update `ENFORCE_AUTH = "true"` in `wrangler.toml` and run `npx wrangler deploy`.
3. **Publish on RapidAPI Studio ($0):**
   - Create New API → Import `openapi/kshield-openapi-3.1.json`
   - Paste your `workers.dev` URL + set Firewall `X-RapidAPI-Proxy-Secret`
   - Configure plans from `RAPIDAPI_LISTING.md` and toggle Public.

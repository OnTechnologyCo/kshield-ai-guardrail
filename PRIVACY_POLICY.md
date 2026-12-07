# Privacy Policy & Zero-Retention Architecture — K-Shield AI Guardrail & APAC PII API

**Effective Date:** 2026-12-07  
**Provider:** OnTechnologyCo (`https://ontechdev.com`)

## 1. Zero-Retention Guarantee
K-Shield AI Guardrail & APAC PII API is engineered as a **stateless, zero-retention edge service** running on Cloudflare Workers:
- **No Payload Storage:** Request payloads (`text`, `items`, `tools`, `tokenMap`) are processed strictly in volatile memory during the <5ms request lifecycle and immediately discarded upon returning the HTTP response.
- **No Database / No Logging of User Content:** We do not store, log, cache, or forward user prompts, PII strings, or token maps to any database, KV store, analytics service, or third-party LLM provider.
- **No AI Model Training:** Submitted text is never used to train or fine-tune any AI or machine learning models.

## 2. Deterministic Local Execution
All checksum validations (Korean RRN/BRN/CRN, Japan My Number, Singapore NRIC/FIN, Luhn), prompt injection rules, and MCP tool poisoning audits execute deterministically inside the edge worker without external API calls.

## 3. Authentication & Billing Metadata
- **RapidAPI Hub:** Subscription authentication, billing, and rate-limiting are handled by RapidAPI (`X-RapidAPI-Proxy-Secret` verification only).
- **x402 Protocol:** When paying per call via x402, only the cryptographic payment signature header (`PAYMENT-SIGNATURE`) is verified against the configured x402 facilitator. User request text is never sent to the facilitator.

## 4. Regulatory Alignment
Designed to assist engineering teams with compliance under:
- **Korea PIPA (개인정보보호법)** & **2026 AI Basic Act (인공지능 기본법)**
- **Japan APPI (個人情報保護法)**
- **Singapore PDPA**
- **EU GDPR / PCI-DSS**

## 5. Contact
For security disclosures or enterprise DPA inquiries, contact via `https://ontechdev.com`.

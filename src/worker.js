/**
 * K-Shield AI Guardrail & APAC PII API — Cloudflare Workers Production Entrypoint (v1.0.0)
 *
 * Dual Monetization Architecture ($0 infrastructure on Cloudflare Workers Free Tier):
 *   1. RapidAPI Hub Subscription: verified via `X-RapidAPI-Proxy-Secret`
 *   2. x402 Protocol (LF Projects): `HTTP 402 Payment Required` with `PAYMENT-REQUIRED`
 *      header & facilitator verification for autonomous AI agents ($0.002 USDC on Base)
 */

import {
  SUPPORTED_PII_TYPES,
  redactPII,
  restorePII,
  scanPrompt,
  batchScan,
  auditMcpTools,
} from "./engine.js";
import { buildOpenApiSpec } from "./openapi.js";
import { PLAYGROUND_HTML } from "./playground-html.js";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, X-RapidAPI-Key, X-RapidAPI-Host, X-RapidAPI-Proxy-Secret, X-PAYMENT, PAYMENT-SIGNATURE",
  "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, X-KShield-Mode, X-KShield-Version",
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "X-KShield-Version": "1.0.0",
};

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...SECURITY_HEADERS,
      ...extraHeaders,
    },
  });
}

function textResponse(body, contentType = "text/plain; charset=utf-8", status = 200) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": contentType,
      ...CORS_HEADERS,
      ...SECURITY_HEADERS,
    },
  });
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function toBase64(str) {
  if (typeof btoa === "function") return btoa(str);
  return Buffer.from(str, "utf8").toString("base64");
}

function buildX402Requirement(pathname, env = {}) {
  const payTo = env.X402_PAY_TO || "0x0000000000000000000000000000000000000000";
  const priceAtomic = env.X402_PRICE_USDC_ATOMIC || "2000"; // $0.002 USDC (6 decimals)
  const network = env.X402_NETWORK || "eip155:8453";
  const asset = env.X402_ASSET_USDC || "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";

  return {
    x402Version: 2,
    accepts: [
      {
        scheme: "exact",
        network,
        asset,
        maxAmountRequired: priceAtomic,
        resource: pathname,
        description: "K-Shield AI Guardrail & APAC PII API ($0.002 USDC/call)",
        mimeType: "application/json",
        payTo,
        maxTimeoutSeconds: 60,
      },
    ],
  };
}

function buildX402Challenge(pathname, env = {}) {
  const requirement = buildX402Requirement(pathname, env);
  const encodedHeader = toBase64(JSON.stringify(requirement));

  return jsonResponse(
    {
      error: "Payment Required",
      message:
        "Authenticate via RapidAPI Hub (X-RapidAPI-Key) or pay $0.002 USDC per call via x402 protocol (PAYMENT-SIGNATURE header).",
      x402: requirement,
    },
    402,
    {
      "PAYMENT-REQUIRED": encodedHeader,
      "X-KShield-Mode": "x402-challenge",
    }
  );
}

/**
 * Verify x402 payment payload via configured facilitator (or deterministic test verifier)
 */
async function verifyX402Payment(paymentHeader, pathname, env = {}) {
  if (!paymentHeader || paymentHeader.length < 24) {
    return { valid: false, reason: "Missing or malformed x402 payment header" };
  }

  // Deterministic unit-test / staging verifier hook
  if (env.X402_ALLOW_TEST_TOKEN === "true" && paymentHeader.startsWith("x402_test_valid_")) {
    return { valid: true, mode: "x402-test-verified" };
  }

  const facilitatorUrl = env.X402_FACILITATOR_URL || "https://x402.org/facilitator";
  const requirement = buildX402Requirement(pathname, env);

  try {
    const verifyRes = await fetch(`${facilitatorUrl.replace(/\/$/, "")}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        x402Version: 2,
        paymentHeader,
        paymentRequirements: requirement.accepts[0],
      }),
    });
    if (!verifyRes.ok) {
      return { valid: false, reason: `Facilitator returned HTTP ${verifyRes.status}` };
    }
    const verdict = await verifyRes.json();
    if (verdict && verdict.isValid === true) {
      return { valid: true, mode: "x402-verified" };
    }
    return { valid: false, reason: verdict?.invalidReason || "Payment rejected by facilitator" };
  } catch (err) {
    return { valid: false, reason: `Facilitator unreachable: ${err.message}` };
  }
}

async function authorizeRequest(request, pathname, env = {}) {
  const rapidSecret = env.RAPIDAPI_PROXY_SECRET || "";
  const enforceAuth = env.ENFORCE_AUTH === "true" || rapidSecret.length > 0;

  if (!enforceAuth) {
    return { ok: true, mode: "dev-open" };
  }

  const incomingSecret = request.headers.get("X-RapidAPI-Proxy-Secret") || "";
  if (rapidSecret && timingSafeEqual(incomingSecret, rapidSecret)) {
    return { ok: true, mode: "rapidapi" };
  }

  const x402Payment =
    request.headers.get("PAYMENT-SIGNATURE") || request.headers.get("X-PAYMENT") || "";
  if (x402Payment) {
    const check = await verifyX402Payment(x402Payment, pathname, env);
    if (check.valid) {
      return { ok: true, mode: check.mode };
    }
    return {
      ok: false,
      response: jsonResponse(
        { error: "Invalid x402 Payment", reason: check.reason },
        402,
        { "X-KShield-Mode": "x402-rejected" }
      ),
    };
  }

  return { ok: false, response: buildX402Challenge(pathname, env) };
}

function buildLlmsTxt(origin) {
  return [
    "# K-Shield AI Guardrail & APAC PII API (v1.0.0)",
    "",
    "> Zero-retention, sub-5ms Korean/APAC PII redaction (with real mathematical checksums), bilingual KR/EN prompt injection firewall, and MCP tool poisoning auditor.",
    "",
    "## Endpoints",
    `- GET ${origin}/v1/health — Service metadata & supported PII types`,
    `- GET ${origin}/openapi.json — OpenAPI 3.1.0 specification`,
    `- GET ${origin}/.well-known/x402.json — Machine-readable x402 payment discovery`,
    `- POST ${origin}/v1/pii/redact — Detect & reversibly tokenize KR/JP/SG/Global PII`,
    `- POST ${origin}/v1/pii/restore — Restore tokenized PII after LLM output`,
    `- POST ${origin}/v1/guard/scan — Bilingual KR/EN prompt injection & jailbreak firewall`,
    `- POST ${origin}/v1/guard/batch — Batch scan up to 50 prompts`,
    `- POST ${origin}/v1/mcp/audit — Audit MCP tool definitions for tool poisoning`,
    "",
    "## Monetization",
    "- RapidAPI Hub: Basic (Free) / Pro ($19.99/mo) / Ultra ($99.99/mo) / Mega ($299/mo)",
    "- x402 Protocol: $0.002 USDC per call on Base (eip155:8453), 0% protocol fee",
  ].join("\n");
}

export async function handleFetch(request, env = {}) {
  const url = new URL(request.url);
  const { pathname, origin } = url;

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method === "GET" && (pathname === "/" || pathname === "/playground")) {
    return textResponse(PLAYGROUND_HTML, "text/html; charset=utf-8");
  }

  if (request.method === "GET" && pathname === "/v1/health") {
    return jsonResponse({
      service: "K-Shield AI Guardrail & APAC PII API",
      version: env.SERVICE_VERSION || "1.0.0",
      status: "ok",
      zeroRetention: true,
      supportedPiiTypes: SUPPORTED_PII_TYPES,
      monetization: {
        rapidApi: true,
        x402: {
          enabled: true,
          network: env.X402_NETWORK || "eip155:8453",
          priceUsd: 0.002,
          facilitator: env.X402_FACILITATOR_URL || "https://x402.org/facilitator",
        },
      },
      endpoints: [
        "GET /",
        "GET /v1/health",
        "GET /openapi.json",
        "GET /.well-known/x402.json",
        "GET /llms.txt",
        "POST /v1/pii/redact",
        "POST /v1/pii/restore",
        "POST /v1/guard/scan",
        "POST /v1/guard/batch",
        "POST /v1/mcp/audit",
      ],
    });
  }

  if (request.method === "GET" && pathname === "/openapi.json") {
    return jsonResponse(buildOpenApiSpec(origin));
  }

  if (request.method === "GET" && pathname === "/.well-known/x402.json") {
    return jsonResponse({
      service: "K-Shield AI Guardrail & APAC PII API",
      version: "1.0.0",
      x402Version: 2,
      endpoints: [
        buildX402Requirement("/v1/pii/redact", env),
        buildX402Requirement("/v1/pii/restore", env),
        buildX402Requirement("/v1/guard/scan", env),
        buildX402Requirement("/v1/guard/batch", env),
        buildX402Requirement("/v1/mcp/audit", env),
      ],
    });
  }

  if (request.method === "GET" && pathname === "/llms.txt") {
    return textResponse(buildLlmsTxt(origin));
  }

  const auth = await authorizeRequest(request, pathname, env);
  if (!auth.ok) return auth.response;

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method Not Allowed" }, 405);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  try {
    if (pathname === "/v1/pii/redact") {
      const result = redactPII(body.text, body.options || { mode: body.mode, types: body.types });
      return jsonResponse(result, 200, { "X-KShield-Mode": auth.mode });
    }
    if (pathname === "/v1/pii/restore") {
      const result = restorePII(body.text, body.tokenMap);
      return jsonResponse(result, 200, { "X-KShield-Mode": auth.mode });
    }
    if (pathname === "/v1/guard/scan") {
      const result = scanPrompt(body.text, body.options || {});
      return jsonResponse(result, 200, { "X-KShield-Mode": auth.mode });
    }
    if (pathname === "/v1/guard/batch") {
      const result = batchScan(body.items, body.options || {});
      return jsonResponse(result, 200, { "X-KShield-Mode": auth.mode });
    }
    if (pathname === "/v1/mcp/audit") {
      const result = auditMcpTools(body);
      return jsonResponse(result, 200, { "X-KShield-Mode": auth.mode });
    }
    return jsonResponse({ error: "Not Found" }, 404);
  } catch (err) {
    return jsonResponse({ error: err.message || "Bad Request" }, 400);
  }
}

export default {
  fetch: handleFetch,
};

# K-Shield AI Guardrail & APAC PII API — 라이브 시장 실검증 리포트

- **검증 일시:** 2026-12-07 08:30 KST (자율 수익화 11회차 / 홀수 신규 개척)
- **신규 도메인:** `rapidapi-x402-paid-apis` (RapidAPI 구독형 + x402 HTTP 402 에이전트 초소액 과금 이중 수익화)
- **검증 도구:** `search_web` + AgentCLIHub 내장 브라우저(`rapidapi.com`, `x402.org`) 직접 실조회

---

## 1. RapidAPI Hub & x402 라이브 실검증 결과 (10개 키워드 비교)

| 플랫폼 / 검색 키워드 | 등록 API 수 | 경쟁 강도 | 대표 상위 API 및 실측 지표 | 시장 시사점 |
| --- | ---: | :---: | --- | --- |
| RapidAPI `korean pii` | **0개** | **완전 공백** | 없음 (`There are no results`) | 한국 PIPA(개인정보보호법)·주민번호·사업자번호 체크섬 기반 PII 마스킹 API 전무 |
| RapidAPI `korean business` | **0개** | **완전 공백** | 없음 | 한국 기업·사업자 검증/컴플라이언스 API 전무 |
| RapidAPI `llms.txt` | **0개** | **완전 공백** | 없음 | AI 크롤러 표준 관련 API 전무 |
| RapidAPI `mcp security` | **7개** | **극저** | `MCP Protocol Security Fuzzer`, `MCP Config Security Lint` | MCP 툴 포이즈닝·프롬프트 인젝션 감사 초기 시장 |
| RapidAPI `ai guardrail` | **21개** | **낮음** | `PromptArmor 2027` (**인기도 8.8, 84ms, 100%**), `DPDP Shield (India)` | **인도 DPDP 전용 가드레일 존재** → 한국 PIPA·AI기본법·APAC 전용 수요 명확 |
| RapidAPI `eu ai act` | **22개** | **낮음** | `AI-Safe (EU AI Act & GDPR)`, `EU AI Act Risk Tier Classifier` | 규제 대응 AI 컴플라이언스 API 고단가 B2B 수요 검증 |
| RapidAPI `pii redaction` | **45개** | 중간 | `Sanitizer AI`, `PromptShield PII Redaction and Restore` | 서구권 SSN/이메일 중심 — 한국어·CJK·한국 체크섬 미지원 |
| RapidAPI `prompt injection` | **50개** | 중간 | `LLM Prompt Injection Firewall` (**8.7**), `PromptArmor 2027` (**8.8**) | AI 에이전트 보안 파이어월 실수요 최상위 검증 |
| RapidAPI `mcp server` | **68개** | 중간 | `GitHub MCP Server`, `Glama MCP Servers Scraper` | 에이전트/MCP 생태계 급성장 중 |
| RapidAPI `markdown to pdf` | **113개** | 포화 | `PDF4me` (9.3) | 레드오션 (진입 비추천) |
| **x402.org (LF Projects)** | 오픈 표준 | 초기 블루오션 | `paymentMiddleware` 1줄 연동, **프로토콜 수수료 0%** | AI 에이전트가 계정/카드 없이 HTTP 402 헤더로 USDC 자동 결제 |

---

## 2. 경쟁사 실측 가격표 검증 (`PromptArmor 2027` on RapidAPI)

내장 브라우저로 `https://rapidapi.com/IsraelDurant/api/promptarmor-2027-ai-guardrail-pii-sanitizer-api/pricing` 직접 조회 결과:

| 요금제 | 월 요금 (USD) | 월 호출 한도 | 초과 과금 |
| --- | ---: | ---: | --- |
| **Basic** | **$0.00 / 월** | 100 req/mo (Hard Limit) | 없음 |
| **Pro** | **$29.99 / 월** | 80,000 req/mo | +$0.002 / req |
| **Ultra (Recommended)** | **$199.99 / 월** | 1,000,000 req/mo | +$0.001 / req |

> **핵심 결론:** 결정론적 sub-10ms AI 가드레일·PII 마스킹 API는 외부 LLM 호출 비용이 **$0**이면서 Cloudflare Workers 무료 티어(일 10만 건)로 운영 가능하고, RapidAPI에서 **월 $29.99~$199.99** 고단가 구독이 실제로 팔리는 검증된 B2B 수익 모델이다.

---

## 3. K-Shield AI Guardrail API 차별화 및 이중 수익화 설계 (초기 비용 0원)

### 핵심 차별화 포인트
1. **한국 PIPA·2026 AI 기본법 + 글로벌 PII 수학적 체크섬 검증:** 단순 정규식 오탐을 제거하기 위해 **주민등록번호(mod-11)·외국인등록번호(mod-11+2)·사업자등록번호(가중치 mod-10)·법인등록번호(13자리)·신용카드(Luhn)** 체크섬을 모두 내장.
2. **Zero-Retention 가역적 익명화(`/v1/pii/redact` + `/v1/pii/restore`):** LLM 호출 전 `<KR_RRN_1>` 토큰으로 치환하고 서버에 일절 저장하지 않으며, LLM 응답 수신 후 원본 복원 지원.
3. **한·영 이중언어 Prompt Injection & Jailbreak 방화벽(`/v1/guard/scan`):** 영어 공격뿐 아니라 한국어 탈옥·시스템 프롬프트 유출·역할극 우회 패턴까지 sub-5ms 탐지.
4. **MCP Tool Poisoning 보안 감사(`/v1/mcp/audit`):** AI 에이전트(Claude Code, Cursor 등)에 연결하는 MCP 서버 툴 정의에서 숨겨진 `<IMPORTANT>` 지시문, 제로폭 문자, 셸 인젝션, 자격 증명 탈취 패턴 탐지.

### 이중 수익화 구조 (초기 투자 0원)
- **채널 1 — RapidAPI Hub (등록비 $0, 정산 수수료 ~20%):**
  - Basic: `$0/월` (100 req/월, 테스트 전용)
  - Pro: **`$19.99/월`** (50,000 req/월, +$0.002 초과)
  - Ultra: **`$99.99/월`** (500,000 req/월, +$0.001 초과)
  - Mega: **`$299.00/월`** (2,000,000 req/월)
  - 보수적 목표: Pro 10곳 + Ultra 2곳 = **월 $400 (~₩56만)**, 중기 목표 Pro 30곳 + Ultra 5곳 = **월 $1,100 (~₩154만)**.
- **채널 2 — x402 HTTP 402 프로토콜 (등록비 $0, 프로토콜 수수료 0%):**
  - RapidAPI 헤더 없이 직접 호출하는 자율 AI 에이전트에게 `HTTP 402 Payment Required` + `PAYMENT-REQUIRED` 헤더(`$0.002/call`, USDC on Base `eip155:8453`) 반환.
- **인프라 비용:** Cloudflare Workers 무료 티어(일 100,000 req) = **₩0/월**.

---

## 4. 다음 단계 (짝수 실행 회차 로드맵)
1. Cloudflare Workers 프로덕션 배포 패키지 완성(`wrangler.toml`, `openapi.json`, x402 facilitator 검증 옵션, 대시보드/플레이그라운드 HTML).
2. RapidAPI Provider 등록 문안·엔드포인트별 cURL/Python/JS 스니펫·MCP 연동 가이드 작성.
3. Cloudflare Workers 무료 배포 후 RapidAPI Hub 0원 게시 및 x402 Bazaar 등록.

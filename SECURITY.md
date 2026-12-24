# Security Policy & Authentication Architecture

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.4.x   | :white_check_mark: |
| < 1.4.0 | :x: |

## Authentication & Access Control Model (`com.86hc/hongkong-company`)

The **Hong Kong Company MCP Server** (`https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc`, shortcut `https://www.86hc.com/mcp`, and OAuth 2.1 endpoint `https://www.86hc.com/mcp/oauth`) implements a three-tier access and rate-limiting architecture across **12 MCP tools**, **3 prompts**, and **2 resources**:

### 1. Public Read-Only Trial Quota (Unauthenticated / Guest IP Mode)
To let developers and MCP clients evaluate Hong Kong statutory lookups out of the box without pre-provisioning secrets, `tools/list` and read-only tools are protected by strict Redis sliding-window per-IP quotas (with isolated per-user sessions on supported cloud MCP clients):
- **`search_companies`** (`readOnlyHint: true`, `destructiveHint: false`): **15 searches/day per IP** (8-digit Business Registration Numbers are masked in unauthenticated search results to minimize bulk harvesting).
- **`batch_get_company_details`** (`readOnlyHint: true`, `destructiveHint: false`): **3 company detail lookups/day per IP**.
- **`get_company_filings`** (`readOnlyHint: true`, `destructiveHint: false`): Shares the daily search quota; consumes 0 detail credits and returns only authentic Companies Registry (ICRIS) document indexes with verified barcodes.
- **100% Free Compliance Pre-Screening Tools**: `check_company_name_availability`, `inspect_annual_return_compliance`, and `assess_bank_account_eligibility` require no API key.

### 2. Authenticated API Key Mode (`X-API-Key: hkq_live_...`)
Authenticated users pass a personal API key via the `X-API-Key` HTTP header (or the `HK_COMPANY_API_KEY` environment variable in STDIO mode):
- **Free Registered Tier**: **20 company detail lookups/day** and **50 searches/day** (issued at [https://www.86hc.com/user](https://www.86hc.com/user)).
- **Paid / Ordered Tier**: **300 searches/day** plus permanent query credits.

### 3. OAuth 2.1 One-Click MCP Mode (`https://www.86hc.com/mcp/oauth`)
Compatible MCP clients (such as Claude, ChatGPT, Cursor, VS Code, and Codex) can authenticate directly without manually copying API keys:
- Implements **RFC 9728** (Protected Resource Metadata), **RFC 8414** (Authorization Server Metadata), **RFC 7591** (Dynamic Client Registration), and **PKCE `S256`**.
- Supports Email Code, Google, and WeChat QR sign-in and unlocks the **Free Registered Tier** (**20 company detail lookups/day** and **50 searches/day**).

### 4. Human-Confirmed Transactional & Account-Bound Tools
- **`create_filing_order`**, **`create_annual_return_order`**, and **`manage_account_credits`** (top-up) never execute silent charges. They require explicit buyer confirmation and return hosted **Stripe Checkout / Alipay / AlipayHK** payment URLs (and an encrypted `stage2_kyc_url` where director/UBO documents are required under Cap. 615).
- **`submit_bank_account_application`** requires explicit applicant confirmation of contact details before submission and uses a two-stage privacy-safe flow under Cap. 486.
- **`check_filing_order_status`**, **`check_bank_application_status`**, and account-scoped operations enforce server-side ownership verification.

### 5. Data Integrity & Transport Security
- All communication with `https://www.86hc.com` MCP endpoints is encrypted over **TLS 1.3 / HTTPS**.
- All database queries use parameterized prepared statements with atomic compare-and-swap (CAS) credit accounting.
- Only authentic Companies Registry (ICRIS) filing records with verified barcodes are returned.

## Reporting a Vulnerability

If you discover a security vulnerability, please **do not** open a public issue or post credentials/tokens. Report it privately to the **HC BUSINESS LIMITED** (`CR No. 2442486` · `BRN/UBI 66820292` · Licensed TCSP `TC006431` · HKGCC Full Member `HKH0982`) security and compliance desk via:

- **Email**: `compliance@86hc.com` (please include `[SECURITY]` in the subject line)
- **Web Form**: [https://www.86hc.com/en/data-correction](https://www.86hc.com/en/data-correction)

We acknowledge all verified security reports within **24 hours**.

# Changelog

All notable changes to `hongkong-company-mcp` (`com.86hc/hongkong-company`) are documented in this file.

## [1.4.0] - 2026-11-29

### Added
- **`check_company_name_availability`** (100% free, zero-key): Real-time Cap. 622 s.100/102/109/111 Hong Kong company name collision search across 3.94M+ entities, Cap. 622A/B restricted-word & bank KYC/SWIFT wire audit, available alternatives, live 2026 NNC1 + BRC fees (`HK$ 3,895` government fees + 3 service tiers), and pre-filled encrypted onboarding URLs.
- **`inspect_annual_return_compliance`** (100% free, zero-key): Anniversary date & 42-day `Form NAR1` statutory deadline audit, Companies Registry 5-tier late penalties, IRD BRC renewal fees, real synced ICRIS `NAR1` archive status, and 4 transparent service tiers (`HK$ 300 / 1,000 / 2,000 / 10,000`).
- **`create_annual_return_order`** (user confirmation required): Authoritative server-side `Form NAR1` + `BRC` renewal order creation with region-aware payment links and `stage2_kyc_url` for encrypted director/UBO KYC upload.
- **Built-in MCP Prompts (`prompts/list`, `prompts/get`)**: `hk-kyb-due-diligence`, `hk-company-incorporation-check`, and `hk-annual-return-compliance-audit`.
- **Built-in MCP Resources (`resources/list`, `resources/read`)**: `86hc://tariffs` (JSON 2026/27 schedule) and `86hc://kyb-guide` (US/UK/EU statutory mapping).
- Top-level `title` and `structuredContent` fields on `tools/list` and `tools/call`.
- GitHub Actions CI smoke-test workflow (`.github/workflows/ci.yml`).

### Changed
- Unified `server.py` into a lightweight zero-dependency Python 3.8+ stdio-to-Streamable-HTTP JSON-RPC 2.0 bridge matching `index.js`, eliminating schema drift with the production gateway.
- Updated `index.js` HTTP timeout (`30s`) and non-2xx JSON-RPC error reporting; bumped `package.json` `engines.node` to `>=18.0.0`.
- Aligned dual-brand attribution and metadata across `README.md`, `package.json`, `pyproject.toml`, `server.json`, and `Dockerfile`.

## [1.3.2] - 2026-11-20

### Added
- Added corporate bank account opening pre-screening and status tools (`assess_bank_account_eligibility`, `submit_bank_account_application`, `check_bank_application_status`) for HSBC Hong Kong and OCBC Bank Hong Kong.
- Added 8-digit BRN / UBI support, Business Registration filings (`BRC`, `EBRE`), 360° credit reports (`CREDIT_REPORT`, `CREDIT_DEEP`), and region-aware Alipay / AlipayHK / Stripe Checkout routing.

## [1.2.4] - 2026-10-28

### Added
- Initial public release on Official MCP Registry, NPM, PyPI, and Docker Hub with 6 core tools (`search_companies`, `batch_get_company_details`, `get_company_filings`, `create_filing_order`, `check_filing_order_status`, `manage_account_credits`).

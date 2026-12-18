# `langchain-86hc` — Hong Kong Corporate Search & KYB Toolkit for LangChain

Integrate **86HC ([86hc.com](https://www.86hc.com/en/due-diligence))** into LangChain agents to search **3.94M+ Hong Kong corporations (Cap. 622)**, verify **8-digit Business Registration Numbers (BRN / UBI — IRS Form W-8BEN-E Foreign TIN under Cap. 310)**, inspect official **Companies Registry (ICRIS)** filing dossiers (`NAR1`, `NNC1`, `ND2A`), audit incorporation name availability, and pre-screen **HSBC HK / OCBC HK** corporate bank account eligibility.

Operated by **HC BUSINESS LIMITED** (CR No. `2442486` · BRN `66820292` · Licensed TCSP `TC006431` · HKGCC Full Member `HKH0982`).

---

## Option A: Native LangChain MCP (`langchain.mcp` / `langchain-mcp-adapters`) — Recommended

No extra wrapper package is required if you already use LangChain's built-in MCP client against our Streamable HTTP server:

```python
import asyncio
from langchain_mcp_adapters.client import MultiServerMCPClient

async def main() -> None:
    client = MultiServerMCPClient(
        {
            "hongkong-company": {
                "transport": "streamable_http",
                "url": "https://www.86hc.com/mcp",
                # Optional: higher daily quota with a free key from https://www.86hc.com/en/user
                # "headers": {"X-API-Key": "hkq_live_your_key"},
            }
        }
    )
    tools = await client.get_tools()
    print([t.name for t in tools])

asyncio.run(main())
```

For OAuth 2.1 + PKCE `S256` + Dynamic Client Registration (RFC 7591), connect to `https://www.86hc.com/mcp/oauth`.

---

## Option B: `langchain-86hc` Python Toolkit

### Installation

```bash
pip install langchain-86hc
```

### Quick Start: Verify an IRS Form W-8BEN-E 8-Digit BRN (Zero-Key Free Trial)

```python
from langchain_86hc import HKCompanyToolkit

toolkit = HKCompanyToolkit.from_api_key()  # Omit for zero-key free tier; or pass "hkq_live_..."
tools = {tool.name: tool for tool in toolkit.get_tools()}

# 1. Search by company name, 8-digit BRN/UBI, or 7-digit CR number
print(tools["hk_company_search"].invoke({"query": "HC BUSINESS LIMITED", "lang": "en"}))

# 2. Retrieve statutory profile including 8-digit BRN (IRS W-8BEN-E Part I, Line 9b Foreign TIN)
print(tools["hk_company_details"].invoke({"companies": ["66820292"], "lang": "en"}))

# 3. Inspect authentic ICRIS filings (Form NAR1 / NNC1 / ND2A)
print(tools["hk_company_filings"].invoke({"identifier": "2442486", "form_code": "NAR1", "lang": "en"}))
```

### Included Read-Only Tools

| Tool Name | MCP Backend | Purpose |
| :--- | :--- | :--- |
| `hk_company_search` | `search_companies` | Search 3.94M+ Hong Kong entities by name, 8-digit BRN/UBI, or 7-digit CR No. |
| `hk_company_details` | `batch_get_company_details` | Retrieve statutory profile, 8-digit BRN, registered office & former names (1–10 entities) |
| `hk_company_filings` | `get_company_filings` | Inspect verified ICRIS filing indexes with barcodes & form codes |
| `hk_company_name_check` | `check_company_name_availability` | Free Cap. 622 name check, restricted word audit & 2026 NNC1 fee quote |
| `hk_annual_return_inspect` | `inspect_annual_return_compliance` | Free Form `NAR1` 42-day deadline & Companies Registry late penalty audit |
| `hk_bank_account_eligibility` | `assess_bank_account_eligibility` | Free HSBC HK & OCBC HK corporate account pre-screening |

**English** | [繁體中文](#繁體中文速覽) | [简体中文](#简体中文速览)

# `langchain-86hc` — Hong Kong Corporate Search & KYB Toolkit for LangChain

Integrate **86HC ([86hc.com](https://www.86hc.com/en/due-diligence))** into LangChain agents to search **3.94M+ Hong Kong corporations (Cap. 622)**, verify **8-digit Business Registration Numbers (BRN / UBI — IRS Form W-8BEN-E Foreign TIN under Cap. 310)**, inspect official **Companies Registry (ICRIS)** filing dossiers (`NAR1`, `NNC1`, `ND2A`), audit incorporation name availability, and pre-screen **HSBC HK / OCBC HK** corporate bank account eligibility.

Operated by **HC BUSINESS LIMITED** (恒誠商務有限公司 · CR No. `2442486` · BRN `66820292` · Licensed TCSP `TC006431` · HKGCC Full Member `HKH0982`).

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

# 1. Search by company name, 8-digit BRN/UBI, or 7-digit CR number (lang: "auto" | "en" | "tc" | "sc")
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

Language parameter (`lang`): `hk_company_search`, `hk_company_details`, `hk_company_filings`, and `hk_bank_account_eligibility` accept `"auto" | "en" | "tc" | "sc"` (default `"auto"`); `hk_company_name_check` and `hk_annual_return_inspect` accept `"en" | "sc" | "tc"` (default `"en"`).

---

## 繁體中文速覽

- **定位**：為 LangChain 智能體提供 6 項只讀香港法定查冊與合規工具，涵蓋 394 萬+ 香港公司檢索、8 位商業登記號碼（BRN／UBI，`W-8BEN-E` Foreign TIN）核驗、公司註冊處（ICRIS）真實條形碼法定存檔索引（`NAR1`、`NNC1`、`ND2A`）、《公司條例》（第 622 章）擬用名稱查重、周年申報表到期核查，以及香港滙豐銀行（HSBC）與華僑銀行（香港）（OCBC）商業開戶資格預審。
- **三語參數**：全部工具支援傳入 `lang="tc"`（香港正宗繁體）、`"sc"`（簡體中文）或 `"en"`（英文）；其中檢索、詳情、存檔與開戶預審 4 項工具另支援 `"auto"`（預設自動識別），核名與周年申報 2 項工具預設為 `"en"`，無須申請 API Key 即可免費試用。
- **完整文件與接入指南**：主倉庫 [`README.zh-HK.md`](https://github.com/86hc-compliance/hongkong-company-mcp/blob/main/README.zh-HK.md) · [86HC 香港繁體 MCP／LangChain 接入指南](https://www.86hc.com/tc/insights/hong-kong-company-search-mcp-api-claude-cursor-integration-guide#sec-mcp-langchain)

---

## 简体中文速览

- **定位**：为 LangChain 智能体提供 6 项只读香港法定查册与合规工具，覆盖 394 万+ 香港公司检索、8 位商业登记号码（BRN / UBI，`W-8BEN-E` Foreign TIN）核验、公司注册处（ICRIS）真实条形码法定存档索引（`NAR1`、`NNC1`、`ND2A`）、《公司条例》（第 622 章）拟用名查重、周年申报表到期核查，以及香港汇丰银行（HSBC）与华侨银行（香港）（OCBC）商业开户资格预评估。
- **三语参数**：全部工具支持传入 `lang="sc"`（简体中文）、`"tc"`（香港繁体）或 `"en"`（英文）；其中检索、详情、存档与开户预审 4 项工具另支持 `"auto"`（默认自动识别），核名与周年申报 2 项工具默认为 `"en"`，无需申请 API Key 即可免费试用。
- **完整文档与接入指南**：主仓库 [`README.zh-CN.md`](https://github.com/86hc-compliance/hongkong-company-mcp/blob/main/README.zh-CN.md) · [86HC 简体中文 MCP / LangChain 接入指南](https://www.86hc.com/insights/hong-kong-company-search-mcp-api-claude-cursor-integration-guide#sec-mcp-langchain)

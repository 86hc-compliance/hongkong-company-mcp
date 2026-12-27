**English** | [繁體中文](#繁體中文速覽) | [简体中文](#简体中文速览)

# `llama-index-tools-86hc` — Hong Kong Corporate Search & KYB ToolSpec for LlamaIndex

Integrate **86HC ([86hc.com](https://www.86hc.com/en/due-diligence))** into LlamaIndex agents and workflows to search **3.94M+ Hong Kong corporations (Cap. 622)**, verify **8-digit Business Registration Numbers (BRN / UBI — IRS Form W-8BEN-E Foreign TIN under Cap. 310)**, inspect official **Companies Registry (ICRIS)** filing dossiers (`NAR1`, `NNC1`, `ND2A`), audit incorporation name availability, and pre-screen **HSBC HK / OCBC HK** corporate bank account eligibility.

Operated by **HC BUSINESS LIMITED** (恒誠商務有限公司 · CR No. `2442486` · BRN `66820292` · Licensed TCSP `TC006431` · HKGCC Full Member `HKH0982`).

---

## Option A: Native LlamaIndex MCP (`llama-index-tools-mcp`) — Recommended

Connect directly to our Streamable HTTP MCP server using LlamaIndex's official MCP adapter:

```python
import asyncio
from llama_index.tools.mcp import BasicMCPClient, McpToolSpec

async def main() -> None:
    mcp_client = BasicMCPClient("https://www.86hc.com/mcp")
    tool_spec = McpToolSpec(client=mcp_client)
    tools = await tool_spec.to_tool_list_async()
    print([tool.metadata.name for tool in tools])

asyncio.run(main())
```

---

## Option B: `llama-index-tools-86hc` (`HKCompanyToolSpec`)

### Installation

```bash
pip install llama-index-tools-86hc
```

### Quick Start

```python
from llama_index.tools.hc86 import HKCompanyToolSpec

tool_spec = HKCompanyToolSpec()  # Omit api_key for zero-key free trial; or pass "hkq_live_..."
tools = tool_spec.to_tool_list()

# Direct ToolSpec invocation (lang: "auto" | "en" | "tc" | "sc")
print(tool_spec.search_companies("HC BUSINESS LIMITED", lang="en"))
print(tool_spec.batch_get_company_details(["66820292"], lang="en"))
print(tool_spec.get_company_filings("2442486", form_code="NAR1", lang="en"))
```

### `spec_functions`

- `search_companies`
- `batch_get_company_details`
- `get_company_filings`
- `check_company_name_availability`
- `inspect_annual_return_compliance`
- `assess_bank_account_eligibility`

Language parameter (`lang`): `search_companies`, `batch_get_company_details`, `get_company_filings`, and `assess_bank_account_eligibility` accept `"auto" | "en" | "tc" | "sc"` (default `"auto"`); `check_company_name_availability` and `inspect_annual_return_compliance` accept `"en" | "sc" | "tc"` (default `"en"`).

---

## 繁體中文速覽

- **定位**：為 LlamaIndex 智能體提供 `HKCompanyToolSpec`（6 項只讀工具），涵蓋 394 萬+ 香港公司檢索、8 位商業登記號碼（BRN／UBI，`W-8BEN-E` Foreign TIN）核驗、公司註冊處（ICRIS）真實條形碼法定存檔索引（`NAR1`、`NNC1`、`ND2A`）、《公司條例》（第 622 章）擬用名稱查重、周年申報表到期核查，以及香港滙豐銀行（HSBC）與華僑銀行（香港）（OCBC）商業開戶資格預審。
- **三語參數**：全部方法支援傳入 `lang="tc"`（香港正宗繁體）、`"sc"`（簡體中文）或 `"en"`（英文）；其中檢索、詳情、存檔與開戶預審 4 項方法另支援 `"auto"`（預設自動識別），核名與周年申報 2 項方法預設為 `"en"`，無須申請 API Key 即可免費試用。
- **完整文件與接入指南**：主倉庫 [`README.zh-HK.md`](https://github.com/86hc-compliance/hongkong-company-mcp/blob/main/README.zh-HK.md) · [86HC 香港繁體 MCP／LlamaIndex 接入指南](https://www.86hc.com/tc/insights/hong-kong-company-search-mcp-api-claude-cursor-integration-guide#sec-mcp-llamaindex)

---

## 简体中文速览

- **定位**：为 LlamaIndex 智能体提供 `HKCompanyToolSpec`（6 项只读工具），覆盖 394 万+ 香港公司检索、8 位商业登记号码（BRN / UBI，`W-8BEN-E` Foreign TIN）核验、公司注册处（ICRIS）真实条形码法定存档索引（`NAR1`、`NNC1`、`ND2A`）、《公司条例》（第 622 章）拟用名查重、周年申报表到期核查，以及香港汇丰银行（HSBC）与华侨银行（香港）（OCBC）商业开户资格预评估。
- **三语参数**：全部方法支持传入 `lang="sc"`（简体中文）、`"tc"`（香港繁体）或 `"en"`（英文）；其中检索、详情、存档与开户预审 4 项方法另支持 `"auto"`（默认自动识别），核名与周年申报 2 项方法默认为 `"en"`，无需申请 API Key 即可免费试用。
- **完整文档与接入指南**：主仓库 [`README.zh-CN.md`](https://github.com/86hc-compliance/hongkong-company-mcp/blob/main/README.zh-CN.md) · [86HC 简体中文 MCP / LlamaIndex 接入指南](https://www.86hc.com/insights/hong-kong-company-search-mcp-api-claude-cursor-integration-guide#sec-mcp-llamaindex)

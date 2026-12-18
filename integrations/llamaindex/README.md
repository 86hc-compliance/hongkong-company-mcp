# `llama-index-tools-86hc` — Hong Kong Corporate Search & KYB ToolSpec for LlamaIndex

Integrate **86HC ([86hc.com](https://www.86hc.com/en/due-diligence))** into LlamaIndex agents and workflows to search **3.94M+ Hong Kong corporations (Cap. 622)**, verify **8-digit Business Registration Numbers (BRN / UBI — IRS Form W-8BEN-E Foreign TIN under Cap. 310)**, inspect official **Companies Registry (ICRIS)** filing dossiers (`NAR1`, `NNC1`, `ND2A`), audit incorporation name availability, and pre-screen **HSBC HK / OCBC HK** corporate bank account eligibility.

Operated by **HC BUSINESS LIMITED** (CR No. `2442486` · BRN `66820292` · Licensed TCSP `TC006431` · HKGCC Full Member `HKH0982`).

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

# Direct ToolSpec invocation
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

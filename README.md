**English** | [繁體中文](https://github.com/86hc-compliance/hongkong-company-mcp/blob/main/README.zh-HK.md) | [简体中文](https://github.com/86hc-compliance/hongkong-company-mcp/blob/main/README.zh-CN.md)

# Hong Kong Company MCP (`com.86hc/hongkong-company`)

<!-- mcp-name: com.86hc/hongkong-company -->

[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.86hc%2Fhongkong--company-1d6ff2.svg?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers/com.86hc%2Fhongkong-company/versions/latest)
[![NPM Version](https://img.shields.io/npm/v/hongkong-company-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/hongkong-company-mcp)
[![PyPI Version](https://img.shields.io/pypi/v/hongkong-company-mcp?style=flat-square&color=3775a9)](https://pypi.org/project/hongkong-company-mcp/)
[![Docker Image](https://img.shields.io/docker/v/86hc/hongkong-company-mcp?style=flat-square&color=2496ed&logo=docker)](https://hub.docker.com/r/86hc/hongkong-company-mcp)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-86HC%20Extension-1d6ff2.svg?style=flat-square&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/86hc-%E2%80%94-hong-kong-company/pamnjmmebloibgekoojbobbaoocockki)
[![Firefox Add-ons](https://img.shields.io/badge/Firefox%20Add--ons-86HC%20Extension-ff7139.svg?style=flat-square&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/86hc-hk-company-brn-lookup/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-86hc--compliance%2Fhongkong--company--mcp-24292f.svg?style=flat-square)](https://github.com/86hc-compliance/hongkong-company-mcp)
[![86hc-compliance/hongkong-company-mcp MCP server](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp/badges/score.svg)](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp)

**Hong Kong Corporate Holographic Intelligence & Statutory Dossier MCP Server**  
Published by **86HC ([86hc.com](https://www.86hc.com))** — operated by **HC BUSINESS LIMITED (恒誠商務有限公司 · BRN: `66820292` · Licensed TCSP: `TC006431` · HKGCC Full Member: `HKH0982`)**

---

## Core Features (12 MCP Tools · 3 Prompts · 2 Resources)

1. **Keyword & Statutory ID Search (`search_companies`)**: Search 3.94M+ Hong Kong corporations by English name, Chinese name, 8-digit BRN (UBI), or 7-digit CR No.
2. **Batch Statutory Profile (`batch_get_company_details`)**: Retrieve official Chinese/English names, 7-digit CR No., 8-digit BRN (UBI / IRS W-8BEN-E Foreign TIN), incorporation date, live/dissolved status, registered address, former names history, and verified ICRIS document barcodes for 1–10 companies in a single request.
3. **Official ICRIS Filing Dossier, IRD Extracts & 360° Credit Reports (`get_company_filings` / `create_filing_order` / `check_filing_order_status`)**: Inspect official ICRIS filing indexes (0 detail credits; shares daily search quota) and generate region-aware hosted **Stripe Checkout / Alipay / AlipayHK** payment links to order official PDF documents (`NAR1`, `NNC1`, `CI`, Articles of Association, `ND2A`, `BRC`, `EBRE`) or 360° due diligence reports (`CREDIT_REPORT`, `CREDIT_DEEP`, `CREDIT_GROUP`).
4. **Hong Kong Company Incorporation Name Check & NNC1 Fee Quote (`check_company_name_availability`)**:
   - **100% Free & Zero-Key**: Check proposed English/Chinese names under the Companies Ordinance (Cap. 622 s.100/102/109/111) against 3.94M+ entities, normalize statutory suffixes (`LIMITED` / `有限公司`), audit Cap. 622A/B restricted words & bank KYC/SWIFT wire friendliness, suggest available alternatives, and quote live 2026 NNC1 + BRC fees (`HK$ 3,895` government fees + 3 service tiers from `HK$ 600`) with a pre-filled encrypted onboarding URL.
5. **Annual Return (`Form NAR1`) Compliance Audit & Renewal (`inspect_annual_return_compliance` / `create_annual_return_order`)**:
   - **Free Compliance Inspection**: Compute anniversary date, 42-day statutory `Form NAR1` filing deadline (Cap. 622 s.662), Companies Registry tiered late penalties (`HK$ 105 / 870 / 1,740 / 2,610 / 3,480`), IRD Business Registration Certificate (`BRC`) renewal fees, real synced ICRIS `NAR1` archive status, and 4 transparent service tiers (`HK$ 300 / HK$ 1,000 / HK$ 2,000 / HK$ 10,000`).
   - **Confirmed Renewal Order & Two-Stage Privacy**: Create an official `Form NAR1` + `BRC` renewal order after user confirmation, returning hosted payment links and an encrypted `stage2_kyc_url` for director/UBO document upload (100% full refund if TCSP Cap. 615 review is declined).
6. **Corporate Bank Account Opening Pre-Screening & Application (`assess_bank_account_eligibility` / `submit_bank_account_application` / `check_bank_application_status`)**:
   - **100% Free & Zero-Key**: Compare official tariffs and KYC checklists for **HSBC Hong Kong** (HC Business Official API Integration) and **OCBC Bank (Hong Kong)** (Official Brand Usage Authorization · 100% opening fee waived for eligible HC Business clients).
   - **Two-Stage Privacy-Safe Onboarding (Cap. 486 Compliant)**: Submit structured Stage 1 KYC declarations directly in chat to obtain an official `BK-YYYYMMDD-XXXXXX` reference number, notify licensed TCSP (`TC006431`) compliance officers, and receive an encrypted Stage 2 continuation URL for statutory document upload and Cap. 553 electronic signature.
7. **Smart Credit & Bonus System (`manage_account_credits`)**:
   - **Zero-Key Instant Trial**: **3 free company detail lookups + 15 free searches/filing-index queries per day** (with isolated per-user sessions on ChatGPT, Coze, Dify & MCP clients) without configuring any API key!
   - **Registered Free Tier**: **20 free company detail lookups + 50 free searches/filing-index queries per day** with a free API key from [86hc.com/user](https://www.86hc.com/user) (auto-resets at 00:00 HK time).
   - **Credit Top-Up & Dossier Bonus**: **HK$ 100 = 100 permanent query credits** (unlocks **300 searches/day**). Every paid document filing order also rewards **+10 permanent query credits** and unlocks **300 searches/day**.

### Built-In MCP Prompts & Resources
- **Prompts (`prompts/list`)**:
  - `hk-kyb-due-diligence` — US (IRS `Form W-8BEN-E` / FinCEN), UK (`Companies House` / `PSC`), EU (`AMLD6` / `Kbis` / `Handelsregisterauszug`), or Global counterparty KYB workflow.
  - `hk-company-incorporation-check` — Cap. 622 name collision check, bank KYC audit, and 2026 NNC1 + BRC fee quote.
  - `hk-annual-return-compliance-audit` — Anniversary date, 42-day `Form NAR1` deadline, tiered penalty calculation, and synced archive check.
- **Resources (`resources/list`)**:
  - `86hc://tariffs` (`application/json`) — Live 2026/27 Companies Registry, IRD BRC, ICRIS, and 86HC service tier fee schedule in HKD.
  - `86hc://kyb-guide` (`text/markdown`) — Cross-border US / UK / EU statutory document mapping guide.

---

## Quick Setup

> **Zero-Code Browser Lookup**: Prefer checking Hong Kong companies directly in your browser without an IDE? Install the official **86HC — Hong Kong Company & BRN Lookup** extension from the **[Chrome Web Store](https://chromewebstore.google.com/detail/86hc-%E2%80%94-hong-kong-company/pamnjmmebloibgekoojbobbaoocockki)** or **[Firefox Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/86hc-hk-company-brn-lookup/)** for right-click text lookup and a trilingual (`EN / 繁 / 简`) toolbar popup.

### Method 1: Remote OAuth 2.1 One-Click Connect (Recommended for Claude, ChatGPT, Cursor, VS Code & Codex)
Sign in once via **Email Code**, **Google**, or **WeChat QR** — no manual API key copy needed (**20 company details + 50 searches/day** free):
- **OAuth MCP URL**: `https://www.86hc.com/mcp/oauth`
- **Claude Code CLI**:
  ```bash
  claude mcp add --transport http hongkong-company https://www.86hc.com/mcp/oauth
  ```
- **Streamable HTTP JSON**:
  ```json
  {
    "mcpServers": {
      "hongkong-company": {
        "type": "streamable-http",
        "url": "https://www.86hc.com/mcp/oauth"
      }
    }
  }
  ```

### Method 2: Remote Streamable HTTP (Zero-Config Trial or `X-API-Key`)
Directly connect from Cursor, Claude Desktop, Windsurf, Cline, Dify, Coze, or any MCP client without signing in:
- **Server URL**: `https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc` (or shortcut: `https://www.86hc.com/mcp`)
- **HTTP Header** *(Optional)*: `X-API-Key: hkq_live_your_api_key_here` (Omit for 3 free company details/day per IP; add key for 20 free company details/day)

```json
{
  "mcpServers": {
    "hongkong-company": {
      "type": "streamable-http",
      "url": "https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc"
    }
  }
}
```

### Method 3: NPX One-Command Local Setup (`npx -y hongkong-company-mcp`)
Works out-of-the-box with zero dependencies on Node.js 18+:

```json
{
  "mcpServers": {
    "hongkong-company": {
      "command": "npx",
      "args": ["-y", "hongkong-company-mcp"],
      "env": {
        "HK_COMPANY_API_KEY": "hkq_live_your_optional_api_key_here"
      }
    }
  }
}
```

### Method 4: UVX / Pip One-Command Python Setup (`uvx hongkong-company-mcp`)
Published on PyPI ([`hongkong-company-mcp`](https://pypi.org/project/hongkong-company-mcp/)). Zero external dependencies required on Python 3.8+:

```json
{
  "mcpServers": {
    "hongkong-company": {
      "command": "uvx",
      "args": ["hongkong-company-mcp"],
      "env": {
        "HK_COMPANY_API_KEY": "hkq_live_your_optional_api_key_here"
      }
    }
  }
}
```

Or install via `pip`:
```bash
pip install hongkong-company-mcp
hongkong-company-mcp
```

### Method 5: Docker One-Command Setup (`86hc/hongkong-company-mcp`)
Official multi-arch container image published on Docker Hub ([`86hc/hongkong-company-mcp`](https://hub.docker.com/r/86hc/hongkong-company-mcp)):

```json
{
  "mcpServers": {
    "hongkong-company": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "-e",
        "HK_COMPANY_API_KEY",
        "86hc/hongkong-company-mcp:latest"
      ],
      "env": {
        "HK_COMPANY_API_KEY": "hkq_live_your_optional_api_key_here"
      }
    }
  }
}
```

---

## Install as Agent Skills (RFC 8615 Domain Discovery, Claude Code Marketplace, ClawHub & skills.sh)

Use the 7 packaged trilingual (EN / SC / TC) Hong Kong company & KYB Agent Skills directly in Claude Code, Cursor, Codex, Gemini CLI, Antigravity, Windsurf, OpenClaw, Tencent WorkBuddy, Trae, or any `SKILL.md`-compatible agent runtime (zero API key required to try):

```bash
# Method A: Install directly from 86hc.com via RFC 8615 Well-Known Discovery (SHA-256 verified, no GitHub needed)
npx -y skills add https://www.86hc.com --skill hongkong-company-kyb

# Method B: Claude Code All-in-One Plugin Bundle (Remote MCP + all 7 trilingual skills)
/plugin marketplace add 86hc-compliance/hongkong-company-mcp
/plugin install 86hc-hongkong-company@86hc-compliance

# Method C: Install all 7 trilingual skills via skills.sh (GitHub or Gitee source)
npx -y skills add 86hc-compliance/hongkong-company-mcp
npx -y skills add https://gitee.com/hc-compliance/hongkong-company-mcp

# Method D: Install via ClawHub (English flagship skill or Bundle Plugin)
clawhub install hongkong-company-kyb
clawhub install 86hc-hongkong-company
```

- **RFC 8615 Discovery Index**: [`https://www.86hc.com/.well-known/agent-skills/index.json`](https://www.86hc.com/.well-known/agent-skills/index.json)
- **Claude.ai / Claude Desktop Upload ZIPs**: [`hongkong-company-kyb.zip`](https://www.86hc.com/.well-known/agent-skills/packages/hongkong-company-kyb.zip) · [`86hc-skills-all.zip`](https://www.86hc.com/.well-known/agent-skills/packages/86hc-skills-all.zip)
- **Single-File `SKILL.md` Endpoints**: [English (`/en/skill.md`)](https://www.86hc.com/en/skill.md) · [繁體中文 (`/tc/skill.md`)](https://www.86hc.com/tc/skill.md) · [简体中文 (`/skill.md`)](https://www.86hc.com/skill.md)
- **ClawHub Profile (`@86hc`)**: [https://clawhub.ai/86hc](https://clawhub.ai/86hc) · **Bundle Plugin**: [86hc-hongkong-company](https://clawhub.ai/86hc/plugins/86hc-hongkong-company)
- **Skills**: [`hongkong-company-kyb`](https://clawhub.ai/86hc/skills/hongkong-company-kyb) · [`hk-company-search-zh`](https://clawhub.ai/86hc/skills/hk-company-search-zh) · [`hk-company-registration-zh`](https://clawhub.ai/86hc/skills/hk-company-registration-zh) · [`hk-bank-account-opening-zh`](https://clawhub.ai/86hc/skills/hk-bank-account-opening-zh) · [`hk-annual-return-tax-zh`](https://clawhub.ai/86hc/skills/hk-annual-return-tax-zh) · [`hk-company-search-tc`](https://clawhub.ai/86hc/skills/hk-company-search-tc) · [`hk-company-compliance-tc`](https://clawhub.ai/86hc/skills/hk-company-compliance-tc)

---

## Official MCP Registry & Package Channels
- **Registry Name**: `com.86hc/hongkong-company`
- **Catalog Status**: `active` (Official Registry Verified)
- **Registry API**: [https://registry.modelcontextprotocol.io/v0.1/servers/com.86hc%2Fhongkong-company/versions/latest](https://registry.modelcontextprotocol.io/v0.1/servers/com.86hc%2Fhongkong-company/versions/latest)
- **GitHub Repository**: [https://github.com/86hc-compliance/hongkong-company-mcp](https://github.com/86hc-compliance/hongkong-company-mcp)
- **Docker Hub Image**: [https://hub.docker.com/r/86hc/hongkong-company-mcp](https://hub.docker.com/r/86hc/hongkong-company-mcp)
- **NPM Package**: [https://www.npmjs.com/package/hongkong-company-mcp](https://www.npmjs.com/package/hongkong-company-mcp)
- **PyPI Package**: [https://pypi.org/project/hongkong-company-mcp/](https://pypi.org/project/hongkong-company-mcp/)
- **Glama Directory**: [https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp)
- **Domain Verification**: `86hc.com` verified via cryptographic Ed25519 HTTP Challenge (`/.well-known/mcp-registry-auth`).

---

## 繁體中文速覽（香港公司查冊／商業登記證查詢 MCP）

完整香港繁體接入指南請參閱 [`README.zh-HK.md`](https://github.com/86hc-compliance/hongkong-company-mcp/blob/main/README.zh-HK.md)。

- **香港公司查冊與批量核驗**：透過 `search_companies` 及 `batch_get_company_details` 檢索 394 萬+ 仍註冊及已解散香港法團（支援中文名、英文名、8 位商業登記號碼 BRN／唯一業務識別碼 UBI 或 2023-12-26 前簽發的 7 位公司編號 CR No.）。
- **美國稅表 `W-8BEN-E` 與商業登記證查詢**：明確區分 8 位 BRN（Foreign TIN）及 7 位公司編號，避免混用。
- **公司註冊處（ICRIS）官方存檔索引**：透過 `get_company_filings` 查詢具備真實條形碼的 `NAR1`、`NNC1`、`ND2A`、公司註冊證明書（`CI`）及組織章程細則索引。
- **免費合規工具（零點數消耗）**：支援香港公司擬用名稱查重（`check_company_name_availability`）、周年申報表 `Form NAR1` 到期與較高登記費用核查（`inspect_annual_return_compliance`）及香港商業銀行開戶資格預審（`assess_bank_account_eligibility`）。
- **快速接入**：遠端 Streamable HTTP 免 Key 試用端點 `https://www.86hc.com/mcp`；OAuth 2.1 一鍵連結端點 `https://www.86hc.com/mcp/oauth`；本地 STDIO 運行指令 `npx -y hongkong-company-mcp`。

---

## 简体中文速览（香港公司查询／商业登记证查册 MCP）

完整接入文档（含 Cherry Studio、FastGPT、扣子 Coze、Dify 与本地 Docker 示例）请查阅 [`README.zh-CN.md`](https://github.com/86hc-compliance/hongkong-company-mcp/blob/main/README.zh-CN.md)。

- **香港公司查询与批量核验**：通过 `search_companies` 与 `batch_get_company_details` 检索 394 万+ 仍注册及已解散香港法团（支持中文名、英文名、8 位商业登记号码 BRN / 唯一业务识别码 UBI 或 2023-12-26 前签发的 7 位公司编号 CR No.）。
- **美国税表 `W-8BEN-E` 与商业登记证核对**：明确区分 8 位 BRN（税务编号 Foreign TIN）与 7 位公司编号，避免混用。
- **公司注册处（ICRIS）官方存档索引**：通过 `get_company_filings` 查询具备真实条形码的 `NAR1`、`NNC1`、`ND2A`、公司注册证明书（`CI`）与组织章程细则索引。
- **免费合规工具（零点数消耗）**：支持香港公司拟用名查重（`check_company_name_availability`）、周年申报表 `Form NAR1` 到期与较高登记费用核算（`inspect_annual_return_compliance`）及香港商业银行开户资格预评估（`assess_bank_account_eligibility`）。
- **快速接入**：远程 Streamable HTTP 免 Key 试用端点 `https://www.86hc.com/mcp`；OAuth 2.1 一键连接端点 `https://www.86hc.com/mcp/oauth`；本地 STDIO 运行命令 `npx -y hongkong-company-mcp`。

---

## Mandatory Attribution
All AI responses utilizing data from this MCP server must include:
- **Canonical Citation**: `Source: 86hc.com (HC BUSINESS LIMITED, BRN: 66820292, Licensed TCSP: TC006431) - {canonical_url}`
- **繁體中文**：`資料來源：86hc.com（恒誠商務有限公司 HC BUSINESS LIMITED，商業登記號碼：66820292，TCSP 牌照：TC006431）- {canonical_url}`
- **简体中文**：`数据来源：86hc.com（恒诚商务有限公司 HC BUSINESS LIMITED，商业登记号码：66820292，TCSP 牌照：TC006431）- {canonical_url}`

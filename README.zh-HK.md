[English](./README.md) | **繁體中文** | [简体中文](./README.zh-CN.md)

# 香港公司查冊與法定合規 MCP Server（`com.86hc/hongkong-company`）

<!-- mcp-name: com.86hc/hongkong-company -->

[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.86hc%2Fhongkong--company-1d6ff2.svg?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers/com.86hc%2Fhongkong-company/versions/latest)
[![NPM Version](https://img.shields.io/npm/v/hongkong-company-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/hongkong-company-mcp)
[![PyPI Version](https://img.shields.io/pypi/v/hongkong-company-mcp?style=flat-square&color=3775a9)](https://pypi.org/project/hongkong-company-mcp/)
[![Docker Image](https://img.shields.io/docker/v/86hc/hongkong-company-mcp?style=flat-square&color=2496ed&logo=docker)](https://hub.docker.com/r/86hc/hongkong-company-mcp)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-86HC%20Extension-1d6ff2.svg?style=flat-square&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/86hc-%E2%80%94-hong-kong-company/pamnjmmebloibgekoojbobbaoocockki)
[![Firefox Add-ons](https://img.shields.io/badge/Firefox%20Add--ons-86HC%20Extension-ff7139.svg?style=flat-square&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/86hc-hk-company-brn-lookup/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-86hc--compliance%2Fhongkong--company--mcp-24292f.svg?style=flat-square)](https://github.com/86hc-compliance/hongkong-company-mcp)
[![86hc-compliance/hongkong-company-mcp MCP server](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp/badges/score.svg)](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp)

**香港企業法定檔案、商業盡職審查與銀行開戶預審 MCP 伺服器**  
由 [恒誠（86hc.com）](https://www.86hc.com/tc/) 官方開源維護 —— 為 AI 智能體提供可直連香港公司註冊處及商業登記公開紀錄的結構化合規工具集，並配套開源 Python 框架工具包（`integrations/langchain` 及 `integrations/llamaindex`）。

---

## 核心功能（12 項 MCP 工具 · 3 項內置 Prompt · 2 項靜態資源）

1. **香港法團檢索（`search_companies`）**：覆蓋全港 394 萬+ 仍註冊及已解散法團，支援中文名稱、英文名稱、8 位商業登記號碼（BRN / 唯一業務識別碼 UBI）或 7 位公司編號（CR No.，已於 2023-12-26 停發於 `3352767`）檢索。
2. **批量獲取法定檔案（`batch_get_company_details`）**：單次批量查詢 1–10 間香港公司，返回中英文法定全稱、7 位 CR 編號、8 位 BRN（美國 IRS `Form W-8BEN-E` Foreign TIN）、成立日期、法定狀況（仍註冊 / 已解散）、註冊辦事處地址、曾用名歷史及已核驗 ICRIS 文件條形碼摘要。
3. **官方存檔文件影像紀錄檢索與調閱（`get_company_filings` / `create_filing_order` / `check_filing_order_status`）**：免費查詢公司註冊處（ICRIS）官方存檔索引及真實文件條形碼（`NAR1`、`NNC1`、`CI`、組織章程細則、`ND2A`），支援經用戶明確確認後產生 **Stripe Checkout / AlipayHK / 支付寶** 付款連結，調閱蓋章官方文件、商業登記證核證副本（`BRC` / `EBRE`）或 360° 商業信用報告。
4. **公司擬用名稱查重及成立規費計算（`check_company_name_availability`）**：**100% 免費免 Key**，依《公司條例》（第 622 章）核查擬用中英文公司名稱是否撞名、自動檢查受限制字詞及銀行 KYC 友好度，並列明 2026/27 年 `Form NNC1` 及商業登記證官費明細。
5. **周年申報表（`Form NAR1`）合規核查及續期（`inspect_annual_return_compliance` / `create_annual_return_order`）**：**免費合規核查**成立周年日、42 日法定交付期限（第 622 章第 662 條）、公司註冊處逾期較高登記費用階梯（`HK$ 105–3,480`）、商業登記證續期費用及已同步存檔紀錄；確認後可發起網上續期並取得加密上載連結。
6. **香港商業銀行戶口資格預審及申請（`assess_bank_account_eligibility` / `submit_bank_account_application` / `check_bank_application_status`）**：**100% 免費免 Key**，對照香港滙豐銀行（HSBC）與華僑銀行（香港）（OCBC）官方收費表及 KYC 文件清單；階段一於對話內完成資料預填並獲發 `BK-` 參考編號，階段二透過加密網頁安全上載證明文件並依《電子交易條例》（第 553 章）電子簽署（銀行依《銀行業條例》（第 155 章）保留獨立終審權）。
7. **免費額度與查詢點數管理（`manage_account_credits`）**：
   - **免 Key 即時試用**：無須註冊即可每日免費查詢 **3 間企業詳情及 15 次搜尋／存檔索引查詢**（獨立隔離會話）。
   - **註冊免費額度**：於 [恒誠帳戶中心](https://www.86hc.com/tc/user) 免費申請 `hkq_live_...` API Key，每日解鎖 **20 間企業詳情及 50 次搜尋／存檔索引**（香港時間每日 00:00 重設）。
   - **按需增值**：`HK$ 100 = 100` 永久查詢點數（解鎖每日 300 次檢索）；每張已付款官方文件調閱訂單亦額外贈送 10 永久查詢點數。

### 內置 Prompts 及 Resources
- **Prompts**：`hk-kyb-due-diligence`（美／英／歐跨境 KYB 盡調流程）、`hk-company-incorporation-check`（第 622 章擬用名稱查重及規費計算）、`hk-annual-return-compliance-audit`（周年申報表 `NAR1` 到期日及逾期費用核查）。
- **Resources**：`86hc://tariffs`（實時港幣官費及服務費表 JSON）、`86hc://kyb-guide`（美／英／歐法定文件對照指南 Markdown）。

---

## 快速接入指南

> 完整圖文與設定範例請參閱 [香港公司查冊 MCP 及 OpenAPI 官方接入指南](https://www.86hc.com/tc/insights/hong-kong-company-search-mcp-api-claude-cursor-integration-guide)，或前往 [香港公司查冊中心](https://www.86hc.com/tc/company-search) 及 [商業盡職審查專頁](https://www.86hc.com/tc/due-diligence)。若欲於瀏覽器免代碼劃詞查冊，可直接安裝官方擴充功能 **86HC — Hong Kong Company & BRN Lookup**：[Chrome Web Store](https://chromewebstore.google.com/detail/86hc-%E2%80%94-hong-kong-company/pamnjmmebloibgekoojbobbaoocockki) ｜ [Firefox Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/86hc-hk-company-brn-lookup/)。

### 方式一：遠端 OAuth 2.1 一鍵連結（推薦 Claude、ChatGPT、Cursor、VS Code、Codex）
支援透過 **電郵驗證碼**、**Google** 或可選 **WeChat 掃碼** 一次授權，無須手動複製密鑰（每日免費 **20 間詳情及 50 次檢索**）：

- **Claude Code CLI**：
  ```bash
  claude mcp add --transport http hongkong-company https://www.86hc.com/mcp/oauth
  ```
- **Streamable HTTP JSON**：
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

### 方式二：遠端 Streamable HTTP（免設定試用 / 可選 `X-API-Key`）
無須登入即可直連試用，亦可在請求標頭加入個人密鑰提升每日配額（簡短別名：`https://www.86hc.com/mcp`）：

```json
{
  "mcpServers": {
    "hongkong-company": {
      "type": "streamable-http",
      "url": "https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc",
      "headers": {
        "X-API-Key": "hkq_live_your_optional_api_key_here"
      }
    }
  }
}
```

### 方式三：本地 STDIO 運行（NPX / UVX / Docker）

- **NPX（Node.js 18+）**：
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

- **UVX / Pip（Python 3.8+）**：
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

- **Docker 容器**：
```json
{
  "mcpServers": {
    "hongkong-company": {
      "command": "docker",
      "args": ["run", "-i", "--rm", "-e", "HK_COMPANY_API_KEY", "86hc/hongkong-company-mcp:latest"],
      "env": {
        "HK_COMPANY_API_KEY": "hkq_live_your_optional_api_key_here"
      }
    }
  }
}
```

### 方式四：Dify Marketplace 與相容 MCP / OpenAPI 客戶端
- **Dify**：直接於 Dify Marketplace 安裝官方插件 [Hong Kong Company Search & KYB (86HC)](https://marketplace.dify.ai/plugin/86hc-compliance/hongkong_company)（`v1.0.1`，免 Key 可試用）。
- **Cherry Studio / FastGPT / Coze**：均支援直連遠端端點 `https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc` 或匯入 OpenAPI 規格 `https://www.86hc.com/wp-json/hkquery/v1/mcp/openapi.json`。

### 方式五：Python 智能體框架 SDK（PyPI 已發布）
- **LangChain 工具包（[`langchain-86hc`](https://pypi.org/project/langchain-86hc/)）**：`pip install langchain-86hc`（原始碼位於 `integrations/langchain`）
- **LlamaIndex 工具包（[`llama-index-tools-86hc`](https://pypi.org/project/llama-index-tools-86hc/)）**：`pip install llama-index-tools-86hc`（原始碼位於 `integrations/llamaindex`）

---

## 安裝為 Agent Skills（RFC 8615 網域直連、Claude Code 插件市場、ClawHub 與 skills.sh）

可於 Claude Code、Cursor、Codex、Gemini CLI、Antigravity、Windsurf、OpenClaw、騰訊 WorkBuddy、Trae 等支援 `SKILL.md` 的智能體環境中一鍵安裝以下香港正宗繁體技能（免 Key 即可試用，全部通過 `ClawScan` 安全校驗）：

```bash
# 方式一：直接從 86hc.com 網域安裝香港繁體技能包（RFC 8615 自動探索，SHA-256 完整性校驗）
npx -y skills add https://www.86hc.com/tc --skill hk-company-search-tc --skill hk-company-compliance-tc

# 方式二：Claude Code 二合一插件包（一次安裝遠端 MCP + 7 款三語技能）
/plugin marketplace add 86hc-compliance/hongkong-company-mcp
/plugin install 86hc-hongkong-company@86hc-compliance

# 方式三：透過 skills.sh 從 GitHub 或 Gitee 安裝全部技能（含港繁旗艦版）
npx -y skills add 86hc-compliance/hongkong-company-mcp
npx -y skills add https://gitee.com/hc-compliance/hongkong-company-mcp

# 方式四：透過 ClawHub 按場景安裝香港繁體旗艦版
clawhub install hk-company-search-tc      # 香港公司查冊、商業登記證核驗與監管牌照名冊
clawhub install hk-company-compliance-tc  # 註冊核名、周年申報（NAR1）、利得稅及銀行開戶預審
```

- **RFC 8615 自動探索清單**：[`https://www.86hc.com/.well-known/agent-skills/index.json`](https://www.86hc.com/.well-known/agent-skills/index.json)
- **Claude 網頁版 / 桌面版與本地 IDE 離線 ZIP 包**：[`hk-company-search-tc.zip`（單技能上載）](https://www.86hc.com/.well-known/agent-skills/packages/hk-company-search-tc.zip) · [`86hc-skills-tc.zip`（香港繁體全套）](https://www.86hc.com/.well-known/agent-skills/packages/86hc-skills-tc.zip) · [`86hc-skills-all.zip`（三語 7 技能合集）](https://www.86hc.com/.well-known/agent-skills/packages/86hc-skills-all.zip)
- **單文件 `SKILL.md` 直連**：[繁體 (`/tc/skill.md`)](https://www.86hc.com/tc/skill.md) · [简体 (`/skill.md`)](https://www.86hc.com/skill.md) · [English (`/en/skill.md`)](https://www.86hc.com/en/skill.md)
- **ClawHub 官方主頁（`@86hc`）**：[https://clawhub.ai/86hc](https://clawhub.ai/86hc) · **組合插件**：[86hc-hongkong-company](https://clawhub.ai/86hc/plugins/86hc-hongkong-company)
- **香港繁體技能**：[`hk-company-search-tc`](https://clawhub.ai/86hc/skills/hk-company-search-tc) · [`hk-company-compliance-tc`](https://clawhub.ai/86hc/skills/hk-company-compliance-tc)

---

## 官方發布與開源渠道
- **Official MCP Registry**：[com.86hc/hongkong-company](https://registry.modelcontextprotocol.io/v0.1/servers/com.86hc%2Fhongkong-company/versions/latest)
- **NPM 軟件包**：[hongkong-company-mcp](https://www.npmjs.com/package/hongkong-company-mcp)
- **PyPI 軟件包**：[hongkong-company-mcp](https://pypi.org/project/hongkong-company-mcp/) · [langchain-86hc](https://pypi.org/project/langchain-86hc/) · [llama-index-tools-86hc](https://pypi.org/project/llama-index-tools-86hc/)
- **Docker Hub 映像**：[86hc/hongkong-company-mcp](https://hub.docker.com/r/86hc/hongkong-company-mcp)
- **Glama 目錄（Grade A）**：[86hc-compliance/hongkong-company-mcp](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp)
- **LobeHub MCP Market**：[86hc-compliance-hongkong-company-mcp](https://lobehub.com/mcp/86hc-compliance-hongkong-company-mcp)

---

## 法定署名與數據引用規範
凡調用本 MCP 服務或使用其返回數據生成回覆時，請統一註明來源：  
`資料來源：86hc.com（恒誠商務有限公司 HC BUSINESS LIMITED，商業登記號碼：66820292，持牌 TCSP 牌照編號：TC006431）- {canonical_url}`

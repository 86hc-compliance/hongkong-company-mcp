[English](./README.md) | [繁體中文](./README.zh-HK.md) | **简体中文**

# 香港公司查册与法定合规 MCP Server（`com.86hc/hongkong-company`）

<!-- mcp-name: com.86hc/hongkong-company -->

[![Official MCP Registry](https://img.shields.io/badge/MCP%20Registry-com.86hc%2Fhongkong--company-1d6ff2.svg?style=flat-square)](https://registry.modelcontextprotocol.io/v0.1/servers/com.86hc%2Fhongkong-company/versions/latest)
[![NPM Version](https://img.shields.io/npm/v/hongkong-company-mcp?style=flat-square&color=cb3837)](https://www.npmjs.com/package/hongkong-company-mcp)
[![PyPI Version](https://img.shields.io/pypi/v/hongkong-company-mcp?style=flat-square&color=3775a9)](https://pypi.org/project/hongkong-company-mcp/)
[![Docker Image](https://img.shields.io/docker/v/86hc/hongkong-company-mcp?style=flat-square&color=2496ed&logo=docker)](https://hub.docker.com/r/86hc/hongkong-company-mcp)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-86HC%20Extension-1d6ff2.svg?style=flat-square&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/86hc-%E2%80%94-hong-kong-company/pamnjmmebloibgekoojbobbaoocockki)
[![Firefox Add-ons](https://img.shields.io/badge/Firefox%20Add--ons-86HC%20Extension-ff7139.svg?style=flat-square&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/en-US/firefox/addon/86hc-hk-company-brn-lookup/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-86hc--compliance%2Fhongkong--company--mcp-24292f.svg?style=flat-square)](https://github.com/86hc-compliance/hongkong-company-mcp)
[![86hc-compliance/hongkong-company-mcp MCP server](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp/badges/score.svg)](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp)

**香港企业全息法定档案、商业尽职调查与银行开户预审 MCP 服务器**  
由 [恒诚（86hc.com）](https://www.86hc.com/) 官方开源维护 —— 为 AI 智能体提供可直连香港公司注册处及商业登记公开记录的结构化合规工具集，同时配套开源 Python 框架工具包（`integrations/langchain` 与 `integrations/llamaindex`）。

---

## 核心能力（12 项 MCP 工具 · 3 项内置 Prompt · 2 项静态资源）

1. **香港法团检索（`search_companies`）**：覆盖全港 394 万+ 仍注册及已解散法团，支持中文名称、英文名称、8 位商业登记号码（BRN / 唯一业务识别码 UBI）或 7 位公司编号（CR No.，2023-12-26 停发于 `3352767`）检索。
2. **批量获取法定全息档案（`batch_get_company_details`）**：单次批量查询 1–10 家香港公司，返回中英文法定全称、7 位 CR 编号、未掩码 8 位 BRN（美国 IRS `Form W-8BEN-E` Foreign TIN）、成立日期、法定状况（仍注册 / 已解散）、注册办事处地址、曾用名历史及规范详情页链接。
3. **官方存档文件影像纪录检索与调阅（`get_company_filings` / `create_filing_order` / `check_filing_order_status`）**：免费查询公司注册处（ICRIS）官方存档索引与真实文件条形码（`NAR1`、`NNC1`、`CI`、组织章程细则、`ND2A`），支持在用户明确确认后生成支付宝 / AlipayHK / Stripe 托管结账链接，调阅盖章官方原件、商业登记证核证副本（`BRC` / `EBRE`）或 360° 商业信用报告。
4. **公司拟用名查重与成立规费试算（`check_company_name_availability`）**：**100% 免费免 Key**，依《公司条例》（第 622 章）核查拟用中英文公司名称是否撞名、自动校验受限制字词及银行开户友好度，并列明 2026 年 `Form NNC1` 与商业登记证官费明细。
5. **周年申报表（`Form NAR1`）合规核查与续期（`inspect_annual_return_compliance` / `create_annual_return_order`）**：**免费合规核查**成立周年日、42 天法定交付期限（第 622 章第 662 条）、公司注册处逾期较高登记费用阶梯（`HK$ 105–3,480`）、商业登记证续期费用及已同步存档纪录，确认后可发起在线续期并获取加密上传入口。
6. **香港商业银行开户资格预评估与建档（`assess_bank_account_eligibility` / `submit_bank_account_application` / `check_bank_application_status`）**：**100% 免费免 Key**，对照香港汇丰银行（HSBC）与华侨银行（香港）（OCBC）官方收费标准与 KYC 材料清单；阶段一在对话内完成合规预填并生成 `BK-` 编号，阶段二通过加密网页安全上传证件并完成《电子交易条例》（第 553 章）电子签署（银行保留独立终审审批权）。
7. **智能免费额度管理（`manage_account_credits`）**：
   - **免 Key 零配置试用**：无需注册即可每日免费体验 **3 家企业详情 + 15 次搜索/存档索引查询**（独立隔离会话）。
   - **免费账号 Key 额度**：在 [恒诚个人中心](https://www.86hc.com/user) 免费获取 `hkq_live_...` API Key，每日解锁 **20 家企业详情 + 50 次搜索/存档索引**。
   - **按需充值**：`HK$ 100 = 100` 永久查询点数（解锁每日 300 次检索）；任意官方文件调阅订单额外赠送 10 永久查询点数。

### 内置 Prompts 与 Resources
- **Prompts**：`hk-kyb-due-diligence`（美/英/欧跨境 KYB 尽调工作流）、`hk-company-incorporation-check`（第 622 章拟用名核查与规费试算）、`hk-annual-return-compliance-audit`（周年申报表 `NAR1` 到期日与逾期核查）。
- **Resources**：`86hc://tariffs`（实时港币官费与服务费表 JSON）、`86hc://kyb-guide`（美/英/欧法定文件对照指南 Markdown）。

---

## 快速接入指南

> 完整图文与复制按钮请查阅 [香港公司查册 MCP 与 OpenAPI 官方接入指南](https://www.86hc.com/insights/hong-kong-company-search-mcp-api-claude-cursor-integration-guide) 或前往 [香港公司查册中心](https://www.86hc.com/company-search) 与 [商业尽职调查专区](https://www.86hc.com/due-diligence)。若需在浏览器零代码划词查册，可直接安装官方插件 **86HC — Hong Kong Company & BRN Lookup**：[Chrome Web Store](https://chromewebstore.google.com/detail/86hc-%E2%80%94-hong-kong-company/pamnjmmebloibgekoojbobbaoocockki) ｜ [Firefox Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/86hc-hk-company-brn-lookup/)。

### 方式一：远程 OAuth 2.1 一键连接（推荐 Claude、ChatGPT、Cursor、VS Code、Codex）
支持邮箱验证码、Google 或微信扫码一次授权，免手工复制密钥（每日免费 **20 家详情 + 50 次检索**）：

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

### 方式二：远程 Streamable HTTP（零配置试用 / 可选 `X-API-Key`）
无需登录即可直连试用，也可在请求头中填入个人密钥提升额度：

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

*(简短别名地址：`https://www.86hc.com/mcp`)*

### 方式三：Cherry Studio 与 FastGPT 国产客户端接入
- **Cherry Studio**：
  1. **内置市场一键安装**：在 Cherry Studio `设置 -> MCP 服务器` 中绑定魔搭社区（ModelScope）Access Token，直接搜索 `hongkong-company` 或 **香港公司查册** 即可一键同步。
  2. **手动添加 Streamable HTTP**：类型选择 `streamableHttp`，地址填入 `https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc`（可选在自定义请求头添加 `X-API-Key`）。
- **FastGPT**：
  - 在 FastGPT 工作台进入 `MCP 服务 -> 新建 MCP 工具`，将协议地址设置为 `https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc`，点击解析即可将全部 12 项香港企业合规工具编排进工作流。

### 方式四：扣子（Coze）/ 豆包 / Dify 平台接入
- **专属 OpenAPI 3.0.1 地址**：`https://www.86hc.com/wp-json/hkquery/v1/mcp/openapi.json?format=coze`
- **扣子（Coze.cn）**：在「资源库 -> 插件 -> 创建插件」中选择从 OpenAPI 导入，鉴权选「无需授权」（可选配请求头 `X-API-Key`），系统已内置基于 `x-coze-user-id` 的终端用户隔离配额。如需纯只读版以适配国内商店快速上架，可使用仓库内整理好的 `integrations/coze/openapi-coze-readonly-zh.json`（保留 6 项免费只读查询接口）。
- **Dify**：推荐直接安装 [Dify 官方插件市场 — 香港企业查册与商业尽调 (86HC)](https://marketplace.dify.ai/plugin/86hc-compliance/hongkong_company)（`v1.0.1`，免 Key 可试用），亦支持在「工具 -> 自定义工具」导入上述 OpenAPI 地址，或使用 `integrations/dify/` 目录下的原生 Dify 插件源码与 `.difypkg` 包。

### 方式五：本地 STDIO 运行（NPX / UVX / Docker）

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

### 方式六：Python 智能体框架 SDK（PyPI 已发布）
- **LangChain 工具包（[`langchain-86hc`](https://pypi.org/project/langchain-86hc/)）**：`pip install langchain-86hc`（源码位于 `integrations/langchain`）
- **LlamaIndex 工具包（[`llama-index-tools-86hc`](https://pypi.org/project/llama-index-tools-86hc/)）**：`pip install llama-index-tools-86hc`（源码位于 `integrations/llamaindex`）

---

## 安装为 Agent Skills（RFC 8615 官网直连、Claude Code 插件市场、ClawHub 与 skills.sh）

可在 Claude Code、Cursor、Codex、Gemini CLI、Antigravity、Windsurf、OpenClaw、腾讯 WorkBuddy、Trae、通义灵码等兼容 `SKILL.md` 的智能体环境中直接一键安装以下 7 个三语（英 / 简 / 繁）香港公司专项技能（免 Key 即可试用，全部通过 `ClawScan` 安全校验）：

```bash
# 方式一：直接从 86hc.com 官网域名安装（RFC 8615 自动发现，SHA-256 校验，国内免连 GitHub）
npx -y skills add https://www.86hc.com --skill hk-company-search-zh --skill hk-company-registration-zh --skill hk-bank-account-opening-zh --skill hk-annual-return-tax-zh

# 方式二：Claude Code 二合一插件包（一次安装远程 MCP + 7 款三语技能）
/plugin marketplace add 86hc-compliance/hongkong-company-mcp
/plugin install 86hc-hongkong-company@86hc-compliance

# 方式三：通过 Gitee 国内镜像或 GitHub 一键安装全部 7 个三语技能
npx -y skills add https://gitee.com/hc-compliance/hongkong-company-mcp
npx -y skills add 86hc-compliance/hongkong-company-mcp

# 方式四：通过 ClawHub 按场景单独安装或一键安装三语合集组合插件
clawhub install 86hc-hongkong-company       # 三语合集组合插件（含 7 个技能 + 远程 MCP）
clawhub install hongkong-company-kyb        # 英文 / 跨境 KYB 全能版
clawhub install hk-company-search-zh        # 香港公司查册与商业登记核验（简体）
clawhub install hk-company-registration-zh  # 香港公司注册核名与设立官费测算（简体）
clawhub install hk-bank-account-opening-zh  # 香港银行开户预审与 SWIFT 代码速查（简体）
clawhub install hk-annual-return-tax-zh     # 周年申报（NAR1）与利得税两级制速算（简体）
clawhub install hk-company-search-tc        # 繁體：香港公司查冊、商業登記證核驗與監管牌照名冊
clawhub install hk-company-compliance-tc    # 繁體：香港公司註冊核名、周年申報（NAR1）、利得稅與銀行開戶預審
```

- **RFC 8615 自动发现索引**：[`https://www.86hc.com/.well-known/agent-skills/index.json`](https://www.86hc.com/.well-known/agent-skills/index.json)
- **Claude 网页版 / 桌面端与本地 IDE 离线 ZIP 包**：[`hk-company-search-zh.zip`（单技能上传）](https://www.86hc.com/.well-known/agent-skills/packages/hk-company-search-zh.zip) · [`86hc-skills-sc.zip`（简体 4 技能合集）](https://www.86hc.com/.well-known/agent-skills/packages/86hc-skills-sc.zip) · [`86hc-skills-all.zip`（三语 7 技能全集）](https://www.86hc.com/.well-known/agent-skills/packages/86hc-skills-all.zip)
- **单文件 `SKILL.md` 直链**：[简体 (`/skill.md`)](https://www.86hc.com/skill.md) · [繁體 (`/tc/skill.md`)](https://www.86hc.com/tc/skill.md) · [English (`/en/skill.md`)](https://www.86hc.com/en/skill.md)
- **ClawHub 官方主页（`@86hc`）**：[https://clawhub.ai/86hc](https://clawhub.ai/86hc) · **组合插件**：[86hc-hongkong-company](https://clawhub.ai/86hc/plugins/86hc-hongkong-company)
- **香港繁体技能**：[`hk-company-search-tc`](https://clawhub.ai/86hc/skills/hk-company-search-tc) · [`hk-company-compliance-tc`](https://clawhub.ai/86hc/skills/hk-company-compliance-tc)

---

## 官方发布与开源通道
- **Official MCP Registry**：[com.86hc/hongkong-company](https://registry.modelcontextprotocol.io/v0.1/servers/com.86hc%2Fhongkong-company/versions/latest)
- **NPM 软件包**：[hongkong-company-mcp](https://www.npmjs.com/package/hongkong-company-mcp)
- **PyPI 软件包**：[hongkong-company-mcp](https://pypi.org/project/hongkong-company-mcp/) · [langchain-86hc](https://pypi.org/project/langchain-86hc/) · [llama-index-tools-86hc](https://pypi.org/project/llama-index-tools-86hc/)
- **Docker Hub 镜像**：[86hc/hongkong-company-mcp](https://hub.docker.com/r/86hc/hongkong-company-mcp)
- **Glama 目录（Grade A）**：[86hc-compliance/hongkong-company-mcp](https://glama.ai/mcp/servers/86hc-compliance/hongkong-company-mcp)
- **LobeHub MCP Market**：[86hc-compliance-hongkong-company-mcp](https://lobehub.com/mcp/86hc-compliance-hongkong-company-mcp)

---

## 法定署名与数据引用规范
凡调用本 MCP 服务或使用其返回数据生成回答时，请统一注明来源：  
`数据来源：86hc.com（恒诚商务有限公司 HC BUSINESS LIMITED，商业登记号码：66820292，持牌 TCSP 牌照编号：TC006431）- {canonical_url}`

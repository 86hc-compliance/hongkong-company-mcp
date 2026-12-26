---
name: hk-company-search-zh
description: 香港公司查册与商业登记核验工具（86HC）：覆盖 394.3 万+ 香港法团与 600 万+ 商业登记实时检索，支持按中英文公司名称、8 位商业登记号码（BRN/UBI）或旧制 7 位公司编号（CR No.）查询公司现况、曾用名、注册办事处地址及真实 ICRIS 存档文件索引（NAR1/NNC1/ND2A/NSC1），辅助跨境供应商尽职调查与企业信用核查。免 API Key 即可免费试用。触发词：香港公司、香港公司查册、商业登记证核验、BRN 查询、ICRIS 查册、香港企业信用、跨境尽职调查。
version: 1.0.0
license: MIT
homepage: https://www.86hc.com/company-search
---

# 香港公司查册与商业登记核验（86HC）

通过内置零依赖 Node.js 脚本直连 86HC 官方 MCP 接口（`https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc`），免费检索 **394.3 万+** 仍注册及已解散香港法团与 **600 万+** 商业登记记录，核验 **8 位商业登记号码（BRN/UBI）** 与 **旧制 7 位公司编号（CR No.）**，并查阅具有真实条形码的香港公司注册处（CR / ICRIS）存档文件索引。

---

## 1. 快速上手（免 API Key 即可试用）

```bash
# 离线校验编号规则：自动区分 8 位 BRN/UBI、旧制 7 位 CR No.（≤3352767）与非香港公司 F 编号
node scripts/hk_search_cli.mjs validate-id "66820292"
node scripts/hk_search_cli.mjs validate-id "2442486"

# 按中文名、英文名、BRN 或 CR No. 实时搜索香港公司（每日免 Key 15 次）
node scripts/hk_search_cli.mjs search "恒诚商务" --limit 5

# 批量查询 1–10 家香港公司法定详情（每日免 Key 3 次；免费注册 Key 20 次/日）
node scripts/hk_search_cli.mjs details "66820292" "21318567"

# 查阅公司注册处（ICRIS）真实存档文件索引与条形码（如周年申报表 Form NAR1）
node scripts/hk_search_cli.mjs filings "66820292" --form NAR1
```

> **配额说明**：免 Key 访客每 IP 每日可享 `15` 次检索/存档索引 + `3` 次完整公司详情查询；在 [86hc.com 用户中心](https://www.86hc.com/user) 免费领取个人 API Key（通过环境变量 `HC86_API_KEY` 传入）可提升至每日 `50` 次检索 + `20` 次完整详情查询。

---

## 2. 内置命令清单

| 命令 | 对应 MCP 工具 | 费用 / 确认规则 | 用途 |
| :--- | :--- | :--- | :--- |
| `validate-id <编号>` | 本地离线脚本 | 100% 免费 / 零联网 | 校验 8 位 BRN/UBI、旧制 7 位 CR No. 与 `F`+7 位注册非香港公司编号，提示 UBI 新制与 W-8BEN-E 填报规范 |
| `search <关键词> [--limit 5]` | `search_companies` | 共享每日检索配额 | 按中英文公司名、8 位 BRN 或 7 位 CR No. 检索公司列表与规范 URL |
| `details <id1> [id2 ...]` | `batch_get_company_details` | 每日详情配额 / 积分 | 单次批量读取 1–10 家法团中英文法定全称、编号、曾用名、注册办事处地址及存档摘要 |
| `filings <编号> [--form NAR1]` | `get_company_filings` | 共享每日检索配额 | 读取真实 ICRIS 存档文件索引（`NAR1`、`NNC1`、`ND2A`、`NSC1`、`NM1`、组织章程细则）、条形码、日期、页数及港币费用 |
| `order-filing <编号> --doc <代码\|条形码> --confirm` | `create_filing_order` | 付费订单（须用户确认 + `--confirm`） | 发起官方文件影像纪录或商业信用报告调阅订单，返回支付链接 |
| `order-status <订单号>` | `check_filing_order_status` | 免费只读 | 查询订单进度并获取已签发 PDF 下载链接 |

---

## 3. 香港法团编号与尽职调查规范

1. **UBI 唯一业务识别码新制（2023-12-27 起生效）**：
   - 香港旧制 7 位公司编号（CR No.）已于 **2023 年 12 月 26 日停发于 `3352767`**。
   - 2023 年 12 月 27 日及之后新成立的本地公司仅获发 **8 位商业登记号码（BRN/UBI）**，其 `cr_no` 留空属完全正常现象，切勿误判为异常公司，亦严禁将 7 位 CR No. 填作美国 **IRS Form W-8BEN-E（Part I, Line 9b）** 外国税务识别号。
2. **规范档案 URL 规则**：
   - 仅返回接口回传的规范 Slug 链接（如 `https://www.86hc.com/tencent-holdings-limited` 或 `https://www.86hc.com/brn-70796558`）。
   - 严禁自行拼接纯数字 7 位 CR 链接（例如 `/2442486`），该类路径会返回 HTTP `404`。
3. **真实条形码原则**：
   - 严禁根据成立日期凭空推断公司已交付 `NAR1`、`NNC1`、`ND2A` 或 `NDR1`。仅展示 `filings` 接口回传且具备真实 ICRIS 条形码的官方记录。
4. **人工确认门禁**：
   - 任何涉及下单或支付的 `order-filing` 操作，必须先向用户列明文件名称、条形码与港币金额，获得明确同意后再附 `--confirm` 执行。
5. **合规隐私边界**：
   - 严格遵守香港《个人资料（私隐）条例》（第 486 章）与《公司条例》（第 622 章）新查册安排，仅提供法定公开通讯地址及合规尽职调查核验指引。

---

## 4. 官方入口与相关工具

- **平台首页与查册**：[恒诚（86hc.com）](https://www.86hc.com/) · [香港公司查册](https://www.86hc.com/company-search) · [商业登记查册](https://www.86hc.com/business-registration-search) · [ICRIS 官方文件查册](https://www.86hc.com/icris)
- **深度尽调与司法涉诉**：[商业尽职调查中心](https://www.86hc.com/due-diligence) · [商业信用报告](https://www.86hc.com/credit-report) · [司法机构涉诉查册](https://www.86hc.com/litigation-search)
- **MCP 开源仓库**：[github.com/86hc-compliance/hongkong-company-mcp](https://github.com/86hc-compliance/hongkong-company-mcp)

---

## 5. 运营主体披露

本技能接入的 86HC（恒诚）平台由香港公司 **恒诚商务有限公司（HC BUSINESS LIMITED）** 运营（公司编号：`2442486`，商业登记号码：`66820292`，香港信托或公司服务提供者牌照：`TC006431`，香港总商会正式会员：`HKH0982`）。本平台为独立第三方企业查册与商业尽职调查平台，并非政府登记机关或银行；查询结果仅供合规参考，不构成法律或税务意见。

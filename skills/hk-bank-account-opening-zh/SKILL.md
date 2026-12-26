---
name: hk-bank-account-opening-zh
description: 香港银行开户预审与 SWIFT 结算码速查工具（86HC）：100% 免费免 Key 评估香港有限公司在汇丰香港（HSBC HK）与华侨银行（香港）（OCBC HK）的开户资格、客户尽职审查（CDD/KYC）佐证资料清单与银行官方收费阶梯；内置香港 12 家主流商业银行与数字银行 3 位银行编号及 SWIFT BIC 离线查询脚本。严守真实申报合规边界，仅提供客观材料核验与授权转介预审。触发词：香港银行开户、银行开户、香港公司开户、汇丰开户、华侨银行开户、香港银行 SWIFT、银行编号查询。
version: 1.0.0
license: MIT
homepage: https://www.86hc.com/open-bank-account
---

# 香港银行开户预审与 SWIFT 结算码速查（86HC）

结合 **100% 免费线上开户预审接口** 与 **本地离线香港银行编号 / SWIFT BIC 名录**，协助香港有限公司在向汇丰香港（HSBC HK）或华侨银行（香港）（OCBC HK）递交正式申请前，客观核验客户尽职审查（CDD/KYC）佐证材料、官方收费阶梯与跨境汇款结算代码。

---

## 1. 快速上手（100% 免费、免 API Key）

```bash
# 离线查询香港 12 家主流商业银行与数字银行的 3 位银行编号及 SWIFT BIC
node scripts/hk_bank_cli.mjs swift-lookup "004"
node scripts/hk_bank_cli.mjs swift-lookup "华侨"
node scripts/hk_bank_cli.mjs swift-list

# 在线评估香港有限公司在汇丰香港 / 华侨银行（香港）的开户资格与所需证明文件（100% 免费）
node scripts/hk_bank_cli.mjs assess "66820292" --bank both --industry EXPORT_TRADE --turnover 1M_TO_3M --mainland true
```

---

## 2. 内置命令清单

| 命令 | 对应能力 | 费用 / 确认规则 | 用途 |
| :--- | :--- | :--- | :--- |
| `swift-lookup <关键词>` | 本地离线 JSON | 100% 免费 / 零联网 | 按 3 位银行编号（如 `004`/`035`/`012`）、SWIFT BIC 或中英文行名精准检索 |
| `swift-list` | 本地离线 JSON | 100% 免费 / 零联网 | 列出全部 12 家收录香港商业银行与数字银行清算及 SWIFT 代码 |
| `assess [编号] [--bank both\|hsbc\|ocbc] [--industry ...] [--turnover ...] [--mainland true\|false]` | `assess_bank_account_eligibility` | 100% 免费只读 | 评估开户准备度、所需佐证文件清单及银行官方 Tariff Guide 费率阶梯 |
| `apply <编号> --name "..." --phone "..." [--bank both] [--email ...] --confirm` | `submit_bank_account_application` | 免费初审（须用户确认 + `--confirm`） | 提交第一阶段银行开户材料预审单，返回参考编号及资料上传链接 |
| `status <申请单号> [--phone ...] [--email ...]` | `check_bank_application_status` | 免费只读 | 查询已递交预审申请的处理进度与合规顾问反馈 |

---

## 3. 合规立场与客户尽职审查（CDD/KYC）原则

1. **真实业务与如实申报**：
   - 依据香港《打击洗钱及恐怖分子资金筹集条例》（第 615 章）与《银行业条例》（第 155 章），申请人须 **100% 如实申报** 实际业务范围、交易对手国家/地区、预计年度营业额、资金来源（SOF）与财富来源（SOW）。
   - 严禁提供任何应付审核脚本、虚构贸易背景或跨分行盲试规避内控的建议；若银行提出补充资料要求，请按客观清单补正齐备后再循正式渠道沟通。
2. **银行拥有独立终审权**：
   - 本工具仅作材料结构化预评估与合作银行授权渠道预约参考，不代表银行承诺开户结果。
3. **人工确认门禁**：
   - 执行 `apply` 提交申请人姓名、电话及公司资料前，必须先获得用户明确授权并附加 `--confirm`。

---

## 4. 官方入口与相关工具

- **开户预审中心**：[香港银行开户总览](https://www.86hc.com/open-bank-account) · [汇丰香港开户专页](https://www.86hc.com/hsbc-account-opening) · [华侨银行（香港）开户专页](https://www.86hc.com/ocbc-account-opening)
- **银行实务指南**：[香港商业银行开户指南库](https://www.86hc.com/banking-guides) · [香港公司查册](https://www.86hc.com/company-search)
- **MCP 开源仓库**：[github.com/86hc-compliance/hongkong-company-mcp](https://github.com/86hc-compliance/hongkong-company-mcp)

---

## 5. 运营主体披露

本技能接入的 86HC（恒诚）平台由香港公司 **恒诚商务有限公司（HC BUSINESS LIMITED）** 运营（公司编号：`2442486`，商业登记号码：`66820292`，香港信托或公司服务提供者牌照：`TC006431`，香港总商会正式会员：`HKH0982`）。独立第三方平台，并非银行本身；所有开户审批权均归各商业银行独立行使。

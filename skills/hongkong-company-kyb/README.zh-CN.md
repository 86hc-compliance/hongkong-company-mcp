# 86HC 香港公司查册与全周期合规 Agent Skill — 发布与 `#28B 卖家之家` 上架包

> **目录定位**：`integrations/agent-skill/hongkong-company-kyb/`  
> **目标平台**：① **ClawHub** (`https://clawhub.ai`) · ② **腾讯 SkillHub** (`https://skillhub.cn`) · ③ **`#28B 卖家之家 Skill 商城`** (`https://skillhub.mjzj.com/publish`，实测 `62/62` 纯 Dofollow)  
> **上游说明**：`skillhub.mjzj.com/publish` 仅接受来自 `clawhub.ai` 或 `skillhub.cn` 的已发布技能链接；完成前二者任一公开发布并确认免登录 `HTTP 200` 后，即可免费提交至 `#28B` 提取信息上线。

---

## 一、快速发布至 ClawHub (`clawhub.ai`)

> **重要避坑提示**：ClawHub 网页端的 **GitHub 导入器**仅扫描登录个人账号名下**非 Fork 的公开仓库**，**不识别**组织仓（如 `86hc-compliance/*`）。因此推荐直接使用下方 **CLI 发布**或网页端上传文件夹方式。

```bash
# 1. 登录 ClawHub（使用 @86hc GitHub 账号 OAuth 授权，要求账号注册满 7 天）
npx --yes clawhub@latest login

# 2. 校验登录状态
npx --yes clawhub@latest whoami

# 3. 发布本技能文件夹（包含 SKILL.md 与 references/）
npx --yes clawhub@latest publish "c:\Users\yuer0\Desktop\antigravity\86HC\integrations\agent-skill\hongkong-company-kyb" \
  --slug hongkong-company-kyb \
  --name "86HC Hong Kong Company KYB & Compliance" \
  --version 1.4.0 \
  --changelog "Initial release: 12 verified 86HC MCP tools (company search, 8-digit BRN/UBI validation, Cap. 622 name check, Form NAR1 deadlines, HSBC/OCBC eligibility, and ICRIS filing index)."
```

发布成功后记下公开详情页链接（格式示例：`https://clawhub.ai/<owner>/hongkong-company-kyb`），确认免登录访问返回 `HTTP 200`。

---

## 二、同步发布至腾讯 SkillHub (`skillhub.cn`)

1. 打开 `https://skillhub.cn/` 并使用微信 / QQ / 手机号完成登录。
2. 选择网页端上传技能包（将 `hongkong-company-kyb/` 打包为包含顶层 `SKILL.md` 的 ZIP）或按官方指引执行 CLI `skillhub login` → `skillhub push` → `skillhub publish --visibility public`。
3. 记下公开详情页链接（格式示例：`https://skillhub.cn/skills/<slug>`）并确认免登录 `HTTP 200`。

---

## 三、提交至 `#28B 卖家之家 Skill 商城`（`https://skillhub.mjzj.com/publish`）

将上方任一已上线的 `clawhub.ai/...` 或 `skillhub.cn/skills/...` 链接填入「技能链接*」并点击「提取信息」，随后按以下已合规校对的简体文案补全：

| 字段 | 推荐填写内容 |
| :--- | :--- |
| **技能名称** | `香港公司查册与全周期合规助手（86HC MCP）` |
| **一句话简介** | `一站式香港公司设立核名、周年申报试算、汇丰/华侨银行开户预审与 394.3 万+ 企业查册调档（免 Key 免费试用）。` |
| **详细描述** | `面向跨境电商卖家、外贸财务与出海合规团队的香港公司全周期 Agent Skill，直连 86HC（恒诚，https://www.86hc.com/）官方 MCP 接口（https://www.86hc.com/mcp），免 API Key 即可试用。覆盖 12 项已验证工具：① 394.3 万+ 香港法团与 600 万+ 商业登记实时检索（按中英文名称、8 位商业登记号码 BRN/UBI 或历史 7 位公司注册编号查询）；② 美国 IRS Form W-8BEN-E 外国纳税人识别号（8 位 BRN）核验与公司现况排查；③ 公司拟用名查重（《公司条例》第 622 章）与设立费用试算（Form NNC1 + BRC）；④ 周年申报表（Form NAR1）42 天法定期限与阶梯罚款计算；⑤ 汇丰香港与华侨银行（香港）企业开户预审；⑥ 具有真实 ICRIS 条形码的官方存档文件索引与调阅下单（所有付费或申请操作均需用户明确确认）。由香港持牌信托或公司服务提供者恒诚商务有限公司（HC BUSINESS LIMITED，CR No.：2442486，BRN：66820292，TCSP：TC006431）运营维护。` |
| **官网 / 延伸链接** | `https://www.86hc.com/` · `https://www.86hc.com/company-search` · `https://www.86hc.com/company-annual-return` · `https://www.86hc.com/open-bank-account` |
| **分类建议** | `跨境合规 / 企业工具 / 效率办公` |
| **费用类型** | `免费 + 按项付费`（查册免费额度 + 免费核名/年报试算/开户预审，调档原件按香港官方与代办清单自愿下单） |
| **封面图标** | `wp-content/themes/HKQuery/images/86hc-logo-icon-1024.png`（官方原图，严禁重绘） |

---

## 四、上线后回填纪律

- 仅在 `clawhub.ai` / `skillhub.cn` / `skillhub.mjzj.com` 对应公开页**实测免登录 `HTTP 200`** 后，再更新 `docs/growth/DOMESTIC_BACKLINKS_TRACKER.md`（`#28B`）及站内结构化 `sameAs`。

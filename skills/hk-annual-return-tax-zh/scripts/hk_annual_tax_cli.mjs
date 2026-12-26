#!/usr/bin/env node
/**
 * 86HC — 香港公司周年申报（年审）逾期阶梯与利得税两级制速算 CLI（零外部依赖）
 * - 本地离线：两级制利得税、NAR1 42 天法定期限与较高登记费用阶梯、法定表格字典
 * - 在线实时核查固定指向官方 MCP 端点：https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc
 * - 下单操作强制要求 --confirm 人工确认参数
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RPC_URL = 'https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc';
const API_KEY = (process.env.HC86_API_KEY || process.env.HK_COMPANY_API_KEY || '').trim();
const __dirname = dirname(fileURLToPath(import.meta.url));
const FORMS_PATH = join(__dirname, '..', 'data', 'hk-cr-statutory-forms.json');
const BRC_1YR_TOTAL = 2350; // 2026/27: HK$ 2,200 registration fee + HK$ 150 PWIF levy
const BRC_LATE_PENALTY = 300;

function calcProfitsTax(rawProfit, connectedElected = true) {
  const profit = Number(rawProfit);
  if (!Number.isFinite(profit) || profit < 0) {
    throw new Error('应评税利润必须为非负数字（港元）。');
  }
  const threshold = 2000000;
  let tier1Tax = 0;
  let tier2Tax = 0;
  if (connectedElected) {
    const tier1Base = Math.min(profit, threshold);
    const tier2Base = Math.max(0, profit - threshold);
    tier1Tax = Math.round(tier1Base * 0.0825 * 100) / 100;
    tier2Tax = Math.round(tier2Base * 0.165 * 100) / 100;
  } else {
    tier2Tax = Math.round(profit * 0.165 * 100) / 100;
  }
  const totalTax = Math.round((tier1Tax + tier2Tax) * 100) / 100;
  const effRate = profit > 0 ? Math.round((totalTax / profit) * 10000) / 100 : 0;
  return {
    currency: 'HKD',
    assessable_profit_hkd: profit,
    two_tiered_elected: connectedElected,
    tier_1_rate: connectedElected ? '8.25% (first HK$ 2,000,000)' : 'N/A',
    tier_1_tax_hkd: tier1Tax,
    tier_2_rate: '16.5%',
    tier_2_tax_hkd: tier2Tax,
    total_profits_tax_hkd: totalTax,
    effective_tax_rate_pct: effRate,
    statutory_note: '依香港《税务条例》（第 112 章），关联实体集团内仅可提名 1 家享有首 200 万港元 8.25% 两级制税率；凡有营运或资金往来之有限公司须由香港执业会计师（CPA (Practising)）出具经审计财务报表与核数师报告并随 BIR51 报税表呈交，不可用零申报替代审计。'
  };
}

function parseIsoDate(s) {
  const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error(`日期格式须为 YYYY-MM-DD，收到：${s}`);
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (Number.isNaN(d.getTime())) throw new Error(`无效日期：${s}`);
  return d;
}

function fmtDate(d) {
  return d.toISOString().slice(0, 10);
}

function addMonthsClamped(dateUtc, months) {
  const y = dateUtc.getUTCFullYear();
  const m = dateUtc.getUTCMonth() + months;
  const day = dateUtc.getUTCDate();
  const targetYear = y + Math.floor(m / 12);
  const targetMonth = ((m % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay)));
}

function calcNar1(incDateStr, asOfStr) {
  const inc = parseIsoDate(incDateStr);
  const asOf = asOfStr ? parseIsoDate(asOfStr) : new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));

  let annivYear = asOf.getUTCFullYear();
  let anniv = addMonthsClamped(inc, (annivYear - inc.getUTCFullYear()) * 12);
  if (anniv > asOf) {
    annivYear -= 1;
    anniv = addMonthsClamped(inc, (annivYear - inc.getUTCFullYear()) * 12);
  }
  if (annivYear <= inc.getUTCFullYear()) {
    const firstAnniv = addMonthsClamped(inc, 12);
    const firstDeadline = new Date(firstAnniv.getTime() + 42 * 86400000);
    return {
      incorporation_date: fmtDate(inc),
      as_of_date: fmtDate(asOf),
      status: 'FIRST_YEAR_NOT_YET_DUE',
      next_anniversary_date: fmtDate(firstAnniv),
      statutory_42d_deadline: fmtDate(firstDeadline),
      cr_nar1_fee_hkd: 105,
      note: '成立未满 1 周年，首份周年申报表（Form NAR1）于首个成立周年日后 42 天内交付登记。'
    };
  }

  const deadline = new Date(anniv.getTime() + 42 * 86400000);
  const overdueDays = Math.max(0, Math.floor((asOf.getTime() - deadline.getTime()) / 86400000));
  const m3 = addMonthsClamped(anniv, 3);
  const m6 = addMonthsClamped(anniv, 6);
  const m9 = addMonthsClamped(anniv, 9);

  let tierLabel = '按期交付（周年日后 42 天内）';
  let crFee = 105;
  if (asOf > deadline && asOf <= m3) {
    tierLabel = '逾期：超过 42 天但不超过 3 个月';
    crFee = 870;
  } else if (asOf > m3 && asOf <= m6) {
    tierLabel = '逾期：超过 3 个月但不超过 6 个月';
    crFee = 1740;
  } else if (asOf > m6 && asOf <= m9) {
    tierLabel = '逾期：超过 6 个月但不超过 9 个月';
    crFee = 2610;
  } else if (asOf > m9) {
    tierLabel = '逾期：超过 9 个月';
    crFee = 3480;
  }

  const brcPenalty = overdueDays > 30 ? BRC_LATE_PENALTY : 0;
  return {
    incorporation_date: fmtDate(inc),
    as_of_date: fmtDate(asOf),
    most_recent_anniversary_date: fmtDate(anniv),
    statutory_42d_deadline: fmtDate(deadline),
    overdue_days_past_42d: overdueDays,
    cr_fee_tier: tierLabel,
    cr_nar1_fee_hkd: crFee,
    brc_1yr_renewal_fee_hkd: BRC_1YR_TOTAL,
    brc_reference_late_penalty_hkd: brcPenalty,
    estimated_statutory_total_hkd: crFee + BRC_1YR_TOTAL + brcPenalty,
    statutory_note: '私人股份有限公司依《公司（费用）规例》（第 622K 章）缴纳较高登记费用；商业登记证（BRC）实际续期与罚款以税务局缴款通知书为准；如需核查真实已交付 ICRIS 存档状态，请运行 inspect <公司编号>。'
  };
}

function lookupForms(code) {
  const raw = JSON.parse(readFileSync(FORMS_PATH, 'utf8'));
  const forms = raw.forms || [];
  if (!code) return { ordinance: raw.ordinance, count: forms.length, forms };
  const q = String(code).trim().toUpperCase();
  const hits = forms.filter((f) => f.form_code.toUpperCase() === q || f.name_zh_hans.includes(code) || f.name_en.toUpperCase().includes(q));
  return { ordinance: raw.ordinance, query: code, count: hits.length, forms: hits };
}

async function callMcpTool(toolName, toolArgs) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': '86HC-Annual-Tax-ZH-Skill/1.0.0 (+https://www.86hc.com/company-annual-return)'
  };
  if (API_KEY) {
    headers['Authorization'] = `Bearer ${API_KEY}`;
  }
  const res = await fetch(RPC_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Date.now(),
      method: 'tools/call',
      params: { name: toolName, arguments: toolArgs }
    })
  });
  if (!res.ok) {
    console.error(JSON.stringify({ error: `HTTP ${res.status}`, statusText: res.statusText }, null, 2));
    process.exit(1);
  }
  const data = await res.json();
  if (data.error) {
    console.error(JSON.stringify({ error: data.error }, null, 2));
    process.exit(1);
  }
  for (const item of data.result?.content || []) {
    if (item.type === 'text' && item.text) console.log(item.text);
    else console.log(JSON.stringify(item, null, 2));
  }
}

function parseFlags(args) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function printHelp() {
  console.log(`用法：node scripts/hk_annual_tax_cli.mjs <命令> [参数] [选项]

离线速算（零联网）：
  profits-tax <应评税利润HKD> [--connected-elected true|false]
  nar1-calc --inc-date YYYY-MM-DD [--as-of YYYY-MM-DD]
  forms [NAR1|NNC1|ND2A|ND2B|NSC1|NR1|NNC2|NDR1]

在线免费合规核查：
  inspect <编号或名称>                               实时核查周年日、逾期规费与 ICRIS 存档状态

下单操作（须用户明确确认并附 --confirm）：
  order <编号> --name "..." --phone "..." --email "..." [--tier 300|1000|2000|10000] --confirm`);
}

async function main() {
  const [, , command, ...rest] = process.argv;
  const { positional, flags } = parseFlags(rest);
  const lang = flags.lang === 'tc' || flags.lang === 'en' ? flags.lang : 'sc';

  if (!command || command === '--help' || command === '-h') {
    printHelp();
    process.exit(0);
  }

  switch (command) {
    case 'profits-tax': {
      if (positional[0] === undefined) throw new Error('请提供应评税利润金额（港元）。');
      const elected = flags['connected-elected'] === undefined
        ? true
        : String(flags['connected-elected']).toLowerCase() !== 'false';
      console.log(JSON.stringify(calcProfitsTax(positional[0], elected), null, 2));
      break;
    }
    case 'nar1-calc': {
      if (!flags['inc-date']) throw new Error('请提供 --inc-date YYYY-MM-DD。');
      console.log(JSON.stringify(calcNar1(flags['inc-date'], flags['as-of']), null, 2));
      break;
    }
    case 'forms': {
      console.log(JSON.stringify(lookupForms(positional[0]), null, 2));
      break;
    }
    case 'inspect': {
      if (!positional[0]) throw new Error('请提供公司编号或名称。');
      await callMcpTool('inspect_annual_return_compliance', { identifier: positional[0], lang });
      break;
    }
    case 'order': {
      if (!flags.confirm) {
        console.error('已拦截：order 会创建周年申报付费订单。请先取得用户明确确认并附加 --confirm。');
        process.exit(2);
      }
      if (!positional[0] || !flags.name || !flags.phone || !flags.email) {
        throw new Error('请提供公司编号、--name、--phone 与 --email。');
      }
      await callMcpTool('create_annual_return_order', {
        identifier: positional[0],
        client_name: String(flags.name),
        client_phone: String(flags.phone),
        client_email: String(flags.email),
        service_tier: String(flags.tier || '300'),
        pay_method: String(flags['pay-method'] || 'auto'),
        lang
      });
      break;
    }
    default:
      console.error(`未知命令：${command}\n`);
      printHelp();
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});

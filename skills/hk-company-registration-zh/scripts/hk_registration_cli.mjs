#!/usr/bin/env node
/**
 * 86HC — 香港公司注册核名与设立费用测算 CLI（零外部依赖）
 * - 在线核名固定指向官方 MCP 端点：https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc
 * - 本地离线 fee-quote：2026/27 香港私人股份有限公司官方规费与服务档位测算
 * - 本地离线 building-check：香港前 50 高密度注册商业大厦名单检索
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RPC_URL = 'https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc';
const API_KEY = (process.env.HC86_API_KEY || process.env.HK_COMPANY_API_KEY || '').trim();
const __dirname = dirname(fileURLToPath(import.meta.url));
const BUILDINGS_PATH = join(__dirname, '..', 'data', 'hk-buildings-top50.json');

const SERVICE_TIERS = {
  self: { code: 'INC_TIER_600', label: '线上自助办理档（电邮支持）', service_fee_hkd: 600 },
  standard: { code: 'INC_TIER_2000', label: '1v1 专属合规顾问档', service_fee_hkd: 2000 },
  vip: { code: 'INC_TIER_5000', label: '高级 1v1 顾问全托管档', service_fee_hkd: 5000 }
};

function calcFeeQuote(mode = 'electronic', tierKey = 'self') {
  const isPaper = String(mode).toLowerCase() === 'paper';
  const crFee = isPaper ? 1720 : 1545;
  const brcRegFee = 2200;
  const brcLevy = 150;
  const brcTotal = brcRegFee + brcLevy;
  const govTotal = crFee + brcTotal;
  const tier = SERVICE_TIERS[String(tierKey).toLowerCase()] || SERVICE_TIERS.self;

  return {
    currency: 'HKD',
    fiscal_period: '2026/27',
    filing_mode: isPaper ? 'paper' : 'electronic (e-Registry)',
    government_fees: {
      cr_nnc1_fee_hkd: crFee,
      brc_1yr_registration_fee_hkd: brcRegFee,
      brc_pwif_levy_hkd: brcLevy,
      brc_1yr_total_hkd: brcTotal,
      gov_total_hkd: govTotal
    },
    selected_service_tier: tier,
    all_service_tiers: Object.values(SERVICE_TIERS),
    estimated_total_with_selected_tier_hkd: govTotal + tier.service_fee_hkd,
    note: '政府官费依据公司注册处（第 622K 章）与税务局商业登记署（第 310 章）2026/27 年度基准列示；成立后将获发公司注册证明书（CI）及商业登记证（BRC），自 2023-12-27 起新成立公司统一以 8 位商业登记号码（BRN/UBI）识别。'
  };
}

function checkBuilding(keyword) {
  const raw = JSON.parse(readFileSync(BUILDINGS_PATH, 'utf8'));
  const list = raw.data || [];
  const q = String(keyword || '').trim().toLowerCase();
  const matches = q
    ? list.filter((b) => [b.name_en, b.name_zh_hant, b.name_zh_hans, b.district_en, b.district_zh_hans, b.building_slug].join(' ').toLowerCase().includes(q))
    : list.slice(0, 10);

  return {
    dataset: 'Top 50 Hong Kong Commercial Buildings by Registered Corporate Density',
    snapshot_date: raw.metadata?.snapshot_date || '2026-10-28',
    query: keyword || '(top 10)',
    matched_count: matches.length,
    results: matches.map((b) => ({
      rank: b.rank,
      name_zh_hans: b.name_zh_hans,
      name_zh_hant: b.name_zh_hant,
      name_en: b.name_en,
      district: b.district_zh_hans,
      registered_entities_count: b.registered_entities_count,
      density_note: b.registered_entities_count >= 10000
        ? '超高密度注册地址（>=10,000 家法团），部分商业银行开户尽职审查时会要求补充实际经营办公证明。'
        : '高密度注册商业大厦（位列全港前 50），建议同时备妥真实业务地址与运营佐证材料。',
      directory_url: b.directory_url_sc
    }))
  };
}

async function callMcpTool(toolName, toolArgs) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': '86HC-Registration-ZH-Skill/1.0.0 (+https://www.86hc.com/company-incorporation)'
  };
  if (API_KEY) headers['Authorization'] = `Bearer ${API_KEY}`;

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
  console.log(`用法：node scripts/hk_registration_cli.mjs <命令> [参数] [选项]

在线免费核名（100% 免费，免 Key）：
  name-check [--en "英文公司名"] [--zh "中文公司名"]

离线工具（零联网）：
  fee-quote [--mode electronic|paper] [--tier self|standard|vip]
  building-check [商业大厦名称关键词]`);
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
    case 'name-check': {
      const args = { lang };
      if (flags.en) args.name_en = String(flags.en);
      if (flags.zh) args.name_zh = String(flags.zh);
      if (!args.name_en && !args.name_zh && positional.length > 0) {
        const joined = positional.join(' ').trim();
        if (/[\u4e00-\u9fff]/.test(joined)) args.name_zh = joined;
        else args.name_en = joined;
      }
      if (!args.name_en && !args.name_zh) throw new Error('请提供 --en 和/或 --zh 拟用公司名称。');
      await callMcpTool('check_company_name_availability', args);
      break;
    }
    case 'fee-quote': {
      console.log(JSON.stringify(calcFeeQuote(flags.mode || 'electronic', flags.tier || 'self'), null, 2));
      break;
    }
    case 'building-check': {
      console.log(JSON.stringify(checkBuilding(positional.join(' ')), null, 2));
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

#!/usr/bin/env node
/**
 * 86HC — 香港银行开户预审与 SWIFT 结算码速查 CLI（零外部依赖）
 * - 本地离线查询 data/hk-bank-clearing-swift-codes.json（12 家主流香港商业银行与数字银行）
 * - 在线评估固定指向官方 MCP 端点：https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc
 * - 提交预审申请强制要求 --confirm 人工确认参数
 */

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RPC_URL = 'https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc';
const API_KEY = (process.env.HC86_API_KEY || process.env.HK_COMPANY_API_KEY || '').trim();
const __dirname = dirname(fileURLToPath(import.meta.url));
const BANKS_PATH = join(__dirname, '..', 'data', 'hk-bank-clearing-swift-codes.json');

function loadBanks() {
  const raw = JSON.parse(readFileSync(BANKS_PATH, 'utf8'));
  return { meta: raw, banks: raw.banks || [] };
}

function lookupBanks(query) {
  const { meta, banks } = loadBanks();
  const q = String(query || '').trim().toLowerCase();
  const qPad = /^\d{1,3}$/.test(q) ? q.padStart(3, '0') : q;
  const matches = banks.filter((b) => {
    const haystack = [
      b.clearing_code,
      b.swift_bic,
      b.name_zh_hans,
      b.name_zh_hant,
      b.name_en,
      b.short_name
    ].join(' ').toLowerCase();
    return haystack.includes(q) || b.clearing_code === qPad;
  });
  return {
    source: 'HKMA & HKICL (compiled by 86HC)',
    snapshot_date: meta.snapshot_date,
    query,
    count: matches.length,
    results: matches
  };
}

async function callMcpTool(toolName, toolArgs) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': '86HC-Bank-ZH-Skill/1.0.0 (+https://www.86hc.com/open-bank-account)'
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
  console.log(`用法：node scripts/hk_bank_cli.mjs <命令> [参数] [选项]

离线银行结算码查询（零联网）：
  swift-lookup <银行编号|SWIFT|银行名>               检索香港银行 3 位编号与 SWIFT BIC
  swift-list                                         列出全部 12 家收录香港银行代码

在线开户预审（100% 免费，免 Key）：
  assess [公司编号] [--bank both|hsbc|ocbc] [--industry EXPORT_TRADE] [--turnover 1M_TO_3M] [--mainland true|false]
  status <预审单号> [--phone ...] [--email ...] [--token ...]

提交第一阶段开户预审单（须用户明确确认并附 --confirm）：
  apply <公司编号> --name "..." --phone "..." [--bank both|hsbc|ocbc] [--email ...] --confirm`);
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
    case 'swift-lookup': {
      const q = positional.join(' ').trim();
      if (!q) throw new Error('请提供银行编号、SWIFT BIC 或银行名称。');
      console.log(JSON.stringify(lookupBanks(q), null, 2));
      break;
    }
    case 'swift-list': {
      const { meta, banks } = loadBanks();
      console.log(JSON.stringify({ snapshot_date: meta.snapshot_date, count: banks.length, banks }, null, 2));
      break;
    }
    case 'assess': {
      const args = { lang };
      if (positional[0]) args.identifier = positional[0];
      if (flags.bank) args.bank_target = String(flags.bank);
      if (flags.industry) args.industry = String(flags.industry);
      if (flags.turnover) args.annual_turnover_usd = String(flags.turnover);
      if (flags.mainland !== undefined) {
        args.has_mainland_entity = String(flags.mainland).toLowerCase() === 'true';
      }
      await callMcpTool('assess_bank_account_eligibility', args);
      break;
    }
    case 'apply': {
      if (!flags.confirm) {
        console.error('已拦截：apply 会提交银行开户预审申请单。请先取得用户明确确认并附加 --confirm。');
        process.exit(2);
      }
      if (!positional[0] || !flags.name || !flags.phone) {
        throw new Error('请提供公司编号、--name 与 --phone。');
      }
      const args = {
        identifier: positional[0],
        contact_name: String(flags.name),
        contact_phone: String(flags.phone),
        bank_target: String(flags.bank || 'both'),
        lang
      };
      if (flags.email) args.contact_email = String(flags.email);
      await callMcpTool('submit_bank_account_application', args);
      break;
    }
    case 'status': {
      if (!positional[0]) throw new Error('请提供预审申请单号。');
      const args = { order_id: positional[0], lang };
      if (flags.phone) args.contact_phone = String(flags.phone);
      if (flags.email) args.contact_email = String(flags.email);
      if (flags.token) args.token = String(flags.token);
      await callMcpTool('check_bank_application_status', args);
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

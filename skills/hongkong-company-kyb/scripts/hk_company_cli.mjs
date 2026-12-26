#!/usr/bin/env node
/**
 * 86HC — Hong Kong Company KYB, Filing & Compliance CLI (Zero External Dependencies)
 * Connects directly to the hardcoded 86HC hosted MCP endpoint:
 *   https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc
 *
 * Security design:
 * - Target endpoint is hardcoded to prevent SSRF / arbitrary host redirection.
 * - Optional API key is read from HC86_API_KEY or HK_COMPANY_API_KEY only when calling 86hc.com.
 * - Paid/submission actions require explicit --confirm flag (human-in-the-loop gate).
 *
 * Operated by HC BUSINESS LIMITED (CR No.: 2442486, BRN/UBI: 66820292, TCSP Licence: TC006431)
 */

const RPC_URL = 'https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc';
const API_KEY = (process.env.HC86_API_KEY || process.env.HK_COMPANY_API_KEY || '').trim();

async function callMcpTool(toolName, toolArgs) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': '86HC-Agent-Skill-CLI/1.4.1 (+https://www.86hc.com/en/due-diligence)'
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

  const content = data.result?.content || [];
  for (const item of content) {
    if (item.type === 'text' && item.text) {
      console.log(item.text);
    } else {
      console.log(JSON.stringify(item, null, 2));
    }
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

function requireConfirm(flags, actionLabel) {
  if (!flags.confirm) {
    console.error(
      `Refused: "${actionLabel}" initiates an order, payment link, or application submission.\n` +
      `Obtain explicit user confirmation first, then re-run with --confirm.`
    );
    process.exit(2);
  }
}

function parseLang(flagVal) {
  const v = String(flagVal || 'en').toLowerCase();
  return v === 'sc' || v === 'tc' || v === 'en' ? v : 'en';
}

function printHelp() {
  console.log(`Usage: node scripts/hk_company_cli.mjs <command> [args] [options]

Read-only & 100% Free Assessment Commands:
  search <query> [--limit 5] [--lang en|sc|tc]
  details <id1> [id2 ...] [--lang en|sc|tc]                 (1-10 companies per batch)
  filings <identifier> [--form NAR1] [--lang en|sc|tc]
  name-check [--en "NAME"] [--zh "名称"] [--lang en|sc|tc]
  annual-return <identifier> [--lang en|sc|tc]
  bank-assess [identifier] [--bank both|hsbc|ocbc] [--industry EXPORT_TRADE] [--turnover 1M_TO_3M] [--mainland true|false] [--lang en|sc|tc]
  order-status <order_sn> [--lang en|sc|tc]
  bank-status <order_id> [--phone ...] [--email ...] [--token ...] [--lang en|sc|tc]
  credits [check_balance] [--lang en|sc|tc]

Mutating / Paid Commands (require explicit user confirmation + --confirm):
  order-filing <identifier> --doc <CODE|BARCODE> [--email ...] [--pay-method auto] [--lang en|sc|tc] --confirm
  order-annual-return <identifier> --name "..." --phone "..." --email "..." [--tier 300|1000|2000|10000] [--pay-method auto] [--lang en|sc|tc] --confirm
  bank-apply <identifier> --name "..." --phone "..." [--bank both|hsbc|ocbc] [--email ...] [--lang en|sc|tc] --confirm
  credits buy_100_credits [--pay-method auto] [--lang en|sc|tc] --confirm`);
}

async function main() {
  const [, , command, ...rest] = process.argv;
  const { positional, flags } = parseFlags(rest);
  const lang = parseLang(flags.lang);

  if (!command || command === '--help' || command === '-h') {
    printHelp();
    process.exit(0);
  }

  switch (command) {
    case 'search': {
      const query = positional.join(' ').trim();
      if (!query) throw new Error('Missing search query.');
      const limit = flags.limit ? Math.min(20, Math.max(1, parseInt(flags.limit, 10) || 5)) : 5;
      await callMcpTool('search_companies', { query, limit, lang });
      break;
    }
    case 'details': {
      if (positional.length === 0) throw new Error('Provide 1 to 10 company identifiers.');
      const companies = positional.slice(0, 10);
      await callMcpTool('batch_get_company_details', { companies, lang });
      break;
    }
    case 'filings': {
      const identifier = positional[0];
      if (!identifier) throw new Error('Missing company identifier.');
      const args = { identifier, lang };
      if (flags.form) args.form_code = String(flags.form);
      await callMcpTool('get_company_filings', args);
      break;
    }
    case 'name-check': {
      const args = { lang };
      if (flags.en) args.name_en = String(flags.en);
      if (flags.zh) args.name_zh = String(flags.zh);
      if (!args.name_en && !args.name_zh && positional.length > 0) {
        const joined = positional.join(' ').trim();
        if (/[\u4e00-\u9fff]/.test(joined)) args.name_zh = joined;
        else args.name_en = joined;
      }
      if (!args.name_en && !args.name_zh) throw new Error('Provide --en and/or --zh proposed company name.');
      await callMcpTool('check_company_name_availability', args);
      break;
    }
    case 'annual-return': {
      const identifier = positional[0];
      if (!identifier) throw new Error('Missing company identifier.');
      await callMcpTool('inspect_annual_return_compliance', { identifier, lang });
      break;
    }
    case 'bank-assess': {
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
    case 'order-filing': {
      requireConfirm(flags, 'order-filing');
      const identifier = positional[0];
      if (!identifier || !flags.doc) throw new Error('Provide <identifier> and --doc <doc_code_or_barcode>.');
      const docVal = String(flags.doc);
      const args = {
        identifier,
        pay_method: String(flags['pay-method'] || 'auto'),
        lang
      };
      if (/^[A-Z0-9-]{10,}$/i.test(docVal) && /\d/.test(docVal) && !/^(NAR1|NNC1|ND2A|NSC1|CREDIT_)/i.test(docVal)) {
        args.barcode = docVal;
      } else {
        args.doc_code = docVal.toUpperCase();
      }
      if (flags.email) args.email = String(flags.email);
      await callMcpTool('create_filing_order', args);
      break;
    }
    case 'order-status': {
      const orderSn = positional[0];
      if (!orderSn) throw new Error('Missing order_sn.');
      await callMcpTool('check_filing_order_status', { order_sn: orderSn, lang });
      break;
    }
    case 'order-annual-return': {
      requireConfirm(flags, 'order-annual-return');
      const identifier = positional[0];
      if (!identifier || !flags.name || !flags.phone || !flags.email) {
        throw new Error('Provide <identifier>, --name, --phone, and --email.');
      }
      await callMcpTool('create_annual_return_order', {
        identifier,
        client_name: String(flags.name),
        client_phone: String(flags.phone),
        client_email: String(flags.email),
        service_tier: String(flags.tier || '300'),
        pay_method: String(flags['pay-method'] || 'auto'),
        lang
      });
      break;
    }
    case 'bank-apply': {
      requireConfirm(flags, 'bank-apply');
      const identifier = positional[0];
      if (!identifier || !flags.name || !flags.phone) {
        throw new Error('Provide <identifier>, --name, and --phone.');
      }
      const args = {
        identifier,
        contact_name: String(flags.name),
        contact_phone: String(flags.phone),
        bank_target: String(flags.bank || 'both'),
        lang
      };
      if (flags.email) args.contact_email = String(flags.email);
      await callMcpTool('submit_bank_account_application', args);
      break;
    }
    case 'bank-status': {
      const orderId = positional[0];
      if (!orderId) throw new Error('Missing bank application order_id.');
      const args = { order_id: orderId, lang };
      if (flags.phone) args.contact_phone = String(flags.phone);
      if (flags.email) args.contact_email = String(flags.email);
      if (flags.token) args.token = String(flags.token);
      await callMcpTool('check_bank_application_status', args);
      break;
    }
    case 'credits': {
      const action = positional[0] || 'check_balance';
      if (action === 'buy_100_credits') {
        requireConfirm(flags, 'credits buy_100_credits');
      }
      await callMcpTool('manage_account_credits', {
        action,
        pay_method: String(flags['pay-method'] || 'auto'),
        lang
      });
      break;
    }
    default:
      console.error(`Unknown command: ${command}\n`);
      printHelp();
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});

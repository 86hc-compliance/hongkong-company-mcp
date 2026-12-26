#!/usr/bin/env node
/**
 * 86HC — 香港公司查册与商业登记核验 CLI（零外部依赖）
 * - 本地离线 validate-id：校验 8 位 BRN/UBI、旧制 7 位 CR No.（≤3352767）与非香港公司 F 编号
 * - 线上调用固定指向官方 MCP 端点：https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc
 * - 付费下单操作强制要求 --confirm 人工确认参数
 */

const RPC_URL = 'https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc';
const API_KEY = (process.env.HC86_API_KEY || process.env.HK_COMPANY_API_KEY || '').trim();
const MAX_LEGACY_CR = 3352767;

async function callMcpTool(toolName, toolArgs) {
  const headers = {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'User-Agent': '86HC-Search-ZH-Skill/1.0.0 (+https://www.86hc.com/company-search)'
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

function validateIdOffline(raw) {
  const input = String(raw || '').trim();
  const upper = input.toUpperCase();
  const branchMatch = upper.match(/^(\d{8})-(\d{3})$/);
  const compact = upper.replace(/[\s-]/g, '');

  if (branchMatch) {
    const brn = branchMatch[1];
    const branch = branchMatch[2];
    return {
      input,
      kind: 'HK_BRN_WITH_BRANCH',
      valid_format: true,
      brn_8digit: brn,
      branch_code: branch,
      w8bene_line_9b_tin: brn,
      note: '商业登记证（BRC）前 8 位即唯一业务识别码（UBI/BRN）；填报美国 IRS Form W-8BEN-E 第 I 部分第 9b 栏时应填写前 8 位数字（不含分行码）。'
    };
  }

  if (/^\d{8}$/.test(compact)) {
    return {
      input,
      kind: 'HK_BRN_UBI',
      valid_format: true,
      brn_8digit: compact,
      w8bene_line_9b_tin: compact,
      note: '符合香港 8 位商业登记号码（BRN/UBI）格式。2023-12-27 起新成立公司仅持有 8 位 BRN，旧制 7 位 CR No. 留空属法定正常情况。'
    };
  }

  if (/^F\d{7}$/.test(compact)) {
    return {
      input,
      kind: 'NON_HK_COMPANY_CR',
      valid_format: true,
      cr_no: compact,
      note: '符合《公司条例》（第 622 章）第 16 部注册非香港公司编号格式（F + 7 位数字）。如填报 W-8BEN-E，仍须另行核验 8 位商业登记号码（BRN）。'
    };
  }

  if (/^C\d{1,7}$/.test(compact)) {
    return {
      input,
      kind: 'TEMP_UNREGISTERED_BRN_REF',
      valid_format: false,
      note: '属尚未申领商业登记证的历史法团临时索引号（C + 公司编号），并非正式商业登记号码，不可用作税务识别号。'
    };
  }

  if (/^\d{1,7}$/.test(compact)) {
    const num = parseInt(compact, 10);
    if (num >= 1 && num <= MAX_LEGACY_CR) {
      return {
        input,
        kind: 'LEGACY_HK_CR_NO',
        valid_format: true,
        cr_no_padded: compact.padStart(7, '0'),
        w8bene_usable: false,
        note: `符合旧制 7 位香港公司编号（CR No.，范围 0000001–${MAX_LEGACY_CR}，已于 2023-12-26 停发）。切勿将 CR No. 当作税务识别号填报 W-8BEN-E；请调用 search 或 details 获取对应 8 位 BRN。`
      };
    }
    return {
      input,
      kind: 'INVALID_POST_UBI_CR',
      valid_format: false,
      note: `编号 ${num} 超出旧制 CR No. 停发上限（${MAX_LEGACY_CR}）。2023-12-27 起香港不再签发 7 位 CR No.，新成立公司请改查 8 位商业登记号码（BRN/UBI）。`
    };
  }

  return {
    input,
    kind: 'UNKNOWN_OR_COMPANY_NAME',
    valid_format: false,
    note: '未识别为标准香港法定编号，如为公司中英文名称，请直接运行 search "<公司名称>" 实时检索。'
  };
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
  console.log(`用法：node scripts/hk_search_cli.mjs <命令> [参数] [选项]

离线校验（零联网）：
  validate-id <BRN|CR|F编号>                         校验 8 位 BRN/UBI 与旧制 7 位 CR No.

在线查询（免 Key 免费试用，默认简体中文）：
  search <中英文名|BRN|CR> [--limit 5]               检索 394.3 万+ 香港法团
  details <id1> [id2 ...]                            批量查询 1–10 家法定档案详情
  filings <编号或名称> [--form NAR1]                 查阅真实 ICRIS 存档文件索引与条形码
  order-status <订单号>                              查询官方文件调阅订单状态

下单操作（须用户明确确认并附 --confirm）：
  order-filing <编号> --doc <代码|条形码> [--email ...] [--pay-method auto] --confirm`);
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
    case 'validate-id': {
      if (!positional[0]) throw new Error('请提供待校验的香港公司编号或商业登记号码。');
      console.log(JSON.stringify(validateIdOffline(positional[0]), null, 2));
      break;
    }
    case 'search': {
      const query = positional.join(' ').trim();
      if (!query) throw new Error('请提供搜索关键词。');
      const limit = flags.limit ? Math.min(20, Math.max(1, parseInt(flags.limit, 10) || 5)) : 5;
      await callMcpTool('search_companies', { query, limit, lang });
      break;
    }
    case 'details': {
      if (positional.length === 0) throw new Error('请提供 1 至 10 个公司编号或名称。');
      await callMcpTool('batch_get_company_details', { companies: positional.slice(0, 10), lang });
      break;
    }
    case 'filings': {
      if (!positional[0]) throw new Error('请提供公司编号或名称。');
      const args = { identifier: positional[0], lang };
      if (flags.form) args.form_code = String(flags.form);
      await callMcpTool('get_company_filings', args);
      break;
    }
    case 'order-filing': {
      if (!flags.confirm) {
        console.error('已拦截：order-filing 会创建付费调阅订单。请先取得用户明确确认，再附加 --confirm 执行。');
        process.exit(2);
      }
      if (!positional[0] || !flags.doc) throw new Error('请提供公司编号及 --doc <文件代码或条形码>。');
      const docVal = String(flags.doc);
      const args = {
        identifier: positional[0],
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
      if (!positional[0]) throw new Error('请提供订单号。');
      await callMcpTool('check_filing_order_status', { order_sn: positional[0], lang });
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

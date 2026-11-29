#!/usr/bin/env python3
"""
Hong Kong Company MCP Server (com.86hc/hongkong-company)
========================================================
Official Python Stdio MCP Bridge for 86HC (https://www.86hc.com)
— operated by HC BUSINESS LIMITED (BRN: 66820292, Licensed TCSP: TC006431).

Zero external dependencies — runs out-of-the-box via `uvx hongkong-company-mcp`
or `pip install hongkong-company-mcp` on Python 3.8+.

Transparently bridges JSON-RPC 2.0 stdio messages directly to 86hc.com's
production Streamable HTTP MCP gateway (`/wp-json/hkquery/v1/mcp/rpc`), ensuring
100% parity across all 12 tools, 3 built-in prompts, and 2 built-in resources.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Optional

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")
if hasattr(sys.stdin, "reconfigure"):
    sys.stdin.reconfigure(encoding="utf-8")

DEFAULT_RPC_URL = "https://www.86hc.com/wp-json/hkquery/v1/mcp/rpc"
API_RPC_URL = (os.getenv("HK_COMPANY_RPC_URL") or DEFAULT_RPC_URL).strip()
API_KEY = (os.getenv("HK_COMPANY_API_KEY") or os.getenv("HKQUERY_API_KEY") or "").strip()


class _SameHostRedirectHandler(urllib.request.HTTPRedirectHandler):
    """Refuse cross-host redirects so optional API key headers never leak."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        orig_host = urllib.parse.urlparse(req.full_url).netloc.lower()
        next_parts = urllib.parse.urlparse(urllib.parse.urljoin(req.full_url, newurl))
        if next_parts.scheme not in ("https", "http") or next_parts.netloc.lower() != orig_host:
            raise urllib.error.HTTPError(
                newurl, code, f"Refused cross-host redirect to {next_parts.netloc}", headers, fp
            )
        return super().redirect_request(req, fp, code, msg, headers, newurl)


_HTTP_OPENER = urllib.request.build_opener(_SameHostRedirectHandler)


def _build_headers() -> dict[str, str]:
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "User-Agent": "HongKongCompany-MCP-Python/1.4.0 (+https://www.86hc.com)",
    }
    if API_KEY:
        headers["X-API-Key"] = API_KEY
        headers["X-86HC-API-Key"] = API_KEY
        headers["Authorization"] = f"Bearer {API_KEY}"
    return headers


def _write_json_line(payload: dict[str, Any] | list[Any]) -> None:
    sys.stdout.write(json.dumps(payload, ensure_ascii=False) + "\n")
    sys.stdout.flush()


def _forward_rpc_message(msg: Any) -> Optional[dict[str, Any] | list[Any]]:
    msg_id = msg.get("id") if isinstance(msg, dict) else None
    method = str(msg.get("method", "")) if isinstance(msg, dict) else ""
    is_notification = isinstance(msg, dict) and (
        method.startswith("notifications/") or msg_id is None
    )

    data_bytes = json.dumps(msg, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        API_RPC_URL,
        data=data_bytes,
        headers=_build_headers(),
        method="POST",
    )

    try:
        with _HTTP_OPENER.open(req, timeout=30) as resp:
            if resp.status == 204 or is_notification:
                return None
            raw_body = resp.read().decode("utf-8", errors="replace").strip()
            if not raw_body:
                return None
            return json.loads(raw_body)
    except urllib.error.HTTPError as http_err:
        if is_notification:
            return None
        err_msg = f"HTTP {http_err.code}"
        try:
            err_body = http_err.read().decode("utf-8", errors="replace")
            err_json = json.loads(err_body)
            err_msg = (
                (err_json.get("error") or {}).get("message")
                or err_json.get("message")
                or err_msg
            )
        except Exception:
            pass
        return {
            "jsonrpc": "2.0",
            "id": msg_id,
            "error": {"code": -32603, "message": f"86hc.com MCP HTTP error: {err_msg}"},
        }
    except Exception as exc:
        if is_notification:
            return None
        return {
            "jsonrpc": "2.0",
            "id": msg_id,
            "error": {
                "code": -32603,
                "message": f"86hc.com MCP gateway connection error: {exc}",
            },
        }


def main() -> None:
    """Zero-dependency MCP JSON-RPC 2.0 stdio transport loop."""
    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue
        try:
            msg = json.loads(line)
        except Exception:
            continue

        reply = _forward_rpc_message(msg)
        if reply is not None:
            _write_json_line(reply)


if __name__ == "__main__":
    main()

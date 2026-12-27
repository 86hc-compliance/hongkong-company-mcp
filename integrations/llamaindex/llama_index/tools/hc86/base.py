"""LlamaIndex BaseToolSpec calling read-only tools on https://www.86hc.com/mcp."""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Any, Callable

from llama_index.core.tools.tool_spec.base import BaseToolSpec

try:
    import httpx
except ImportError:  # pragma: no cover - optional fallback for minimal test envs
    httpx = None  # type: ignore[assignment]

DEFAULT_MCP_ENDPOINT = "https://www.86hc.com/mcp"


class MCPClientError(RuntimeError):
    """Raised when the 86hc.com MCP endpoint returns an HTTP or JSON-RPC error."""


class HKCompanyToolSpec(BaseToolSpec):
    """Read-only Hong Kong statutory search, ICRIS filing, and bank KYC ToolSpec."""

    spec_functions = [
        "search_companies",
        "batch_get_company_details",
        "get_company_filings",
        "check_company_name_availability",
        "inspect_annual_return_compliance",
        "assess_bank_account_eligibility",
    ]

    def __init__(
        self,
        api_key: str | None = None,
        endpoint: str = DEFAULT_MCP_ENDPOINT,
        timeout: float = 30.0,
        transport: Callable[[str, dict[str, str], dict[str, Any], float], dict[str, Any]] | None = None,
    ) -> None:
        self.api_key = api_key if api_key is not None else os.getenv("HK_COMPANY_API_KEY")
        self.endpoint = endpoint.rstrip("/")
        self.timeout = timeout
        self._transport = transport

    def search_companies(self, query: str, limit: int = 5, lang: str = "auto") -> str:
        """Search 3.94M+ Hong Kong corporations by English/Chinese name, 8-digit BRN/UBI, or 7-digit CR No."""
        return self._call_mcp("search_companies", query=query, limit=limit, lang=lang)

    def batch_get_company_details(self, companies: list[str], lang: str = "auto") -> str:
        """Retrieve full statutory profiles (including 8-digit BRN Foreign TIN, CR No., registered office, and former names) for 1-10 companies."""
        return self._call_mcp("batch_get_company_details", companies=companies, lang=lang)

    def get_company_filings(
        self,
        identifier: str,
        form_code: str | None = None,
        lang: str = "auto",
    ) -> str:
        """Retrieve authentic Companies Registry (ICRIS) filing indexes with barcodes and form codes (NAR1, NNC1, ND2A, NSC1, AA)."""
        return self._call_mcp("get_company_filings", identifier=identifier, form_code=form_code, lang=lang)

    def check_company_name_availability(
        self,
        name_en: str | None = None,
        name_zh: str | None = None,
        lang: str = "en",
    ) -> str:
        """Free Cap. 622 Hong Kong company name collision check, Cap. 622A/B restricted word audit, and 2026 NNC1 + BRC fee quote."""
        return self._call_mcp("check_company_name_availability", name_en=name_en, name_zh=name_zh, lang=lang)

    def inspect_annual_return_compliance(self, identifier: str, lang: str = "en") -> str:
        """Free Form NAR1 Annual Return 42-day statutory deadline check, late penalty tiering, and IRD BRC renewal estimate."""
        return self._call_mcp("inspect_annual_return_compliance", identifier=identifier, lang=lang)

    def assess_bank_account_eligibility(
        self,
        identifier: str | None = None,
        bank_target: str = "both",
        industry: str | None = None,
        has_mainland_entity: bool | None = None,
        annual_turnover_usd: str | None = None,
        lang: str = "auto",
    ) -> str:
        """Free Hong Kong corporate bank account eligibility pre-screening and tariff comparison for HSBC HK and OCBC HK."""
        return self._call_mcp(
            "assess_bank_account_eligibility",
            identifier=identifier,
            bank_target=bank_target,
            industry=industry,
            has_mainland_entity=has_mainland_entity,
            annual_turnover_usd=annual_turnover_usd,
            lang=lang,
        )

    def _call_mcp(self, name: str, **arguments: Any) -> str:
        cleaned = {k: v for k, v in arguments.items() if v is not None}
        if self.api_key and "api_key" not in cleaned:
            cleaned["api_key"] = self.api_key

        payload: dict[str, Any] = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {"name": name, "arguments": cleaned},
        }
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
        }
        if self.api_key:
            headers["X-API-Key"] = self.api_key

        data = self._post_json(payload, headers)
        if "error" in data:
            err = data["error"]
            raise MCPClientError(f"MCP error {err.get('code')}: {err.get('message')}")

        result = data.get("result") or {}
        if result.get("isError"):
            raise MCPClientError(self._extract_text(result))
        return self._extract_text(result)

    def _post_json(self, payload: dict[str, Any], headers: dict[str, str]) -> dict[str, Any]:
        if self._transport is not None:
            return self._transport(self.endpoint, headers, payload, self.timeout)

        if httpx is not None:
            with httpx.Client(timeout=self.timeout, follow_redirects=True) as client:
                resp = client.post(self.endpoint, headers=headers, json=payload)
                resp.raise_for_status()
                return resp.json()

        req = urllib.request.Request(
            self.endpoint,
            data=json.dumps(payload).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            body = exc.read().decode("utf-8", errors="replace")
            raise MCPClientError(f"HTTP {exc.code} from {self.endpoint}: {body}") from exc

    @staticmethod
    def _extract_text(result: dict[str, Any]) -> str:
        content = result.get("content")
        if isinstance(content, list):
            parts = [
                item.get("text", "") if isinstance(item, dict) else str(item)
                for item in content
            ]
            joined = "\n".join(part for part in parts if part)
            if joined:
                return joined
        return json.dumps(result, ensure_ascii=False, indent=2)

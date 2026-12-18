"""Lightweight JSON-RPC 2.0 client for the 86hc.com Streamable HTTP MCP endpoint."""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Any, Callable

try:
    import httpx
except ImportError:  # pragma: no cover - optional fallback for minimal test envs
    httpx = None  # type: ignore[assignment]

DEFAULT_MCP_ENDPOINT = "https://www.86hc.com/mcp"


class MCPClientError(RuntimeError):
    """Raised when the 86hc.com MCP endpoint returns an HTTP or JSON-RPC error."""


class HKCompanyMCPClient:
    """Thin client calling read-only tools on https://www.86hc.com/mcp."""

    def __init__(
        self,
        endpoint: str = DEFAULT_MCP_ENDPOINT,
        api_key: str | None = None,
        timeout: float = 30.0,
        transport: Callable[[str, dict[str, str], dict[str, Any], float], dict[str, Any]] | None = None,
    ) -> None:
        self.endpoint = endpoint.rstrip("/")
        self.api_key = api_key if api_key is not None else os.getenv("HK_COMPANY_API_KEY")
        self.timeout = timeout
        self._transport = transport

    def call_tool(self, name: str, arguments: dict[str, Any]) -> str:
        """Invoke an MCP tool over JSON-RPC 2.0 and return formatted text/JSON."""
        cleaned_args = {k: v for k, v in arguments.items() if v is not None}
        if self.api_key and "api_key" not in cleaned_args:
            cleaned_args["api_key"] = self.api_key

        payload: dict[str, Any] = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {"name": name, "arguments": cleaned_args},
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

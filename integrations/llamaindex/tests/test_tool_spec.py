"""Unit tests for llama-index-tools-86hc (runs with stdlib unittest)."""

from __future__ import annotations

import importlib
import sys
import types
import unittest
from pathlib import Path
from typing import Any

PKG_ROOT = Path(__file__).resolve().parents[1]
if str(PKG_ROOT) not in sys.path:
    sys.path.insert(0, str(PKG_ROOT))


def _install_test_stubs() -> None:
    """Provide minimal llama_index BaseToolSpec shim when llama-index-core is not installed."""
    if "llama_index.core.tools.tool_spec.base" not in sys.modules:
        li_pkg = types.ModuleType("llama_index")
        li_pkg.__path__ = [str(PKG_ROOT / "llama_index")]
        li_core = types.ModuleType("llama_index.core")
        li_tools = types.ModuleType("llama_index.core.tools")
        li_spec = types.ModuleType("llama_index.core.tools.tool_spec")
        li_base = types.ModuleType("llama_index.core.tools.tool_spec.base")
        li_tools_ns = types.ModuleType("llama_index.tools")
        li_tools_ns.__path__ = [str(PKG_ROOT / "llama_index" / "tools")]

        class BaseToolSpec:
            spec_functions: list[str] = []

            def to_tool_list(self) -> list[str]:
                return list(self.spec_functions)

        li_base.BaseToolSpec = BaseToolSpec
        li_spec.base = li_base
        li_tools.tool_spec = li_spec
        li_core.tools = li_tools
        li_pkg.core = li_core
        li_pkg.tools = li_tools_ns

        sys.modules["llama_index"] = li_pkg
        sys.modules["llama_index.tools"] = li_tools_ns
        sys.modules["llama_index.core"] = li_core
        sys.modules["llama_index.core.tools"] = li_tools
        sys.modules["llama_index.core.tools.tool_spec"] = li_spec
        sys.modules["llama_index.core.tools.tool_spec.base"] = li_base


_install_test_stubs()

HKCompanyToolSpec = importlib.import_module("llama_index.tools.hc86.base").HKCompanyToolSpec
MCPClientError = importlib.import_module("llama_index.tools.hc86.base").MCPClientError


class TestLlamaIndex86HC(unittest.TestCase):
    def test_tool_spec_calls_mcp_and_exposes_six_functions(self) -> None:
        recorded: list[dict[str, Any]] = []

        def fake_transport(endpoint: str, headers: dict[str, str], payload: dict[str, Any], timeout: float) -> dict[str, Any]:
            recorded.append({"endpoint": endpoint, "headers": headers, "payload": payload})
            return {"jsonrpc": "2.0", "id": 1, "result": {"content": [{"type": "text", "text": "NAR1 OK"}]}}

        spec = HKCompanyToolSpec(api_key="hkq_live_test", transport=fake_transport)
        self.assertEqual(len(spec.spec_functions), 6)

        out = spec.get_company_filings("2442486", form_code="NAR1", lang="en")
        self.assertEqual(out, "NAR1 OK")
        self.assertEqual(recorded[0]["headers"]["X-API-Key"], "hkq_live_test")
        self.assertEqual(recorded[0]["payload"]["params"]["name"], "get_company_filings")
        self.assertEqual(recorded[0]["payload"]["params"]["arguments"]["form_code"], "NAR1")

    def test_is_error_raises_mcp_client_error(self) -> None:
        def error_transport(endpoint: str, headers: dict[str, str], payload: dict[str, Any], timeout: float) -> dict[str, Any]:
            return {"jsonrpc": "2.0", "id": 1, "result": {"isError": True, "content": [{"type": "text", "text": "Rate limited"}]}}

        spec = HKCompanyToolSpec(transport=error_transport)
        with self.assertRaises(MCPClientError):
            spec.search_companies("Tencent")

    def test_bank_eligibility_passes_lang_and_defaults_to_auto(self) -> None:
        recorded: list[dict[str, Any]] = []

        def fake_transport(endpoint: str, headers: dict[str, str], payload: dict[str, Any], timeout: float) -> dict[str, Any]:
            recorded.append(payload)
            return {"jsonrpc": "2.0", "id": 1, "result": {"content": [{"type": "text", "text": "OK"}]}}

        spec = HKCompanyToolSpec(transport=fake_transport)
        spec.assess_bank_account_eligibility(identifier="66820292", bank_target="ocbc", lang="sc")
        self.assertEqual(recorded[0]["params"]["name"], "assess_bank_account_eligibility")
        self.assertEqual(recorded[0]["params"]["arguments"]["lang"], "sc")

        spec.assess_bank_account_eligibility(identifier="66820292", bank_target="hsbc")
        self.assertEqual(recorded[1]["params"]["arguments"]["lang"], "auto")


if __name__ == "__main__":
    unittest.main()

"""Unit tests for langchain-86hc (runs with stdlib unittest even without third-party deps)."""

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
    """Provide minimal pydantic / langchain_core shims when not installed in system Python."""
    if "pydantic" not in sys.modules:
        pydantic_stub = types.ModuleType("pydantic")

        class ConfigDict(dict):
            pass

        class BaseModel:
            def __init__(self, **kwargs: Any) -> None:
                for k, v in kwargs.items():
                    setattr(self, k, v)

        def Field(default: Any = None, **kwargs: Any) -> Any:
            if "default_factory" in kwargs:
                return kwargs["default_factory"]()
            return default

        pydantic_stub.BaseModel = BaseModel
        pydantic_stub.ConfigDict = ConfigDict
        pydantic_stub.Field = Field
        sys.modules["pydantic"] = pydantic_stub

    if "langchain_core.tools" not in sys.modules:
        lc_core = types.ModuleType("langchain_core")
        lc_tools = types.ModuleType("langchain_core.tools")

        class BaseTool:
            def __init__(self, **kwargs: Any) -> None:
                for cls in reversed(type(self).__mro__):
                    for attr, val in cls.__dict__.items():
                        if not attr.startswith("__") and not callable(val) and not isinstance(val, classmethod):
                            setattr(self, attr, val)
                for k, v in kwargs.items():
                    setattr(self, k, v)

            def invoke(self, args: dict[str, Any]) -> str:
                return self._run(**args)

        class BaseToolkit:
            def __init__(self, **kwargs: Any) -> None:
                for k, v in kwargs.items():
                    setattr(self, k, v)

        lc_tools.BaseTool = BaseTool
        lc_tools.BaseToolkit = BaseToolkit
        lc_core.tools = lc_tools
        sys.modules["langchain_core"] = lc_core
        sys.modules["langchain_core.tools"] = lc_tools


_install_test_stubs()

HKCompanyMCPClient = importlib.import_module("langchain_86hc.client").HKCompanyMCPClient
MCPClientError = importlib.import_module("langchain_86hc.client").MCPClientError
HKCompanyToolkit = importlib.import_module("langchain_86hc.toolkit").HKCompanyToolkit


class TestLangChain86HC(unittest.TestCase):
    def test_toolkit_exposes_six_tools_and_passes_args(self) -> None:
        recorded: list[dict[str, Any]] = []

        def fake_transport(endpoint: str, headers: dict[str, str], payload: dict[str, Any], timeout: float) -> dict[str, Any]:
            recorded.append({"endpoint": endpoint, "headers": headers, "payload": payload, "timeout": timeout})
            return {"jsonrpc": "2.0", "id": 1, "result": {"content": [{"type": "text", "text": "BRN: 66820292"}]}}

        client = HKCompanyMCPClient(api_key="hkq_live_test", transport=fake_transport)
        toolkit = HKCompanyToolkit(client=client)
        tools = {t.name: t for t in toolkit.get_tools()}

        self.assertEqual(
            set(tools.keys()),
            {
                "hk_company_search",
                "hk_company_details",
                "hk_company_filings",
                "hk_company_name_check",
                "hk_annual_return_inspect",
                "hk_bank_account_eligibility",
            },
        )

        out = tools["hk_company_details"].invoke({"companies": ["66820292"], "lang": "en"})
        self.assertEqual(out, "BRN: 66820292")
        self.assertEqual(recorded[0]["headers"]["X-API-Key"], "hkq_live_test")
        self.assertEqual(recorded[0]["payload"]["params"]["name"], "batch_get_company_details")
        self.assertEqual(recorded[0]["payload"]["params"]["arguments"]["companies"], ["66820292"])

    def test_error_response_raises_mcp_client_error(self) -> None:
        def error_transport(endpoint: str, headers: dict[str, str], payload: dict[str, Any], timeout: float) -> dict[str, Any]:
            return {"jsonrpc": "2.0", "id": 1, "error": {"code": -32602, "message": "Invalid identifier"}}

        client = HKCompanyMCPClient(transport=error_transport)
        with self.assertRaises(MCPClientError):
            client.call_tool("search_companies", {"query": "x"})

    def test_bank_eligibility_passes_lang_and_defaults_to_auto(self) -> None:
        recorded: list[dict[str, Any]] = []

        def fake_transport(endpoint: str, headers: dict[str, str], payload: dict[str, Any], timeout: float) -> dict[str, Any]:
            recorded.append(payload)
            return {"jsonrpc": "2.0", "id": 1, "result": {"content": [{"type": "text", "text": "OK"}]}}

        client = HKCompanyMCPClient(transport=fake_transport)
        tools = {t.name: t for t in HKCompanyToolkit(client=client).get_tools()}

        tools["hk_bank_account_eligibility"].invoke({"identifier": "66820292", "bank_target": "hsbc", "lang": "tc"})
        self.assertEqual(recorded[0]["params"]["name"], "assess_bank_account_eligibility")
        self.assertEqual(recorded[0]["params"]["arguments"]["lang"], "tc")

        tools["hk_bank_account_eligibility"].invoke({"identifier": "66820292", "bank_target": "ocbc"})
        self.assertEqual(recorded[1]["params"]["arguments"]["lang"], "auto")


if __name__ == "__main__":
    unittest.main()

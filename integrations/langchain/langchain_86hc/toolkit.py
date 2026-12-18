"""Toolkit bundling all read-only 86HC Hong Kong KYB and compliance LangChain tools."""

from __future__ import annotations

from langchain_core.tools import BaseTool, BaseToolkit
from pydantic import ConfigDict, Field

from langchain_86hc.client import DEFAULT_MCP_ENDPOINT, HKCompanyMCPClient
from langchain_86hc.tools import (
    HKAnnualReturnInspectTool,
    HKBankEligibilityTool,
    HKCompanyDetailsTool,
    HKCompanyFilingsTool,
    HKCompanyNameCheckTool,
    HKCompanySearchTool,
)


class HKCompanyToolkit(BaseToolkit):
    """Provides 6 read-only Hong Kong statutory search and compliance tools."""

    model_config = ConfigDict(arbitrary_types_allowed=True)
    client: HKCompanyMCPClient = Field(
        default_factory=lambda: HKCompanyMCPClient(endpoint=DEFAULT_MCP_ENDPOINT)
    )

    @classmethod
    def from_api_key(
        cls,
        api_key: str | None = None,
        endpoint: str = DEFAULT_MCP_ENDPOINT,
    ) -> "HKCompanyToolkit":
        return cls(client=HKCompanyMCPClient(endpoint=endpoint, api_key=api_key))

    def get_tools(self) -> list[BaseTool]:
        return [
            HKCompanySearchTool(client=self.client),
            HKCompanyDetailsTool(client=self.client),
            HKCompanyFilingsTool(client=self.client),
            HKCompanyNameCheckTool(client=self.client),
            HKAnnualReturnInspectTool(client=self.client),
            HKBankEligibilityTool(client=self.client),
        ]

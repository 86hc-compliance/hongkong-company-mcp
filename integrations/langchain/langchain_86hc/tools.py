"""Read-only LangChain BaseTool wrappers for 86HC Hong Kong statutory tools."""

from __future__ import annotations

from typing import Literal

from langchain_core.tools import BaseTool
from pydantic import BaseModel, ConfigDict, Field

from langchain_86hc.client import HKCompanyMCPClient


class SearchCompaniesInput(BaseModel):
    query: str = Field(
        ...,
        description="Company name keyword (Chinese or English), 7-digit CR number, or 8-digit BRN/UBI.",
    )
    limit: int = Field(default=5, ge=1, le=20, description="Maximum results to return (1-20).")
    lang: Literal["auto", "en", "tc", "sc"] = Field(
        default="auto",
        description="Response language: auto, en, tc (Traditional Chinese), or sc (Simplified Chinese).",
    )


class BatchCompanyDetailsInput(BaseModel):
    companies: list[str] = Field(
        ...,
        min_length=1,
        max_length=10,
        description="1 to 10 company identifiers (7-digit CR number, 8-digit BRN, or exact name).",
    )
    lang: Literal["auto", "en", "tc", "sc"] = Field(default="auto")


class CompanyFilingsInput(BaseModel):
    identifier: str = Field(
        ...,
        description="Hong Kong company 7-digit CR number, 8-digit BRN, or exact legal name.",
    )
    form_code: str | None = Field(
        default=None,
        description="Optional Companies Registry form filter such as NAR1, NNC1, ND2A, or AA.",
    )
    lang: Literal["auto", "en", "tc", "sc"] = Field(default="auto")


class CompanyNameCheckInput(BaseModel):
    name_en: str | None = Field(default=None, description="Proposed English name (e.g. APEX CLOUD TECH LIMITED).")
    name_zh: str | None = Field(default=None, description="Proposed Chinese name (e.g. 鼎雲科技有限公司).")
    lang: Literal["en", "sc", "tc"] = Field(default="en")


class AnnualReturnInspectInput(BaseModel):
    identifier: str = Field(
        ...,
        description="Target Hong Kong company name, 7-digit CR number, or 8-digit BRN/UBI.",
    )
    lang: Literal["en", "sc", "tc"] = Field(default="en")


class BankEligibilityInput(BaseModel):
    identifier: str | None = Field(
        default=None,
        description="Optional Hong Kong company name, CR number, or 8-digit BRN.",
    )
    bank_target: Literal["hsbc", "ocbc", "both"] = Field(default="both")
    industry: str | None = Field(
        default=None,
        description="Industry code or description (e.g. EXPORT_TRADE, ECOMMERCE_2B, IT_SOFTWARE).",
    )
    has_mainland_entity: bool | None = Field(default=None)
    annual_turnover_usd: str | None = Field(
        default=None,
        description="Estimated turnover tier: UNDER_1M, 1M_TO_3M, 3M_TO_5M, 5M_TO_10M, OVER_10M.",
    )
    lang: Literal["auto", "en", "tc", "sc"] = Field(
        default="auto",
        description="Response language: auto, en, tc (Traditional Chinese), or sc (Simplified Chinese).",
    )


class _Base86HCTool(BaseTool):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    client: HKCompanyMCPClient = Field(default_factory=HKCompanyMCPClient)
    mcp_tool_name: str = ""

    def _call_mcp(self, **kwargs: object) -> str:
        return self.client.call_tool(self.mcp_tool_name, dict(kwargs))


class HKCompanySearchTool(_Base86HCTool):
    name: str = "hk_company_search"
    mcp_tool_name: str = "search_companies"
    description: str = (
        "Search 3.94M+ Hong Kong companies by English/Chinese name, 8-digit BRN/UBI, or 7-digit CR number."
    )
    args_schema: type[BaseModel] = SearchCompaniesInput

    def _run(self, query: str, limit: int = 5, lang: str = "auto") -> str:
        return self._call_mcp(query=query, limit=limit, lang=lang)


class HKCompanyDetailsTool(_Base86HCTool):
    name: str = "hk_company_details"
    mcp_tool_name: str = "batch_get_company_details"
    description: str = (
        "Fetch statutory profiles for 1-10 Hong Kong companies including 8-digit BRN (IRS W-8BEN-E Foreign TIN), "
        "CR number, registered office, former names, and verified ICRIS filing summary."
    )
    args_schema: type[BaseModel] = BatchCompanyDetailsInput

    def _run(self, companies: list[str], lang: str = "auto") -> str:
        return self._call_mcp(companies=companies, lang=lang)


class HKCompanyFilingsTool(_Base86HCTool):
    name: str = "hk_company_filings"
    mcp_tool_name: str = "get_company_filings"
    description: str = (
        "Retrieve authentic Hong Kong Companies Registry (ICRIS) filing indexes with barcodes and form codes "
        "(NAR1, NNC1, ND2A, NSC1, AA)."
    )
    args_schema: type[BaseModel] = CompanyFilingsInput

    def _run(self, identifier: str, form_code: str | None = None, lang: str = "auto") -> str:
        return self._call_mcp(identifier=identifier, form_code=form_code, lang=lang)


class HKCompanyNameCheckTool(_Base86HCTool):
    name: str = "hk_company_name_check"
    mcp_tool_name: str = "check_company_name_availability"
    description: str = (
        "Free Cap. 622 Hong Kong company name availability check, Cap. 622A/B restricted word audit, "
        "bank KYC friendliness check, and 2026 NNC1 + BRC statutory fee quote."
    )
    args_schema: type[BaseModel] = CompanyNameCheckInput

    def _run(
        self,
        name_en: str | None = None,
        name_zh: str | None = None,
        lang: str = "en",
    ) -> str:
        return self._call_mcp(name_en=name_en, name_zh=name_zh, lang=lang)


class HKAnnualReturnInspectTool(_Base86HCTool):
    name: str = "hk_annual_return_inspect"
    mcp_tool_name: str = "inspect_annual_return_compliance"
    description: str = (
        "Free Form NAR1 Annual Return deadline check, Companies Registry late penalty calculation, "
        "and IRD Business Registration Certificate renewal estimate."
    )
    args_schema: type[BaseModel] = AnnualReturnInspectInput

    def _run(self, identifier: str, lang: str = "en") -> str:
        return self._call_mcp(identifier=identifier, lang=lang)


class HKBankEligibilityTool(_Base86HCTool):
    name: str = "hk_bank_account_eligibility"
    mcp_tool_name: str = "assess_bank_account_eligibility"
    description: str = (
        "Free Hong Kong corporate bank account opening pre-screening and tariff comparison for HSBC Hong Kong "
        "and OCBC Bank (Hong Kong)."
    )
    args_schema: type[BaseModel] = BankEligibilityInput

    def _run(
        self,
        identifier: str | None = None,
        bank_target: str = "both",
        industry: str | None = None,
        has_mainland_entity: bool | None = None,
        annual_turnover_usd: str | None = None,
        lang: str = "auto",
    ) -> str:
        return self._call_mcp(
            identifier=identifier,
            bank_target=bank_target,
            industry=industry,
            has_mainland_entity=has_mainland_entity,
            annual_turnover_usd=annual_turnover_usd,
            lang=lang,
        )

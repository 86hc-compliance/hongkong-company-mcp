"""LlamaIndex ToolSpec integration for 86HC Hong Kong corporate search and KYB."""

from llama_index.tools.hc86.base import (
    DEFAULT_MCP_ENDPOINT,
    HKCompanyToolSpec,
    MCPClientError,
)

__all__ = [
    "DEFAULT_MCP_ENDPOINT",
    "HKCompanyToolSpec",
    "MCPClientError",
]
__version__ = "0.1.0"
